# Appen

Appen ligger på [nedtelling.tek.oslo.kommune.no](https://nedtelling.tek.oslo.kommune.no),
og er også filen `nedtelling.html`. Den åpnes i Edge, Chrome, Safari eller
Firefox, og kan ligge på skrivebordet, sendes som vedlegg eller legges på en
nettserver.

Det er én meny: en linje nederst i vinduet.

- **Til venstre** tre faner med innstillinger, som åpner seg over linjen:
  «Tid og antall» (hva som telles, og hvor lenge), «Utseende» (bevegelse,
  farge, luft, siffer og farger på sifrene) og «Tekst og logo». Telleren viser hvert valg med en
  gang, og fortsetter der den var når utseendet eller enhetene byttes.
  Første gang står «Tid og antall» åpen.
- **I midten** det som styrer telleren: Start og Pause, Nullstill, og ett
  minutt mer eller mindre. En nedtelling til et tidspunkt har ingenting å
  styre, og da er midten tom; fanene og Fullskjerm står der de står.
- **Til høyre** Tilbakestill (alle valg tilbake til standard: en nedtelling på
  fem minutter i bevegelsen Stille, i Oslo Sans, blå og med logo), Fullskjerm, og når
  appen ligger på en nettside også Last ned (lagrer appen som filen
  `nedtelling.html`) og Kopier lenke.
- **Menyen går bort** etter to sekunder når telleren går og ingen rører noe,
  og med en gang ved et trykk utenfor den eller når telleren settes i
  fullskjerm. Den kommer tilbake når musa flyttes, skjermen berøres eller en
  tast trykkes.
- **Fullskjerm**: knappen, eller dobbeltklikk på telleren. `Esc` går ut
  igjen. Mellomrom starter og stopper.
- **Skjermen sovner ikke** mens telleren er i bruk: en nedtelling eller
  stoppeklokke mens den går, en nedtelling til et tidspunkt til den er
  framme, og en klokke og et antall hele tiden. Siden ber systemet holde
  skjermen på;
  nettleseren kan si nei, for eksempel ved lavt batteri.
- **Fanen sier hva telleren er**: «Klokke», «Nedtelling 5:00», «Nedtelling
  3 dager», «Nedtelling til 9. juli 2027 kl. 15:35», med overskriften først
  når den har en.
- **Valgene huskes** til neste gang appen åpnes i samme nettleser, og står
  i adressen, så en lenke viser den samme telleren (se under).

## Lenker til en bestemt teller

Alt som er valgt, står i adressen etter `#`, så en lenke åpner akkurat den
telleren: `https://nedtelling.tek.oslo.kommune.no/#start=900&tittel=Pause&farge=green`.
**Kopier lenke** i menyen gir den, og den kan også skrives for hånd. Appen
skriver alle valgene i adressen, så en lenke viser den samme telleren også
om standardvalgene endres senere. Mangler et valg, for eksempel i en lenke
skrevet for hånd, brukes standard. Legg til `meny=0` for en skjerm ingen
sitter ved: da åpner telleren uten menyen over seg.

| I adressen | Betyr | Verdier |
|---|---|---|
| `teller` | Hva som vises | `ned` (standard), `opp`, `til`, `tall-ned`, `tall-opp`, `klokke` |
| `start` | Der den starter | sekunder for `ned`, antallet for `tall-ned` og `tall-opp` |
| `til` | Tidspunktet det telles ned til | `2027-01-01T00:00` |
| `tempo` | Hvor ofte et antall teller av seg selv, i sekunder | `1`, `2`, `5`, `10`, `60`; `0` er bare med knappene |
| `viser` | Tidsenhetene | `dhms`, `hms`, `ms`, `s`, `dhm`, `hm`, `m`, `d`; uten denne velger appen selv |
| `bevegelse`, `siffer`, `farge` | Utseendet | som `variant`, `face` og `theme` i [Osloteller på din egen side](element.md#hvordan-den-ser-ut); standard er `still`, `oslo-sans` og `blue` |
| `luft` | Luft rundt sifrene, i prosent | `0` (standard), `5`, `10`, `20`, `30` |
| `tittel`, `undertittel` | Tekstene over sifrene | tekst |
| `logo` | Oslologoen. På som standard | `1`, `0` |
| `benevning`, `rolig`, `aksent` | Benevning under sifrene, ingen animasjon, tekst i aksentfarge | `1`, `0` (standard) |
| `toning`, `regnbue` | Sifrene i toning ovenfra, eller i regnbuens farger («Farger på sifrene» i menyen). Står begge, vinner regnbuen. | `1` |
| `meny` | Åpne uten menyen | `0` |
| `autostart` | Start av seg selv når lenken åpnes. Gjelder nedtelling, stoppeklokke og et antall som teller av seg selv; en klokke og en nedtelling til et tidspunkt går alltid. Fullskjerm kan ikke komme av seg selv: nettleseren gir det bare til et trykk. | `1` |

## Uten nett

**Last ned** i menyen lagrer hele appen som én fil, `nedtelling.html`, som
åpner seg i nettleseren når du dobbeltklikker på den. Filen trenger ingenting
annet: skrift, farger og kode ligger inne i den, og den henter ingenting fra
nettet. Den samme filen ligger i repoet som
[`dist/nedtelling.html`](../dist/nedtelling.html).

Vil du ha ditt eget nettsted, legger du filen på en hvilken som helst
nettserver. Den er hele nettstedet.
