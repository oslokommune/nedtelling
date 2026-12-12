// Writes app/icon.svg: the app's icon, «3·2·1» in the face «Blokk» (block,
// squares only) on dark blue. The digits grow lighter as they count down:
// 3 in blue, 2 in light blue and 1 in white, the colours of the blue family;
// the dots in the blue theme's accent. The build puts it inside the app file.
//   node tools/make-icon.mjs
//
// One module is one unit. The drawing is 15 modules wide: three digits of
// three, and a dot with air on each side between them.
import { writeFileSync } from 'node:fs'
import { faceOf } from '../src/faces.js'
import { OSLO, THEMES } from '../src/palette.js'

const face = faceOf('block')
const theme = THEMES.blue
const pathOf = (cells, dx) => cells.map((cell) => `M${cell.x + dx} ${cell.y}h1v1h-1z`).join('')

// 3, a dot, 2, a dot, 1: each digit 3 wide, each dot one module with a module of air on each side
const digits = [[3, 0, OSLO.blue], [2, 6, OSLO.lightBlue], [1, 12, OSLO.white]]
  .map(([digit, x, colour]) => `<path fill="${colour}" d="${pathOf(face.glyph(digit), x)}"/>`).join('')
const dots = [4, 10].map((x) => `M${x} 2h1v1h-1z`).join('')
// A box of 16 modules, so a module is whole pixels at 16 and 32. The drawing
// is 15 wide, and the box starts on a whole module: one module of air on the
// left, and on the right the empty column the 1 has right of its stem.
// Down, five rows have five modules over them and six under.
const side = 16
const [left, top] = [-1, -5]
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${left} ${top} ${side} ${side}">` +
  `<rect x="${left}" y="${top}" width="${side}" height="${side}" fill="${theme.bg}"/>` +
  `${digits}<path fill="${theme.colon}" d="${dots}"/></svg>\n`
writeFileSync(new URL('../app/icon.svg', import.meta.url), svg)
console.log(`✓ app/icon.svg · ${svg.length} tegn`)
