# Nedtelling

**Ta den i bruk: [nedtelling.tek.oslo.kommune.no](https://nedtelling.tek.oslo.kommune.no)**

En stor nedtelling, klokke, tidtaker eller teller for Oslo kommune, bygget av
de tre Osloformene: kvadratet, sirkelen og vinkelen. Den fyller skjermen, kan
settes i fullskjerm, og alt stilles inn i siden selv: hva som telles, hvordan
sifrene ser ut og beveger seg, farger, overskrift og logo.

## Ferdige lenker

Åpne en av disse, og trykk **Fullskjerm**. Alt kan endres i menyen nederst.

- [**Fem minutter**](https://nedtelling.tek.oslo.kommune.no/#start=300): en nedtelling som starter når du trykker Start, i Oslo Sans og uten bevegelse, slik appen er fra start.
- [**Klokke**](https://nedtelling.tek.oslo.kommune.no/#teller=klokke&bevegelse=build&siffer=oslo-sans&farge=black&rolig=1): klokkeslettet, i timer, minutter og sekunder.
- [**Fredag før fellesferien**](https://nedtelling.tek.oslo.kommune.no/#teller=til&til=2027-07-09T15:35&tittel=God+sommer!&benevning=1&farge=green&siffer=tall&bevegelse=flap): nedtelling til 9. juli 2027 kl. 15.35.
- [**Pride 2027**](https://nedtelling.tek.oslo.kommune.no/#teller=til&til=2027-06-26T12%3A00&bevegelse=build&siffer=bold&regnbue=1&tittel=Pride+2027&undertittel=Paradestart+i+Oslo+sentrum&benevning=1&aksent=1): nedtelling til Pride-toget i Oslo 26. juni 2027 kl. 12, i regnbuens farger.
- [**Kaffepause**](https://nedtelling.tek.oslo.kommune.no/#start=900&tittel=Kaffepause&undertittel=Vi+starter+igjen+snart&farge=beige&bevegelse=roll&siffer=steps&autostart=1): et kvarter, som starter av seg selv.
- [**Gruppearbeid**](https://nedtelling.tek.oslo.kommune.no/#start=1200&siffer=composition&toning=1&tittel=Gruppearbeid&bevegelse=flap): tjue minutter, med sifrene tegnet for hånd etter Oslo Sans, i toning ovenfra.
- [**Stoppeklokke**](https://nedtelling.tek.oslo.kommune.no/#teller=opp&bevegelse=matrix&farge=white): teller opp fra null.
- [**Ti, ni, åtte …**](https://nedtelling.tek.oslo.kommune.no/#teller=tall-ned&bevegelse=roll&siffer=trio&farge=red&autostart=1): teller ned fra ti, og starter av seg selv.

Lag din egen med valgene i menyen, og del den med **Kopier lenke**. Hvordan
adressen er bygget opp, står i [Appen](docs/appen.md#lenker-til-en-bestemt-teller).

![Nedtelling på fem minutter, med overskriften «Pause» og menyen nederst](docs/nedtelling.png)

![Fire eksempler: klokke, antall, nedtelling til nyttår og sifre i regnbuens farger](docs/varianter.png)

## Tre måter å bruke den på

| | Slik | Mer |
|---|---|---|
| **Som et nettsted** | Åpne [nedtelling.tek.oslo.kommune.no](https://nedtelling.tek.oslo.kommune.no). | [Appen](docs/appen.md) |
| **Som en fil, uten nett** | Trykk **Last ned** i menyen, og åpne `nedtelling.html` rett fra disken. | [Uten nett](docs/appen.md#uten-nett) |
| **På din egen nettside** | Bruk elementet `<oslo-counter>` fra mappen `src/`. | [Osloteller på din egen side](docs/element.md) |

## Mer

- [Appen](docs/appen.md): menyen, fullskjerm, lenker og bruk uten nett.
- [Osloteller på din egen side](docs/element.md): elementet, attributtene,
  siffertypene og hvordan det styres fra JavaScript.
- [Tilgjengelighet](docs/tilgjengelighet.md): hva skjermlesere får lest opp,
  bevegelse, tastatur og kontrast.
- [Designmanualen og Punkt](docs/visuell-identitet.md): kildene, og hvor og
  hvorfor telleren bryter med den visuelle identiteten.
- [Utvikling](docs/utvikling.md): kjøre, teste, bygge og publisere, og hvordan
  koden er satt sammen.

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
