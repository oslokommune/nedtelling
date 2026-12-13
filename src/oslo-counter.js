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
 * See docs/element.md for the attributes, methods and events, and
 * variants/README.md for how to write a variant.
 */

import { createEngine } from './engine.js'
import { toSlots, toText, unitLabel, milestone } from './format.js'
import { computeLayout, layoutKey } from './layout.js'
import { FACES, DEFAULT_FACE, faceOf, rainbowOf, tonedOf } from './faces.js'
import { LOGOS } from './logos.js'
import { THEMES, DEFAULT_THEME, isTheme, themeOf, toneColour } from './palette.js'
import { SHAPES_CSS } from './shapes.js'
import flap from './variants/flap.js'
import matrix from './variants/matrix.js'
import build from './variants/build.js'
import roll from './variants/roll.js'
import still from './variants/still.js'

const variants = new Map()
const DEFAULT_VARIANT = 'flap'

/**
 * How much smaller a text is set for being long. Up to `full` characters it
 * has its full size; from there it shrinks with the length to the power of
 * `power` (at 0.45, twice the text is about three quarters the size), and
 * never below `least`. So a word is big, a sentence is not, and the size
 * changes evenly between them.
 */
const HEADING_FIT = { full: 6, power: 0.45, least: 0.38 }
const SUBHEADING_FIT = { full: 24, power: 0.35, least: 0.55 }
/** The line under a heading: its size as a share of a short heading's, and the most it may be of the heading it stands under. */
const SUBHEADING_SHARE = 0.36
const SUBHEADING_MOST = 0.62
const fitOf = (length, { full, power, least }) => Math.max(least, Math.min(1, (full / Math.max(full, length)) ** power))

/** The least a heading is scaled down to make room; after that the digits give way. */
const LEAST_SCALE = 0.45

/** A counter narrower than this has its heading under the logo. */
const STACK_BELOW_PX = 640

/** Time for the last digit to land before a variant's finale starts. */
const DONE_DELAY_MS = 800

/** A box that is a hundredth of a module over a line of the grid ends on that line, not on the next: measures are not exact. */
const LINE_SLACK = 0.01

/**
 * The labels under the digits, all in one size: a sixth of the digits'
 * height, or less where the longest word would not fit: no higher than
 * three quarters of its box, and no wider than the box, counting a letter
 * of Oslo Sans Medium as a good half of its size across.
 */
const LABEL_OF_DIGIT = 0.16
const LABEL_OF_BOX = 0.75
const LETTER_WIDTH = 0.56

const BASE_CSS = `
:host { display: block; position: relative; width: 100%; height: 100%; overflow: hidden; }
:host([hidden]) { display: none; }
/*
 * The frame is the counter's whole box. The stage fills all of it: what a
 * variant draws reaches every edge. The frame is a world of its own for what
 * lies over what, and so is a variant's grid: a variant's layers never come
 * over the boxes here, or over the page's own things.
 */
.frame { position: absolute; inset: 0; background: var(--bg); container-type: size; isolation: isolate; }
.stage { position: absolute; inset: 0; overflow: hidden; }
.grid { position: absolute; isolation: isolate; }
/*
 * Over the stage: the logo in a box at the top left, the heading in a box
 * midway between the top and the digits. The boxes lie on top of what the
 * variant draws, so nothing shows or moves behind the logo or the text.
 * Each box ends on lines of the grid (#fitTop), so it never cuts a shape. The third column is as wide as the first: the heading is centred
 * in the counter and never stands next to the logo.
 *
 * The logo has clear space on all its sides, so nothing comes close to it
 * (designmanual.oslo.kommune.no/oslologo, «Regler for luft rundt logoen»):
 * the width of the letters «Os» in the logo, on every side. The official
 * logo files have that air built in, 78.6 units round a drawing 154 high,
 * a good half of the logo's height, and it is the least the box gives it.
 * A box behind the logo is what the manual shows for a background too busy
 * for the logo to stand on.
 */
.oc-top {
  /* The logo follows the counter's height and its width, so it fits a phone held upright too */
  --oc-logo: clamp(1.5rem, min(9cqh, 9cqw), 6rem); --oc-clear: calc(var(--oc-logo) * 0.51);
  position: absolute; inset: 0 0 auto 0; display: grid; grid-template-columns: 1fr auto 1fr; align-items: start;
  color: var(--text); font-family: "Oslo Sans", system-ui, sans-serif; text-align: center; pointer-events: none;
}
.oc-top[hidden], .oc-top [hidden] { display: none; }
.oc-box { background: var(--bg); box-sizing: border-box; max-width: 100cqw; }
.oc-logo { grid-column: 1; justify-self: start; }
.oc-logo > div { width: max-content; padding: max(4cqh, var(--oc-clear)) var(--oc-clear) var(--oc-clear) max(4cqw, var(--oc-clear)); }
.oc-logo svg { display: block; height: var(--oc-logo); width: auto; }
/*
 * What a box holds has its own size, whatever size the box is given: as
 * wide as its text, up to a share of the counter. (Were it to follow its
 * box, the box would follow it back, and the two would never settle.)
 */
/* The heading and the labels have the text's colour, or with the attribute accent the theme's accent, where that can be read */
.oc-titles { grid-column: 2; display: flex; justify-content: center; align-items: center; background: var(--bg); color: var(--box-text); }
.oc-titles > div { flex: none; width: max-content; max-width: 90cqw; padding: 2.5cqh 4cqw; box-sizing: border-box; }
/* Beside the logo there is less room: the logo's box, and as much on the other side */
.oc-top:not(.oc-stacked):has(.oc-logo:not([hidden])) .oc-titles > div { max-width: 60cqw; }
/*
 * A narrow counter (#draw sets .oc-stacked): the heading has no room beside
 * the logo and stands under it, in the middle of the counter as always.
 */
.oc-top.oc-stacked { grid-template-columns: minmax(0, 1fr); }
.oc-stacked .oc-logo, .oc-stacked .oc-titles { grid-column: 1; }
.oc-stacked .oc-titles { justify-self: center; }
.oc-stacked .oc-titles > div { max-width: 100cqw; }
/*
 * The size of the heading. It starts from the counter's size (--oc-type),
 * and is then made smaller by two things #dressTop and #fitTitles set:
 * --oc-fit, less for more text (a word is big, a sentence is not), and
 * --oc-scale, less when there is not room for it over the digits.
 */
.oc-top { --oc-type: min(13cqh, 9cqw); }
.oc-top.oc-stacked { --oc-type: min(13cqh, 12cqw); }
.oc-heading {
  margin: 0; font-size: max(1rem, calc(var(--oc-type) * var(--oc-fit, 1) * var(--oc-scale, 1))); font-weight: 500;
  letter-spacing: -0.025em; line-height: 1.05; text-wrap: balance;
}
.oc-subheading {
  margin: 0.35em 0 0; font-size: max(0.875rem, calc(var(--oc-type) * var(--oc-fit, 0.36) * var(--oc-scale, 1)));
  font-weight: 400; line-height: 1.25; text-wrap: balance;
}
::slotted(*) { margin: 0; font: inherit; letter-spacing: inherit; color: inherit; }
/* Too little room for the logo to be read at all: it is left out */
@container (max-width: 239px) { .oc-logo { display: none; } }
@container (max-height: 179px) { .oc-logo { display: none; } }
.labels { position: absolute; }
/* A label is a box too: it lies over what the variant draws in its modules */
.labels span {
  position: absolute; display: grid; place-items: center; background: var(--bg);
  font-family: "Oslo Sans", system-ui, sans-serif; font-weight: 500; line-height: 1;
  letter-spacing: -0.01em; white-space: nowrap; color: var(--box-text);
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
const ENGINE_ATTRIBUTES = ['mode', 'direction', 'value', 'to', 'since', 'clock', 'units', 'step', 'interval', 'end', 'digits']

export class OsloCounter extends HTMLElement {
  static observedAttributes = [...ENGINE_ATTRIBUTES, 'variant', 'face', 'theme', 'padding', 'labels', 'label', 'heading', 'subheading', 'logo', 'accent', 'rainbow', 'toning', 'paused', 'calm', 'announce']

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
  #fitKey = ''
  /** The variant is to be made again from nothing (another variant, face or theme; after a finale). */
  #rebuild = true
  /** What a box over the stage holds has another size: the boxes are fitted again, and the digits only if they must make room. */
  #refit = false
  /** A value came while the page was hidden, and was not drawn. */
  #stale = false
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
        '<div class="stage" aria-hidden="true"><div class="labels"></div></div>' +
        '<div class="oc-top" hidden><div class="oc-box oc-logo" hidden><div></div></div><div class="oc-box oc-titles" hidden><div>' +
        '<p class="oc-heading" hidden><span></span><slot name="heading"></slot></p><p class="oc-subheading" hidden><span></span><slot name="subheading"></slot></p></div></div></div></div>'
      root.querySelector('style').textContent = BASE_CSS
      this.#parts = {
        variantStyle: root.querySelectorAll('style')[1],
        text: root.querySelector('.sr'),
        say: root.querySelector('.sr[aria-live]'),
        frame: root.querySelector('.frame'),
        top: root.querySelector('.oc-top'),
        logo: root.querySelector('.oc-logo'),
        titles: root.querySelector('.oc-titles'),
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
        if (entry.target !== this.#parts.stage) {
          this.#refit = true
          this.#schedule()
          continue
        }
        const { width, height } = entry.contentRect
        if (Math.abs(width - this.#size.width) < 1 && Math.abs(height - this.#size.height) < 1) continue
        this.#size = { width, height }
        this.#schedule()
      }
    })
    this.#observer.observe(this.#parts.stage)
    // What the boxes over the stage hold: their own size, before #fitTop gives the boxes theirs
    this.#observer.observe(this.#parts.logo.firstElementChild)
    this.#observer.observe(this.#parts.titles.firstElementChild)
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
    // At once, not gathered up with other changes: a page may set an attribute and call start() on the next line
    if (ENGINE_ATTRIBUTES.includes(name)) this.#startEngine()
    else if (name === 'paused') after === null ? this.start() : this.pause()
    else if (name === 'heading' || name === 'subheading' || name === 'logo') {
      this.#dressTop()
      this.#schedule()
    } else if (name === 'announce') this.#parts.say.textContent = ''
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
    const { top, logo, titles, heading, subheading } = this.#parts
    const { theme } = this.#look()
    logo.hidden = !this.hasAttribute('logo')
    const mark = logo.hidden ? '' : theme.logo
    if (logo.dataset.mark !== mark) {
      logo.dataset.mark = mark
      logo.firstElementChild.innerHTML = mark ? LOGOS[mark] : ''
    }
    const lengths = {}
    for (const [name, part] of [['heading', heading], ['subheading', subheading]]) {
      const [own, slot] = part.children
      const slotted = slot.assignedNodes().length > 0
      // The attribute's text shows when the page has put nothing in the slot.
      // It has an element of its own: writing into the slot itself would
      // fire slotchange, which calls this again, without end.
      const text = slotted ? '' : this.getAttribute(name) || ''
      if (own.textContent !== text) own.textContent = text
      part.hidden = !text && !slotted
      lengths[name] = (slotted ? slot.assignedNodes().map((node) => node.textContent).join('') : text).trim().length
    }
    // The more text, the smaller it is set: see fitOf(). The line under the
    // heading is a good third of a short heading's size, and stays clearly
    // under the heading when that is long and small itself.
    const headingFit = fitOf(lengths.heading, HEADING_FIT)
    const underFit = SUBHEADING_SHARE * fitOf(lengths.subheading, SUBHEADING_FIT)
    heading.style.setProperty('--oc-fit', headingFit.toFixed(3))
    subheading.style.setProperty('--oc-fit', (heading.hidden ? underFit : Math.min(underFit, SUBHEADING_MOST * headingFit)).toFixed(3))
    titles.hidden = heading.hidden && subheading.hidden
    top.hidden = logo.hidden && titles.hidden
  }

  /**
   * Gives the boxes over the stage their size: what they hold, and on to the
   * next line of the grid, so a box never cuts a shape under it. The heading's
   * box grows as much to the left as to the right, and stays in the middle.
   */
  #fitTop(grid) {
    const { top, logo, titles } = this.#parts
    const { width } = this.#size
    const m = grid.m
    const onLine = (edge, start) => start + Math.ceil((edge - start) / m - LINE_SLACK) * m
    const own = logo.firstElementChild
    const text = titles.firstElementChild
    // The logo's box is in the corner, and ends on lines of the grid
    logo.style.width = own.offsetWidth ? Math.min(width, onLine(own.offsetWidth, grid.left)) + 'px' : ''
    logo.style.height = own.offsetHeight ? onLine(own.offsetHeight, grid.top) + 'px' : ''
    if (!text.offsetHeight) return
    // The heading's box is whole modules wide and high. The lines of the
    // grid lie alike on both sides of the middle: on it, or half a module from it
    const half = grid.cols % 2 ? 0.5 : 0
    const height = Math.ceil(text.offsetHeight / m - LINE_SLACK) * m
    titles.style.width = Math.min(width, 2 * (Math.ceil(text.offsetWidth / 2 / m - half - LINE_SLACK) + half) * m) + 'px'
    titles.style.height = height + 'px'
    // It stands midway between the digits and what is over it: the top of
    // the counter, or the logo's box when it stands under the logo. On a
    // line of the grid, and never lower than that it ends where the digits' air begins.
    const from = top.classList.contains('oc-stacked') && own.offsetHeight ? logo.offsetHeight : 0
    const digitsTop = grid.top + grid.block.y * m
    let at = grid.top + Math.round(((from + digitsTop - height) / 2 - grid.top) / m) * m
    while (at < from) at += m
    at = Math.max(from, Math.min(at, digitsTop - height))
    titles.style.marginTop = at - from + 'px'
    // The grid starts on a whole pixel, which can be half a pixel left of the middle; the box goes with it
    titles.style.translate = grid.left + (grid.cols * m) / 2 < width / 2 ? '-0.5px 0' : ''
  }

  /**
   * Scales the heading and the line under it down, together, until their
   * box is no higher than `room` pixels, or they are as small as they may
   * be. Done again only when something it depends on has changed.
   */
  #fitTitles(room) {
    const text = this.#parts.titles.firstElementChild
    // Text the page has put in the slots is not in the box's own text
    const slotted = [...this.querySelectorAll('[slot="heading"], [slot="subheading"]')].map((el) => el.textContent)
    const key = [Math.round(room), this.#size.width, this.#size.height, this.#parts.titles.hidden, this.#parts.top.className, text.textContent, ...slotted].join('|')
    if (key === this.#fitKey) return
    this.#fitKey = key
    let scale = 1
    text.style.setProperty('--oc-scale', scale)
    for (let tries = 0; tries < 4; tries++) {
      const height = text.offsetHeight
      if (!height || height <= room || scale <= LEAST_SCALE) break
      // A little under what the heights say: lines break differently at another size
      scale = Math.max(LEAST_SCALE, scale * Math.max(0.1, room / height) * 0.97)
      text.style.setProperty('--oc-scale', scale.toFixed(3))
    }
  }

  /** The variant, the face and the theme in use: what is asked for, where it can be had. */
  #look() {
    const variant = variants.get(this.getAttribute('variant')) || variants.get(DEFAULT_VARIANT)
    // The face asked for, if the variant can draw it; otherwise the variant's own
    const asked = faceOf(this.getAttribute('face'))
    const own = asked && (!asked.text || variant.text) ? asked : faceOf(variant.face || DEFAULT_FACE)
    // The rainbow and the toning are ways to colour whatever face is in use; the rainbow when both are asked for
    const face = this.hasAttribute('rainbow') ? rainbowOf(own) : this.hasAttribute('toning') ? tonedOf(own) : own
    const themeName = isTheme(this.getAttribute('theme')) ? this.getAttribute('theme') : DEFAULT_THEME
    return { variant, face, themeName, theme: themeOf(themeName) }
  }

  #wake = () => {
    if (document.hidden) return
    this.#engine?.sync()
    // What came while nobody could see it is drawn now
    if (this.#stale) this.#schedule()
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
    raw.clock = this.hasAttribute('clock')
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
    const grid = this.#parts?.stage.querySelector('.grid')
    // Whatever the variant left moving stops with it
    for (const animation of grid?.getAnimations?.({ subtree: true }) || []) animation.cancel()
    grid?.remove()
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
    if (!engine) return
    const { frame, stage, text, labels, variantStyle } = this.#parts
    const config = engine.config
    const { value } = engine.state()
    const lang = this.closest('[lang]')?.lang || 'nb'

    // The value as text is kept right also when nothing can be drawn: it is
    // what a screen reader reads, and what counter-change tells
    text.textContent = toText(value, config, lang)
    // What is counted, for screen readers: the label, or else the heading
    const named = this.getAttribute('label') || this.getAttribute('heading') || this.querySelector('[slot="heading"]')?.textContent.trim()
    if (named) text.setAttribute('aria-label', `${named}: ${text.textContent}`)
    else text.removeAttribute('aria-label')

    // A counter without a size (hidden, or not laid out yet) has nothing to draw on
    const { width, height } = this.#size
    if (!width || !height) return
    const { slots, groups } = toSlots(value, config, this.#widest)

    const { variant, face, themeName, theme } = this.#look()
    const showLabels = this.hasAttribute('labels') && config.mode === 'time' && !config.clock
    const spec = typeof variant.spec === 'function' ? variant.spec(face) : variant.spec
    // The digits keep clear of the boxes over them, and of as much at the
    // bottom, so they stand in the middle of the counter whatever is shown
    // In a narrow counter the heading stands under the logo, not beside it
    const stacked = width < STACK_BELOW_PX
    this.#parts.top.classList.toggle('oc-stacked', stacked)
    const padding = Number(this.getAttribute('padding')) || 0
    const logoHeight = this.#parts.logo.firstElementChild.offsetHeight
    // The heading takes the room there is over the digits as they would
    // stand without it, and no more: the digits are what the counter is for
    const free = computeLayout(width, height, groups, spec, { labels: showLabels, padding })
    this.#fitTitles(free.top + (free.block.y - 1) * free.m - (stacked ? logoHeight : 0))
    const titlesHeight = this.#parts.titles.firstElementChild.offsetHeight
    const clear = stacked ? logoHeight + titlesHeight : Math.max(logoHeight, titlesHeight)
    // Two boxes under each other each end on a line of the grid: that can take a module more
    const grid = computeLayout(width, height, groups, spec, { labels: showLabels, padding, clear, clearSteps: stacked && logoHeight && titlesHeight ? 1 : 0 })
    const accent = this.hasAttribute('accent')
    const key = [variant.id, face.id, themeName, showLabels, accent, layoutKey(grid)].join(' ')
    const calm = this.hasAttribute('calm') || this.#motion.matches

    const previous = this.#last
    this.#last = value
    // More or fewer digits than before (99 to 100): the new row comes in
    // with the variant's entrance rather than a hard cut
    const places = slots.map((slot) => slot.id).join(' ')
    if (this.#places && places !== this.#places && previous !== null && previous !== value) this.#entrance = true
    this.#places = places

    if (this.#rebuild || key !== this.#key || !this.#instance || (this.#stale && !document.hidden)) {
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
      this.#refit = false
      this.#stale = false
      this.#key = key

      const vars = {
        '--m': grid.m + 'px', '--bg': theme.bg, '--ink': theme.ink, '--quiet': theme.quiet, '--quiet-small': theme.quietSmall, '--text': theme.text,
        '--box-text': (accent && theme.accentText) || theme.text,
      }
      theme.inks.forEach((colour, i) => (vars[`--ink-${i + 1}`] = colour))
      for (let n = 0; n < 7; n++) vars[`--r${n}`] = toneColour(theme, 'r' + n)
      for (let n = 0; n < 4; n++) vars[`--t${n}`] = toneColour(theme, 't' + n)
      theme.accents.forEach((colour, i) => (vars[`--accent-${i + 1}`] = colour))
      for (const name in vars) frame.style.setProperty(name, vars[name])
      // The logo follows the theme: each background has its own
      this.#dressTop()
      this.#fitTop(grid)
      // The grid starts on a whole pixel of the screen, also when the counter
      // doesn't: otherwise thin seams show between shapes that should meet.
      const box = stage.getBoundingClientRect()
      const snapX = Math.round(box.left) - box.left
      const snapY = Math.round(box.top) - box.top
      for (const layer of [stage.querySelector('.grid'), labels]) {
        layer.style.left = grid.left + snapX + 'px'
        layer.style.top = grid.top + snapY + 'px'
        layer.style.width = grid.cols * grid.m + 'px'
        layer.style.height = grid.rows * grid.m + 'px'
      }
      // One size for all the labels, in every variant (see LABEL_OF_DIGIT)
      const names = grid.labels.map((box) => unitLabel(box.unit, lang))
      const labelSize = Math.floor(Math.min(
        grid.spec.digitH * grid.m * LABEL_OF_DIGIT,
        ...grid.labels.map((box, i) => Math.min(box.h * grid.m * LABEL_OF_BOX, (box.w * grid.m) / (names[i].length * LETTER_WIDTH))),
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
    if (this.#refit) {
      // The digits stand where they stood; only the boxes over them have another size
      this.#refit = false
      this.#fitTop(grid)
    }
    if (previous === value) return
    // Nobody sees a hidden page, and a browser does not run its animations
    // to their end there: the value is drawn when the page is seen again
    if (document.hidden) {
      this.#stale = true
      return
    }
    const direction = value > previous ? 1 : -1
    const jump = Math.abs(value - previous) > config.step
    this.#guard(() => this.#instance.update(slots, { direction, jump }))
  }
}

for (const variant of [flap, matrix, build, roll, still]) OsloCounter.register(variant)

if (!customElements.get('oslo-counter')) customElements.define('oslo-counter', OsloCounter)
