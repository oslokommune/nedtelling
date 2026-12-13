/**
 * Two faces drawn by hand after Oslo Sans Medium (halvfet), rather than from
 * the seven segments: «Komposisjon» and «Kuler» in faces.js. A digit is ten
 * modules by fourteen, with strokes two modules thick, and its shapes come
 * in three sizes: one module, two by two and four by four (`size` in a
 * cell; x and y are its top left module). Big shapes stand on the grid of
 * the small ones, and none lies over another, except a small circle in the
 * quarter a big angle lacks.
 *
 * Every shape has a job: big squares are the straight strokes, big angles
 * in pairs the slanting ones and a stroke's end cut slanting, small angles
 * round the corners of a hole, big circles stand where two bowls meet and
 * now and then at a stroke's end, and the outer curves turn over four by
 * four modules, each corner in a style of its own. Now and then a big
 * square in a stroke is four small shapes instead, so the strokes have a
 * rhythm. The exceptions are the life of it; the outline of Oslo Sans is
 * followed where it can be without losing them.
 *
 * Each cell gets a shade of the digits' colour by its place: 'ink' most
 * often, and 'sh1' to 'sh3' (`theme.shades` in palette.js). A place keeps
 * its shade whichever digit it is in.
 *
 * A digit is first drawn as art, one character to a module:
 *   ■ square   ● circle   angles by the quarter they lack:
 *   ▙ top right   ▛ bottom right   ▜ bottom left   ▟ top left
 *   + the rest of a bigger shape: a shape followed by one '+' is two
 *     modules across (and the row below holds '++' under it), by three four
 *   . nothing
 *   ◜ ◝ ◞ ◟ an outer curve, the corner of it (see withSoftCorners)
 */

const SHAPE = { '■': ['square', 0], '●': ['circle', 0], '▙': ['angle', 0], '▛': ['angle', 1], '▜': ['angle', 2], '▟': ['angle', 3] }

/** Cells from fine art: `{ x, y, size, shape, turn }`, x and y the top left module. */
function fromArt(rows) {
  const cells = []
  // Modules a bigger shape from a row above already holds: their '+' is not this shape's
  const held = new Set()
  rows.forEach((row, y) => {
    const chars = [...row]
    chars.forEach((ch, x) => {
      if (!SHAPE[ch]) return
      let size = 1
      while (chars[x + size] === '+' && !held.has(`${x + size},${y}`)) size++
      for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) held.add(`${x + i},${y + j}`)
      const [shape, turn] = SHAPE[ch]
      cells.push({ x, y, size, shape, turn })
    })
  })
  return cells
}

// ---------------------------------------------------------------------------
// «Halvfet»: drawn by hand after Oslo Sans Medium, ten by fourteen, strokes
// two modules thick. Every shape has a job:
//   big squares     the straight strokes
//   ◜ ◝ ◞ ◟ (+)     an outer curve, drawn by withSoftCorners() over four by four
//   small angles    an inner curve, in the corner of the hole
//   big angles      the slanting strokes, in pairs
//   big circles     where two bowls meet (3, 6, 8, 9)
//   big angles      also the end of a stroke, cut slanting as in Oslo Sans;
//                   a stroke that ends straight ends in a square
//   big circles     now and then the end of a stroke too (4, 5, 6, 7, 9),
//                   so not every end is the same

const HALVFET = {
  0: ['◜+■+■+■+◝+', '++++++++++', '■+▛....▜■+', '++......++', '■+......■+', '++......++', '■+......■+', '++......++', '■+......■+', '++......++', '■+......■+', '++▙....▟++', '◟+■+■+■+◞+', '++++++++++'],
  1: ['..▟+■+....', '..++++....', '▟+▛+■+....', '++++++....', '....■+....', '....++....', '....■+....', '....++....', '....■+....', '....++....', '....■+....', '....++....', '.■■+■+■+■.', '.■++++++■.'],
  2: ['◜+■+■+■+◝+', '++++++++++', '▜+.....▜■+', '++......++', '........■+', '........++', '......▟+▛+', '......++++', '....▟+▛+..', '....++++..', '..▟+▛+....', '..++++....', '■+■+■+■+■+', '++++++++++'],
  3: ['◜+■+■+■+◝+', '++++++++++', '▜+.....▜■+', '++......++', '........■+', '.......▟++', '....■+■+●+', '....++++++', '.......▜■+', '........++', '▟+......■+', '++.....▟++', '◟+■+■+■+◞+', '++++++++++'],
  4: ['....●+....', '....++....', '..▟+▛+....', '..++++....', '..■+..▟+..', '..++..++..', '▟+▛+..■+..', '++++..++..', '■+....■+..', '++....++..', '■+■+■+■+■+', '++++++++++', '......●+..', '......++..'],
  5: ['■+■+■+■+●+', '++++++++++', '■+........', '++........', '■+........', '++........', '■+■+■+■+◝+', '++++++++++', '.......▜■+', '........++', '▟+......■+', '++.....▟++', '◟+■+■+■+◞+', '++++++++++'],
  6: ['◜+■+■+■+●+', '++++++++++', '■+▛.......', '++........', '■+........', '++........', '●+■+■+■+◝+', '++++++++++', '■+▛....▜■+', '++......++', '■+......■+', '++▙....▟++', '◟+■+■+■+◞+', '++++++++++'],
  7: ['■+■+■+■+■+', '++++++++++', '■+....▟+▛+', '++....++++', '......■+..', '......++..', '....▟+▛+..', '....++++..', '....■+....', '....++....', '..▟+▛+....', '..++++....', '..●+......', '..++......'],
  8: ['◜+■+■+■+◝+', '++++++++++', '■+▛....▜■+', '++......++', '■+......■+', '++▙....▟++', '●+■+■+■+●+', '++++++++++', '■+▛....▜■+', '++......++', '■+......■+', '++▙....▟++', '◟+■+■+■+◞+', '++++++++++'],
  9: ['◜+■+■+■+◝+', '++++++++++', '■+▛....▜■+', '++......++', '■+......■+', '++▙....▟++', '◟+■+■+■+●+', '++++++++++', '........■+', '........++', '........■+', '.......▟++', '●+■+■+■+◞+', '++++++++++'],
}

/**
 * «Halvfet», more even in thickness, for the faces with wide corners. Where
 * two bowls meet there are no curves in the corners of the holes (they made
 * the joint twice as thick as a stroke) and the flag of 1 is lighter. 2, 4,
 * 5, 6, 8 and 9 are drawn again, closer to Oslo Sans.
 */
const EVEN = Object.fromEntries(Object.entries(HALVFET).map(([d, rows]) => [d, [...rows]]))
function redraw(d, changes) {
  for (const [x, y, ch] of changes) { const row = [...EVEN[d][y]]; row[x] = ch; EVEN[d][y] = row.join('') }
}
redraw(1, [[2, 2, '■'], [3, 2, '.'], [2, 3, '▛'], [3, 3, '.']])
// The ends of 3 and 5 (and 2, below) cut by a small angle, not a big one, so they keep the stroke's thickness out to the end
redraw(3, [[0, 2, '■'], [1, 2, '■'], [0, 3, '▜'], [1, 3, '■']])
// 2 and 3: a small circle inside the curve, beside the end, to round it off
redraw(3, [[2, 2, '●']])
for (const d of [3, 5]) redraw(d, [[0, 10, '▟'], [1, 10, '■'], [0, 11, '■'], [1, 11, '■']])
// 2: the slanting stroke starts higher and stands further left, a module across for every module down, as in Oslo
// Sans; it meets the foot in a big circle, and the end at the top is cut by a small angle, with a small circle inside
EVEN[2] = ['◜+■+■+■+◝+', '++++++++++', '■■●....▜■+', '▜■......++', '......▟+▛+', '......++++', '....▟+▛+..', '....++++..', '..▟+▛+....', '..++++....', '●+▛+......', '++++......', '■+■+■+■+■+', '++++++++++']
// 4: the bar a module higher, where Oslo Sans has it; small shapes take the single rows above and below it
EVEN[4] = ['....●+....', '....++....', '..▟+▛+....', '..++++....', '..■+..▟+..', '..++..++..', '▟+▛+..■+..', '++++..++..', '▟■....■■..', '■+■+■+■+■+', '++++++++++', '......■■..', '......●+..', '......++..']
// 5 and 6 drawn again, closer to Oslo Sans: their bowls start a module higher and rise in a soft shoulder, the stem
// of 5 stands a module in, and the top of 6 bends down into its little flick.
// Some big shapes stand a module off the grid of two here: still on the grid of the small ones
EVEN[5] = ['.■+■+■+●+.', '.++++++++.', '.■+.......', '.++.......', '.■+.......', '.++▟■+■+▙.', '.▜+■++++■+', '.++▛....++', '........■+', '........++', '▟■......■+', '■■.....▟++', '◟+■+■+■+◞+', '++++++++++']
EVEN[6] = ['◜+■+■+■+▙+', '++++++++++', '■+▛.....■■', '++......■▛', '■+........', '++..▟■+▙..', '●+▟■■++■▙+', '++■▛...▜++', '■+......■+', '++......++', '■+......■+', '++▙....▟++', '◟+■+■+■+◞+', '++++++++++']
redraw(3, [[7, 5, '.'], [7, 8, '.']])
// 8: the upper bowl a module in on each side, narrower than the lower, as in Oslo Sans; the circles where the bowls
// meet pull in the waist, and the lower bowl widens out from it in shoulders of big angles
EVEN[8] = ['.◜+■+■+◝+.', '.++++++++.', '.■+....■+.', '.++....++.', '.■+....■+.', '.++....++.', '.●+■+■+●+.', '.++++++++.', '▟+▛....▜▙+', '++......++', '■+......■+', '++▙....▟++', '◟+■+■+■+◞+', '++++++++++']
// 9: the bottom of the bowl a row lower, so the hole is as tall as in Oslo Sans, with the little notch where the bowl
// meets the stem; the tail flicks up
EVEN[9] = ['◜+■+■+■+◝+', '++++++++++', '■+▛....▜■+', '++......++', '■■......■+', '■+......++', '++▙.....●+', '◟+■+■+■▛++', '++++++▛.■+', '........++', '▟■......■+', '■■.....▟++', '◟+■+■+■+◞+', '++++++++++']

/**
 * Softer outer curves, four by four: the corner, the end of the bar and of
 * the stem beside it, and the corner of the hole, drawn as one curve. Oslo
 * Sans turns its corners in a wide arc; two by two looks boxy beside it.
 * Each is drawn for the top left corner (◜), with the bar to the right, the
 * stem below and the hole at 2,2, and turned for the others.
 */
const SOFT = {
  // Three angles cut the corner as a flat arc, a small one in the hole
  fas: [[2, 0, 2, 'angle', 3], [1, 1, 1, 'angle', 3], [0, 2, 2, 'angle', 3], [2, 2, 1, 'angle', 1]],
  // The same, with a round tip
  rundfas: [[2, 0, 2, 'angle', 3], [1, 1, 1, 'circle', 0], [0, 2, 2, 'angle', 3], [2, 2, 1, 'angle', 1]],
  // A fine stair of small angles, half a module at a time
  trapp: [[2, 0, 1, 'angle', 3], [3, 0, 1, 'square', 0], [1, 1, 1, 'angle', 3], [2, 1, 1, 'square', 0], [3, 1, 1, 'square', 0], [0, 2, 1, 'angle', 3], [1, 2, 1, 'square', 0], [2, 2, 1, 'angle', 1], [0, 3, 1, 'square', 0], [1, 3, 1, 'square', 0]],
  // One circle of four by four, which swells into the hole
  kule: [[0, 0, 4, 'circle', 0]],
}

const SOFT_TURNS = ['kule', 'fas', 'trapp', 'rundfas']
const ART = { square: ['■'], circle: ['●'], angle: ['▙', '▛', '▜', '▟'] }

function withSoftCorners(rows, styleOf) {
  const grid = rows.map((row) => [...row])
  const big = bigSquares(rows)
  const bigAngles = new Set(fromArt(rows).filter((c) => c.shape === 'angle' && c.size === 2).map((c) => `${c.x},${c.y}`))
  // Corner → how many quarter turns clockwise from ◜, and where its four by four starts from the corner
  const CORNER = { '◜': [0, 0, 0], '◝': [1, -2, 0], '◞': [2, -2, -2], '◟': [3, 0, -2] }
  // A module, or a shape `s` across, turned a quarter clockwise `k` times in the four by four
  const turn = (u, v, k, s = 1) => { for (let i = 0; i < k; i++) [u, v] = [4 - v - s, u]; return [u, v] }
  let n = 0
  const found = []
  // Where the big circles went, as the top left of their four by four
  const balls = []
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (CORNER[ch]) found.push([ch, x, y]) }))
  for (const [ch, x, y] of found) {
    const [k, ox, oy] = CORNER[ch]
    const bx = x + ox, by = y + oy
    const at = (u, v, s = 2) => { const [a, b] = turn(u, v, k, s); return [bx + a, by + b] }
    const key = (p) => p.join(',')
    // The bar and the stem beside the corner: both big squares, or one of them the end of a stroke (a big angle), kept as it is
    const sides = [[2, 0], [0, 2]].map(([u, v]) => ({ u, v, at: key(at(u, v)) }))
    const holeCells = [[2, 2], [3, 2], [2, 3], [3, 3]].map(([u, v]) => at(u, v, 1))
    const holeFree = holeCells.every(([a, b]) => '.▛▜▙▟●'.includes(grid[b]?.[a]))
    // The end of a stroke: a big angle, or two by two small shapes with no gap
    const filled = (side) => { const [a, b] = side.at.split(',').map(Number); return [0, 1].every((j) => [0, 1].every((i) => '■●▙▛▜▟+'.includes(grid[b + j]?.[a + i]))) }
    const end = sides.find((side) => bigAngles.has(side.at) || (!big.has(side.at) && filled(side)))
    const fits = holeFree && sides.every((side) => big.has(side.at) || side === end)
    let style = styleOf(n++)
    if (!fits) {
      // No room for a wide curve (never so in the digits drawn now): a circle of two by two
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) grid[y + j][x + i] = i || j ? '+' : '●'
      continue
    }
    // The big circle needs both sides whole, at the top or the bottom of the digit. It is twice as thick as a stroke where it
    // swells into the hole: the one place the face is heavy on purpose
    if (style === 'kule' && (end || !(y === 0 || y === rows.length - 2))) style = 'fas'
    // Nor two big circles side by side over one hole: in a narrow bowl (the top of 8) they close it up
    if (style === 'kule' && balls.some(([a, b]) => b === by && Math.abs(a - bx) <= 4)) style = 'fas'
    if (style === 'kule') balls.push([bx, by])
    // Which modules of the four by four this corner may not draw: the end of a stroke, and the hole beside it, which is open
    const keep = new Set()
    if (end) for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]].flatMap(([i, j]) => [[end.u + i, end.v + j], [2 + i, 2 + j]])) keep.add(key(at(u, v, 1)))
    for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) { const p = at(u, v, 1); if (!keep.has(key(p))) grid[p[1]][p[0]] = '.' }
    for (const [u, v, s, shape, t] of SOFT[style]) {
      const [a, b] = at(u, v, s)
      const cellsOf = []
      for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) cellsOf.push([a + i, b + j])
      if (cellsOf.some((p) => keep.has(key(p)))) continue
      const art = ART[shape][shape === 'angle' ? (t + k) % 4 : 0]
      cellsOf.forEach(([p, q], i) => { grid[q][p] = i ? '+' : art })
    }
    if (end) {
      // Beside the end of a stroke the corner is filled out, or the stroke grows thin where it turns:
      // a whole square at the tip, and a small angle beside the end
      // a whole square at the tip, a small angle on each side of it, and the rest of the other side whole
      const put = (u, v, ch) => { const [a, b] = at(u, v, 1); grid[b][a] = ch }
      put(1, 1, '■')
      const along = end.u === 0 ? (u, v) => [u, v] : (u, v) => [v, u]
      put(...along(0, 1), ART.angle[(3 + k) % 4])
      put(...along(2, 0), ART.angle[(3 + k) % 4])
      for (const [u, v] of [[3, 0], [2, 1], [3, 1]]) put(...along(u, v), '■')
    }
  }
  return grid.map((row) => row.join(''))
}

/**
 * Rhythm in the long strokes: now and then a big square becomes a small
 * composition of four, so a stroke is not the same all along. Which square
 * and which composition goes by the digit, so a digit always looks the same.
 */
const RHYTHMS = [['■●', '●■'], ['●■', '■●'], ['●●', '■■'], ['■■', '●●']]

/** More of them, with small angles: four round a small square hole, four that make a cross. */
const WILD_RHYTHMS = [...RHYTHMS, ['▛▜', '▙▟'], ['▟▙', '▜▛'], ['●▟', '▙●']]

/** Where the big squares of art are, as 'x,y' of their top left module. */
const bigSquares = (rows) => new Set(fromArt(rows).filter((c) => c.shape === 'square' && c.size === 2).map((c) => `${c.x},${c.y}`))

function withRhythm(rows, d, every = 3, kinds = RHYTHMS) {
  const grid = rows.map((row) => [...row])
  const big = bigSquares(rows)
  let n = 0
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (!big.has(`${x},${y}`)) return
    if ((n++ + d) % every !== every - 1) return
    const fill = kinds[(Math.floor(n / every) + d) % kinds.length]
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) grid[y + j][x + i] = [...fill[j]][i]
  }))
  return grid.map((row) => row.join(''))
}

/**
 * Small circles put in last, to round off a corner of a hole: inside the curve where the corner has drawn a small angle
 * (8 top right and 9 bottom right, as in the top left of 2 and 3), in an empty corner of a closed bowl (9, bottom right of its bowl, where it
 * meets the stem), and on the outside of 8's top right, in the quarter the big angle of the corner lacks, so the corner
 * is round where the outline of Oslo Sans is. Each only where its place is free, so never on another shape.
 */
const FINISH = { 8: [[6, 2, 'inside'], [8, 2, 'notch']], 9: [[7, 6, 'empty'], [7, 11, 'inside']] }
function withFinish(rows, d) {
  const grid = rows.map((row) => [...row])
  const small = new Set(fromArt(rows).filter((c) => c.shape === 'angle' && c.size === 1).map((c) => `${c.x},${c.y}`))
  for (const [x, y, where] of FINISH[d] ?? []) {
    if ((where === 'inside' && small.has(`${x},${y}`)) || (where === 'empty' && grid[y][x] === '.')) grid[y][x] = '●'
  }
  return grid.map((row) => row.join(''))
}

/** Where a big angle lacks its quarter, as 'x,y' of that module: the place for a small circle in its notch. */
const notchOf = (c) => [[c.x + 1, c.y], [c.x + 1, c.y + 1], [c.x, c.y + 1], [c.x, c.y]][c.turn].join(',')
function withNotches(cells, d) {
  const notches = new Set(cells.filter((c) => c.shape === 'angle' && c.size === 2).map(notchOf))
  const more = (FINISH[d] ?? []).filter(([x, y, where]) => where === 'notch' && notches.has(`${x},${y}`)).map(([x, y]) => ({ x, y, size: 1, shape: 'circle', turn: 0 }))
  return [...cells, ...more]
}

const softTurns = (d) => (n) => SOFT_TURNS[(n + d) % SOFT_TURNS.length]
const wild = (d) => withNotches(fromArt(withRhythm(withFinish(withSoftCorners(EVEN[d], softTurns(d)), d), d, 2, WILD_RHYTHMS)), d)
const bigBalls = (d) => withNotches(fromArt(withRhythm(withFinish(withSoftCorners(EVEN[d], () => 'kule'), d), d, 3, WILD_RHYTHMS)), d)

/** A small hash of a place, the same in every digit, so a module keeps its shade when the digit changes. */
function hash(x, y) {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
  return Math.floor(Math.abs(n - Math.trunc(n)) * 1000)
}

/** The shades by place: the main colour three times in seven, so it carries the digit. */
const SHADES = ['ink', 'sh1', 'ink', 'sh2', 'sh3', 'ink', 'sh1']
const shaded = (cells) => cells.map((cell) => ({ ...cell, tone: SHADES[hash(cell.x, cell.y) % SHADES.length] }))

/** «Komposisjon»: every other big square in a stroke is four small shapes, small angles among them. */
export const composition = (d) => shaded(wild(d))

/** «Kuler»: a circle of four by four in the outer corners at the top and the bottom, where there is room. */
export const balls = (d) => shaded(bigBalls(d))
