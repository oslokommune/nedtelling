# AGENTS.md

Instructions for AI coding agents (and humans) working in this repo. This
file is the single source of agent instructions; `CLAUDE.md` only points
here.

## What this is

Two things in one repo:

- **Osloteller**: `<oslo-counter>`, a big, playful countdown, stopwatch or
  counter for Oslo kommune, drawn with the three Oslo shapes (square, circle,
  angle). How the digits move (five variants) and how they are drawn (21
  faces) are chosen apart. Plain JavaScript modules, no dependencies, no
  build step. It is the `src/` folder.
- **Nedtelling**, the app: one page (`app/`) with the counter in the whole
  window and every setting in the page itself, for people who do not write
  code. `npm run build` makes it one file, `dist/nedtelling.html`, which is
  what they are given.

`README.md` and the files in `docs/` (Norwegian) are the documentation for
people who use either: the README is the front page (what it is, pictures,
ready-made links), and the details are in `docs/`. Keep them true to the
code in the same change.

To *use* the counter in another project, follow `skills/oslo-counter/SKILL.md`.
Keep that file current when attributes, methods, events, variants or themes
change: it is what other agents read.

## Run it

```sh
npm install     # Punkt's CSS and Oslo Sans, used by the app and the demo pages
npm run demo    # http://localhost:5199 (the app), /fil, /siffer, /eksempler and /uten-js
npm test        # the engine, the format, the layout and the themes (node --test, no browser)
npm run build   # dist/nedtelling.html, from app/ and src/
```

The app sets the counter's attributes and keeps what is chosen after the `#`
of the address (`/#teller=tall-ned&start=10&bevegelse=build&farge=green&meny=0`),
so any state can be opened directly, also for screenshots. The tests cover
what needs no browser; everything that is drawn is verified by looking: in the
app, in every variant the change can touch.

`dist/nedtelling.html` is committed, so people can download it without
building. Run `npm run build` in the same change whenever `app/` or `src/`
changes, and open `/fil` to see that the file works. The workflow that
publishes the app checks that the committed file is the one the code builds.

## How it is put together

Three parts that know nothing of each other, and the element that joins them:

- `src/engine.js`: what the value is and when it changes next. Always worked
  out from a clock, never by counting ticks.
- `src/format.js` and `src/layout.js`: from a value to slots (digits and
  colons), and where each slot goes in a grid of square modules in whole
  pixels. One layout for all variants, so a digit stands in the same place
  whichever variant draws it.
- `src/faces.js`: how the digits are drawn. A face gives a digit as cells,
  one whole shape to a module. Most faces are one skeleton (the seven
  segments) with different measures and rules, so a new face is a few lines.
  Two are drawn by hand after Oslo Sans Medium (`src/compositions.js`), with
  shapes of two by two and four by four modules too (`size` in a cell); a
  variant that shows one shape to a module splits them with `modulesOf()`.
  `/siffer` in the demo shows them all.
- `src/variants/*.js`: how a digit moves. One file per variant, with its CSS
  inside. A variant draws whatever face it is given. `src/variants/README.md`
  (Norwegian) is the contract; `build.js` is the reference.
- `src/logos.js`: the Oslo logo, made by `tools/make-logos.mjs` from the
  official files of the design manual. Don't edit the drawings by hand.
- `src/oslo-counter.js`: the custom element. Shadow DOM; the text in the
  light DOM is the fallback without JavaScript, styled by
  `src/oslo-counter.css`.
- `app/`: the app. `app.js` holds what is chosen as one `state`, puts it on
  the counter as attributes, and writes it to the address and the browser's
  storage. It imports from `src/` with relative paths.
- `tools/build-app.mjs`: makes the app one file. It has its own small
  bundler, which knows only the forms of `import` and `export` used here
  (named and default, at the start of a line) and stops on any other.

## The design manual

Read designmanual.oslo.kommune.no before changing how anything looks: at
least /farger, /oslologo, /osloformer and /rutenett-og-komposisjon, pictures
included (the rules for colour combinations and for air round the logo are
only in pictures). Follow it, and when something here breaks with it, say so
in the list below and in `docs/visuell-identitet.md`. Keep apart what the
manual requires («skal», «kun»), what it recommends and what it only shows
as an example: the colour combinations are examples, so another combination
of Oslo colours is not a breach. Never call something a breach without the
manual's own words for it. Never find colours that go together by
measuring contrast: contrast says whether something can be read, not whether
it looks right. Take combinations from the manual, then check their contrast
(`npm test` does, for every theme).

Where this repo knowingly breaks with the manual (`docs/visuell-identitet.md` says why):

- **The rainbow** (`rainbow`, which colours any face row by row) uses the
  rainbow flag's colours, which are not Oslo colours, as they are. Some stripes are faint on some
  backgrounds.
- **The colon is chosen to go with the digits, not for contrast**, and is
  faint on five themes (`beige`, `red`, `yellow`, `lightBlue`, `lightGreen`).
- **The app has an icon of its own**, «3·2·1» in the face `block`
  (`app/icon.svg`, made by `tools/make-icon.mjs`). The manual does not let
  the Oslo shapes be put together as a mark; the icon is three digits, and
  only in the browser's tab.
- **Deeper shades of blue and green**: on `blue` and `green` (and the cards
  of `lightBlue` and `lightGreen`) the shades are the ink turned towards its
  dark colour (`deep()` in `palette.js`), where the manual has only lighter
  turns towards white. Every other shade is a lighter turn of the family's
  colours.

Not breaches, but choices the manual does not show (same document):

- **One accent from outside the colour family** in each theme (the yellow
  colon on blue). The combination is not among the manual's examples.
- **Greys in the digits on red and yellow**: the shades of the faces drawn by
  hand and of the toning (`shades`, `toning` in `palette.js`). The examples
  show red and yellow with the beiges and black, and greys with black.
- **The logo can be turned off**, for a page that carries it elsewhere. The
  manual wants shapes put together to have the Oslo logo as sender, so where
  the counter stands alone the logo stays on. The app shows it unless it is
  taken away, the element when asked (`logo`).

## Rules

- **A variant must take a new value every second.** A digit finishes changing
  within 700 ms, always ends on the newest value, and only digits that changed
  move. Animate `translate`, `scale`, `rotate`, `transform` and `opacity`
  only; do not rebuild the DOM on a tick. Two things are animated besides,
  each small and each asked for: the colon's dots go between square and
  circle (`border-radius`, `pulseTile()` in `shapes.js`), and a flap goes
  from the colour of the card's upper half to that of its lower as it falls
  (`background-color`, `flap.js`).
- **The Oslo shapes sit on the grid** (designmanual.oslo.kommune.no/osloformer
  and /rutenett-og-komposisjon: the grid is always the basis for size and
  placement). On top of that this repo has rules of its own, stricter than
  the manual: a shape fills one whole module (or a whole square of them, in
  the faces drawn by hand, standing on the grid of the small ones) and is
  not cut where it rests;
  shapes may move, scale and turn, but get no shadows, gradients, outlines or
  blur; a movement is finished, never left as half a shape. Depth is made
  with shades of colour.
- **Colours are the Oslo colours, in the combinations the design manual
  shows** (designmanual.oslo.kommune.no/farger, the picture of combinations
  that go well together): blues with blues and beiges, greens with greens and
  beiges, red and yellow with beiges and black, black with greys. A theme in
  `src/palette.js` is one such family, plus one accent from outside it for
  small things (the colon, decoration, text where it can be read): yellow on
  dark blue and the greens, red on the light ones, never red with green.
  Look at that picture before adding or changing a theme. Digits are drawn in
  `theme.inks` only, decoration in `theme.accents`. A shade is never a colour
  of its own: only a weaker or stronger turn of a main colour already there,
  like the background a little lighter for a card, or a second ink a little
  weaker than the first. The rainbow is the one exception: the flag's
  colours, shown as they are.
  There is no light or dark mode: the themes are coloured surfaces.
- **Everything is measured in modules**, never in a number of pixels of its
  own, so the counter fills any box: `var(--m)` in styles and in what is
  animated, and `grid.m` where a number is needed (the element's own boxes
  and labels), which is then worked out again whenever the size changes.
- **The digits stand in one row, in the very middle of the box.** The row is
  never broken, whatever the size of the screen; a narrow box gets smaller
  digits. The digits keep clear of the boxes at the top, and of as much at
  the bottom, so the middle stays the middle.
- **A variant draws every face**, the one in plain type too where it can
  (`text: true`). Check a change to a variant with several faces: a thin one,
  a bold one, one with several colours (`trio`), one with big shapes
  (`composition`), `oslo-sans`, and one of them with `rainbow` or `toning`.
- **What a variant draws fills the whole counter**, out to every edge. The
  logo, the heading and the labels lie in boxes on top of it, in the
  background's colour, each ending on a line of the grid so it never cuts a
  shape. Nothing starts or stops in mid-air.
- **The logo stands alone.** Nothing shows or moves behind its box, and it
  comes only in the colour the design manual allows on the theme's
  background. The box gives it clear space of a good half of its height on
  every side (what the official logo files have round the drawing).
- **The rainbow is a way to colour a face, not a face** (`rainbowOf()` in
  `faces.js`): every row of a digit gets its colour, by the height of the
  face. A variant needs to know nothing about it; a face in plain type is
  striped by `makeText()`. The colours are exact: never change one to make
  it easier to see on a background. The toning (`tonedOf()`) is the same
  kind of thing: four shades of the ink, by the fifth of the digit a shape
  stands in, from the theme's `toning`.
- **Faces must be readable.** A face is kept only if its digits can be told
  apart at a distance; `closestPair()` in `faces.js` gives a rough measure.
- **Variants can be swapped while the counter runs.** Nothing about what is
  counted may live in a variant, and a variant's `destroy()` leaves nothing
  running (the element cancels what still moves in the variant's grid, as a
  last resort).
- **Text on the page is Oslo Sans, and the app's controls are Punkt**, in
  Punkt's own markup (`node_modules/@oslokommune/punkt-css/dist/html/`).
- **The app file stands alone.** It fetches nothing: no CDN, no fonts or
  icons from the net, no analytics. The build stops if a style points out of
  the file, and puts the icon inside it. The one address in it is the picture
  for shared links (`og:image`, `app/share.png`), which the service showing a
  link fetches, never the app; `publish.yml` puts it beside the page.
- **The app is for people who do not write code.** One menu, the line along
  the bottom: three sheets of settings to the left, what runs the counter in
  the middle, and to the right what is done with the whole of it (every
  choice back to the defaults, download, copy the link, fullscreen), each
  always in the same place. Plain Norwegian
  words, one way to do each thing, what can be chosen is shown and pressed
  directly (no preview with a button beside it), and every choice shows on
  the counter at once. A new setting also gets a name in the address
  (`read()` and `write()` in `app.js`) and a line in the table in `docs/appen.md`.
  The address holds every choice, not only what differs from the default, so
  a link keeps showing the same counter when a default changes; an address
  that lacks a choice gets the default.
- **Everything works with a keyboard and a screen reader.** The menu hides by
  opacity only, so its buttons stay reachable; what the counter says aloud is
  decided by `milestone()` in `format.js`.
- **Most of Oslo kommune uses Edge.** Check there too.
- **One way to show one thing.** The same spacing, type size and control
  wherever the role is the same; look at a screenshot before calling visual
  work done.
- Code, comments and identifiers are in English, and so are commit messages
  and the workflow (the practice in Oslo kommune). The README, the app, the
  demo and other text its users read are in Norwegian.
- **A merge to main is a release.** `.github/workflows/publish.yml` tests,
  builds and publishes `dist/nedtelling.html` as the site, with GitHub Pages,
  and stops if the committed file is not what the code builds. So nothing is
  pushed to, or merged into, main without the maintainer asking for it.
