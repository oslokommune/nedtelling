/**
 * The faces: the ways the digits 0 to 9 can be drawn. Which face a counter
 * uses is its own choice (the attribute `face`), apart from how the digits
 * move (the variant).
 *
 * A face gives a character as cells, one whole Oslo shape to a module, or
 * to a square of modules: `{ x, y, shape, turn, tone, scale, size }`.
 *
 * - `shape`: 'square', 'circle' or 'angle'; `turn` in quarter turns, as in
 *   shapes.js.
 * - `tone`: which colour of the theme the cell has. 'ink' when left out;
 *   otherwise 'ink2', 'ink3', 'sh1' to 'sh3' (shades of the ink), 'colon',
 *   'quiet' (see BEHIND), 'r0' to 'r7' for the colours of the rainbow, or
 *   't0' to 't3' for the toning from the top. toneColour() in palette.js
 *   gives the colour.
 * - `scale`: for a shape smaller than its module; 1 when left out.
 * - `size`: the modules a shape covers across and down, from x and y at
 *   its top left; 1 when left out. Only the faces drawn by hand have big
 *   shapes (compositions.js). A variant that shows one shape to a module
 *   splits them with modulesOf().
 *
 * Most faces come from one skeleton, the seven segments of a calculator
 * digit, drawn with different measures (how thick the stems and bars are,
 * how wide and tall the openings) and different rules for which shape a
 * module gets. That is what makes them differ in width, weight and
 * contrast the way typefaces do.
 *
 * Two faces are drawn by hand after Oslo Sans Medium, with shapes of three
 * sizes: «Komposisjon» and «Kuler» (compositions.js).
 *
 * One face, «Oslo Sans», has no shapes at all: `text: true`, and the
 * characters are set in the font. Variants draw it with makeText() in
 * shapes.js.
 */

/** Which of the seven segments each digit lights: a top, b top right, c bottom right, d bottom, e bottom left, f top left, g middle. */
import { composition, balls } from './compositions.js'

const SEGMENTS = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' }

/** A classic 5 × 7 dot matrix, with diagonals. */
const MATRIX = {
  0: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  1: ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  2: ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  3: ['#####', '...#.', '..#..', '...#.', '....#', '#...#', '.###.'],
  4: ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  6: ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'],
  7: ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  8: ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  9: ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
}

/**
 * The tone of what a face draws behind a digit (an unlit segment, a small
 * dot): there, but not part of the digit. Variants and the rainbow treat it
 * apart from the digit's own cells.
 */
export const BEHIND = 'quiet'

const empty = (w, h) => Array.from({ length: h }, () => Array(w).fill(false))
const fromRows = (rows) => rows.map((row) => [...row].map((ch) => ch === '#'))
/** The two openings of a measure: the same height twice, unless it names both. */
const openings = (inH) => [inH].flat().concat(inH).slice(0, 2)

/**
 * A digit on the seven-segment skeleton, as a grid of on and off.
 *
 * @param {number} digit
 * @param {object} measure
 * @param {number} measure.stem - Width of the upright strokes
 * @param {number} measure.bar - Thickness of the lying strokes
 * @param {number} measure.inW - Width of the opening between the stems
 * @param {number|number[]} measure.inH - Height of the opening between two bars, or of the upper and the lower one
 * @param {boolean} [measure.open] - Segments that don't meet at the corners, as on a calculator
 * @param {string} [segments] - The segments to light; the digit's own when left out
 */
function skeleton(digit, { stem, bar, inW, inH, open = false }, segments = SEGMENTS[digit]) {
  const [inTop, inLow] = openings(inH)
  const w = 2 * stem + inW
  const h = 3 * bar + inTop + inLow
  const grid = empty(w, h)
  const fill = (x0, x1, y0, y1) => {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) grid[y][x] = true
  }
  const mid = bar + inTop
  const low = 2 * bar + inTop + inLow
  if (digit === 1 && !open && segments === SEGMENTS[1]) {
    // A stem in the middle with a flag, rather than a bare stroke at the right
    // edge. The flag hangs one module under the top of the stem: with the flag
    // at the very top, a 1 is a 7 with a shorter bar.
    const x = Math.ceil((w - stem) / 2)
    fill(x, x + stem, 0, h)
    fill(Math.max(0, x - stem), x, 1, 1 + bar)
    return grid
  }
  // Open: a bar lies between the stems and a stem stands between the bars
  const [x0, x1] = open ? [stem, w - stem] : [0, w]
  const regions = {
    a: [x0, x1, 0, bar],
    g: [x0, x1, mid, mid + bar],
    d: [x0, x1, low, h],
    f: open ? [0, stem, bar, mid] : [0, stem, 0, mid + bar],
    b: open ? [w - stem, w, bar, mid] : [w - stem, w, 0, mid + bar],
    e: open ? [0, stem, mid + bar, low] : [0, stem, mid, h],
    c: open ? [w - stem, w, mid + bar, low] : [w - stem, w, mid, h],
  }
  for (const segment of segments) fill(...regions[segment])
  return grid
}

const at = (grid, x, y) => Boolean(grid[y]?.[x])
const each = (grid, fn) => grid.flatMap((row, y) => row.flatMap((on, x) => (on ? [fn(x, y)] : [])))

// The rules: from a grid of on and off to shapes.

const squares = (grid) => each(grid, (x, y) => ({ x, y, shape: 'square' }))
const circles = (grid) => each(grid, (x, y) => ({ x, y, shape: 'circle' }))

/**
 * Outer corners that stay square, by digit: the top left of a 5. With an
 * angle there, the 5 is rounded at both ends and reads as an S.
 */
const SQUARE_CORNERS = { 5: ['0,0'] }

/** Squares, with an angle where the outline turns an outer corner: the corner's quarter is the one left out. */
function chamfered(grid, digit) {
  return each(grid, (x, y) => {
    if (SQUARE_CORNERS[digit]?.includes(`${x},${y}`)) return { x, y, shape: 'square' }
    const up = at(grid, x, y - 1), down = at(grid, x, y + 1), left = at(grid, x - 1, y), right = at(grid, x + 1, y)
    const corners = [!up && !right && down && left, !down && !right && up && left, !down && !left && up && right, !up && !left && down && right]
    const turn = corners.indexOf(true)
    // A stroke's end has two outer corners; it stays a square
    return corners.filter(Boolean).length === 1 ? { x, y, shape: 'angle', turn } : { x, y, shape: 'square' }
  })
}

/** Squares for the strokes and a circle wherever a stroke turns or two strokes meet, like rods and joints. */
function jointed(grid) {
  return each(grid, (x, y) => {
    const upright = at(grid, x, y - 1) || at(grid, x, y + 1)
    const lying = at(grid, x - 1, y) || at(grid, x + 1, y)
    return { x, y, shape: upright && lying ? 'circle' : 'square' }
  })
}

/** The digit cut out of a block: every module around it holds a square, the digit itself is air. */
function punched(grid) {
  const cells = []
  for (let y = -1; y <= grid.length; y++) for (let x = -1; x <= grid[0].length; x++) if (!at(grid, x, y)) cells.push({ x: x + 1, y: y + 1, shape: 'square' })
  return cells
}

/** Every module of the box holds a circle: a whole one where the digit is, a small one where it is not. */
function halftone(grid) {
  return grid.flatMap((row, y) => row.map((on, x) => (on ? { x, y, shape: 'circle' } : { x, y, shape: 'circle', scale: 0.45, tone: BEHIND })))
}

/** How many of the four neighbours of a module are on. */
const neighbours = (grid, x, y) => [at(grid, x, y - 1), at(grid, x + 1, y), at(grid, x, y + 1), at(grid, x - 1, y)].filter(Boolean).length

/**
 * All three shapes, each with a job and a colour: an angle turns every
 * outer corner, a circle sits where three strokes meet, and squares are the
 * strokes between.
 */
function trio(grid, digit) {
  return chamfered(grid, digit).map((cell) => {
    if (cell.shape === 'angle') return { ...cell, tone: 'ink2' }
    return neighbours(grid, cell.x, cell.y) >= 3 ? { ...cell, shape: 'circle', tone: 'ink3' } : cell
  })
}

/** Any shape in any colour, the same every time: thrown like confetti, but along the digit's strokes. */
function confetti(grid, digit) {
  // The main colour twice: it carries the digit, the other two give it life
  const tones = ['ink', 'ink2', 'ink', 'ink3']
  return each(grid, (x, y) => {
    // A small hash of the place, so a digit always gets the same throw
    const n = Math.abs(Math.sin(digit * 7.31 + x * 12.9898 + y * 78.233) * 43758.5453) % 1
    const k = Math.floor(n * 1000)
    const shape = k % 10 < 4 ? 'square' : k % 10 < 7 ? 'circle' : 'angle'
    return { x, y, shape, turn: Math.floor(k / 10) % 4, tone: tones[Math.floor(k / 40) % 4] }
  })
}

/** Lying strokes in one colour and standing strokes in another, so the digit shows what it is made of. */
function woven(digit, measure) {
  if (digit === 1) return squares(skeleton(1, measure)).map((cell) => ({ ...cell, tone: cell.x < Math.ceil((measure.stem + measure.inW) / 2) ? 'ink' : 'ink2' }))
  const pick = (letters) => [...SEGMENTS[digit]].filter((segment) => letters.includes(segment)).join('')
  const bars = skeleton(digit, measure, pick('adg'))
  const stems = squares(skeleton(digit, measure, pick('bcef'))).filter((cell) => !at(bars, cell.x, cell.y))
  return [...stems.map((cell) => ({ ...cell, tone: 'ink2' })), ...squares(bars)]
}

/** A digit's lit segments, over all seven in a quiet shade. */
function ghosted(digit, measure, rule) {
  const lit = skeleton(digit, measure)
  return [...rule(skeleton(8, measure)).filter((cell) => !at(lit, cell.x, cell.y)).map((cell) => ({ ...cell, tone: BEHIND })), ...rule(lit)]
}

const THIN = { stem: 1, bar: 1, inW: 1, inH: 1 }
const TALL = { stem: 1, bar: 1, inW: 1, inH: 2 }
const WIDE = { stem: 1, bar: 1, inW: 3, inH: 1 }
const BOLD = { stem: 2, bar: 2, inW: 1, inH: 1 }
const STEMS = { stem: 2, bar: 1, inW: 1, inH: 2 }
const BARS = { stem: 1, bar: 2, inW: 2, inH: 1 }
const ROOMY = { stem: 1, bar: 1, inW: 2, inH: 2 }
const LCD = { stem: 1, bar: 1, inW: 2, inH: 2, open: true }

const size = (m) => ({ w: 2 * m.stem + m.inW, h: 3 * m.bar + openings(m.inH).reduce((a, b) => a + b) })

/**
 * Each face: `id` (the value of the attribute), `title` and `how` (shown to
 * people, in Norwegian), `w` and `h` (the modules a digit takes) and
 * `digit(d)`, which gives the cells of a digit. Where the usual will not do:
 * `dot` (the shape of the colon's two dots; a square when left out),
 * `colonW` (the modules the colon takes across: 2 where its dots are two
 * modules wide, 1 when left out), `dotRows` (the top rows of its two dots,
 * where the usual will not do), `gap` (air between two digits) and
 * `sepGap` (air beside the colon). A face in plain type has `text: true`
 * and `fontSize` (in modules) in place of `digit`.
 */
const DEFINITIONS = [
  { id: 'block', title: 'Blokk', how: 'Bare kvadrater, tre moduler bredt og fem høyt. Det enkleste som går an.', ...size(THIN), digit: (d) => squares(skeleton(d, THIN)) },
  { id: 'steps', title: 'Trapp', how: 'Som Blokk, men vinkler i ytterhjørnene tar brodden av det.', ...size(THIN), digit: (d) => chamfered(skeleton(d, THIN), d) },
  { id: 'beads', title: 'Perler', how: 'Bare sirkler, som perler på et brett.', ...size(THIN), dot: 'circle', digit: (d) => circles(skeleton(d, THIN)) },
  { id: 'joints', title: 'Ledd', how: 'Kvadrater er stenger, og en sirkel står i hvert hjørne og kryss, som i et byggesett.', ...size(THIN), dot: 'circle', digit: (d) => jointed(skeleton(d, THIN)) },
  { id: 'tall', title: 'Høy', how: 'Smal og høy: tre moduler bredt og sju høyt.', ...size(TALL), digit: (d) => chamfered(skeleton(d, TALL), d) },
  { id: 'wide', title: 'Bred', how: 'Lav og bred: fem moduler bredt og fem høyt.', ...size(WIDE), digit: (d) => chamfered(skeleton(d, WIDE), d) },
  { id: 'bold', title: 'Fet', how: 'To moduler tykke streker og små åpninger, med vinkler i ytterhjørnene.', ...size(BOLD), colonW: 2, digit: (d) => chamfered(skeleton(d, BOLD), d) },
  { id: 'posts', title: 'Stolper', how: 'Tykke stående streker og tynne liggende.', ...size(STEMS), colonW: 2, digit: (d) => squares(skeleton(d, STEMS)) },
  { id: 'beams', title: 'Bjelker', how: 'Omvendt: tynne stående streker og tykke liggende.', ...size(BARS), digit: (d) => squares(skeleton(d, BARS)) },
  { id: 'segment', title: 'Segment', how: 'Kalkulatorsifre: sju segmenter som ikke møtes i hjørnene. De slukkede ligger i en rolig nyanse.', ...size(LCD), digit: (d) => ghosted(d, LCD, squares) },
  { id: 'tubes', title: 'Lysrør', how: 'De samme sju segmentene, bygget av sirkler.', ...size(LCD), dot: 'circle', digit: (d) => ghosted(d, LCD, circles) },
  { id: 'board', title: 'Lystavle', how: 'Fem ganger sju kvadrater, med skrå streker, som på en gammel lystavle.', w: 5, h: 7, digit: (d) => squares(fromRows(MATRIX[d])) },
  { id: 'dots', title: 'Prikk', how: 'Den samme tavla med sirkler.', w: 5, h: 7, dot: 'circle', digit: (d) => circles(fromRows(MATRIX[d])) },
  { id: 'punched', title: 'Stanset', how: 'Sifferet er luften: det er stanset ut av en blokk med kvadrater.', w: 5, h: 7, gap: 1, digit: (d) => punched(skeleton(d, THIN)) },
  { id: 'halftone', title: 'Halvtone', how: 'Hele ruten er fylt med sirkler: store der sifferet er, små der det ikke er.', ...size(THIN), dot: 'circle', digit: (d) => halftone(skeleton(d, THIN)) },
  { id: 'weave', title: 'Vev', how: 'Liggende streker i én farge og stående i en annen, så sifferet viser hva det er satt sammen av.', ...size(BOLD), colonW: 2, digit: (d) => woven(d, BOLD) },
  { id: 'trio', title: 'Trio', how: 'Alle tre formene, hver med sin jobb og sin farge: vinkelen tar hjørnene, sirkelen står der tre streker møtes, og kvadratene er strekene imellom.', ...size(ROOMY), dot: 'circle', digit: (d) => trio(skeleton(d, ROOMY), d) },
  // Drawn by hand after Oslo Sans Medium (compositions.js), in shapes of three sizes and shades of the ink
  { id: 'composition', title: 'Komposisjon', how: 'Tegnet for hånd etter Oslo Sans halvfet, av former i tre størrelser og nyanser av sifferfargen. Hvert ytre hjørne har sin egen løsning, og strekene har rytme av små former.', w: 10, h: 14, colonW: 2, dotRows: [4, 8], digit: composition },
  { id: 'balls', title: 'Kuler', how: 'Som Komposisjon, men med store kuler i hjørnene øverst og nederst, som buler inn i åpningene.', w: 10, h: 14, colonW: 2, dotRows: [4, 8], digit: balls },
  { id: 'confetti', title: 'Konfetti', how: 'Tilfeldige former i tilfeldige farger, kastet langs strekene i sifferet. Samme kast hver gang.', ...size(THIN), dot: 'circle', digit: (d) => confetti(skeleton(d, THIN), d) },
  // Oslo Sans: a digit is 0.64 em wide and 0.75 em tall, so at 6.25
  // modules it fills a box of four by five. No gap between two digits: the
  // type has its own air on each side of a digit, as when it is set as text.
  // The colon has a box three modules wide, which holds its dots in bold
  // with the air the type gives them, and no gap beside it
  { id: 'oslo-sans', title: 'Oslo Sans', how: 'Den kjedelige: ingen former, bare sifrene satt rett i Oslo Sans.', w: 4, h: 5, gap: 0, colonW: 3, sepGap: 0, text: true, fontSize: 6.25 },
]

export const DEFAULT_FACE = 'steps'

function makeFace(definition) {
  const { digit, dot = 'square', dotRows, ...face } = definition
  const cache = new Map()
  // Two dots, as far from the middle as each other
  const high = Math.floor((face.h - 1) / 3)
  // Beside strokes two modules thick, a dot of one module is puny: there
  // the dots are two modules across (one shape, twice the size, in the
  // middle of its four modules)
  const rows = dotRows ?? (face.colonW === 2 ? [1, face.h - 3] : [high, face.h - 1 - high])
  const colon = rows.map((y) => (face.colonW === 2
    ? { x: 0.5, y: y + 0.5, shape: dot, turn: 0, scale: 2, tone: 'colon' }
    : { x: 0, y, shape: dot, turn: 0, tone: 'colon' }))
  return {
    ...face,
    /** Air between two digits, in modules: more for the faces with many small modules. */
    gap: face.gap ?? Math.max(1, Math.round(face.w / 3)),
    /**
     * The cells of a character: a digit, or ':' (`colonW` modules wide). For a
     * face in plain type there are none.
     *
     * @param {number|string} char
     * @returns {{x: number, y: number, shape: string, turn: number, tone: string, scale: number, size: number}[]}
     */
    glyph(char) {
      if (face.text) return []
      if (!cache.has(char)) {
        // Anything but a digit or the colon is blank
        const cells = char === ':' ? colon : /^\d$/.test(String(char)) ? digit(Number(char)) : []
        cache.set(char, cells.map((cell) => ({ turn: 0, tone: 'ink', scale: 1, size: 1, ...cell })))
      }
      return cache.get(char)
    },
  }
}

/** All the faces, in the order they are offered. */
export const FACES = DEFINITIONS.map(makeFace)

export const faceOf = (id) => FACES.find((face) => face.id === id)

/**
 * Which colour each row of a digit gets in the rainbow, from the top (the
 * numbers are places in RAINBOW in palette.js). The colours are the same
 * whatever the height; how many of them there are goes by the rows:
 *
 * - seven: the rainbow (red, orange, yellow, green, blue, indigo, violet);
 * - eight: the same, with turquoise between green and blue, where it is in
 *   the rainbow, rather than one colour twice;
 * - six: without indigo, which is the rainbow flag;
 * - five: without orange too (red, yellow, green, blue, violet).
 *
 * A face with more rows than eight gets the eight with some of them twice.
 * A face in plain type has no rows: it always gets the seven, as stripes
 * (makeText() in shapes.js).
 */
export function rainbowRows(h) {
  const eight = [0, 1, 2, 3, 7, 4, 5, 6]
  if (h >= 8) return Array.from({ length: h }, (_, y) => eight[Math.floor((y * 8) / h)])
  if (h === 7) return [0, 1, 2, 3, 4, 5, 6]
  if (h === 6) return [0, 1, 2, 3, 4, 6]
  return [0, 2, 3, 4, 6].slice(0, Math.max(1, h))
}

/** The row a cell is coloured by, in a face coloured row by row: the row through its middle. */
const rowOf = (face, cell) => Math.min(face.h - 1, Math.max(0, Math.floor(cell.y + (cell.size - 1) / 2)))

const inRainbow = new Map()

/**
 * A face in the colours of the rainbow: the same digits, with every row in
 * its colour (tones 'r0' to 'r7'). What a face draws behind a digit, and
 * the colon, keep their colours. A face in plain type is striped the same
 * way by makeText() in shapes.js.
 */
export function rainbowOf(face) {
  if (!inRainbow.has(face.id)) {
    const rows = rainbowRows(face.h)
    const cache = new Map()
    inRainbow.set(face.id, {
      ...face,
      id: face.id + '+rainbow',
      rainbow: true,
      glyph(char) {
        if (char === ':') return face.glyph(char)
        if (!cache.has(char)) {
          cache.set(char, face.glyph(char).map((cell) => (cell.tone === BEHIND ? cell : { ...cell, tone: 'r' + rows[rowOf(face, cell)] })))
        }
        return cache.get(char)
      },
    })
  }
  return inRainbow.get(face.id)
}

/** Which of the four colours of the toning each fifth of a digit gets, from the top: the strongest at the top, the middle wider. */
const TONING_BANDS = [0, 1, 1, 2, 3]

const toned = new Map()

/**
 * A face toned from the top: the same digits, every shape in one of the
 * theme's four colours of `toning` (tones 't0' to 't3'), by the fifth of
 * the digit its middle is in. What a face draws behind a digit, and the
 * colon, keep their colours. A face in plain type is striped the same way
 * by makeText() in shapes.js.
 */
export function tonedOf(face) {
  if (!toned.has(face.id)) {
    const cache = new Map()
    toned.set(face.id, {
      ...face,
      id: face.id + '+toning',
      toning: true,
      glyph(char) {
        if (char === ':') return face.glyph(char)
        if (!cache.has(char)) {
          const bandOf = (cell) => TONING_BANDS[Math.min(4, Math.max(0, Math.floor(((cell.y + cell.size / 2) / face.h) * 5)))]
          cache.set(char, face.glyph(char).map((cell) => (cell.tone === BEHIND ? cell : { ...cell, tone: 't' + bandOf(cell) })))
        }
        return cache.get(char)
      },
    })
  }
  return toned.get(face.id)
}

/**
 * The room a face's digits need in the layout (see DEFAULT_SPEC in
 * layout.js). A variant that puts something round the digit adds to this.
 */
export function faceSpec(face) {
  return {
    // Air on each side of the colon, and between thousands, also where the digits of a group stand close
    digitW: face.w, digitH: face.h, gap: face.gap, sepW: face.colonW || 1, sepGap: face.sepGap ?? Math.max(1, face.gap), gapW: Math.max(1, face.gap),
    margin: 1, labelH: Math.max(2, Math.ceil(face.h * 0.3)),
  }
}

/** A cell's look, apart from its colour: two cells with the same key are drawn alike. */
export const cellKey = (cell) => [cell.shape, ((cell.turn % 4) + 4) % 4, cell.tone, cell.scale, cell.size].join(' ')

/** Which module a big angle lacks, by its turn, from its top left: the quarter left out. */
const LACKS = [[1, 0], [1, 1], [0, 1], [0, 0]]

/**
 * A cell as cells of one module each, for a variant that shows one shape to
 * a module (Matrise): a big square is squares, a big angle is squares with
 * its quarter left out, and a big circle is squares with small angles round
 * its edge, cut the way the circle turns (four of them in a circle of two,
 * an octagon in one of four). A cell of one module is itself.
 */
export function modulesOf(cell) {
  const s = cell.size || 1
  if (s === 1) return [cell]
  const out = []
  const half = s / 2
  for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
    const part = { ...cell, x: cell.x + i, y: cell.y + j, size: 1, shape: 'square', turn: 0 }
    if (cell.shape === 'angle') {
      const [lx, ly] = LACKS[((cell.turn % 4) + 4) % 4]
      if (Math.floor(i / half) === lx && Math.floor(j / half) === ly) continue
    } else if (cell.shape === 'circle') {
      // A module whose middle is outside the circle is left out; one whose far corner is outside it is on the edge
      const dx = Math.abs(i + 0.5 - half), dy = Math.abs(j + 0.5 - half)
      if (Math.hypot(dx, dy) > half) continue
      if (Math.hypot(dx + 0.5, dy + 0.5) > half + 0.01) {
        // On the edge: an angle that lacks the quarter that points away from the middle
        const right = i + 0.5 > half, down = j + 0.5 > half
        part.shape = 'angle'
        part.turn = right ? (down ? 1 : 0) : down ? 2 : 3
      }
    }
    out.push(part)
  }
  return out
}

/**
 * The two digits of a face that are easiest to mix up: the pair with the
 * fewest modules that differ, counted against all the modules either of
 * them uses. What lies behind a digit (BEHIND) doesn't count.
 *
 * @returns {{a: number, b: number, differ: number, of: number}|null}
 */
export function closestPair(face) {
  if (face.text) return null
  const keys = (digit) => new Set(face.glyph(digit).filter((cell) => cell.tone !== BEHIND).flatMap(modulesOf).map((cell) => [cell.x, cell.y, cell.shape, cell.turn].join()))
  const all = Array.from({ length: 10 }, (_, digit) => keys(digit))
  let closest = null
  for (let a = 0; a < 10; a++) for (let b = a + 1; b < 10; b++) {
    const union = new Set([...all[a], ...all[b]])
    const differ = [...union].filter((key) => all[a].has(key) !== all[b].has(key)).length
    if (!closest || differ / union.size < closest.differ / closest.of) closest = { a, b, differ, of: union.size }
  }
  return closest
}
