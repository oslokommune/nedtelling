# Tilgjengelighet

## For skjermlesere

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

## Ellers

- **Bevegelse:** Med `prefers-reduced-motion` byttes sifrene uten animasjon.
  `calm` gjør det samme for alle; i appen heter valget «Rolig, uten
  animasjon». Bevegelsen «Stille» (`still`) har ingen animasjon i det hele
  tatt, for skjermer der ingenting skal bevege seg.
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
  `board` og `dots`, og minst i `posts`, `punched` og `beams`. Komposisjon
  og Kuler er store og skiller sifrene godt, men formene har nyanser av
  sifferfargen, og de svakeste har bare 2:1 mot bakgrunnen; sifferet leses av
  hovedfargen, som har minst 3:1. Det samme gjelder `toning`. Velg en av de
  første, eller `oslo-sans`, der lesbarhet betyr mest.
- **Uten JavaScript** vises teksten inne i elementet, stort, i Oslo Sans.
