---
name: oslo-counter
description: Put a big, playful countdown, stopwatch or counter on a web page for Oslo kommune, using the <oslo-counter> element built of the Oslo shapes. Use when someone asks for a countdown (nedtelling), a timer or stopwatch (tidtaker, stoppeklokke), a launch or event clock, or a large animated number (teller, antall) on a page, screen or splash page.
---

# Oslo counter

`<oslo-counter>` is one HTML element that shows time or a count in huge
digits built of the three Oslo shapes (square, circle, angle). How the digits
move (five variants) and how they are drawn (21 faces) are chosen apart. It
fills the box it is put in. Plain JavaScript modules, no
dependencies, no build step.

**First ask what the person needs.** Someone who only wants a countdown on a
screen (a break in a meeting, a launch, a kiosk) needs no code: give them the
app, `dist/nedtelling.html` in the `nedtelling` repository. It is one file
that opens in the browser, goes fullscreen and has every setting in the page
itself. A link can carry the settings after `#`
(`nedtelling.html#start=900&tittel=Pause`); `docs/appen.md` lists them. The rest of
this skill is for putting the element on a page of their own.

The library is the `src/` folder of the `nedtelling` repository. This skill
covers using it on a page. To change the library or write a new variant, read
`AGENTS.md` and `src/variants/README.md` in that repository instead.

## Put it on a page

1. Copy the whole `src/` folder of https://github.com/oslokommune/nedtelling
   into the project, for example to
   `public/oslo-counter/`. Keep the files together: they import each other
   with relative paths.
2. Load the stylesheet and the module, and give the element a box with a
   height:

```html
<link rel="stylesheet" href="/oslo-counter/oslo-counter.css">
<script type="module" src="/oslo-counter/oslo-counter.js"></script>

<div style="height: 100svh">
  <oslo-counter to="2027-01-01T00:00" units="dhms" variant="flap" face="steps" theme="blue"
                heading="Godt nytt år" labels>
    <time datetime="2027-01-01T00:00">1. januar 2027</time>
  </oslo-counter>
</div>
```

3. Make sure the page has Oslo Sans. Punkt provides it (`pkt.min.css`, or
   only `pkt-tokens.min.css`). The counter itself needs no other CSS.

Always do these:

- **Give it a height.** The counter is `width: 100%; height: 100%` of its
  parent. A parent without a height makes it invisible.
- **Write fallback text inside the element**, in a `<time>` or `<span>`. It
  shows before the script runs and where there is no JavaScript. It cannot
  tick, so write something that stays true: the moment counted down to, or
  the start value.
- **Say what is being counted**, with `heading` (shown over the digits) or
  `label` (for screen readers only). Screen readers get the value as text;
  the shapes are hidden from them. The element also says milestones aloud by
  itself (every minute of the last ten, the last seconds, «Ferdig»). On a
  page with several counters, set `announce="off"` on all but the one that
  matters.
- **Leave the animation to the element.** It already follows
  `prefers-reduced-motion`. `calm` turns the animation off for everyone; offer
  it as a choice where the counter runs for long beside other content. Where
  nothing should ever move, use the variant `still`.

## Choose what it counts

| Wanted | Attributes |
|---|---|
| Countdown to a moment | `to="2027-01-01T00:00"` (local time, or with an offset: `+01:00`) |
| The time of day, as a clock | `clock` (with `units="hm"` for no seconds) |
| Time since a moment | `since="2026-01-01T00:00"` |
| Countdown of a length of time | `value="300"` (seconds) |
| Stopwatch | `direction="up"` |
| A count the page sets | `mode="count" direction="up" value="0"`, then `counter.set(n)` or `counter.add(1)` |
| 10, 9, 8 … by itself | `mode="count" value="10" interval="1"` |

More attributes:

- `units`: which units of time show, letters from `dhms`. Default `hms`. The
  smallest one sets how often it updates: `hms` every second, `hm` every
  minute. Use `dhms` or `dhm` when the moment is more than 99 hours away.
- `end`: the value it stops at. Default 0 when counting down, none when
  counting up.
- `step`, `interval`, `digits`: for `mode="count"`. `interval` is the seconds
  between automatic steps of size `step`; `digits` pads with zeros.
- `paused`: start standing still. Start it with `counter.start()`.

## Choose how it looks

`variant` is how the digits move (can be changed while it runs):

| `variant` | Name | Character |
|---|---|---|
| `flap` | Flapp | A station's split-flap board: each digit on a card whose flap falls. Classic, a little nostalgic. |
| `matrix` | Matrise | A lo-fi grid over the whole surface; the digits light up row by row. |
| `build` | Regn | Digits built of shapes that fall into place from above; pieces that no longer fit fall out. |
| `roll` | Rulleteller | A mechanical counter: wheels of 0–9 that roll, with the neighbouring digits faint above and below. Good for counts that jump. |
| `still` | Stille | No motion at all: a digit that changes is drawn anew. For screens where movement distracts. |

`face` is how the digits are drawn, whatever the variant:

| `face` | Character |
|---|---|
| `steps` | Squares with an angle in each outer corner. A good default. |
| `block`, `beads`, `joints` | The same thin digit in squares only, circles only, or rods with round joints. |
| `tall`, `wide`, `bold`, `posts`, `beams` | Other widths and weights. |
| `segment`, `tubes` | Calculator digits, with the unlit segments faint. |
| `board`, `dots` | A 5 × 7 dot matrix with diagonals, in squares or circles. The digits that are hardest to mix up. |
| `punched`, `halftone`, `weave`, `trio`, `confetti` | Playful: cut out of a block, big and small circles, two-coloured, all three shapes, random shapes. |
| `composition`, `balls` | Drawn by hand after Oslo Sans Medium, in shapes of three sizes and quiet shades of the ink; `balls` has big circles in the outer corners. Large and lively, for big screens. |
| `oslo-sans` | No shapes: the digits in plain Oslo Sans. The quiet choice. |

Every variant draws every face, except that `matrix` cannot draw `oslo-sans`
(it draws `dots` instead). Left out, each variant uses a face of its own.

Prefer `trio`, `board`, `dots` or `oslo-sans` where legibility matters most
(far-away screens, low vision): their digits differ most from each other.
`posts`, `punched` and `beams` differ least.

`theme`: `blue` (default, dark blue background), `green` (dark green),
`beige` (light beige), `red`, `yellow`, `lightBlue`, `lightGreen`, or black
and white with greys: `black` (white on black) and `white` (black on white).
Each is a combination of colours from the design manual; do not recolour it. Pick the one that fits the page; the page
around the counter should use the same background colour.

Around the digits:

- `padding`: air round the digits, 0 to 40, in percent of the width and
  height on each side. Use 10 to 20 on very large screens.
- `heading`, `subheading`: text over the digits. Or give the page's own
  elements the slots of those names (`<h2 slot="heading">`), which also show
  without JavaScript and keep the page's heading levels.
- `logo`: the Oslo logo at the top left, in the colour that belongs to the
  theme. It lies in a box of the background's colour on top of what the
  variant draws, with clear space on every side, so nothing shows behind it
  or comes close to it. It follows the counter's size; in a narrow counter
  the heading stands under it, and under 240 by 180 pixels it is left out. The design manual wants the Oslo shapes always together
  with the Oslo logo as sender, so set `logo` unless the page already shows
  the Oslo logo; never show two.
- `rainbow`: the digits in the colours of the rainbow, row by row, whatever
  the face (five to eight colours, by the rows the face has). They are the rainbow flag's colours, not Oslo's, shown
  as they are: some rows are faint on some themes (yellow on the light ones,
  orange on `red`), so not for where legibility matters most.
- `toning`: the digits in four shades of their colour, strongest at the
  top, whatever the face (plain type is striped). The shades belong to the
  theme. If `rainbow` is set too, the rainbow wins.
- `accent`: the heading and the labels in the theme's accent colour, where it
  can be read as text: yellow on `blue` and `green`. No effect on the others.
- `labels`: «timer», «minutter», «sekunder» under the digits, in the page's
  `lang`.

Ask the user which variant, face and theme they want when they have not
said, or let them try in the app, where every choice shows at once
(`npm run demo` in the `nedtelling` repository: http://localhost:5199, and
/siffer for all the faces). To build a chooser of faces into a page, use
`drawFace()` from `face-preview.js`, as the app does.

## Control it from JavaScript

```js
const counter = document.querySelector('oslo-counter')

counter.start()   // start, or carry on after a pause
counter.pause()
counter.reset()   // back to the start value, standing still
counter.add(1)    // add(-10) takes ten away
counter.set(42)   // the same as counter.value = 42
counter.value     // the value now: seconds, or the count
counter.running

counter.addEventListener('counter-done', () => { /* it has reached its end */ })
counter.addEventListener('counter-change', (event) => {
  // event.detail: { value, previous, running, done, text }
})
```

A counter with `to`, `since` or `clock` follows the clock: `set()`, `add()`,
`pause()` and `reset()` do nothing to it.

Changing `mode`, `direction`, `value`, `to`, `since`, `clock`, `units`, `step`,
`interval`, `end` or `digits` starts the count again. Changing anything about
how it looks (`variant`, `face`, `theme`, `padding`, `heading`, `logo`,
`labels`, `calm`) does not.

## Things that go wrong

- **Nothing shows:** the parent has no height, or the script was loaded
  without `type="module"`.
- **Plain text shows instead of shapes:** the module did not load. Check the
  path, and that all the files from `src/` were copied, `variants/` too.
- **The digits are small:** many digits in a wide, low box, or a wide face
  (`wide`, `bold`), or a narrow box. The digits always stand in one
  row, so show fewer `units` or pick a narrower face (`tall`, `block`).
- **The counter lies over the page's own menu or dialog:** it should not; its
  layers are kept to itself. Give the menu a `z-index` if it comes before the
  counter in the page.
- **The logo does not show:** the counter is smaller than 240 by 180 pixels.
- **It shows `00:00:00` at once:** `to` is in the past.
- **A five-minute countdown shows instead of the one asked for:** `to` was
  not understood. Write it as `YYYY-MM-DDTHH:MM`.
- **A count should not stop at 0:** set `direction="up"`, or `end` to the
  value it should stop at.

Do not restyle the shapes from the page, add shadows or gradients around
them, or crop the counter: the variants follow the rules for the Oslo shapes
in the design manual (designmanual.oslo.kommune.no).
