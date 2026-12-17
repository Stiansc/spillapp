# Spillapp

Poengteller for dart og biljard på en iPad som henger på veggen.

**Spill:** 501, 301, Cricket, Around the Clock, Femmerball, 8-ball, 9-ball, Snooker, Straight pool og Fri teller. Du kan spille individuelt eller på lag, trekke rekkefølge (også rekkefølgen innen hvert lag, i både dart og biljard), angre, se statistikk (per spiller og per lag) og ta backup.

Appen er en nettside som legges på Hjem-skjermen. Den virker uten nett etter første åpning. Alle data lagres bare på iPaden.

---

## 1. Legg appen ut på nett (én gang)

Appen må ligge på en https-adresse for at iPaden skal kunne installere den. GitHub Pages er gratis.

1. Lag en gratis konto på github.com.
2. Trykk **New repository**. Gi det navnet `spillapp`, velg **Public** og trykk **Create repository**.
3. Trykk **uploading an existing file** og dra inn **innholdet** i `Spillapp`-mappen: `index.html`, `manifest.webmanifest`, `sw.js` og mappene `css`, `js` og `icons`. `docs`, `tests` og `scripts` trengs ikke.
4. Trykk **Commit changes**.
5. Gå til **Settings → Pages**. Under *Branch* velger du `main` og `/ (root)`, og så trykker du **Save**.
6. Etter et minutt eller to ligger appen på `https://<brukernavn>.github.io/spillapp/`.

## 2. Installer på iPaden

1. Åpne adressen i **Safari** på iPaden.
2. Trykk **Del**-knappen (firkant med pil) og deretter **Legg til på Hjem-skjerm**.
3. Start appen fra ikonet på Hjem-skjermen. Da kjører den i fullskjerm.

## 3. Gjør iPaden klar for veggen

- **Skjermen skal ikke slukke:** Innstillinger → Skjerm og lysstyrke → Automatisk lås → **Aldri**. Appen prøver også å holde skjermen våken mens et spill pågår (krever iPadOS 16.4 eller nyere).
- **Lås iPaden til appen:** Innstillinger → Tilgjengelighet → **Begrenset tilgang** → på, og velg en kode. Åpne Spillapp og **trippelklikk på side- eller toppknappen** for å starte. Trippelklikk og tast inn koden for å avslutte.
- Hold iPaden i laderen. Appen er laget for liggende skjerm.

## PC-versjon (Windows eller Mac)

Det er samme app. Åpne **https://stiansc.github.io/spillapp/** i Edge eller Chrome.

**Installer som eget program:**
- **Edge:** ⋯-menyen → **Apper** → **Installer dette nettstedet som en app**.
- **Chrome:** trykk installer-ikonet til høyre i adressefeltet (skjerm med pil), eller ⋮ → **Caste, lagre og dele** → **Installer side som app**.

Appen får da egen snarvei på Start-menyen og skrivebordet, åpnes i eget vindu og virker uten nett. **F11** gir fullskjerm.

**Tastatursnarveier:**

| Spill | Taster |
|---|---|
| Dart (501/301/Cricket/Around the Clock) | **S / D / T** velger single/double/triple, så **tall + Enter** (f.eks. `T` `2` `0` `Enter` = T20). **B** = bull, **M** = bom, **Esc** = nullstill |
| Femmerball | **1 / 2 / 3** = ball i hull for spiller 1–3, **Q / W / E** = feil |
| 8-ball / 9-ball | **1, 2, …** = +1 frame for spiller 1, 2, … |
| Alle spill | **⌫ Backspace** eller **Ctrl+Z** = angre |

Du kan også bruke musen akkurat som på iPaden. Vinduet tilpasser seg både stor skjerm og halv skjerm.

PC-en og iPaden har **hver sine data**. Bruk backup (under) for å flytte spillere og historikk mellom dem.

## 4. Backup

Alle spillere og all historikk ligger bare på iPaden. Ta backup innimellom: **Innstillinger → Eksporter backup**. På iPaden åpnes del-menyen – velg **Arkiver i Filer** (iPad eller iCloud Drive), eller send den med AirDrop/e-post. På PC lastes filen ned. Med **Importer backup** henter du dataene tilbake, for eksempel på en ny iPad.

## 5. Oppdatere appen

1. Endre filene og **øk versjonsnummeret** øverst i `sw.js` (`spillapp-v1` → `spillapp-v2`).
2. Last opp de endrede filene til GitHub på samme måte som før.
3. På iPaden lukker du appen og åpner den igjen **to ganger**. Den første gangen hentes den nye versjonen, og den andre gangen brukes den.

---

## For utvikling (PC)

Krever Node 20 eller nyere. Det trengs ingen andre pakker.

```powershell
npm test          # kjører testene for spillreglene
npm run serve     # starter appen på http://localhost:8080
node scripts/make-icons.mjs   # lager ikonene på nytt
```
