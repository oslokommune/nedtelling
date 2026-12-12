# Nedtelling

En stor, leken nedtelling, stoppeklokke, klokke eller teller for Oslo kommune,
bygget av de tre Osloformene: kvadratet, sirkelen og vinkelen.

![Nedtelling på fem minutter, med overskriften «Pause» og menyen nederst](docs/nedtelling.png)

Den fyller skjermen, kan settes i fullskjerm, og alt stilles inn i siden
selv: hva som telles, hvordan sifrene ser ut og beveger seg, farger,
overskrift og logo.

![Fire eksempler: klokke, antall, nedtelling til nyttår og sifre i regnbuens farger](docs/varianter.png)

## Kom i gang på ett minutt

1. Åpne **[nedtelling.tek.oslo.kommune.no](https://nedtelling.tek.oslo.kommune.no)**.
2. Velg hva som skal telles, og trykk **Start**. Trykk **Fullskjerm** når den
   skal opp på storskjerm.

Skal den virke uten nett, trykker du **Last ned** i menyen. Da får du hele
appen som én fil, `nedtelling.html`, som åpner seg i nettleseren når du
dobbeltklikker på den. Filen trenger ingenting annet. Skrift, farger og kode
ligger inne i den, og den henter ingenting fra nettet. Den samme filen ligger
i repoet som [`dist/nedtelling.html`](dist/nedtelling.html).

## Tre måter å bruke den på

| | Slik | Passer når |
|---|---|---|
| **Som et nettsted** | Åpne [nedtelling.tek.oslo.kommune.no](https://nedtelling.tek.oslo.kommune.no). Vil du ha ditt eget, legger du filen på en hvilken som helst nettserver: den er hele nettstedet. | Du vil i gang med en gang, eller dele en lenke som åpner akkurat din teller. |
| **Som en fil** | Last ned `nedtelling.html`, og åpne den rett fra disken. | Skjermen har ikke nett, eller du vil ha med deg telleren til et møte eller et arrangement. |
| **Som en del av din egen side** | Bruk elementet `<oslo-counter>` fra mappen `src/`. | Du lager en nettside og vil ha telleren inn i den, ved siden av annet innhold. |

De to første er appen, og beskrives under [Appen](#appen). Den tredje er for
utviklere, og beskrives under
[Oslo-teller på din egen side](#oslo-teller-på-din-egen-side).

## Appen

Appen er filen `nedtelling.html`. Den åpnes i Edge, Chrome, Safari eller
Firefox, og kan ligge på skrivebordet, sendes som vedlegg eller legges på en
nettserver.

Det er én meny: en linje nederst i vinduet.

- **Til venstre** tre faner med innstillinger, som åpner seg over linjen:
  «Tid og antall» (hva som telles, og hvor lenge), «Utseende» (bevegelse,
  farge, luft og siffer) og «Tekst og logo». Telleren viser hvert valg med en
  gang, og fortsetter der den var når utseendet eller enhetene byttes.
  Første gang står «Tid og antall» åpen.
- **I midten** det som styrer telleren: Start og Pause, Nullstill, og ett
  minutt mer eller mindre. En nedtelling til et tidspunkt har ingenting å
  styre, og da er midten tom; fanene og Fullskjerm står der de står.
- **Til høyre** Fullskjerm, og når appen ligger på en nettside også Last ned
  (lagrer appen som filen `nedtelling.html`) og Kopier lenke.
- **Menyen går bort** etter to sekunder når telleren går og ingen rører noe,
  og med en gang ved et trykk utenfor den. Den kommer tilbake når musa
  flyttes, skjermen berøres eller en tast trykkes.
- **Fullskjerm**: knappen, eller dobbeltklikk på telleren. `Esc` går ut
  igjen. Mellomrom starter og stopper.
- **Skjermen sovner ikke** mens telleren er i bruk: en nedtelling eller
  stoppeklokke mens den går, en nedtelling til et tidspunkt til den er
  framme, og en klokke og et antall hele tiden. Siden ber systemet holde
  skjermen på;
  nettleseren kan si nei, for eksempel ved lavt batteri.
- **Valgene huskes** til neste gang filen åpnes i samme nettleser. De står
  også i adressen, etter `#`, så en lenke viser den samme telleren:
  `nedtelling.html#start=900&tittel=Pause&farge=green`. Legg til `meny=0` for
  en skjerm ingen sitter ved: da åpner telleren uten menyen over seg.

| I adressen | Betyr | Verdier |
|---|---|---|
| `teller` | Hva som vises | `ned` (standard), `opp`, `til`, `tall-ned`, `tall-opp`, `klokke` |
| `start` | Der den starter | sekunder for `ned`, antallet for `tall-ned` og `tall-opp` |
| `til` | Tidspunktet det telles ned til | `2027-01-01T00:00` |
| `tempo` | Hvor ofte et antall teller av seg selv, i sekunder | `1`, `2`, `5`, `10`, `60`; `0` er bare med knappene |
| `viser` | Tidsenhetene | `dhms`, `hms`, `ms`, `s`, `dhm`, `hm`, `m`, `d`; uten denne velger appen selv |
| `bevegelse`, `siffer`, `farge` | Utseendet | som `variant`, `face` og `theme` under |
| `luft` | Luft rundt sifrene, i prosent | `5`, `10`, `20`, `30` |
| `tittel`, `undertittel` | Tekstene over sifrene | tekst |
| `benevning`, `rolig`, `aksent`, `regnbue` | Benevning under sifrene, ingen animasjon, tekst i aksentfarge, sifrene i regnbuens farger | `1` |
| `logo` | Skjul Oslologoen, som ellers vises | `0` |
| `meny` | Åpne uten menyen | `0` |

## Oslo-teller på din egen side

```html
<link rel="stylesheet" href="oslo-counter/oslo-counter.css">
<script type="module" src="oslo-counter/oslo-counter.js"></script>

<div style="height: 100vh">
  <oslo-counter to="2027-01-01T00:00" units="dhms" variant="flap" face="oslo-sans"
                heading="Godt nytt år" logo>
    <time datetime="2027-01-01T00:00">1. januar 2027</time>
  </oslo-counter>
</div>
```

Ren JavaScript uten avhengigheter og uten byggesteg. Teksten inne i elementet
er det som vises uten JavaScript, satt stort i Oslo Sans.

1. Kopier mappen `src/` inn i prosjektet, for eksempel som `oslo-counter/`.
2. Last `oslo-counter.css` (teksten uten JavaScript) og `oslo-counter.js`
   (som modul), som i eksempelet over.
3. Sørg for at siden har Oslo Sans. Punkt har den: `pkt.min.css`, eller bare
   `pkt-tokens.min.css` hvis siden ikke bruker Punkt ellers. Har ikke
   prosjektet Punkt, hentes det med
   `npm install @oslokommune/punkt-css @oslokommune/punkt-assets`;
   stilarket peker til skriftfilene i `punkt-assets` (`../fonts/`), så de må
   ligge der det venter dem.
4. Gi telleren en boks med høyde. Den fyller hele boksen, og regner ut
   størrelsen på nytt når boksen endrer seg. Sifrene står alltid på én linje,
   midt i boksen; i en smal boks blir de mindre.

### På en side som allerede har Punkt og Oslo Sans

Elementet tar ikke med seg noe av dette selv, og trenger heller ikke mer enn
at skriften Oslo Sans finnes på siden:

- **Har siden Punkt** (`pkt.min.css` eller `pkt-tokens.min.css`), finnes
  Oslo Sans allerede. Da trengs bare `oslo-counter.css` og
  `oslo-counter.js`. Ingenting lastes to ganger.
- **Stilene kolliderer ikke.** Alt telleren tegner, ligger i en lukket del av
  elementet (Shadow DOM). Sidens stiler og Punkt når ikke inn dit, og
  tellerens stiler lekker ikke ut. `oslo-counter.css` har bare regler for
  `oslo-counter` før skriptet har kjørt.
- **Fargene er tellerens egne.** Den bruker Oslo-fargene direkte, ikke
  Punkts fargevariabler, så den ser lik ut uansett hvilken Punkt-versjon
  eller hvilket tema siden har.
- **Uten Oslo Sans** på siden faller overskrift, benevning og Oslo
  Sans-sifrene tilbake på systemskriften. Formene tegnes som før.

Appen (`nedtelling.html`) er noe annet: en hel side, med sin egen kopi av de
Punkt-stilene menyen trenger og Oslo Sans bygget inn. Den er laget for å stå
alene. Skal den inn på en annen side, er det i en `<iframe>`.

### Hva den teller

| Attributt | Verdier | Standard | Forklaring |
|---|---|---|---|
| `mode` | `time`, `count` | `time` | Tid eller antall. |
| `direction` | `down`, `up` | `down` | Ned eller opp. |
| `value` | tall | 300 (fem minutter) for tid ned, ellers 0 | Der den starter: sekunder for tid, antallet for antall. |
| `to` | tidspunkt | | Teller ned til et tidspunkt, etter klokka. |
| `since` | tidspunkt | | Teller opp fra et tidspunkt, etter klokka. |
| `clock` | | | Viser klokkeslettet. `units` er da `hms` eller `hm`. |
| `units` | bokstaver fra `dhms` | `hms` | Hvilke tidsenheter som vises. Den minste bestemmer hvor ofte den oppdateres: `hms` hvert sekund, `hm` hvert minutt. |
| `interval` | sekunder | | Bare for antall: hvor ofte den teller av seg selv. Uten denne endres antallet bare med `add()` og `set()`. |
| `step` | tall | 1 | Bare for antall: hvor mye hvert tikk endrer. |
| `end` | tall | 0 når den teller ned | Der den stopper og sier fra. |
| `digits` | tall | 1 | Bare for antall: minste antall sifre. |
| `paused` | | | Starter stående stille. Fjern attributtet, eller kall `start()`. |

Tidspunkt skrives som `2027-01-01T00:00` (lokal tid) eller med tidssone,
`2027-01-01T00:00+01:00`.

### Hvordan den ser ut

| Attributt | Verdier | Standard | Forklaring |
|---|---|---|---|
| `variant` | `flap`, `matrix`, `build`, `roll` | `flap` | Hvordan sifrene beveger seg, se under. Kan byttes mens den går. |
| `face` | se under | variantens egen | Hvordan sifrene er tegnet. Velges uavhengig av variant. |
| `theme` | `blue`, `green`, `beige`, `red`, `yellow`, `lightBlue`, `lightGreen`, `black`, `white` | `blue` | Bakgrunnen og fargene som hører til, etter designmanualens eksempler på farger som harmonerer. `black` og `white` er svart-hvitt med gråtoner. |
| `padding` | 0–40 | 0 | Luft rundt sifrene, i prosent av bredden og høyden på hver side. Nyttig på store skjermer. |
| `heading` | tekst | | Overskrift over sifrene. |
| `subheading` | tekst | | En linje under overskriften. |
| `logo` | | | Viser Oslologoen øverst til venstre, i fargen som hører til temaet. |
| `rainbow` | | | Sifrene i regnbuens farger, rad for rad. Virker på alle siffertyper. |
| `accent` | | | Overskrift og benevning settes i temaets aksentfarge (gul på `blue` og `green`). På de andre temaene kan ikke aksentfargen leses som tekst, og teksten beholder sin farge. |
| `labels` | | | Viser «timer», «minutter» og «sekunder» under sifrene. |
| `label` | tekst | overskriften | Hva som telles, for skjermlesere: «Tid igjen til nyttår». |
| `calm` | | | Ingen animasjoner. Skjer av seg selv for dem som har bedt om mindre bevegelse. |
| `announce` | `off` | | Slår av opplesingen ved milepæler, se Tilgjengelighet. |

| `variant` | Navn | Hvordan sifrene beveger seg |
|---|---|---|
| `flap` | Flapp | Togstasjonens flapptavle: hvert siffer står på et kort, og flappen faller når tallet byttes. Ved hopp blar den gjennom tallene imellom. |
| `matrix` | Matrise | Et rutenett over hele flaten. Sifrene tennes rad for rad, små kvadrater hviler, og en og annen vinkel våkner. |
| `build` | Regn | Sifrene bygges av former som faller på plass ovenfra. Brikker som ikke passer lenger, faller ut. |
| `roll` | Rulleteller | Mekanisk telleverk: hjul med 0–9 som ruller, med nabotallene synlige over og under. |

Det varianten tegner, fyller hele boksen, helt ut til kantene. Logoen,
overskriften og benevningene ligger i hver sin boks oppå, så ingenting synes
eller beveger seg bak dem. Logoen står i hjørnet; overskriften står midt
mellom toppen og sifrene. Størrelsen på overskriften følger tekstmengden: et
ord settes stort, en setning mindre. Den tar bare plassen som er ledig over
sifrene, og får aldri sifrene til å krympe før den selv er så liten den kan bli. Boksene slutter på linjene i
rutenettet, så de aldri deler en form. Logoen har luft rundt seg på alle
sider: bredden av «Os» i logoen, som designmanualen krever. Sifrene
holder seg unna boksene øverst og like mye nederst, så de står midt i boksen
også med overskrift og logo. Logoen følger tellerens høyde og bredde. I en
smal teller (under 640 piksler) står overskriften under logoen i stedet for
ved siden av den, og i en veldig liten (under 240 × 180) utelates logoen.

### Siffertyper

`face` velger hvordan 0–9 er tegnet. Appen viser dem alle under «Utseende»,
og det samme gjør siden `/siffer` når demoen kjører (se
[Utvikling](#utvikling)).

![De 19 siffertypene](docs/siffer.png)

Skal siden ha sin egen velger, gir `OsloCounter.facesFor(variant)` siffertypene
en variant kan tegne, og `drawFace()` i `face-preview.js` tegner sifrene til
en av dem i et element, slik appen gjør.

| `face` | Navn | Kort fortalt |
|---|---|---|
| `block` | Blokk | Bare kvadrater, tre moduler bredt og fem høyt. |
| `steps` | Trapp | Som Blokk, med en vinkel i hvert ytterhjørne. |
| `beads` | Perler | Bare sirkler. |
| `joints` | Ledd | Kvadrater som stenger, sirkler i hjørner og kryss. |
| `tall` | Høy | Smal og høy. |
| `wide` | Bred | Lav og bred. |
| `bold` | Fet | Tykke streker og små åpninger. |
| `posts` | Stolper | Tykke stående streker, tynne liggende. |
| `beams` | Bjelker | Tynne stående streker, tykke liggende. |
| `segment` | Segment | Kalkulatorsifre, med de slukkede segmentene i en rolig nyanse. |
| `tubes` | Lysrør | De samme segmentene, av sirkler. |
| `board` | Lystavle | Fem ganger sju kvadrater, med skrå streker. |
| `dots` | Prikk | Den samme tavla med sirkler. |
| `punched` | Stanset | Sifferet er stanset ut av en blokk. |
| `halftone` | Halvtone | Store sirkler der sifferet er, små der det ikke er. |
| `weave` | Vev | Liggende og stående streker i hver sin farge. |
| `trio` | Trio | Vinkler i hjørnene, sirkler der streker møtes, kvadrater imellom. |
| `confetti` | Konfetti | Tilfeldige former og farger langs strekene. |
| `oslo-sans` | Oslo Sans | Ingen former: sifrene satt rett i Oslo Sans. |

Alle variantene tegner alle siffertypene, med ett unntak: Matrise kan ikke
tegne `oslo-sans`, og tegner da sin egen (`dots`).

`rainbow` setter sifrene i regnbuens farger, rad for rad, og virker på alle
siffertypene. Hvilke farger det blir, følger antall rader i siffertypen:

| Rader | Farger |
|---|---|
| 8 | Rød, oransje, gul, grønn, turkis, blå, indigo, fiolett. |
| 7 | Regnbuen: rød, oransje, gul, grønn, blå, indigo, fiolett. |
| 6 | Uten indigo, som i regnbueflagget. |
| 5 | Rød, gul, grønn, blå, fiolett. |

Det er de samme fargene i alle høyder: en lav siffertype har færre av dem, en
høy har turkis i tillegg.

Oslo Sans har ingen rader, og får alltid de sju fargene som sju striper over
sifferhøyden.

Fargene er ikke Oslo-farger, og vises nøyaktig som de er, uten tilpasning
til bakgrunnen. Ikke alle stripene er derfor like lette å se overalt: gult er
svakt på de lyse bakgrunnene, oransje på rødt, og indigo og fiolett på de
mørke.

### Styre den fra JavaScript

```js
import { OsloCounter } from './oslo-counter/oslo-counter.js'

const counter = document.querySelector('oslo-counter')

counter.start()        // start, eller fortsett etter pause
counter.pause()
counter.reset()        // tilbake til startverdien, stående stille
counter.add(1)         // én opp; add(-10) er ti ned
counter.set(42)        // samme som counter.value = 42
counter.value          // verdien nå
counter.running        // om den går

OsloCounter.variants              // [{ id, title }] for bevegelsene
OsloCounter.themes                // [{ id, title }] for fargetemaene
OsloCounter.facesFor('roll')      // siffertypene en variant kan tegne
OsloCounter.defaultFace('roll')   // siffertypen den bruker når ingen er valgt
OsloCounter.register(minVariant)  // en egen variant, se src/variants/README.md

counter.addEventListener('counter-change', (event) => {
  // event.detail: { value, previous, running, done, text }
})
counter.addEventListener('counter-done', () => {
  // nedtellingen er i mål
})
```

En teller som følger klokka (`to`, `since` eller `clock`) kan ikke settes
eller stoppes: den viser alltid riktig tid.

### Eksempler

```html
<!-- Fem minutter, som starter når noen trykker på knappen -->
<oslo-counter id="pause" value="300" units="ms" paused><span>05:00</span></oslo-counter>
<button type="button" onclick="document.getElementById('pause').start()">Start</button>

<!-- Stoppeklokke -->
<oslo-counter direction="up" units="hms"><span>00:00:00</span></oslo-counter>

<!-- Et antall som siden selv oppdaterer -->
<oslo-counter mode="count" direction="up" value="1284" variant="roll"><span>1284</span></oslo-counter>
<script type="module">
  const counter = document.querySelector('oslo-counter')
  setInterval(async () => counter.set((await (await fetch('/antall')).json()).antall), 5000)
</script>

<!-- Ti, ni, åtte … -->
<oslo-counter mode="count" value="10" interval="1" variant="build"><span>10</span></oslo-counter>
```

## Uten JavaScript

Teksten inne i elementet vises stort og midtstilt, i temaets farger. Legg den
i et eget element (`<time>` eller `<span>`), så tilpasser den seg boksen.
Den kan ikke telle uten JavaScript, så skriv noe som er sant uansett:
tidspunktet det telles ned til, eller startverdien.

Overskrift og undertittel kan også stå som egne elementer i siden, i stedet
for som attributter. Da vises de uten JavaScript også, og siden bestemmer
selv overskriftsnivået:

```html
<oslo-counter to="2027-01-01T00:00">
  <h2 slot="heading">Godt nytt år</h2>
  <p slot="subheading">Så lenge er det igjen av 2026</p>
  <time datetime="2027-01-01T00:00">1. januar 2027</time>
</oslo-counter>
```

Er teksten mye lengre eller kortere enn «00:00:00», setter
`--oslo-counter-chars` antall tegn den skal få plass til
(`style="--oslo-counter-chars: 14"`).

Telleren trenger en nettleser fra 2023 eller nyere (Chrome og Edge 111,
Safari 16.4, Firefox 121). Eldre nettlesere viser teksten uten JavaScript.

## Tilgjengelighet

### For skjermlesere

Formene er skjult for skjermlesere. I stedet har telleren to tekster:

- **Verdien akkurat nå**, som en setning («2 timer, 5 minutter og 30
  sekunder», eller «13:05» for en klokke), i et element med `role="timer"`.
  Den har navn etter `label` eller overskriften («Pause: 5 minutter»). Den
  leses ikke opp av seg selv, men finnes der når brukeren går til telleren.
- **Milepæler**, i et felt som leses opp av seg selv (`aria-live="polite"`,
  altså når skjermleseren er ferdig med det den holder på med). En
  skjermleser som leste hvert tikk, ville aldri blitt ferdig, så bare dette
  leses:

| Hva som vises | Leses opp av seg selv |
|---|---|
| Nedtelling, også til et tidspunkt | Hver hele time. Hvert tiende minutt den siste timen. Hvert minutt de siste ti minuttene. Så «30 sekunder», «10 sekunder», «5», «4», «3», «2», «1» og «Ferdig». |
| Nedtelling uten sekunder (`units="hm"`) | Det samme ned til «1 minutt», og så «Ferdig». |
| Stoppeklokke | Hvert minutt de første ti minuttene. Hvert tiende minutt den første timen. Deretter hver hele time. |
| Antall med knappene | Hver endring. |
| Antall som teller av seg selv | Hvert tiende tall, de fem siste før mål, og «Ferdig». Går det ti sekunder eller mer mellom hvert tikk, leses hvert tall. |
| Klokke | Hver hele time («14:00»). |
| Alle som kan stilles | Et hopp på mer enn ett steg (ett minutt mer eller mindre, `set()`, `add()`) leses opp med en gang. |

Tallene og enhetene skrives på språket siden er merket med (`lang`), og
«Ferdig» finnes på bokmål, nynorsk, engelsk, svensk og dansk.
`announce="off"` slår opplesingen av, for sider med flere tellere: la bare
den viktigste snakke.

Dette er det koden sender ut. Det er ikke prøvd med en ekte skjermleser
(VoiceOver, NVDA eller JAWS) ennå.

### Ellers

- **Bevegelse:** Med `prefers-reduced-motion` byttes sifrene uten animasjon.
  `calm` gjør det samme for alle; i appen heter valget «Rolig, uten
  animasjon».
- **Tastatur:** Appen kan brukes med bare tastatur. Menyen blir stående så
  lenge den har tastaturfokus, og knappene i den kan nås av skjermlesere
  også når den ikke synes.
- **Kontrast:** Sifre tegnes bare i farger som har minst 3:1 i kontrast mot
  bakgrunnen, og tekst minst 4,5:1. Unntakene er sifre i regnbuens farger
  (`rainbow`), der flaggets farger vises som de er, og kolonet, som er valgt
  for å harmonere og er svakt på noen temaer.
- **Lesbarhet:** Siffertypene er ikke like lette å lese. Siden `/siffer` i
  demoen viser for hver type hvilke to sifre som er likest, og hvor mange
  moduler som skiller dem. Etter det målet skiller sifrene seg mest i `trio`,
  `board` og `dots`, og minst i `posts`, `punched` og `beams`. Velg en av de
  første, eller `oslo-sans`, der lesbarhet betyr mest.
- **Uten JavaScript** vises teksten inne i elementet, stort, i Oslo Sans.

## Utvikling

```sh
npm install      # henter Punkt (Oslo Sans og stilene til menyen); krever Node 26 eller nyere
npm run demo     # http://localhost:5199
npm test         # motoren, formatet, oppsettet og temaene
npm run build    # lager dist/nedtelling.html av app/ og src/
```

| Lenke | Viser |
|---|---|
| [/](http://localhost:5199/) | Appen, rett fra kildefilene. |
| [/fil](http://localhost:5199/fil) | Appen som den ferdige filen. |
| [/eksempler](http://localhost:5199/eksempler) | Telleren i bokser av ulik størrelse. |
| [/siffer](http://localhost:5199/siffer) | Alle siffertypene. |
| [/uten-js](http://localhost:5199/uten-js) | Telleren uten JavaScript. |

Ren JavaScript uten avhengigheter og uten byggesteg for elementet. Appen
bygges til én fil av `tools/build-app.mjs`, som også er uten avhengigheter.
`dist/nedtelling.html` ligger i repoet, så den kan lastes ned uten å bygge
noe. Kjør `npm run build` når `app/` eller `src/` er endret.

### Publisering

En merge til `main` publiserer appen. GitHub kjører da
`.github/workflows/publish.yml`, som tester, bygger og legger
`dist/nedtelling.html` ut som forsiden på nedtelling.tek.oslo.kommune.no med
GitHub Pages. En pull request blir testet og bygget, men ikke publisert.
Kjøringen stopper hvis filen i repoet ikke er den koden bygger, altså hvis
noen har glemt `npm run build`.

`AGENTS.md` har reglene for dem som endrer koden, og
`skills/oslo-counter/SKILL.md` er en instruksjon til KI-agenter som skal
bruke telleren i et annet prosjekt.

### Slik er den bygget

```
src/
  oslo-counter.js    elementet: limet mellom motor, oppsett, siffertype og variant
  oslo-counter.css   teksten uten JavaScript
  engine.js          hva verdien er nå, og når den endrer seg
  format.js          fra verdi til plasser: sifre og kolon
  layout.js          hvor plassene står, i et rutenett av moduler
  faces.js           siffertypene: 0–9 tegnet med formene
  palette.js         Oslo-fargene, nyansene og fargetemaene
  shapes.js          de tre Osloformene
  logos.js           Oslologoen i fargene temaene bruker
  face-preview.js    tegner en siffertype i et element, for velgere
  variants/          én fil per variant, og README.md om å skrive en ny
app/                 appen: siden, stilene og skriptet som styrer den
dist/                appen som én fil, laget av npm run build
demo/                eksempelsidene og den lille serveren
test/                tester for motoren, formatet, oppsettet og temaene
tools/               skriptene som bygger appen og lager logos.js
docs/                skjermbildene i denne README-en
skills/oslo-counter/ instruksjon til KI-agenter som skal bruke telleren
```

Motoren vet ikke hvordan noe ser ut, og en variant vet ikke hva som telles.
En siffertype sier hvilke former et siffer består av, og en variant sier
hvordan de beveger seg. Alle varianter får sifrene plassert av det samme
oppsettet, så de står på samme sted uansett variant, og både variant og
siffertype kan byttes mens telleren går.

## Kilder

- **[Designmanualen for Oslo kommune](https://designmanual.oslo.kommune.no/)**:
  Osloformene og rutenettet de står på, Oslo-fargene og hvilke som
  harmonerer, Oslologoen med fargene den kan ha og luften den skal ha rundt
  seg, og skriften Oslo Sans.
- **[Punkt](https://punkt.oslo.kommune.no/)**, Oslo kommunes designsystem:
  knapper, skjemafelt og typografi i menyen (`@oslokommune/punkt-css`), og
  filene til Oslo Sans (`@oslokommune/punkt-assets`).
- **Oslologoen** i `src/logos.js` er laget av de offisielle logofilene fra
  designmanualen, uendret.

## Brudd med den visuelle identiteten, og hvorfor

Telleren følger designmanualen: Oslo-fargene i kombinasjonene manualen viser
at harmonerer, Oslo Sans, formene på rutenettet, og logoen i godkjente farger
med luft rundt seg (bredden av «Os» i logoen, på alle sider). Fire steder
bryter den bevisst med manualen:

| Brudd | Hva manualen sier | Hvorfor vi gjør det likevel |
|---|---|---|
| **Sifre i regnbuens farger** (`rainbow`) | Bare Oslo-fargene, svart og hvitt skal brukes. | Regnbuen er et eget, valgfritt uttrykk for markeringer som Pride, og den er ikke regnbuen uten sine egne farger. Fargene vises nøyaktig som de er, og er aldri på som standard. |
| **Én aksentfarge utenfor fargefamilien** (gult kolon på blått og grønt, rødt på beige og lyseblått) | Manualen viser fargekombinasjoner som harmonerer, familie for familie. Aksenten er ikke blant eksemplene der. | Et kolon i samme farge som sifrene ble dødt. Aksenten er liten, brukes bare til kolon, pynt og tekst, og rødt settes aldri sammen med grønt. |
| **Svakt kolon på fem temaer** (rødt på beige, lyseblått og gult, lys beige på rødt, gult på lysegrønt; kontrast fra 1,3 til 2,1) | God kontrast og lesbarhet skal ivaretas. | Kolonet er valgt for å harmonere med sifrene, ikke for kontrast. Tiden leses av sifrene, som alltid har minst 3:1 mot bakgrunnen. |
| **Logoen kan slås av** | Osloformene skal alltid brukes sammen med Oslologoen som avsender. | Telleren kan stå på en side som allerede har logoen, og to logoer skal det ikke være. I appen er logoen på som standard. |

To ting er strengere enn manualen krever, av hensyn til helheten: formene
står alltid på rutenettet, én form per modul, og de får aldri skygger,
graderinger eller omriss. Nyanser brukes slik manualen åpner for: bare
lysere, bare av de seks sterkeste fargene, og aldri under 50 %. Gråtonene i
de svart-hvite temaene er lysere nyanser av Oslo svart, slik manualens egne
eksempler på fargekombinasjoner viser gråtoner.

## Lisens

Koden er åpen under [MIT-lisensen](LICENSE): bruk den, endre den og del den
videre.

To ting er ikke med i lisensen. De hører til Oslo kommunes visuelle identitet
og kan bare brukes av Oslo kommune, etter reglene i
[designmanualen](https://designmanual.oslo.kommune.no/):

- **Oslologoen**: `src/logos.js`, og innebygd i `dist/nedtelling.html`.
- **Skriften Oslo Sans**: innebygd i `dist/nedtelling.html`, hentet fra Punkt.

Den ferdige filen `dist/nedtelling.html` har begge i seg, og er derfor til
bruk i Oslo kommune. Elementet `<oslo-counter>` fra `src/` har ingen av dem
uten at siden ber om det: logoen vises bare med attributtet `logo`, og uten
Oslo Sans på siden settes teksten i systemets egen skrift.
