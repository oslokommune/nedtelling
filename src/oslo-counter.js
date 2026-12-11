/**
 * <oslo-counter>: a big, playful countdown, stopwatch or counter, drawn
 * with the Oslo shapes. It fills the box it is put in.
 *
 *   <oslo-counter variant="flap" to="2027-01-01T00:00">00:00:00</oslo-counter>
 *
 * The element is the glue between three parts that know nothing of each
 * other: the engine (what the value is, engine.js), the layout (where the
 * digits go, layout.js) and a variant (how a digit looks and moves,
 * variants/). The text inside the element is what shows without
 * JavaScript; oslo-counter.css styles it.
 *
 * See README.md for the attributes, methods and events, and
 * variants/README.md for how to write a variant.
 */

import { createEngine } from './engine.js'
import { toSlots, toText, unitLabel, milestone } from './format.js'
import { computeLayout, layoutKey } from './layout.js'
import { FACES, DEFAULT_FACE, faceOf } from './faces.js'
import { LOGOS } from './logos.js'
import { THEMES, DEFAULT_THEME, themeOf } from './palette.js'
import { SHAPES_CSS } from './shapes.js'
import flap from './variants/flap.js'
import matrix from './variants/matrix.js'
import build from './variants/build.js'
import roll from './variants/roll.js'

const variants = new Map()
const DEFAULT_VARIANT = 'flap'

/** Time for the last digit to land before a variant's finale starts. */
const DONE_DELAY_MS = 800

const BASE_CSS = `
:host { display: block; position: relative; width: 100%; height: 100%; overflow: hidden; }
:host([hidden]) { display: none; }
/* The frame is the counter's whole box: what stands over the digits, and the stage they are on */
/* It is a world of its own for what lies over what: a variant's layers never come over the page's own things */
.frame { position: absolute; inset: 0; display: flex; flex-direction: column; background: var(--bg); container-type: size; isolation: isolate; }
.stage { position: relative; flex: 1 1 0; min-height: 0; overflow: hidden; }
/*
 * Over the digits: the logo at the left, the heading in the middle. The
 * third column is as wide as the first, so the heading is centred in the
 * counter and never stands next to the logo.
 *
 * The logo has clear space on all its sides, so nothing comes close to it
 * (designmanual.oslo.kommune.no/oslologo). The manual gives no measure; the
 * official logo files have 78.6 units of air round a drawing 154 high, a
 * good half of the logo's height, and that is kept here: to the edges of the
 * counter, to the heading, and to the digits under it.
 */
.oc-top {
  --oc-logo: clamp(2rem, 9cqh, 6rem); --oc-clear: calc(var(--oc-logo) * 0.51);
  flex: none; display: grid; grid-template-columns: 1fr auto 1fr; align-items: start; gap: 0 max(4cqw, var(--oc-clear));
  padding: 0 max(4cqw, var(--oc-clear)); color: var(--text); font-family: "Oslo Sans", system-ui, sans-serif; text-align: center;
}
.oc-top[hidden], .oc-top [hidden] { display: none; }
.oc-logo { grid-column: 1; justify-self: start; height: var(--oc-logo); margin: max(4cqh, var(--oc-clear)) 0 var(--oc-clear); }
.oc-logo svg { display: block; height: 100%; width: auto; }
.oc-titles { grid-column: 2; max-width: 60cqw; padding: 4cqh 0 3cqh; }
.oc-heading {
  margin: 0; font-size: clamp(1rem, min(7cqh, 8cqw), 6rem); font-weight: 500;
  letter-spacing: -0.025em; line-height: 1.1; text-wrap: balance;
}
.oc-subheading { margin: 0.4em 0 0; font-size: clamp(0.875rem, min(3.2cqh, 4cqw), 2.75rem); font-weight: 400; line-height: 1.3; text-wrap: balance; }
::slotted(*) { margin: 0; font: inherit; letter-spacing: inherit; color: inherit; }
/* Too little room for the logo to stand alone against the background: it is left out */
@container (max-width: 479px) { .oc-logo { display: none; } .oc-titles { grid-column: 1 / -1; max-width: none; } }
@container (max-height: 359px) { .oc-logo { display: none; } }
.grid { position: absolute; }
.labels { position: absolute; }
.labels span {
  position: absolute; display: grid; place-items: center;
  font-family: "Oslo Sans", system-ui, sans-serif; font-weight: 500; line-height: 1;
  letter-spacing: -0.01em; white-space: nowrap; color: var(--text);
}
.sr {
  position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; border: 0;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
}
${SHAPES_CSS}
`

/** What is said when the counter has reached its end. */
const DONE_WORD = { nb: 'Ferdig', nn: 'Ferdig', en: 'Done', sv: 'Klar', da: 'Færdig' }

/** Attributes that say what is counted; a change in one starts the count again. */
const ENGINE_ATTRIBUTES = ['mode', 'direction', 'value', 'to', 'since', 'units', 'step', 'interval', 'end', 'digits']

export class OsloCounter extends HTMLElement {
  static observedAttributes = [...ENGINE_ATTRIBUTES, 'variant', 'face', 'theme', 'padding', 'labels', 'label', 'heading', 'subheading', 'logo', 'paused', 'calm', 'announce']

  /** Adds a variant, or replaces the one with the same id. See variants/README.md. */
  static register(variant) {
    variants.set(variant.id, variant)
  }

  /** The variants there are, as `{ id, title }`. */
  static get variants() {
    return [...variants.values()].map(({ id, title }) => ({ id, title }))
  }

  /** The faces a variant can draw, as `{ id, title }`: all of them, or all but the one in plain type. */
  static facesFor(variantId) {
    const variant = variants.get(variantId) || variants.get(DEFAULT_VARIANT)
    return FACES.filter((face) => !face.text || variant.text).map(({ id, title }) => ({ id, title }))
  }

  /** The face a variant draws when none is asked for. */
  static defaultFace(variantId) {
    const variant = variants.get(variantId) || variants.get(DEFAULT_VARIANT)
    return variant.face || DEFAULT_FACE
  }

  /** The colour themes there are, as `{ id, title }`. */
  static get themes() {
    return Object.entries(THEMES).map(([id, theme]) => ({ id, title: theme.title }))
  }

  #engine = null
  #instance = null
  #variant = null
  #face = null
  #widest = {}
  #key = ''
  #size = { width: 0, height: 0 }
  #last = null
  #places = ''
  #rebuild = true
  #entrance = true
  #doneTimer = null
  #frame = null
  #observer = null
  #motion = matchMedia('(prefers-reduced-motion: reduce)')
  #parts = null

  connectedCallback() {
    if (!this.shadowRoot) {
      const root = this.attachShadow({ mode: 'open' })
      root.innerHTML = '<style></style><style></style><div class="sr" role="timer"></div><div class="sr" aria-live="polite"></div><div class="frame">' +
        '<div class="oc-top" hidden><div class="oc-logo" hidden></div><div class="oc-titles">' +
        '<p class="oc-heading" hidden><span></span><slot name="heading"></slot></p><p class="oc-subheading" hidden><span></span><slot name="subheading"></slot></p></div></div>' +
        '<div class="stage" aria-hidden="true"><div class="labels"></div></div></div>'
      root.querySelector('style').textContent = BASE_CSS
      this.#parts = {
        variantStyle: root.querySelectorAll('style')[1],
        text: root.querySelector('.sr'),
        say: root.querySelector('.sr[aria-live]'),
        frame: root.querySelector('.frame'),
        top: root.querySelector('.oc-top'),
        logo: root.querySelector('.oc-logo'),
        heading: root.querySelector('.oc-heading'),
        subheading: root.querySelector('.oc-subheading'),
        stage: root.querySelector('.stage'),
        labels: root.querySelector('.labels'),
      }
      root.addEventListener('slotchange', () => this.#dressTop())
    }
    this.#dressTop()
    this.#startEngine()
    this.#observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === this.#parts.top) {
          // As much room is kept free under the digits as the logo and the
          // heading take over them, so the digits stand in the middle of the box
          this.#parts.stage.style.marginBottom = this.#parts.top.offsetHeight + 'px'
          continue
        }
        const { width, height } = entry.contentRect
        if (Math.abs(width - this.#size.width) < 1 && Math.abs(height - this.#size.height) < 1) continue
        this.#size = { width, height }
        this.#schedule()
      }
    })
    // The stage is what the digits have: the counter's box, less what stands
    // over them and as much again under them
    this.#observer.observe(this.#parts.stage)
    this.#observer.observe(this.#parts.top)
    document.addEventListener('visibilitychange', this.#wake)
    this.#motion.addEventListener('change', this.#calmChanged)
  }

  disconnectedCallback() {
    this.#observer?.disconnect()
    document.removeEventListener('visibilitychange', this.#wake)
    this.#motion.removeEventListener('change', this.#calmChanged)
    cancelAnimationFrame(this.#frame)
    clearTimeout(this.#doneTimer)
    this.#engine?.destroy()
    this.#engine = null
    this.#dropInstance()
    this.#size = { width: 0, height: 0 }
  }

  attributeChangedCallback(name, before, after) {
    if (before === after || !this.#engine) return
    if (ENGINE_ATTRIBUTES.includes(name)) this.#startEngine()
    else if (name === 'paused') after === null ? this.start() : this.pause()
    else if (name === 'heading' || name === 'subheading' || name === 'logo') this.#dressTop()
    else if (name === 'announce') this.#parts.say.textContent = ''
    else {
      // A new variant or theme comes in with its entrance
      if (name === 'variant' || name === 'theme' || name === 'face') this.#entrance = true
      this.#rebuild = true
      this.#schedule()
    }
  }

  /** The value shown: seconds in mode time, the count in mode count. */
  get value() {
    return this.#engine ? this.#engine.state().value : Number(this.getAttribute('value')) || 0
  }

  set value(value) {
    this.set(Number(value))
  }

  get running() {
    return Boolean(this.#engine?.running)
  }

  /** Starts, or carries on after a pause. */
  start() {
    this.#engine?.start()
  }

  pause() {
    this.#engine?.pause()
  }

  /** Back to the start value, standing still. */
  reset() {
    this.#widest = {}
    this.#engine?.reset()
  }

  /** Sets the value. Has no effect on a counter that follows the clock (`to`, `since`). */
  set(value) {
    this.#engine?.set(value)
  }

  /** Changes the value by `amount`, which may be negative. */
  add(amount) {
    this.#engine?.add(amount)
  }

  /**
   * What stands over the digits: the logo, and a heading with a line under
   * it. Each is an attribute, or for the two texts an element of the page's
   * own in the slot of the same name, which also shows without JavaScript.
   */
  #dressTop() {
    const { top, logo, heading, subheading } = this.#parts
    const theme = themeOf(this.getAttribute('theme'))
    logo.hidden = !this.hasAttribute('logo')
    const mark = logo.hidden ? '' : theme.logo
    if (logo.dataset.mark !== mark) {
      logo.dataset.mark = mark
      logo.innerHTML = mark ? LOGOS[mark] : ''
    }
    for (const [name, part] of [['heading', heading], ['subheading', subheading]]) {
      const [own, slot] = part.children
      const slotted = slot.assignedNodes().length > 0
      // The attribute's text shows when the page has put nothing in the slot.
      // It has an element of its own: writing into the slot itself would
      // fire slotchange, which calls this again, without end.
      const text = slotted ? '' : this.getAttribute(name) || ''
      if (own.textContent !== text) own.textContent = text
      part.hidden = !text && !slotted
    }
    top.hidden = logo.hidden && heading.hidden && subheading.hidden
  }

  #wake = () => {
    if (!document.hidden) this.#engine?.sync()
  }

  #calmChanged = () => {
    this.#rebuild = true
    this.#schedule()
  }

  #startEngine() {
    this.#engine?.destroy()
    clearTimeout(this.#doneTimer)
    const raw = Object.fromEntries(ENGINE_ATTRIBUTES.map((name) => [name, this.getAttribute(name)]))
    raw.paused = this.hasAttribute('paused')
    this.#widest = {}
    this.#last = null
    this.#places = ''
    this.#rebuild = true
    this.#engine = createEngine(raw, {
      change: (state) => {
        // Moved away from the end before the finale began: no finale
        if (!state.done) clearTimeout(this.#doneTimer)
        this.#draw()
        this.#announce(state)
        this.dispatchEvent(new CustomEvent('counter-change', { bubbles: true, composed: true, detail: { ...state, text: this.#parts.text.textContent } }))
      },
      done: () => {
        clearTimeout(this.#doneTimer)
        this.#doneTimer = setTimeout(() => {
          // After its finale a variant is built from scratch
          this.#rebuild = true
          this.#guard(() => this.#instance?.done?.())
        }, DONE_DELAY_MS)
        this.dispatchEvent(new CustomEvent('counter-done', { bubbles: true, composed: true }))
      },
    })
    this.#schedule()
  }

  /**
   * Says a value aloud, through a live region, when it is one worth
   * hearing (milestone() in format.js). The value itself is in the timer
   * beside it, which a screen reader reads when asked, not by itself.
   */
  #announce({ value, previous, done }) {
    if (this.getAttribute('announce') === 'off') return
    const config = this.#engine.config
    const kind = milestone(value, previous, config)
    if (!kind) return
    const lang = this.closest('[lang]')?.lang || 'nb'
    const word = DONE_WORD[lang.slice(0, 2)] || DONE_WORD.nb
    const text = kind === 'short' ? String(value) : toText(value, config, lang)
    this.#parts.say.textContent = !done ? text : value === 0 ? word : `${text}. ${word}`
  }

  /** Draws on the next frame; many changes at once become one drawing. */
  #schedule() {
    cancelAnimationFrame(this.#frame)
    this.#frame = requestAnimationFrame(() => this.#draw())
  }

  #dropInstance() {
    this.#guard(() => this.#instance?.destroy?.())
    this.#instance = null
    this.#variant = null
    this.#parts?.stage.querySelector('.grid')?.remove()
  }

  #guard(fn) {
    try {
      return fn()
    } catch (error) {
      console.error('oslo-counter:', error)
    }
  }

  #draw() {
    const engine = this.#engine
    const { width, height } = this.#size
    if (!engine || !width || !height) return
    const { frame, stage, text, labels, variantStyle } = this.#parts
    const config = engine.config
    const { value } = engine.state()
    const lang = this.closest('[lang]')?.lang || 'nb'
    const { slots, groups } = toSlots(value, config, this.#widest)

    text.textContent = toText(value, config, lang)
    // What is counted, for screen readers: the label, or else the heading
    const named = this.getAttribute('label') || this.getAttribute('heading') || this.querySelector('[slot="heading"]')?.textContent.trim()
    if (named) text.setAttribute('aria-label', `${named}: ${text.textContent}`)
    else text.removeAttribute('aria-label')

    const variant = variants.get(this.getAttribute('variant')) || variants.get(DEFAULT_VARIANT)
    const themeName = THEMES[this.getAttribute('theme')] ? this.getAttribute('theme') : DEFAULT_THEME
    const theme = themeOf(themeName)
    const showLabels = this.hasAttribute('labels') && config.mode === 'time'
    // The face asked for, if the variant can draw it; otherwise the variant's own
    const asked = faceOf(this.getAttribute('face'))
    const face = asked && (!asked.text || variant.text) ? asked : faceOf(variant.face || DEFAULT_FACE)
    const spec = typeof variant.spec === 'function' ? variant.spec(face) : variant.spec
    const grid = computeLayout(width, height, groups, spec, { labels: showLabels, padding: Number(this.getAttribute('padding')) || 0 })
    const key = [variant.id, face.id, themeName, showLabels, layoutKey(grid)].join(' ')
    const calm = this.hasAttribute('calm') || this.#motion.matches

    const previous = this.#last
    this.#last = value
    // More or fewer digits than before (99 to 100): the new row comes in
    // with the variant's entrance rather than a hard cut
    const places = slots.map((slot) => slot.id).join(' ')
    if (this.#places && places !== this.#places && previous !== null && previous !== value) this.#entrance = true
    this.#places = places

    if (this.#rebuild || key !== this.#key || !this.#instance) {
      if (variant !== this.#variant || face !== this.#face || this.#rebuild) {
        this.#dropInstance()
        variantStyle.textContent = variant.css || ''
        const root = document.createElement('div')
        root.className = 'grid'
        stage.prepend(root)
        this.#variant = variant
        this.#face = face
        this.#instance = this.#guard(() => variant.create({ root, theme, calm, lang, face }))
      }
      this.#rebuild = false
      this.#key = key

      const vars = { '--m': grid.m + 'px', '--bg': theme.bg, '--ink': theme.ink, '--quiet': theme.quiet, '--quieter': theme.quieter, '--text': theme.text }
      theme.inks.forEach((colour, i) => (vars[`--ink-${i + 1}`] = colour))
      theme.accents.forEach((colour, i) => (vars[`--accent-${i + 1}`] = colour))
      for (const name in vars) frame.style.setProperty(name, vars[name])
      // The logo follows the theme: each background has its own
      this.#dressTop()
      // The grid starts on a whole pixel of the screen, also when the stage
      // doesn't (under a heading whose height is a fraction): otherwise thin
      // seams show between shapes that should meet.
      const box = stage.getBoundingClientRect()
      const snapX = Math.round(box.left) - box.left
      const snapY = Math.round(box.top) - box.top
      for (const layer of [stage.querySelector('.grid'), labels]) {
        layer.style.left = grid.left + snapX + 'px'
        layer.style.top = grid.top + snapY + 'px'
        layer.style.width = grid.cols * grid.m + 'px'
        layer.style.height = grid.rows * grid.m + 'px'
      }
      // One size for all the labels: a sixth of the digits' height in
      // every variant, or less if the longest word would not fit its box
      const names = grid.labels.map((box) => unitLabel(box.unit, lang))
      const labelSize = Math.floor(Math.min(
        grid.spec.digitH * grid.m * 0.16,
        ...grid.labels.map((box, i) => Math.min(box.h * grid.m * 0.75, (box.w * grid.m) / (names[i].length * 0.56))),
      ))
      labels.replaceChildren(...grid.labels.map((box, i) => {
        const span = document.createElement('span')
        span.textContent = names[i]
        span.style.cssText = `left:${box.x * grid.m}px;top:${box.y * grid.m}px;width:${box.w * grid.m}px;height:${box.h * grid.m}px;font-size:${labelSize}px`
        return span
      }))
      const entrance = this.#entrance && !calm
      this.#entrance = false
      this.#guard(() => this.#instance?.render(grid, slots, { entrance }))
      return
    }
    if (previous === value) return
    const direction = value > previous ? 1 : -1
    const jump = Math.abs(value - previous) > config.step
    this.#guard(() => this.#instance.update(slots, { direction, jump }))
  }
}

for (const variant of [flap, matrix, build, roll]) OsloCounter.register(variant)

if (!customElements.get('oslo-counter')) customElements.define('oslo-counter', OsloCounter)
