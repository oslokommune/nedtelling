# Nedtelling

En stor, leken nedtelling, stoppeklokke eller teller for Oslo kommune, bygget
av de tre Oslo-formene: kvadratet, sirkelen og vinkelen. Her er to ting:

- **Appen Nedtelling**: én fil, `dist/nedtelling.html`, som åpnes i
  nettleseren og settes i fullskjerm. Alt stilles inn i siden selv.
- **Oslo-teller**: HTML-elementet `<oslo-counter>`, for dem som vil ha en
  teller på sin egen nettside.

## Appen

Åpne `dist/nedtelling.html` i Edge, Chrome, Safari eller Firefox. Filen
trenger ingenting annet: skrift, farger og kode ligger inne i den, og den
henter ingenting fra nettet. Den kan ligge på skrivebordet, sendes som
vedlegg eller legges på en hvilken som helst nettside.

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
  framme, og et antall hele tiden. Siden ber systemet holde skjermen på;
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
| `tempo` | Hvor ofte et antall teller av seg selv | sekunder; `0` er bare med knappene |
| `viser` | Tidsenhetene | bokstaver fra `dhms`; uten denne velger appen selv |
| `bevegelse`, `siffer`, `farge`, `luft` | Utseendet | som `variant`, `face`, `theme` og `padding` under |
| `tittel`, `undertittel` | Tekstene over sifrene | tekst |
| `benevning`, `rolig`, `aksent`, `regnbue` | Enheter under sifrene, ingen animasjon, tekst i aksentfarge, sifrene i regnbuens farger | `1` |
| `logo` | Skjul Oslo-logoen, som ellers vises | `0` |
| `meny` | Åpne uten menyen | `0` |

## Prøv og utvikle lokalt

```sh
npm install      # henter Punkt (Oslo Sans og farger)
npm run demo     # http://localhost:5199
npm test         # motoren, formatet og oppsettet
npm run build    # lager dist/nedtelling.html av app/ og src/
```

| Lenke | Viser |
|---|---|
| [/](http://localhost:5199/) | Appen, rett fra kildefilene. |
| [/fil](http://localhost:5199/fil) | Appen som den ferdige filen. |
| [/eksempler](http://localhost:5199/eksempler) | Telleren i bokser av ulik størrelse. |
| [/siffer](http://localhost:5199/siffer) | Alle siffertypene. |
| [/uten-js](http://localhost:5199/uten-js) | Telleren uten JavaScript. |

`dist/nedtelling.html` ligger i repoet, så den kan lastes ned uten å bygge
noe. Kjør `npm run build` når `app/` eller `src/` er endret.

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
   `pkt-tokens.min.css` hvis siden ikke bruker Punkt ellers.
4. Gi telleren en boks med høyde. Den fyller hele boksen, og regner ut
   størrelsen på nytt når boksen endrer seg. Sifrene står alltid på én linje,
   midt i boksen; i en smal boks blir de mindre.

### Hva den teller

| Attributt | Verdier | Standard | Forklaring |
|---|---|---|---|
| `mode` | `time`, `count` | `time` | Tid eller antall. |
| `direction` | `down`, `up` | `down` | Ned eller opp. |
| `value` | tall | 60 for tid ned, ellers 0 | Der den starter: sekunder for tid, antallet for antall. |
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
| `logo` | | | Viser Oslo-logoen øverst til venstre, i fargen som hører til temaet. |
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
| `build` | Regn | Sifrene mures opp av former. Brikker som ikke passer, faller ut, og nye senkes på plass. |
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

`face` velger hvordan 0–9 er tegnet. [/siffer](http://localhost:5199/siffer)
viser alle. Skal siden ha sin egen velger, tegner `drawFace()` i
`face-preview.js` sifrene til en siffertype i et element, slik appen gjør.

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
| 8 | Det første regnbueflagget fra 1978: rosa, rød, oransje, gul, grønn, turkis, indigo, fiolett, med fargekodene fra [Gilbert Baker Foundation](https://gilbertbaker.com/rainbow-flag-color-meanings/). |
| 7 | Regnbuen: rød, oransje, gul, grønn, blå, indigo, fiolett. |
| 6 | Regnbueflagget slik det brukes i dag: rød, oransje, gul, grønn, blå, fiolett. |
| 5 | Rød, gul, grønn, blå, fiolett. |

Fargene er ikke Oslo-farger, og vises som de er på bakgrunnen som er valgt.
På de mørke bakgrunnene er de løftet litt, ellers ville blått og fiolett ikke
synes. Ikke alle stripene er like lette å se på alle bakgrunner: gult er svakt
på de lyse, og oransje på rødt.

### Styre den fra JavaScript

```js
const counter = document.querySelector('oslo-counter')

counter.start()        // start, eller fortsett etter pause
counter.pause()
counter.reset()        // tilbake til startverdien, stående stille
counter.add(1)         // én opp; add(-10) er ti ned
counter.set(42)        // samme som counter.value = 42
counter.value          // verdien nå
counter.running        // om den går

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
<!-- Fem minutter, som starter når noen trykker -->
<oslo-counter value="300" units="ms" paused><span>05:00</span></oslo-counter>

<!-- Tidtaker -->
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
| Alle som kan stilles | En verdi som settes for hånd (ett minutt mer eller mindre, `set()` og `add()`), leses opp med en gang. |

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
- **Lesbarhet:** Siffertypene er ikke like lette å lese. `board`, `dots` og
  `oslo-sans` har sifrene som skiller seg mest fra hverandre; `punched`,
  `confetti` og de tynneste (`block`, `beads`, `halftone`) skiller seg minst.
  /siffer viser for hver type hvilke to sifre som er likest.
- **Uten JavaScript** vises teksten inne i elementet, stort, i Oslo Sans.

## Designmanualen

Telleren følger [designmanualen](https://designmanual.oslo.kommune.no/):
Oslo-fargene i kombinasjonene manualen viser at harmonerer (pluss én
aksentfarge per tema, til kolon og pynt, og til tekst der den kan leses), Oslo Sans,
formene på rutenettet, og logoen i godkjente farger med luft rundt seg
(bredden av «Os» i logoen, på alle sider).

Tre steder bryter den bevisst med manualen:

- **Regnbuen** (`rainbow`) bruker regnbueflaggets farger, som ikke er
  Oslo-farger, og viser dem som de er.
- **Kolonet er valgt for å harmonere, ikke for kontrast**, og er svakt på
  noen temaer (rødt på lyseblå og gul, gult på lysegrønn).
- **Logoen kan slås av.** Manualen sier at osloformene alltid skal brukes
  sammen med Oslologoen som avsender. Appen viser den derfor som standard;
  elementet viser den med `logo`, siden siden rundt kan ha logoen et annet
  sted.

## Slik er den bygget

```
src/
  oslo-counter.js    elementet: limet mellom motor, layout, siffertype og variant
  oslo-counter.css   teksten uten JavaScript
  engine.js          hva verdien er nå, og når den endrer seg
  format.js          fra verdi til plasser: sifre og kolon
  layout.js          hvor plassene står, i et rutenett av moduler
  faces.js           siffertypene: 0–9 tegnet med formene
  palette.js         Oslo-fargene, nyansene og fargetemaene
  shapes.js          de tre Oslo-formene
  logos.js           Oslo-logoen i fargene temaene bruker
  face-preview.js    tegner en siffertype i et element, for velgere
  variants/          én fil per variant, og README.md om å skrive en ny
app/                 appen: siden, stilene og skriptet som styrer den
dist/                appen som én fil, laget av npm run build
demo/                eksempelsidene og den lille serveren
test/                tester for motoren, formatet og oppsettet
tools/               skriptene som bygger appen og lager logos.js
skills/oslo-counter/ instruksjon til KI-agenter som skal bruke telleren
```

Motoren vet ikke hvordan noe ser ut, og en variant vet ikke hva som telles.
En siffertype sier hvilke former et siffer består av, og en variant sier
hvordan de beveger seg. Alle varianter legges ut av samme layout, så sifrene
står på samme sted uansett variant, og både variant og siffertype kan byttes
mens telleren går.

Reglene fra [designmanualen](https://designmanual.oslo.kommune.no/osloformer/)
gjelder for alle varianter: formene er hele, de får ingen skygger,
graderinger eller omriss, og en bevegelse fullføres alltid. Fargene er
Oslo-fargene. Nyanser følger manualen: bare lysere, bare av de seks sterkeste
fargene, og ikke under 50 %.
