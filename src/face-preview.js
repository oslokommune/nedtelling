// Draws the digits 0 to 9 of a face into an element, as big as a given
// width allows: for a chooser of faces, like the one in the app's settings
// and the page of all the faces in the demo. Not part of the counter
// itself; it styles the page it is used on.
import { toneColour } from './palette.js'
import { SHAPES_CSS, TYPE_WEIGHT, makeTile } from './shapes.js'

document.head.append(Object.assign(document.createElement('style'), {
  // The shapes' styles only inside a preview, so their short class names cannot meet the page's own
  textContent: SHAPES_CSS.replace(/^\.(t|gt)\b/gm, '.face-row .$1') + `
.face-row { position: relative; margin: 0 auto; }
.face-text {
  width: max-content;
  font-family: "Oslo Sans", system-ui, sans-serif;
  font-weight: ${TYPE_WEIGHT};
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
  line-height: 1.15;
  white-space: pre;
}`,
}))

/**
 * @param {HTMLElement} el - Emptied and filled
 * @param {object} face - From src/faces.js
 * @param {object} theme - From src/palette.js
 * @param {object} options
 * @param {number} options.width - Pixels the digits may take across
 * @param {number} [options.height] - And down; any height when left out
 * @param {number[]} [options.digits] - The digits to draw; all ten when left out
 * @param {number} [options.perRow] - Digits in a row; all in one when left out
 */
export function drawFace(el, face, theme, { width, height = Infinity, digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], perRow = digits.length }) {
  el.replaceChildren()
  el.removeAttribute('style')
  const lines = Math.ceil(digits.length / perRow)
  if (face.text) {
    // Set at a known size, measured, and scaled to the width
    el.className = 'face-row face-text'
    el.style.color = theme.ink
    // Plain type has no modules to colour; its preview stays in the theme's ink
    el.textContent = digits.map((digit, i) => (i > 0 && i % perRow === 0 ? '\n' : '') + digit).join('')
    el.style.fontSize = '100px'
    el.style.fontSize = Math.floor(100 * Math.min(width / el.scrollWidth, height / el.scrollHeight)) + 'px'
    return
  }
  el.className = 'face-row'
  const across = perRow * face.w + (perRow - 1) * face.gap
  const lineGap = Math.max(1, Math.round(face.h * 0.3))
  const down = lines * face.h + (lines - 1) * lineGap
  const m = Math.max(1, Math.floor(Math.min(width / across, height / down)))
  el.style.setProperty('--m', m + 'px')
  el.style.width = across * m + 'px'
  el.style.height = down * m + 'px'
  digits.forEach((digit, i) => {
    const x = (i % perRow) * (face.w + face.gap)
    const y = Math.floor(i / perRow) * (face.h + lineGap)
    for (const cell of face.glyph(digit)) {
      el.append(makeTile(x + cell.x, y + cell.y, { shape: cell.shape, turn: cell.turn, scale: cell.scale, size: cell.size, colour: toneColour(theme, cell.tone) }).el)
    }
  })
}
