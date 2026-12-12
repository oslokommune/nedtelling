/**
 * Where the digits go. The whole counter is one grid of square modules, in
 * whole pixels, and every digit is a block of modules in it. The layout
 * finds the biggest module that lets all the slots fit in one row, in the
 * middle of the counter. The row is never broken: a narrow counter gets
 * smaller digits, not two rows. The grid itself covers all of the counter
 * and a little more, so what a variant draws reaches every edge.
 *
 * All variants are laid out here, so a digit sits in the same place
 * whichever variant draws it.
 */

/** What a variant can say about the room its digits need, in modules. */
export const DEFAULT_SPEC = {
  digitW: 3, // width of a digit
  digitH: 5, // height of a digit
  gap: 1, // between two digits
  sepW: 1, // width of the colon between units
  sepGap: 1, // between the colon and the digits beside it
  gapW: 1, // extra air between thousands in a count
  margin: 1, // least air around it all
  labelH: 2, // room under a row for its labels, when they are shown
}

/**
 * @param {number} width - The counter's width in pixels
 * @param {number} height
 * @param {object[]} groups - From toSlots()
 * @param {object} spec - See DEFAULT_SPEC
 * @param {{labels?: boolean, padding?: number, clear?: number, clearSteps?: number}} options -
 *   `padding`: air round the digits, in percent of the counter's width and
 *   height on each side (0 to 40). `clear`: pixels at the top, and as many at
 *   the bottom, the digits keep out of (something lies over the counter
 *   there). `clearSteps`: modules of air more between that and the digits
 * @returns {object} The grid:
 *   - `m`: the side of a module in pixels
 *   - `cols`, `rows`: modules across and down the whole counter
 *   - `left`, `top`: pixels from the counter's corner to the grid's
 *   - `block`: `{x, y, w, h}`, the modules the digits cover together
 *   - `cells`: one per slot, `{slot, x, y, w, h}` in modules
 *   - `groups`: one per group, `{unit, x, y, w, h}`
 *   - `labels`: one per group when labels are shown, `{unit, x, y, w, h}`
 *   - `spec`: the spec in use, with what `spec` left out filled in
 */
export function computeLayout(width, height, groups, spec, options = {}) {
  const s = { ...DEFAULT_SPEC, ...spec }
  const labelH = options.labels ? s.labelH : 0
  const slotW = (slot) => (slot.kind === 'digit' ? s.digitW : slot.kind === 'sep' ? s.sepW : s.gapW)

  /** The width of a group's own slots, with the gaps between its digits. */
  const groupW = (group) => {
    let w = 0
    group.slots.forEach((slot, i) => {
      // A gap slot comes on top of the usual gap, so thousands stand apart
      if (i > 0 && slot.kind === 'digit') w += s.gap
      w += slotW(slot)
    })
    return w
  }
  /** The width of the whole row: a colon, with its air, before every group that has one (`before`, from toSlots()). */
  const w = groups.reduce((sum, group) => sum + groupW(group) + (group.before ? s.sepW + 2 * s.sepGap : 0), 0)
  const h = s.digitH + labelH

  // Padding is air round the digits, as a share of each side. The grid
  // still covers the whole counter; only the digits get less room.
  const room = 1 - 2 * Math.min(40, Math.max(0, options.padding || 0)) / 100
  // What is kept clear at the top and bottom and the padding are not added: the bigger of them counts
  const clear = Math.max(0, options.clear || 0)
  const steps = Math.max(0, options.clearSteps || 0)
  const m = Math.max(1, Math.floor(Math.min(
    (width * room) / (w + 2 * s.margin),
    (height * room) / (h + 2 * s.margin),
    (height - 2 * clear) / (h + 2 * (s.margin + steps)),
  )))

  // Enough modules to cover the counter, and always as many on one side of
  // the digits as on the other: then the digits stand in the very middle,
  // not half a module from it. The grid sticks out a little past the edges,
  // as much on each side.
  const around = (all, own) => own + 2 * Math.ceil(Math.max(0, all / m - own) / 2)
  const cols = around(width, w)
  const rows = around(height, h)
  const grid = {
    m, cols, rows,
    left: Math.floor((width - cols * m) / 2),
    top: Math.floor((height - rows * m) / 2),
    block: { x: (cols - w) / 2, y: (rows - h) / 2, w, h },
    cells: [], groups: [], labels: [], spec: s,
  }

  const y = grid.block.y
  let x = grid.block.x
  for (const group of groups) {
    if (group.before) {
      x += s.sepGap
      grid.cells.push({ slot: group.before, x, y, w: s.sepW, h: s.digitH })
      x += s.sepW + s.sepGap
    }
    const start = x
    group.slots.forEach((slot, j) => {
      if (j > 0 && slot.kind === 'digit') x += s.gap
      if (slot.kind !== 'gap') grid.cells.push({ slot, x, y, w: slotW(slot), h: s.digitH })
      x += slotW(slot)
    })
    grid.groups.push({ unit: group.unit, x: start, y, w: x - start, h: s.digitH })
    if (labelH) grid.labels.push({ unit: group.unit, x: start, y: y + s.digitH, w: x - start, h: labelH })
  }
  return grid
}

/** Tells two layouts apart: the same string means the same places and sizes. */
export function layoutKey(grid) {
  return [grid.m, grid.cols, grid.rows, grid.left, grid.top, ...grid.cells.map((cell) => `${cell.slot.id}@${cell.x},${cell.y}`)].join(' ')
}
