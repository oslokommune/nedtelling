// Draws the digits 0 to 9 of a face into an element, as big as a given
// width allows: for a chooser of faces, like the one in the app's settings
// and the page of all the faces in the demo. Not part of the counter
// itself; it styles the page it is used on.
import { toneColour } from './palette.js'
import { SHAPES_CSS, makeTile } from './shapes.js'

document.head.append(Object.assign(document.createElement('style'), {
  textContent: SHAPES_CSS + `
.face-row { position: relative; margin: 0 auto; }
.face-text {
  width: max-content;
  font-family: "Oslo Sans", system-ui, sans-serif;
  font-weight: 500;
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
 * @param {number} [options.perRow] - Digits in a row: 10 (one row) or 5 (two)
 */
export function drawFace(el, face, theme, { width, height = Infinity, perRow = 10 }) {
  el.replaceChildren()
  el.removeAttribute('style')
  const lines = 10 / perRow
  if (face.text) {
    // Set at a known size, measured, and scaled to the width
    el.className = 'face-row face-text'
    el.style.color = theme.ink
    el.textContent = lines === 1 ? '0123456789' : '01234\n56789'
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
  for (let digit = 0; digit <= 9; digit++) {
    const x = (digit % perRow) * (face.w + face.gap)
    const y = Math.floor(digit / perRow) * (face.h + lineGap)
    for (const cell of face.glyph(digit)) {
      el.append(makeTile(x + cell.x, y + cell.y, { shape: cell.shape, turn: cell.turn, scale: cell.scale, colour: toneColour(theme, cell.tone) }).el)
    }
  }
}
