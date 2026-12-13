# Slik skrives en variant

En variant bestemmer hvordan sifrene beveger seg. Hvordan de er tegnet,
bestemmer siffertypen (`faces.js`), som velges for seg. En variant vet
ingenting om tid, telling eller innstillinger: den får beskjed om hvor sifrene
står, hvilke verdier de har og hvilken siffertype de skal tegnes i. Derfor kan
både variant og siffertype byttes mens telleren går.

`build.js` er referansen. Les den først.

## Kontrakten

En variant er én fil som eksporterer dette:

```js
export default {
  id: 'build',            // brukes i attributtet variant="build"
  title: 'Regn',          // navnet folk ser
  face: 'steps',          // siffertypen den tegner når ingen er valgt
  text: true,             // kan tegne siffertypen i ren tekst (oslo-sans)
  spec: (face) => faceSpec(face),  // plassen et siffer trenger, i moduler
  css: `…`,               // stiler, gjelder bare inne i telleren
  create(ctx) { return { render, update, done, destroy } },
}
```

`ctx` er `{ root, theme, calm, lang, face }`:

- `root`: elementet varianten tegner i. Det dekker hele telleren, og litt
  til på hver side, og er et rutenett av kvadratiske moduler. Én modul er
  `var(--m)` bred, i hele piksler. Logo, overskrift og benevning ligger i
  bokser oppå det varianten tegner; varianten trenger ikke rydde plass til dem.
- `theme`: fargene, se `palette.js`. De finnes også som CSS-variabler, til
  variantens egne stiler: `--bg`, `--ink`, `--ink-1` …, `--accent-1` …,
  `--quiet`, `--quiet-small`, `--text`, regnbuens farger `--r0` til `--r6`,
  og toningens fire farger `--t0` til `--t3`.
- `calm`: brukeren har bedt om mindre bevegelse. Da byttes alt uten animasjon.
- `face`: siffertypen. `face.glyph(tegn)` gir cellene i et siffer eller i
  kolon (`':'`): `{ x, y, shape, turn, tone, scale, size }`, én hel form per
  modul, eller per kvadrat av moduler: `size` er hvor mange moduler formen
  dekker bortover og nedover, fra `x` og `y` øverst til venstre (1 i nesten
  alle siffertypene; 2 og 4 i Komposisjon og Kuler). En variant som bare kan
  vise én form per modul, deler de store med `modulesOf(celle)` fra
  `faces.js`. Gi `size` videre til `makeTile()`, så blir brikken så stor.
  `toneColour(theme, tone)` i `palette.js` gir fargen, og `cellKey(celle)`
  sier om to celler tegnes likt. `face.w` og `face.h` er sifferets bredde og
  høyde i moduler. For en siffertype i ren tekst (`face.text`) finnes ingen
  celler: tegnet lages med `makeText()` i `shapes.js`.

Det `create` gir tilbake:

| Metode | Når | Hva den gjør |
|---|---|---|
| `render(grid, slots, { entrance })` | Første gang, og når plassene endrer seg (vindusstørrelse, flere sifre) | Tømmer `root` og tegner alt på nytt med verdiene i `slots`. Med `entrance: true` (første gang, etter bytte av variant, siffertype eller farge, og når tallet får flere eller færre sifre) kan sifrene komme inn med en animasjon, ellers står de der med en gang. |
| `update(slots, { direction, jump })` | Hver gang verdien endrer seg | Animerer sifrene som har fått ny verdi. `direction` er `1` (opp) eller `-1` (ned). `jump` er `true` når verdien hoppet mer enn ett steg. |
| `done()` | Telleren har nådd slutten | Finalen. Valgfri. Etterpå kalles alltid `render` før neste `update`. |
| `destroy()` | Varianten byttes ut | Stopper tidtakere og animasjoner. Ingenting skal gå videre etterpå. |

`grid` kommer fra `layout.js`:

- `grid.m`: modulens side i piksler. `grid.cols` og `grid.rows`: moduler
  bortover og nedover i hele telleren.
- `grid.cells`: én per plass, `{ slot, x, y, w, h }` i moduler.
- `grid.block`: `{ x, y, w, h }`, området sifrene dekker til sammen.

En `slot` er `{ kind, id, value }`. `kind` er `'digit'` (verdi 0–9), `'sep'`
(kolon mellom tidsenheter) eller `'gap'` (luft mellom tusener i et langt
antall; den står i `slots`, men har ingen celle i `grid.cells`). `id` er den samme fra gang til gang
(`s0` er enerne i sekundene), så bruk den som nøkkel.

`spec` kan også sette `gap`, `sepW`, `sepGap`, `gapW`, `margin` og `labelH`;
se `DEFAULT_SPEC` i `layout.js`.

## Regler alle varianter følger

**Tempo.** Verdien kan endre seg hvert sekund.

- Et siffer er ferdig med å bytte innen 700 ms.
- Kommer en ny verdi mens et siffer er i bevegelse, ender det alltid på den
  nyeste verdien. Ingenting henger igjen.
- Bare sifre som har endret seg, beveger seg.
- Animer bare `translate`, `scale`, `rotate`, `transform` og `opacity`, med
  CSS-overganger eller `element.animate()`. Ikke bygg DOM-en på nytt for hvert
  tikk, og fjern elementer som har gått ut. To unntak finnes, begge små:
  prikkene i kolon går mellom kvadrat og sirkel (`border-radius`,
  `pulseTile()` i `shapes.js`), og en klaff går fra fargen på kortets øvre
  halvdel til fargen på den nedre mens den faller (`background-color`,
  `flap.js`).

**Osloformene.** Byggesteinene er kvadratet, sirkelen og vinkelen, se
`shapes.js` og `faces.js`. Designmanualen sier at formene står på rutenettet
(designmanual.oslo.kommune.no/osloformer). Reglene under er dette repoets
egne, og strengere enn manualen:

- En form fyller en hel modul og kuttes aldri der den hviler.
- Former kan flyttes, skaleres og vris. Ingen skygger, graderinger, omriss
  eller uskarphet. Dybde lages med fargene temaet har til det (`theme.quiet`,
  `theme.quietSmall` og `theme.card` i `palette.js`), ikke med egne nyanser.
- En bevegelse fullføres: helt inn, helt ut, aldri stående igjen som en halv
  form.

**Farger.** Et siffer får fargene siffertypen gir cellene (`toneColour`). De
er alle lesbare mot bakgrunnen. `theme.accents` er bare til pynt.

**Klassenavn.** Elementet bruker selv `frame`, `stage`, `grid`, `labels`, `sr`
og alt som begynner med `oc-`, og `shapes.js` bruker `t` og `gt`. Velg andre
navn i variantens egne stiler.

**Lag.** Telleren er sin egen stabel (`isolation: isolate`), så en variant kan
bruke `z-index` fritt uten å havne over menyer og dialoger på siden rundt.

**Størrelse.** Alt måles i moduler (`var(--m)`), også det som animeres,
aldri i et eget antall piksler, og tegnes på nytt i `render`. Da fyller
telleren boksen sin uansett størrelse.

**Ro.** Når `calm` er sann, byttes verdier uten animasjon, og `done()` gjør
ingenting som beveger seg.

## Registrere en ny variant

De fem innebygde registreres i `oslo-counter.js`. «Stille» (`still.js`)
viser hvor lite som skal til: den er `build.js` med `calm` alltid sann. En egen variant registreres
slik:

```js
import { OsloCounter } from './src/oslo-counter.js'
import minVariant from './min-variant.js'

OsloCounter.register(minVariant)
```
