# Spillapp for iPad – design

Dato: 2026-12-17

## Hensikt og hvorfor

En poengteller for spillrommet. Den kjøres på en iPad som henger på veggen, og den skal holde orden på stillingen i dart og biljard (og andre spill) for 1–8 spillere. Målet er å slippe å regne i hodet og å skrive på papir, og samtidig få en historikk over hvem som vinner.

## Mål

- Det skal gå raskt og enkelt å registrere poeng mens man spiller, med store knapper.
- Stillingen skal kunne leses fra 2–3 meter.
- Faste spillere lagres én gang og velges før hvert spill.
- Pågående spill tåler at appen lukkes eller iPaden går i dvale.
- Det er alltid mulig å angre siste registrering.
- Historikk og enkel statistikk per spiller.

## Ikke-mål

- Ingen App Store-app og ingen innlogging.
- Ingen synkronisering mellom enheter eller skylagring (kan komme senere).
- Ingen nettverksspill eller turneringer på tvers av rom.

## Anti-mål (dette ville vært en fiasko selv om det virker)

- Små knapper eller tekst som krever at man går helt bort til iPaden for å lese stillingen.
- Tapt stilling midt i et spill.
- Feiltrykk som ikke kan rettes.
- Menyer i flere nivåer mens man spiller.

## Begrensninger

- Brukeren har en Windows-PC og ingen Mac.
- Appen kjøres på én iPad som står liggende og henger fast på veggen.
- Den må fungere uten nett etter at den er installert.

## Tilnærminger

1. **Web-app lagt til på Hjem-skjermen (valgt).** Appen er en statisk nettside på en gratis tjeneste og installeres via «Legg til på Hjem-skjerm» i Safari. Data lagres lokalt på iPaden. Den er gratis, kan lages på Windows og er lett å oppdatere. Ulempen er at dataene bare finnes på én enhet.
2. **Ekte iPad-app (Swift).** Valgt bort fordi den krever en Mac og en betalt Apple-utviklerkonto.
3. **Web-app med skylagring.** Valgt bort fordi den gir mer oppsett og krever nett, uten at det trengs for en veggmontert iPad. Kan bygges på senere.

Brukeren valgte nr. 1.

## Det brukeren har bestemt

### Generelt
- Plattform: web-app på Hjem-skjermen.
- iPaden henger på veggen. Alt designes for liggende skjerm og lesing på avstand.

### Spill som skal være med
- **Dart:** 501, 301, Cricket, Around the Clock.
- **Biljard:** 8-ball, 9-ball, straight pool, snooker og **Femmerball** (se under).
- **Fri teller:** +/− per spiller for alle andre spill.

### Femmerball (brukerens egen variant – reglene er bestemt av brukeren)
- 3 spillere med 5 baller hver.
- En runde: når en spiller får en av sine baller i hull, trykker man «Ball i hull» for den spilleren. Appen viser hvor mange baller hver spiller har igjen.
- Den første som får ned alle sine 5, får **2 poeng**. Spillet fortsetter. Den neste som blir ferdig, får **1 poeng**, og den siste får **0**. Når den andre spilleren er ferdig, er runden over, og appen deler ut poengene automatisk.
- **Feil:** når en spiller bommer på sin egen ball eller treffer andres baller ved et skudd, trykker man «Feil» for spilleren. Hver feil gir **−1** i totalpoeng. En feil endrer ikke antall baller på bordet. Totalen kan gå under null.
- En kamp er **12 runder**. Etter hver runde vises stillingen. Etter runde 12 kåres vinneren med høyest totalpoeng (sum av rundepoeng minus feil).
- Angre gjelder både «Ball i hull» og «Feil».
- **Ingen turstyring:** skjermen viser tre like spillerfelt, og man kan trykke «Ball i hull» og «Feil» hos hvem som helst, når som helst. Ingen spiller utheves som «har tur».
- **Uavgjort:** er to eller flere spillere likt i toppen etter runde 12, blir det uavgjort (delt seier). Dette telles som uavgjort i statistikken.

### Lag
- Lag skal kunne brukes i **dart** og **biljard** (8-ball, 9-ball; der det gir mening også de andre dart- og biljardspillene, men ikke Femmerball).
- Poeng og seire tilhører laget. Statistikken teller lagseier for hver spiller på laget.

### Trekke rekkefølge
- Etter at spillet er valgt og spillerne (eller lagene) er lagt til, skal det finnes en knapp som **trekker tilfeldig rekkefølge**. Man kan trekke på nytt eller dra rekkefølgen manuelt før start.

## Det designeren har bestemt (kan korrigeres av brukeren)

- **Skjermer:** Startskjerm (spillfliser + «Fortsett pågående spill»), Spillere, Nytt spill (velg spill, velg spillere og rekkefølge, eventuelle innstillinger), Spilleskjerm, Sluttresultat, Historikk/Statistikk.
- **Spillere:** navn, farge og emoji. 1–8 spillere per spill, eller det antallet spillet krever (Femmerball: nøyaktig 3).
- **Utseende:** mørk bakgrunn, én sterk farge per spiller, stor uthevet boks for den som har tur, hovedtall på minst ca. 80 px og trykkflater på minst ca. 80 px.
- **Lag (designerens forslag):** man velger «Individuelt» eller «Lag» under Nytt spill, og deretter 2 lag med 1–4 spillere hver. Laget får navn etter spillerne (f.eks. «Ola & Kari»). I dart kaster lagspillerne annenhver gang innenfor laget (A1, B1, A2, B2 …), og skjermen viser både laget og hvem på laget som skal kaste.
- **Trekking:** trekkingen vises med en kort animasjon, slik at alle ved bordet ser resultatet.
- **Dart-registrering:** et tastatur med Single/Double/Triple og tallene 1–20, 25/Bull og Miss, med tre kast per runde. Man kan også skrive inn rundens sum direkte.
- **Dartregler:** 501/301 med double out som standard (single out kan velges). Kaster man seg «bust», tilbakestilles runden. Appen viser forslag til utgang når det er ≤170 igjen. Cricket spilles med tallene 15–20 og bull, etter vanlige regler med poeng. Around the Clock går fra 1 til 20.
- **8-ball / 9-ball:** appen teller frames som vinnes, og kampen spilles «først til N» (N velges ved start). Snooker og straight pool er poengtellere med vanlige verdier.
- **Lagring:** hele tilstanden lagres lokalt etter hver registrering. Ferdige spill går til historikken.
- **Statistikk:** antall spill og seire per spiller og spill, og dartsnitt per runde.
- **Skjermen holdes våken** mens et spill pågår, hvis nettleseren støtter det (krever iPadOS 16.4 eller nyere). Reserveløsning, som også anbefales uansett for veggmontering: slå av automatisk lås og bruk «Begrenset tilgang» i iPadens innstillinger. Dette dekkes i oppsettsveiledningen.
- **Backup:** eksport og import av alle data som fil fra en innstillingsside.
- **Språk i appen:** norsk.

## Overlatt til den som bygger

- Kodestruktur, rammeverk (enkel HTML/JS anbefales, uten byggetrinn) og hvordan dataene modelleres.
- Hvordan appen gjøres tilgjengelig uten nett (manifest og service worker).
- Hvilken gratis tjeneste appen legges ut på (f.eks. GitHub Pages eller Netlify). Brukeren trenger en enkel veiledning for oppsettet.
- Animasjoner og andre visuelle detaljer innenfor reglene for utseende over.
