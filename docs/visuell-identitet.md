# Designmanualen og Punkt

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
med luft rundt seg (bredden av «Os» i logoen, på alle sider). Fem steder
bryter den bevisst med manualen:

| Brudd | Hva manualen sier | Hvorfor vi gjør det likevel |
|---|---|---|
| **Sifre i regnbuens farger** (`rainbow`) | Bare Oslo-fargene, svart og hvitt skal brukes. | Regnbuen er et eget, valgfritt uttrykk for markeringer som Pride, og den er ikke regnbuen uten sine egne farger. Fargene vises nøyaktig som de er, og er aldri på som standard. |
| **Én aksentfarge utenfor fargefamilien** (gult kolon på blått og grønt, rødt på beige og lyseblått) | Manualen viser fargekombinasjoner som harmonerer, familie for familie. Aksenten er ikke blant eksemplene der. | Et kolon i samme farge som sifrene ble dødt. Aksenten er liten, brukes bare til kolon, pynt og tekst, og rødt settes aldri sammen med grønt. |
| **Svakt kolon på fem temaer** (rødt på beige, lyseblått og gult, lys beige på rødt, gult på lysegrønt; kontrast fra 1,3 til 2,1) | God kontrast og lesbarhet skal ivaretas. | Kolonet er valgt for å harmonere med sifrene, ikke for kontrast. Tiden leses av sifrene, som alltid har minst 3:1 mot bakgrunnen. |
| **Et eget ikon** («3·2·1» i nettleserfanen, `app/icon.svg`) | Osloformene skal ikke settes sammen til et merke eller en logo. | Et nettsted uten ikon får nettleserens tomme ark i fanen, og blir vanskelig å finne blant mange faner. Ikonet er tre sifre i den enkleste siffertypen, bare kvadrater, og ikke en figur laget av formene; det står bare i fanen, aldri som avsender. |
| **Logoen kan slås av** | Osloformene skal alltid brukes sammen med Oslologoen som avsender. | Telleren kan stå på en side som allerede har logoen, og to logoer skal det ikke være. I appen er logoen på som standard. |

To ting er strengere enn manualen krever, av hensyn til helheten: formene
står alltid på rutenettet, én form per modul, og de får aldri skygger,
graderinger eller omriss. Nyanser brukes slik manualen åpner for: bare
lysere, bare av de seks sterkeste fargene, og aldri under 50 %. Gråtonene i
de svart-hvite temaene er lysere nyanser av Oslo svart, slik manualens egne
eksempler på fargekombinasjoner viser gråtoner.
