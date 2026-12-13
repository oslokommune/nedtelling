/**
 * Variant «Stille» (id `still`): no motion at all. A digit that changes is
 * simply drawn anew, as on a sign that is repainted: no entrance, no pulse
 * in the colon, no finale. It is Regn (build.js) always calm: the same
 * pieces, drawn the same way, for those who want the digits plain, without
 * having to find the setting for less motion.
 */

import build from './build.js'

function create(ctx) {
  const inner = build.create({ ...ctx, calm: true })
  // Not even an entrance, which the counter gives a variant that is not calm
  return { ...inner, render: (grid, slots) => inner.render(grid, slots, { entrance: false }) }
}

export default {
  id: 'still',
  title: 'Stille',
  // The face it draws when none is asked for, and that it can draw plain type
  face: 'steps',
  text: true,
  spec: build.spec,
  css: build.css,
  create,
}
