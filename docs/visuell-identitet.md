# Designmanualen og Punkt

## Kilder

- **[Designmanualen for Oslo kommune](https://designmanual.oslo.kommune.no/)**:
  Osloformene og rutenettet de står på, Oslofargene og hvilke som
  harmonerer, Oslologoen med fargene den kan ha og luften den skal ha rundt
  seg, og skriften Oslo Sans.
- **[Punkt](https://punkt.oslo.kommune.no/)**, Oslo kommunes designsystem:
  knapper, skjemafelt og typografi i menyen (`@oslokommune/punkt-css`), og
  filene til Oslo Sans (`@oslokommune/punkt-assets`).
- **Oslologoen** i `src/logos.js` er laget av de offisielle logofilene fra
  designmanualen, uendret.

## Brudd med den visuelle identiteten, og hvorfor

Telleren følger designmanualen: Oslofargene i kombinasjonene manualen viser
at harmonerer, Oslo Sans, formene på rutenettet, og logoen i godkjente farger
med luft rundt seg (bredden av «Os» i logoen, på alle sider). Fire steder
bryter den bevisst med manualen:

| Brudd | Hva manualen sier | Hvorfor vi gjør det likevel |
|---|---|---|
| **Sifre i regnbuens farger** (`rainbow`) | Bare Oslofargene, svart og hvitt skal brukes. | Regnbuen er et eget, valgfritt uttrykk for markeringer som Pride, og den er ikke regnbuen uten sine egne farger. Fargene vises nøyaktig som de er, og er aldri på som standard. |
| **Svakt kolon på fem temaer** (rødt på beige, lyseblått og gult, lys beige på rødt, gult på lysegrønt; kontrast fra 1,3 til 2,1) | God kontrast og lesbarhet skal ivaretas. | Kolonet er valgt for å harmonere med sifrene, ikke for kontrast. Tiden leses av sifrene, som alltid har minst 3:1 mot bakgrunnen. |
| **Et eget ikon** («3·2·1» i nettleserfanen, `app/icon.svg`) | Osloformene skal ikke settes sammen til et merke eller en logo. | Et nettsted uten ikon får nettleserens tomme ark i fanen, og blir vanskelig å finne blant mange faner. Ikonet er tre sifre i den enkleste siffertypen, bare kvadrater, og ikke en figur laget av formene; det står bare i fanen, aldri som avsender. |
| **Mørkere nyanser av blått og grønt** (nyansene på `blue` og `green`, og kortene på `lightBlue` og `lightGreen`) | De sterke fargene kan gjøres lysere, ned mot 50 %, men ikke mørkere, og farger blandes ikke. | Blått på mørkeblått og grønt på mørkegrønt får nyansene sine ved å vendes mot bakgrunnsfargen, altså mørkere. Med bare lysere nyanser ble sifrene bleke og flate; de mørkere gir dybde. Alle andre nyanser er lysere utgaver av familiens farger. |

## Valg manualen ikke viser, men heller ikke forbyr

Fargekombinasjonene i manualen er eksempler på farger som harmonerer godt,
ikke en liste over de eneste som er lov, og Oslofargene «kan brukes fritt» på
formene. Disse valgene er derfor ikke brudd:

| Valg | Hva manualen sier | Hvorfor |
|---|---|---|
| **Én aksentfarge i tillegg til fargefamilien** (gult kolon på blått og grønt, rødt på beige og lyseblått) | Kombinasjonen er ikke blant eksemplene. | Et kolon i samme farge som sifrene ble dødt. Aksenten er liten og brukes bare til kolon, pynt og tekst. At rødt aldri settes sammen med grønt, er vår egen regel. |
| **Grått i sifrene på rødt og gult** (nyansene i Komposisjon, Kuler og `toning`) | Eksemplene viser rødt og gult med beige og svart, og gråtoner sammen med svart. | Sifrene er svarte på rødt og gult, og en mosaikk eller toning trenger nyanser. Gråtoner er svart gjort lysere, og ble rene der en svakere svart i et helt siffer ser skitten ut. De brukes bare på enkeltformer, aldri på et helt siffer. |
| **Logoen kan slås av** | Osloformer som er satt sammen, skal alltid brukes sammen med Oslologoen som avsender. | Telleren kan stå på en side som allerede har logoen, og to logoer skal det ikke være. Står telleren alene, skal logoen være på, så det er tydelig hvem som er avsender. I appen er den på som standard. |

## Strengere enn manualen

To ting er strengere enn manualen krever, av hensyn til helheten: formene
står alltid på rutenettet, én form per modul (eller per kvadrat av moduler, i
Komposisjon og Kuler, der store former står på rutenettet til de små), og de
får aldri skygger, graderinger eller omriss. Nyanser brukes slik manualen åpner for: bare
lysere, bare av de seks sterkeste fargene, og aldri under 50 %. Gråtonene i
de svart-hvite temaene er lysere nyanser av Oslo svart, slik manualens egne
eksempler på fargekombinasjoner viser gråtoner.
