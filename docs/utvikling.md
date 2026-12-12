# Utvikling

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

## Publisering

En merge til `main` publiserer appen. GitHub kjører da
`.github/workflows/publish.yml`, som tester, bygger og legger
`dist/nedtelling.html` ut som forsiden på nedtelling.tek.oslo.kommune.no med
GitHub Pages. En pull request blir testet og bygget, men ikke publisert.
Kjøringen stopper hvis filen i repoet ikke er den koden bygger, altså hvis
noen har glemt `npm run build`.

`AGENTS.md` har reglene for dem som endrer koden, og
`skills/oslo-counter/SKILL.md` er en instruksjon til KI-agenter som skal
bruke telleren i et annet prosjekt.

## Slik er den bygget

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
docs/                dokumentasjonen og skjermbildene
skills/oslo-counter/ instruksjon til KI-agenter som skal bruke telleren
```

Motoren vet ikke hvordan noe ser ut, og en variant vet ikke hva som telles.
En siffertype sier hvilke former et siffer består av, og en variant sier
hvordan de beveger seg. Alle varianter får sifrene plassert av det samme
oppsettet, så de står på samme sted uansett variant, og både variant og
siffertype kan byttes mens telleren går.
