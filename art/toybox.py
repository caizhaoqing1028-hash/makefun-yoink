"""Shapes, stuff and light for the vinyl-toy look of YOINK! Everything on the screen is modelled by these scripts.

One unit is 100 pixels of the 1280 x 800 picture. X runs right, Z runs up, and the camera looks along +Y without
perspective, so at(x, y) turns a place on the picture into a place in the scene.
"""
import bmesh
import bpy
import json
import math
import numpy
import os
import re
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import tessellate_polygon

TAU = math.pi * 2


def at(x, y, depth=0.0):
    return Vector(((x - 640) / 100, depth, (400 - y) / 100))


def rgb(code, gain=1.0):
    """'#41f3ff' as the linear light Blender works in."""
    out = []
    for i in (1, 3, 5):
        v = int(code[i:i + 2], 16) / 255
        out.append((v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4) * gain)
    return tuple(out)


# ---------------------------------------------------------------- stuff

def stuff(name, color, rough=0.32, coat=0.5, edge=None, edge_power=2.2, edge_from=0.45, glow=0.0, glow_color=None, soft=0.0, soft_color=None, metal=0.0, second=None, clear=0.0):
    """Painted vinyl. `edge` is the neon that catches its rim; `second` is (color, start, end) blended in from top to bottom."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    skin = nodes['Principled BSDF']
    skin.inputs['Base Color'].default_value = (*rgb(color), 1)
    skin.inputs['Roughness'].default_value = rough
    skin.inputs['Metallic'].default_value = metal
    skin.inputs['Coat Weight'].default_value = coat
    skin.inputs['Coat Roughness'].default_value = 0.06
    if clear:
        skin.inputs['Transmission Weight'].default_value = clear
    if soft:
        skin.inputs['Subsurface Weight'].default_value = soft
        skin.inputs['Subsurface Radius'].default_value = rgb(soft_color or color)
        skin.inputs['Subsurface Scale'].default_value = 0.35
    if second:
        place = nodes.new('ShaderNodeTexCoord')
        split = nodes.new('ShaderNodeSeparateXYZ')
        fade = nodes.new('ShaderNodeMapRange')
        fade.inputs['From Min'].default_value, fade.inputs['From Max'].default_value = second[1], second[2]
        mix = nodes.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        mix.inputs[6].default_value = (*rgb(color), 1)
        mix.inputs[7].default_value = (*rgb(second[0]), 1)
        links.new(place.outputs['Object'], split.inputs[0])
        links.new(split.outputs[2], fade.inputs['Value'])
        links.new(fade.outputs[0], mix.inputs[0])
        links.new(mix.outputs[2], skin.inputs['Base Color'])
    if edge:
        facing = nodes.new('ShaderNodeLayerWeight')
        facing.inputs['Blend'].default_value = 0.5
        ramp = nodes.new('ShaderNodeMapRange')
        ramp.interpolation_type = 'SMOOTHERSTEP'
        ramp.inputs['From Min'].default_value, ramp.inputs['From Max'].default_value = edge_from, 1.0
        ramp.inputs['To Max'].default_value = edge_power
        links.new(facing.outputs['Facing'], ramp.inputs['Value'])
        light = nodes.new('ShaderNodeEmission')
        light.inputs['Color'].default_value = (*rgb(edge), 1)
        links.new(ramp.outputs[0], light.inputs['Strength'])
        both = nodes.new('ShaderNodeAddShader')
        links.new(skin.outputs[0], both.inputs[0])
        links.new(light.outputs[0], both.inputs[1])
        links.new(both.outputs[0], nodes['Material Output'].inputs['Surface'])
    if glow:
        skin.inputs['Emission Color'].default_value = (*rgb(glow_color or color), 1)
        skin.inputs['Emission Strength'].default_value = glow
    return mat


def lamp_stuff(name, color, strength=3.0):
    """Light itself: neon tube, highlight in an eye."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    light = nodes.new('ShaderNodeEmission')
    light.inputs['Color'].default_value = (*rgb(color), 1)
    light.inputs['Strength'].default_value = strength
    mat.node_tree.links.new(light.outputs[0], nodes['Material Output'].inputs['Surface'])
    return mat


def list_pictures(folder, frames):
    """frames.json tells the game which pictures there are and where they belong: these go in, those that are gone go out."""
    path = os.path.join(folder, 'frames.json')
    known = {}
    if os.path.exists(path):
        with open(path) as note:
            known = json.load(note)
    known = {name: frame for name, frame in {**known, **frames}.items() if os.path.exists(os.path.join(folder, name + '.webp'))}
    with open(path, 'w', newline='\n') as note:
        note.write('{\n' + ',\n'.join(f'{json.dumps(name)}: {json.dumps(known[name], separators=(",", ":"))}' for name in sorted(known)) + '\n}\n')


# ---------------------------------------------------------------- shapes

def keep(name, mesh, mat, parent=None):
    thing = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(thing)
    if mat:
        thing.data.materials.append(mat)
    thing.parent = parent
    return thing


class Clay:
    """Balls and other pieces gathered before they are baked into one mesh."""

    def __init__(self):
        self.points, self.faces, self.count, self.cut = [], [], 0, []

    def add(self, points, faces):
        self.points.append(points)
        self.faces.append(faces + self.count)
        self.count += len(points)

    def piece(self):
        """A bmesh of its own for a shape that needs Blender's tools."""
        work = bmesh.new()
        self.cut.append(work)
        return work

    def bake(self, name):
        corners = [row for block in self.faces for row in block.tolist()]
        corners = [row[:3] if row[3] == row[0] else row for row in corners]
        points = numpy.concatenate(self.points).tolist() if self.points else []
        for work in self.cut:
            start = len(points)
            work.verts.index_update()
            points += [tuple(v.co) for v in work.verts]
            corners += [[v.index + start for v in face.verts] for face in work.faces]
            work.free()
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(points, [], corners)
        return mesh


_balls = {}


def unit_ball(rings):
    if rings not in _balls:
        around = rings * 2
        up = numpy.linspace(0, math.pi, rings + 1)[1:-1]
        turn = numpy.arange(around) * TAU / around
        points = [[0, 0, 1]] + [[math.sin(u) * math.cos(t), math.sin(u) * math.sin(t), math.cos(u)] for u in up for t in turn] + [[0, 0, -1]]
        spot = lambda ring, step: 1 + ring * around + step % around
        faces = [[0, spot(0, k), spot(0, k + 1), 0] for k in range(around)]
        for ring in range(rings - 2):
            faces += [[spot(ring, k), spot(ring + 1, k), spot(ring + 1, k + 1), spot(ring, k + 1)] for k in range(around)]
        end = len(points) - 1
        faces += [[end, spot(rings - 2, k + 1), spot(rings - 2, k), end] for k in range(around)]
        _balls[rings] = numpy.array(points), numpy.array(faces)
    return _balls[rings]


def ball(work, center, radii, turn=0.0, rings=24):
    """An egg shape. `turn` spins it in the picture, clockwise."""
    points, faces = unit_ball(rings)
    points = points * numpy.array(radii)
    if turn:
        c, s = math.cos(turn), math.sin(turn)
        points = numpy.column_stack((points[:, 0] * c + points[:, 2] * s, points[:, 1], points[:, 2] * c - points[:, 0] * s))
    work.add(points + numpy.array(tuple(center)), faces)


def horn(work, foot, tip, fat, thin, flat=1.0, count=14, bend=(0, 0, 0)):
    """A row of balls from foot to tip, fat to thin: an ear, a tooth, a fin."""
    foot, tip, bend = Vector(foot), Vector(tip), Vector(bend)
    for i in range(count + 1):
        t = i / count
        r = fat + (thin - fat) * t
        ball(work, foot.lerp(tip, t) + bend * (4 * t * (1 - t)), (r, r * flat, r), rings=10)


def blob(name, build, mat, parent=None, grain=0.05, smooth=10):
    """Melts everything `build` adds into one soft skin."""
    work = Clay()
    build(work)
    thing = keep(name, work.bake(name), mat, parent)
    melt = thing.modifiers.new('melt', 'REMESH')
    melt.mode, melt.voxel_size, melt.use_smooth_shade = 'VOXEL', grain, True
    if smooth:
        iron = thing.modifiers.new('iron', 'SMOOTH')
        iron.factor, iron.iterations = 0.5, smooth
    return thing


def solid(name, build, mat, parent=None):
    """The same without melting: clean balls and eggs."""
    work = Clay()
    build(work)
    mesh = work.bake(name)
    mesh.shade_smooth()
    return keep(name, mesh, mat, parent)


def tube(name, lines, radius, mat, parent=None, closed=False, thin=None, fine=6):
    """Round tubes through lists of points. `thin(t)` scales the radius along each line."""
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions, curve.bevel_depth, curve.bevel_resolution, curve.use_fill_caps = '3D', radius, fine, True
    for points in lines:
        line = curve.splines.new('POLY')
        line.points.add(len(points) - 1)
        for i, p in enumerate(points):
            line.points[i].co = (*p, 1)
            line.points[i].radius = thin(i / max(1, len(points) - 1)) if thin else 1
        line.use_cyclic_u = closed
        line.use_smooth = True
    thing = bpy.data.objects.new(name, curve)
    bpy.context.scene.collection.objects.link(thing)
    curve.materials.append(mat)
    thing.parent = parent
    return thing


def smooth_line(points, closed=False, steps=10):
    """A soft curve through a few points of any size."""
    points = [Vector(p) for p in points]
    n, out = len(points), []
    get = (lambda i: points[i % n]) if closed else (lambda i: points[max(0, min(n - 1, i))])
    for i in range(n if closed else n - 1):
        a, b, c, d = get(i - 1), get(i), get(i + 1), get(i + 2)
        for s in range(steps):
            t = s / steps
            out.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed:
        out.append(points[-1])
    return out


def skin_of(*things):
    """What a ray from the camera would hit on these things: used to lay flat shapes onto round ones."""
    bpy.context.view_layer.update()
    ground = bpy.context.evaluated_depsgraph_get()
    trees = []
    for thing in things:
        made = thing.evaluated_get(ground)
        mesh = made.to_mesh()
        mesh.transform(thing.matrix_world)
        trees.append(BVHTree.FromPolygons([v.co.copy() for v in mesh.vertices], [p.vertices[:] for p in mesh.polygons]))
        made.to_mesh_clear()

    def front(x, z, miss=0.0):
        best = None
        for tree in trees:
            hit = tree.ray_cast(Vector((x, -30, z)), Vector((0, 1, 0)))
            if hit[0] is not None and (best is None or hit[0].y < best):
                best = hit[0].y
        return miss if best is None else best
    return front


def patch(name, outline, front, mat, lift=0.02, thick=0.03, grid=0.07, parent=None, dome=0.0):
    """A flat outline (x, z) laid onto a round surface like a sticker with a little body."""
    work = bmesh.new()
    corners = [Vector((p[0], 0, p[1])) for p in outline]
    verts = [work.verts.new(p) for p in corners]
    flat = [Vector((p.x, p.z, 0)) for p in corners]
    for tri in tessellate_polygon([flat]):
        try:
            work.faces.new([verts[i] for i in tri])
        except ValueError:
            pass
    for _ in range(4):
        long = [e for e in work.edges if e.calc_length() > grid]
        if not long:
            break
        bmesh.ops.subdivide_edges(work, edges=long, cuts=1, use_grid_fill=True)
        bmesh.ops.triangulate(work, faces=work.faces[:])
    rim = [v.co.copy() for v in work.verts if v.is_boundary]
    size = max((max(c.x for c in rim) - min(c.x for c in rim)), 0.01)
    for v in work.verts:
        rise = 0
        if dome and not v.is_boundary:
            near = min((v.co - r).length for r in rim)
            rise = dome * math.sqrt(min(1, near / (size * 0.25)))
        v.co.y = front(v.co.x, v.co.z) - lift - rise
    for face in work.faces:
        face.smooth = True
    bmesh.ops.recalc_face_normals(work, faces=work.faces[:])
    mesh = bpy.data.meshes.new(name)
    work.to_mesh(mesh)
    work.free()
    thing = keep(name, mesh, mat, parent)
    body = thing.modifiers.new('body', 'SOLIDIFY')
    body.thickness, body.offset = thick, 0
    return thing


# ---------------------------------------------------------------- the game's own letters, read from the game's file

def letter_lines(source):
    """The strokes of every letter, as lists of points in a box 100 high."""
    found = {}
    for key, path, width in re.findall(r"^\s{2}'?(.)'?: \['([^']+)', (\d+)\]", source, re.M):
        lines, here, start = [], None, None
        for verb, rest in re.findall(r'([MLHVCQZv])([^MLHVCQZv]*)', path):
            nums = [float(n) for n in re.findall(r'-?\d*\.?\d+', rest)]
            if verb == 'M':
                here = start = (nums[0], nums[1])
                lines.append([here])
                nums = nums[2:]
                verb = 'L'
            if verb == 'L':
                for i in range(0, len(nums), 2):
                    here = (nums[i], nums[i + 1])
                    lines[-1].append(here)
            elif verb == 'H':
                here = (nums[0], here[1])
                lines[-1].append(here)
            elif verb == 'V':
                here = (here[0], nums[0])
                lines[-1].append(here)
            elif verb == 'v':
                here = (here[0], here[1] + nums[0])
                lines[-1].append(here)
            elif verb in 'CQ':
                size = 6 if verb == 'C' else 4
                for i in range(0, len(nums), size):
                    pts = [here] + [(nums[i + k], nums[i + k + 1]) for k in range(0, size, 2)]
                    for s in range(1, 17):
                        row, t = pts, s / 16
                        while len(row) > 1:
                            row = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for a, b in zip(row, row[1:])]
                        lines[-1].append(row[0])
                    here = pts[-1]
            elif verb == 'Z':
                lines[-1].append(start)
        found[key] = (lines, float(width))
    return found


def evenly(points, gap):
    """The same line with a point every `gap`."""
    points = [Vector(p) for p in points]
    out, need = [points[0].copy()], gap
    for a, b in zip(points, points[1:]):
        length = (b - a).length
        if length < 1e-6:
            continue
        done = 0
        while length - done >= need:
            done += need
            out.append(a.lerp(b, done / length))
            need = gap
        need -= length - done
    if (out[-1] - points[-1]).length > gap * 0.3:
        out.append(points[-1].copy())
    return out


# ---------------------------------------------------------------- light and camera

def studio(width=1280, height=800, scale=1.0, samples=64, clear=True, center=(640, 400), exposure=0.0):
    """An empty room with the bar's night light: cool from the front, cyan and violet from behind."""
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    try:
        prefs.compute_device_type = 'OPTIX'
        prefs.get_devices()
        for device in prefs.devices:
            device.use = device.type == 'OPTIX'
        scene.cycles.device = 'GPU'
    except Exception as trouble:
        print('no graphics card:', trouble)
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 6
    scene.view_settings.view_transform = 'Standard'
    scene.view_settings.exposure = exposure
    scene.render.film_transparent = clear
    scene.render.resolution_x, scene.render.resolution_y = int(width * scale), int(height * scale)
    scene.render.resolution_percentage = 100
    eye = bpy.data.cameras.new('eye')
    eye.type, eye.ortho_scale = 'ORTHO', max(width, height) / 100
    camera = bpy.data.objects.new('eye', eye)
    camera.location = at(*center, -40)
    camera.rotation_euler = (math.pi / 2, 0, 0)
    eye.clip_end = 200
    scene.collection.objects.link(camera)
    scene.camera = camera
    world = bpy.data.worlds.new('night')
    scene.world = world
    world.use_nodes = True
    sky = world.node_tree.nodes['Background']
    sky.inputs[0].default_value = (*rgb('#3a2ea8'), 1)
    sky.inputs[1].default_value = 0.55
    return scene


def area(name, place, target, color, power, size, tall=None):
    light = bpy.data.lights.new(name, 'AREA')
    light.energy, light.color, light.size = power, rgb(color), size
    if tall:
        light.shape, light.size_y = 'RECTANGLE', tall
    thing = bpy.data.objects.new(name, light)
    thing.location = place
    thing.rotation_euler = (Vector(target) - Vector(place)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(thing)
    return thing


def night_light(center=(0, 0, 0), reach=6.0, power=1.0):
    c = Vector(center)
    area('key', c + Vector((-0.45, -1.5, 1.25)) * reach, c, '#ffffff', 900 * power, reach * 0.9)
    area('fill', c + Vector((1.0, -1.3, -0.5)) * reach, c, '#8fa0ff', 260 * power, reach * 1.2)
    area('left', c + Vector((-1.3, 0.75, 0.6)) * reach, c, '#36d8ff', 1500 * power, reach * 0.8)
    area('right', c + Vector((1.3, 0.8, 0.5)) * reach, c, '#b45cff', 1500 * power, reach * 0.8)


def shoot(path, quality=95):
    scene = bpy.context.scene
    shape = scene.render.image_settings
    if path.endswith('.webp'):
        shape.file_format, shape.quality = 'WEBP', quality
        shape.color_mode = 'RGBA'
    elif path.endswith('.png'):
        shape.file_format, shape.color_mode = 'PNG', 'RGBA'
    else:
        shape.file_format, shape.quality, shape.color_mode = 'JPEG', quality, 'RGB'
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True)
