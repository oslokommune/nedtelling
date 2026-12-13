/**
 * The three Oslo shapes: the square, the circle and the angle (a square
 * without one of its quarters). The design manual has them on the grid
 * (designmanual.oslo.kommune.no/osloformer). On top of that this repo has
 * rules of its own, stricter than the manual's, which every variant follows:
 *
 * - A shape fills one whole module of the grid, edge to edge with its
 *   neighbours, and is never cut where it rests.
 * - Shapes may move, scale and turn. They get no shadows, gradients,
 *   outlines or blur.
 * - A movement is finished: all the way in, all the way out, never left
 *   as half a shape.
 *
 * A tile is two elements. The outer one (`.t`) puts it in its module. The
 * inner one (`<i>`) is the shape itself, and is what a variant scales,
 * turns and moves, with the CSS properties `scale`, `rotate` and
 * `translate` (each on its own, so they can run at the same time).
 */

/** The weight of Oslo Sans in a face of plain type: bold. Its digits are as wide and as tall as in the lighter weights. */
export const TYPE_WEIGHT = 700

/** How long a dot of the colon takes to go from square to circle, or back. Short: the change is the point, this only softens it. */
export const PULSE_MS = 150

/** The toning's stripes over a digit in plain type, as shares of its height: the colour, from and to (TONING_BANDS in faces.js). */
export const TONING_STOPS = [[0, 0, 0.2], [1, 0.2, 0.6], [2, 0.6, 0.8], [3, 0.8, 1]]

/** Styles for tiles; the counter adds them to its shadow root. */
export const SHAPES_CSS = `
.t {
  position: absolute;
  left: calc(var(--x) * var(--m));
  top: calc(var(--y) * var(--m));
  width: calc(var(--w, 1) * var(--m));
  height: calc(var(--w, 1) * var(--m));
}
.t > i {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--c);
  rotate: calc(var(--turn, 0) * 90deg);
  scale: var(--s, 1);
}
.t > i[data-shape="circle"] { border-radius: 50%; }
/* The colon's pulse (pulseTile): a dot goes calmly between square and circle */
.t.pulse > i { transition: border-radius ${PULSE_MS}ms ease-in-out; }
.t > i[data-shape="angle"] { clip-path: polygon(0 0, 50% 0, 50% 50%, 100% 50%, 100% 100%, 0 100%); }
/* A character of a face in plain type (makeText), in the box a digit has. */
.gt {
  position: absolute;
  left: calc(var(--x) * var(--m));
  top: calc(var(--y) * var(--m));
  width: calc(var(--gw) * var(--m));
  height: calc(var(--gh) * var(--m));
}
.gt > i {
  position: absolute;
  /* Three times the box, so a character wider than it is still centred */
  left: -100%;
  width: 300%;
  top: calc(var(--gt) * var(--m));
  font: normal ${TYPE_WEIGHT} calc(var(--gf) * var(--m)) / 1 "Oslo Sans", system-ui, sans-serif;
  font-variant-numeric: tabular-nums;
  text-align: center;
  white-space: nowrap;
  color: var(--c);
}
/* Plain type in the colours of the rainbow, or toned from the top: stripes over the height of a digit (0.75 em, from 0.10 em under the top of its line) */
.gt > i.rb {
  background: linear-gradient(${[0, 1, 2, 3, 4, 5, 6].map((n) => `var(--r${n}) ${(0.1 + (n * 0.75) / 7).toFixed(4)}em ${(0.1 + ((n + 1) * 0.75) / 7).toFixed(4)}em`).join(', ')});
  -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
}
.gt > i.tn {
  background: linear-gradient(${TONING_STOPS.map(([n, from, to]) => `var(--t${n}) ${(0.1 + from * 0.75).toFixed(4)}em ${(0.1 + to * 0.75).toFixed(4)}em`).join(', ')});
  -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
}
`

export const SHAPES = ['square', 'circle', 'angle']

/**
 * Makes a tile. `look` is `{ shape, colour, turn, size }`:
 * - `shape`: 'square', 'circle' or 'angle'.
 * - `turn`: quarter turns clockwise. An angle with turn 0 lacks its top
 *   right quarter, 1 its bottom right, 2 its bottom left, 3 its top left.
 * - `size`: modules across; 1 when left out.
 * - `scale`: for a shape smaller than its module; 1 when left out. It is
 *   the CSS variable `--s`, so an animation of `scale` should end at
 *   `var(--s, 1)`, not at 1.
 *
 * @returns {{el: HTMLElement, shape: HTMLElement, x: number, y: number, look: object}}
 */
export function makeTile(x, y, look) {
  const el = document.createElement('div')
  el.className = 't'
  const shape = document.createElement('i')
  el.append(shape)
  const tile = { el, shape, x, y, look: {} }
  moveTile(tile, x, y)
  dressTile(tile, look)
  return tile
}

/** Puts a tile in another module. */
export function moveTile(tile, x, y) {
  tile.x = x
  tile.y = y
  tile.el.style.setProperty('--x', x)
  tile.el.style.setProperty('--y', y)
}

/** Gives a tile a new look; what `look` leaves out stays as it was. */
export function dressTile(tile, look) {
  tile.look = { ...tile.look, ...look }
  const { shape = 'square', colour, turn = 0, size = 1, scale = 1 } = tile.look
  tile.shape.dataset.shape = shape
  tile.shape.style.setProperty('--c', colour)
  tile.shape.style.setProperty('--turn', turn)
  if (scale !== 1) tile.shape.style.setProperty('--s', scale)
  else tile.shape.style.removeProperty('--s')
  if (size !== 1) tile.el.style.setProperty('--w', size)
  else tile.el.style.removeProperty('--w')
}

/**
 * The colon's pulse, the same in every variant that draws its dots as
 * tiles: on every other beat a dot is the shape its face gives it, on the
 * beats between the other of square and circle, and it goes from one to
 * the other without haste. Nothing jumps, turns or blinks.
 */
export function pulseTile(tile, beat) {
  tile.rest ??= tile.look.shape
  tile.el.classList.add('pulse')
  const other = tile.rest === 'circle' ? 'square' : 'circle'
  tile.shape.dataset.shape = beat % 2 ? other : tile.rest
}

export const pick = (list) => list[Math.floor(Math.random() * list.length)]

const FONT = `${TYPE_WEIGHT} 100px "Oslo Sans"`
const inkCentres = new Map()

/**
 * How far below the top of its line the middle of a character is, in em:
 * the point it turns and scales about. For a digit that is the middle of
 * the digit, but a colon stands lower, and turned about any other point it
 * would hop.
 */
function inkCentre(char) {
  if (inkCentres.has(char)) return inkCentres.get(char)
  // The middle of a digit, until the character itself can be measured
  let centre = 0.85 - 0.75 / 2
  try {
    const context = document.createElement('canvas').getContext('2d')
    context.font = FONT
    const box = context.measureText(char)
    centre = 0.85 - (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 200
    // Kept only when it was Oslo Sans that was measured, not a font standing in for it
    if (document.fonts.check(FONT)) inkCentres.set(char, centre)
  } catch {
    // No canvas: the middle of a digit will do
  }
  return centre
}

/**
 * A character of a face in plain type (`face.text`), in the box a digit
 * has: `face.w` by `face.h` modules. Oslo Sans has its baseline 0.85 em
 * below the top of a line of height 1, and its digits are 0.75 em tall;
 * the character is placed so the digit stands in the middle of the box.
 *
 * @returns {{el: HTMLElement, shape: HTMLElement, x: number, y: number, char: string}}
 *   `shape` is the element to move and scale, as for a tile
 */
export function makeText(face, x, y, char, colour) {
  const el = document.createElement('div')
  el.className = 'gt'
  const shape = document.createElement('i')
  el.append(shape)
  el.style.setProperty('--x', x)
  el.style.setProperty('--y', y)
  el.style.setProperty('--gw', face.w)
  el.style.setProperty('--gh', face.h)
  el.style.setProperty('--gf', face.fontSize)
  el.style.setProperty('--gt', (face.h + 0.75 * face.fontSize) / 2 - 0.85 * face.fontSize)
  shape.style.setProperty('--c', colour)
  // A digit of a face in the rainbow's colours, or toned, is striped; its colon is not
  if (face.rainbow && char !== ':') shape.classList.add('rb')
  else if (face.toning && char !== ':') shape.classList.add('tn')
  shape.style.transformOrigin = `50% ${inkCentre(char).toFixed(3)}em`
  shape.textContent = char
  return { el, shape, x, y, char }
}
