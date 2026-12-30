"""One colour, one meaning. Cyan light is the cat, red is whatever bites, gold is whatever pays."""
from toybox import *

CAT_LIGHT = '#2ee6ff'
_made = {}


def paint(name):
    if name not in _made or _made[name].name not in bpy.data.materials:
        _made[name] = MIX[name]()
    return _made[name]


def forget():
    _made.clear()


def eye_glass():
    """Glowing green, pale in the middle and deep at the rim, under a coat of glass."""
    mat = stuff('eye glass', '#8dff6a', rough=0.08, coat=1.0)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    skin = nodes['Principled BSDF']
    place = nodes.new('ShaderNodeTexCoord')
    flat = nodes.new('ShaderNodeVectorMath')
    flat.operation = 'MULTIPLY'
    flat.inputs[1].default_value = (1.08, 0, 0.98)
    move = nodes.new('ShaderNodeVectorMath')
    move.operation = 'ADD'
    move.inputs[1].default_value = (0, 0, 0.16)
    far = nodes.new('ShaderNodeVectorMath')
    far.operation = 'LENGTH'
    ramp = nodes.new('ShaderNodeValToRGB')
    stops = ramp.color_ramp
    stops.elements[0].position, stops.elements[0].color = 0.12, (*rgb('#f6ffb4'), 1)
    stops.elements[1].position, stops.elements[1].color = 1.0, (*rgb('#067a78'), 1)
    for where, color in ((0.45, '#a8ff62'), (0.78, '#1fd98c')):
        stop = stops.elements.new(where)
        stop.color = (*rgb(color), 1)
    links.new(place.outputs['Object'], move.inputs[0])
    links.new(move.outputs[0], flat.inputs[0])
    links.new(flat.outputs[0], far.inputs[0])
    links.new(far.outputs['Value'], ramp.inputs[0])
    links.new(ramp.outputs[0], skin.inputs['Base Color'])
    links.new(ramp.outputs[0], skin.inputs['Emission Color'])
    skin.inputs['Emission Strength'].default_value = 0.85
    return mat


MIX = {
    'fur': lambda: stuff('fur', '#231a8c', rough=0.36, coat=0.3, edge=CAT_LIGHT, edge_power=6.0, edge_from=0.56),
    'arm fur': lambda: stuff('arm fur', '#2c22a8', rough=0.34, coat=0.35, edge=CAT_LIGHT, edge_power=7.5, edge_from=0.36, glow=0.1, glow_color='#3a30d8'),
    'stripe': lambda: stuff('stripe', '#5a58ff', rough=0.4, coat=0.2, glow=0.5),
    'pink': lambda: stuff('pink', '#ff86c8', rough=0.35, coat=0.6, glow=0.35),
    'inner ear': lambda: stuff('inner ear', '#9a4dff', rough=0.5, coat=0.2, glow=0.45),
    'white': lambda: stuff('white', '#ffffff', rough=0.2, coat=0.8, glow=0.42, glow_color='#e4eaff'),
    'ink': lambda: stuff('ink', '#070220', rough=0.12, coat=1.0),
    'mouth': lambda: stuff('mouth', '#5a0a5e', rough=0.4, coat=0.4, glow=0.12),
    'cat light': lambda: lamp_stuff('cat light', CAT_LIGHT, 4),
    'spark': lambda: lamp_stuff('spark', '#ffffff', 2.4),
    'eye glass': eye_glass,
    'red': lambda: stuff('red', '#ff2418', rough=0.26, coat=0.75, edge='#ff7a3a', edge_power=2.6, edge_from=0.55, second=('#c4062c', 0.5, -1.9), glow=0.2, glow_color='#ff1a14'),
    'red dull': lambda: stuff('red dull', '#8e2a5e', rough=0.45, coat=0.3, edge='#c45a9a', edge_power=0.8, edge_from=0.6),
    'throat': lambda: stuff('throat', '#12000e', rough=0.8, coat=0.0, glow=0.02, glow_color='#3a0020'),
    'gum': lambda: stuff('gum', '#6a0230', rough=0.4, coat=0.5, glow=0.1),
    'steel': lambda: stuff('steel', '#ffd8d0', rough=0.16, coat=0.4, metal=0.85, edge='#ff5a3a', edge_power=2.0, edge_from=0.5),
    'hot steel': lambda: stuff('hot steel', '#ff9a90', rough=0.2, coat=0.6, metal=0.55, edge='#ff3a1e', edge_power=3.0, edge_from=0.35, glow=0.28, glow_color='#ff3a2a'),
    'gold': lambda: stuff('gold', '#ffcf24', rough=0.2, coat=0.9, edge='#fff2a8', edge_power=1.2, edge_from=0.55, second=('#ff8408', 0.7, -0.95), glow=0.52, glow_color='#ffae00'),
    'treasure': lambda: stuff('treasure', '#ffd23a', rough=0.14, coat=0.6, metal=0.9, edge='#fffbd0', edge_power=2.0, edge_from=0.5, glow=0.35, glow_color='#ffa400'),
    'life': lambda: stuff('life', '#3df0ff', rough=0.1, coat=1.0, edge='#e8ffff', edge_power=1.3, edge_from=0.5, second=('#0a62e8', 0.45, -0.62), glow=0.5, glow_color='#22ccff'),
    'salmon': lambda: stuff('salmon', '#ff7a24', rough=0.24, coat=0.85, edge='#ffd9a8', edge_power=1.3, edge_from=0.55, second=('#ff4a10', 0.6, -0.95), glow=0.46, glow_color='#ff6a10'),
    'cucumber': lambda: stuff('cucumber', '#5fe04a', rough=0.3, coat=0.8, edge='#e8ffc0', edge_power=1.4, edge_from=0.5, glow=0.35, glow_color='#38c020'),
    'salmon fat': lambda: stuff('salmon fat', '#fff2e4', rough=0.3, coat=0.7, glow=0.34, glow_color='#ffe2cc'),
    'rice': lambda: stuff('rice', '#fdfcff', rough=0.42, coat=0.25, soft=0.2, soft_color='#ffe6c8', glow=0.2, glow_color='#dfe4ff'),
    'crust': lambda: stuff('crust', '#ffb02c', rough=0.38, coat=0.55, edge='#ffe59a', edge_power=1.6, edge_from=0.55, second=('#e2680a', 0.55, -0.75), glow=0.34, glow_color='#ff9418'),
    'toasted': lambda: stuff('toasted', '#ffc638', rough=0.36, coat=0.5, edge='#fff2b0', edge_power=1.6, edge_from=0.52, second=('#ee8a0c', 0.5, -0.8), glow=0.36, glow_color='#ffae18'),
    'toasted grain': lambda: stuff('toasted grain', '#ffe896', rough=0.4, coat=0.4, glow=0.36, glow_color='#ffd050'),
    'custard': lambda: stuff('custard', '#ffe27a', rough=0.2, coat=0.85, edge='#fff8d0', edge_power=1.4, edge_from=0.55, second=('#ffb62a', 0.5, -0.8), glow=0.42, glow_color='#ffc63a'),
    'dough': lambda: stuff('dough', '#fff1cc', rough=0.36, coat=0.45, edge='#ffffff', edge_power=1.4, edge_from=0.6, second=('#ffcc6a', 0.5, -0.8), glow=0.28, glow_color='#ffe0a0'),
    'wrap': lambda: stuff('wrap', '#fff0c4', rough=0.3, coat=0.6, edge='#fffbe8', edge_power=1.4, edge_from=0.6, second=('#ffb03a', 0.18, -0.42), glow=0.26, glow_color='#ffd890'),
    'caramel': lambda: stuff('caramel', '#8e3c06', rough=0.08, coat=1.0, edge='#ffb24a', edge_power=1.5, edge_from=0.5, glow=0.16, glow_color='#c85a10'),
    'ember': lambda: stuff('ember', '#ff9a24', rough=0.25, coat=0.8, edge='#ffe08a', edge_power=1.4, edge_from=0.5, glow=0.4, glow_color='#ff8a12'),
    'shell': lambda: stuff('shell', '#fff2dc', rough=0.24, coat=0.8, edge='#ffffff', edge_power=1.4, edge_from=0.55, second=('#ffc67a', 0.5, -0.7), glow=0.24, glow_color='#ffe2b4'),
    'wood': lambda: stuff('wood', '#c98a3e', rough=0.5, coat=0.3, edge='#ffd79a', edge_power=1.2, edge_from=0.5, glow=0.16, glow_color='#c98a3e'),
    'nori': lambda: stuff('nori', '#0d5243', rough=0.42, coat=0.35, edge='#4dffc0', edge_power=1.6, edge_from=0.6),
    'plate': lambda: stuff('plate', '#2a2a96', rough=0.2, coat=0.8, edge='#7f8cff', edge_power=1.3, edge_from=0.62),
    'napkin print': lambda: lamp_stuff('napkin print', '#5a6cff', 1.0),
    'hat': lambda: stuff('hat', '#f4f6ff', rough=0.7, coat=0.1, edge='#8fa8ff', edge_power=0.7, edge_from=0.5, glow=0.2, glow_color='#dfe4ff'),
    'plaster': lambda: stuff('plaster', '#ffe9cf', rough=0.7, coat=0.0, glow=0.38, glow_color='#ffe9cf'),
    'cloth': lambda: stuff('cloth', '#ffffff', rough=0.8, coat=0.0, glow=0.35, glow_color='#dfe4ff'),
}


def empty(name='group'):
    root = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(root)
    return root
