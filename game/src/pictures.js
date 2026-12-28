// The modelled pictures (art/*.webp, made by the scripts in art/) and how they are put on the screen.
const pictures = new Map();
let frames = {};

/** Loads every picture in the list; `say(share)` hears how far along it is. */
export async function loadPictures(folder = './art/', say = () => {}) {
  frames = await (await fetch(`${folder}frames.json`)).json();
  const names = Object.keys(frames);
  let done = 0;
  await Promise.all(names.map(async (name) => {
    const image = new Image();
    image.src = `${folder}${name}.webp`;
    await image.decode();
    pictures.set(name, await createImageBitmap(image));
    done += 1;
    say(done / names.length);
  }));
}

export const hasPicture = (name) => pictures.has(name);
export const pictureOf = (name) => pictures.get(name);
export const frameOf = (name) => frames[name];

/** Puts a picture with its own origin at (x, y). */
export function put(pen, name, x = 0, y = 0, turn = 0, wide = 1, tall = wide) {
  const image = pictures.get(name);
  if (!image) return;
  const [left, top, width, height] = frames[name];
  pen.save();
  pen.translate(x, y);
  if (turn) pen.rotate(turn);
  if (wide !== 1 || tall !== 1) pen.scale(wide, tall);
  pen.drawImage(image, left, top, width, height);
  pen.restore();
}
