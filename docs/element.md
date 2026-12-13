# Osloteller på din egen side

Telleren er elementet `<oslo-counter>`, og kan brukes på en hvilken som helst
nettside. Det er det samme elementet appen er bygget på.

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

## På en side som allerede har Punkt og Oslo Sans

Elementet tar ikke med seg noe av dette selv, og trenger heller ikke mer enn
at skriften Oslo Sans finnes på siden:

- **Har siden Punkt** (`pkt.min.css` eller `pkt-tokens.min.css`), finnes
  Oslo Sans allerede. Da trengs bare `oslo-counter.css` og
  `oslo-counter.js`. Ingenting lastes to ganger.
- **Stilene kolliderer ikke.** Alt telleren tegner, ligger i en lukket del av
  elementet (Shadow DOM). Sidens stiler og Punkt når ikke inn dit, og
  tellerens stiler lekker ikke ut. `oslo-counter.css` har bare regler for
  `oslo-counter` før skriptet har kjørt.
- **Fargene er tellerens egne.** Den bruker Oslofargene direkte, ikke
  Punkts fargevariabler, så den ser lik ut uansett hvilken Punkt-versjon
  eller hvilket tema siden har.
- **Uten Oslo Sans** på siden faller overskrift, benevning og Oslo
  Sans-sifrene tilbake på systemskriften. Formene tegnes som før.

Appen (`nedtelling.html`) er noe annet: en hel side, med sin egen kopi av de
Punkt-stilene menyen trenger og Oslo Sans bygget inn. Den er laget for å stå
alene. Skal den inn på en annen side, er det i en `<iframe>`.

## Hva den teller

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

## Hvordan den ser ut

| Attributt | Verdier | Standard | Forklaring |
|---|---|---|---|
| `variant` | `flap`, `matrix`, `build`, `roll`, `still` | `flap` | Hvordan sifrene beveger seg, se under. Kan byttes mens den går. |
| `face` | se under | variantens egen | Hvordan sifrene er tegnet. Velges uavhengig av variant. |
| `theme` | `blue`, `green`, `beige`, `red`, `yellow`, `lightBlue`, `lightGreen`, `black`, `white` | `blue` | Bakgrunnen og fargene som hører til, etter designmanualens eksempler på farger som harmonerer. `black` og `white` er svart-hvitt med gråtoner. |
| `padding` | 0–40 | 0 | Luft rundt sifrene, i prosent av bredden og høyden på hver side. Nyttig på store skjermer. |
| `heading` | tekst | | Overskrift over sifrene. |
| `subheading` | tekst | | En linje under overskriften. |
| `logo` | | | Viser Oslologoen øverst til venstre, i fargen som hører til temaet. |
| `rainbow` | | | Sifrene i regnbuens farger, rad for rad. Virker på alle siffertyper. |
| `toning` | | | Sifrene i fire nyanser av sifferfargen, sterkest øverst og svakest nederst. Virker på alle siffertyper. Er `rainbow` også satt, vinner regnbuen. |
| `accent` | | | Overskrift og benevning settes i temaets aksentfarge (gul på `blue` og `green`). På de andre temaene kan ikke aksentfargen leses som tekst, og teksten beholder sin farge. |
| `labels` | | | Viser «timer», «minutter» og «sekunder» under sifrene. |
| `label` | tekst | overskriften | Hva som telles, for skjermlesere: «Tid igjen til nyttår». |
| `calm` | | | Ingen animasjoner. Skjer av seg selv for dem som har bedt om mindre bevegelse. |
| `announce` | `off` | | Slår av opplesingen ved milepæler, se [Tilgjengelighet](tilgjengelighet.md). |

| `variant` | Navn | Hvordan sifrene beveger seg |
|---|---|---|
| `flap` | Flapp | Togstasjonens flapptavle: hvert siffer står på et kort, og flappen faller når tallet byttes. Ved hopp blar den gjennom tallene imellom. |
| `matrix` | Matrise | Et rutenett over hele flaten. Sifrene tennes rad for rad, små kvadrater hviler, og en og annen vinkel våkner. |
| `build` | Regn | Sifrene bygges av former som faller på plass ovenfra. Brikker som ikke passer lenger, faller ut. |
| `roll` | Rulleteller | Mekanisk telleverk: hjul med 0–9 som ruller, med nabotallene synlige over og under. |
| `still` | Stille | Ingen bevegelse: et siffer som endres, tegnes bare på nytt. Som Regn med `calm`, alltid. |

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

## Siffertyper

`face` velger hvordan 0–9 er tegnet. Appen viser dem alle under «Utseende»,
og det samme gjør siden `/siffer` når demoen kjører (se
[Utvikling](utvikling.md)).

![Siffertypene, slik siden /siffer viser dem](siffer.png)

Skal siden ha sin egen velger, gir `OsloCounter.facesFor(variant)` siffertypene
en variant kan tegne, og `drawFace()` i `face-preview.js` tegner sifrene til
en av dem i et element, slik appen gjør.

| `face` | Navn | Kort fortalt |
|---|---|---|
| `block` | Blokk | Bare kvadrater, tre moduler bredt og fem høyt. |
| `steps` | Trapp | Som Blokk, med vinkler i ytterhjørnene. |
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
| `composition` | Komposisjon | Tegnet for hånd etter Oslo Sans halvfet, av former i tre størrelser og nyanser av sifferfargen. |
| `balls` | Kuler | Som Komposisjon, med store kuler i hjørnene øverst og nederst. |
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

`toning` farger sifrene i fire nyanser av sifferfargen, fra den som står
sterkest mot bakgrunnen øverst til den svakeste nederst, etter hvilken femdel
av sifferet hver form står i. Den virker på alle siffertypene, og Oslo Sans
får nyansene som striper. Nyansene hører til temaet, og er de samme som
Komposisjon og Kuler bruker i mosaikken sin.

Komposisjon og Kuler er tegnet for hånd etter Oslo Sans halvfet, ti moduler
brede og fjorten høye, med streker to moduler tykke. Formene har tre
størrelser: én modul, to ganger to og fire ganger fire. De store står på
rutenettet til de små. Hver form har en nyanse av sifferfargen etter hvor
den står, så det blir en rolig mosaikk. I Matrise, som viser én form per
modul, deles de store formene opp: en stor sirkel blir en åttekant av
vinkler.

Fargene er ikke Oslofarger, og vises nøyaktig som de er, uten tilpasning
til bakgrunnen. Ikke alle stripene er derfor like lette å se overalt: gult er
svakt på de lyse bakgrunnene, oransje på rødt, og indigo og fiolett på de
mørke.

## Styre den fra JavaScript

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

## Eksempler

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
