# Supermarket Tycoon: Grocery – överlämning (22 dec natt)

## Läget nu
- **1.1 är ute** (godkänd, READY_FOR_DISTRIBUTION). App 6849538850, `io.eightbitcat.supermarkettycoongrocery`.
- **Självuppdatering 1.2.0 är ute** (22 dec): omritningen med Opus 5.6 och ingången, utgången och kassorna som flyttas.
  Före och efter: https://kingensdator.taildec823.ts.net/rapport/supermarket-tycoon-grocery-omritning/
- **Version 1.2** har den nya appikonen och nya App Store-bilder på 15 språk. Bygge 6 är VALID och IN_BETA_TESTING, Carl INSTALLED. **Inskickad 22 dec** (`3e2bc4c9`, AFTER_APPROVAL).
- **Händelsen Bygg ut-veckan** (6850386509) är inskickad (`b1068c84`). Rapport 2: 26/26.

- **Balansen (23 dec)** ligger klar på grenen `balans`, inte släppt. Den går ut som självuppdatering 1.2.1 när 1.2 är godkänd. Se BESLUT.md.

## Nästa steg
1. När 1.2 är godkänd går den ut själv (AFTER_APPROVAL). Under granskningen går ingen självuppdatering ut.
2. Nästa självuppdatering måste vara högre än 1.2.0 (`js/config.js`).
3. Kolla att Vinterpaketet går att köpa i TestFlight-sandlådan.
4. Vid avslag: läs D:\GamesProjects\APPLE-FEL.md och skicka om med `asc-app.mjs skicka`.

## Prov
- `node tools/balans.mjs butik [språk]` (nästa butik i delar), `spar <mapp>` (gamla sparfiler), `start [minuter]` (ny spelare med riktiga tryck).
- `kopprov.mjs lapp` söker en knapp som inte finns längre (`bygg_frys`) och ger fel även i 1.2.0.
- `node tools/utsida.mjs [bredd höjd]` och `node tools/utsida-steg.mjs`: gräset och parkeringen. `node tools/bygg.mjs`: hela byggläget.
- `node tools/bygg-alla.mjs`: hela byggprovet i 16 delar på drygt 2 min. Ordna-, känslo- och smitarproven körs ensamma sist, annars faller de fast inget är fel.
- `node tools/omritning.mjs efter [scener]` (MATT, SPRAK, UT): 28 skärmar på 13 s. Kör aldrig `fore` igen, då försvinner bilderna av den gamla grafiken.
- `node tools/prover.mjs folk ting ikoner`: provark över figurer, möbler och ikoner.

## Öppna frågor
- AI-ljud (Stable Audio/ACE-Step) bara om Carl säger ja.

## Bevis
- **Beslut:** BESLUT.md, raderna från 21 dec (Vinterpaketet, r2-p3, p4, p5 och appversion 1.1).
- **Prov:**
  - `node tools/kopprov.mjs vinter` (Vinterpaketet) och `VAL=byggut node tools/bygg.mjs` (Bygg ut-veckan) gav «inga fel».
  - `node tools/i18n.mjs koll`: alla ✓.
  - Likhetskollen: högst 2 % mot cafe/burger/car-wash/hotel/hospital/fitness/airport.
- **Bygge 4:** job-000368, VALID, IN_BETA_TESTING, Carl INSTALLED.
- **Bygge 6 (1.2):** job-000422, `shots/bygg12.log`. Bilder: `shots/bilder12a.log` och `bilder12b.log`, 270 st COMPLETE. Likhetskollen: högst 1 %. Inskickskollen: 0 fel.
- **Bygge 5:** job-000377, `shots/bygg5.log`. Bilder: `shots/storebilder5.log`, uppladdning `shots/bilder-upp5.log`. Likhet: `shots/likhet5.txt` (högst 3 %).

## Var saker ligger
- **Spelet:** `index.html` + `js/`, ES-moduler ritade i kod med `js/pix.js` i Pixelcity-stilen (förlagan: `D:\GamesProjects\snabbfilen\js\scenes\shop-mat.js`).
  - `main.js`: limmet. `butik.js`: simuleringen (kunder, köer, personal). `scen.js` + `plan.js`: butiksbilden. `fest.js`: animationerna.
  - `kvitton.js`: alla rutor (kvittopapper). `guide.js`: guiden. `yta.js`: skärm, tangenter och tryckytor.
  - `spar.js`: sparfilen (`grocery.spar`). `data.js`: siffrorna. `ritverk.js` + `folk.js`: grafiken. `ljud.js`: syntljud.
  - `typsnitt.js`: kvittotypsnittet, genereras av `tools/gen/typsnitt.mjs`. `oversatt.js` + `js/i18n/`: 15 språk.
- **Språk:** `node tools/i18n.mjs ut`, översätt, sedan `node tools/i18n.mjs koll`.
- **Butiksbilder:** `node tools/storebilder.mjs alla` och `… iap`. I december lägger du till `?jul=0` om pyntet inte ska synas.
- **Ikon:** `node tools/ikon.mjs`, ritad i `tools/ikon.html`.
- **App Store:**
  - Texterna: `app/appstore-en.md`, `app/appstore.md` och `tools/i18n/butik-*.json`.
  - Verktygen ligger i `app/tools/` (asc-app, asc-iap, asc-testflight, apple-privacy).
- **iOS-bygge:** använd appens EGET skript, inte mobilfabrikens.
  `MSYS_NO_PATHCONV=1 node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor <jobb> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/supermarket-tycoon-grocery/ios-linux/bygg.sh grocery <version>`
  Lägg först upp jobbet med `jobb.mjs ny --ko bygg …`.
- **Server:** `server/` ger grocery.8bitcat.io. Driftsätt med `bash tools/server-deploy.sh`, testa med `node server/test.mjs`.
- **Självuppdatering:** `node tools/slapp.mjs <version> "<nytt>"`, via GitHub Pages 8bitcat/supermarket-tycoon-grocery.
- **Pusha:** `bash tools/push.sh [argument]`, som använder 8bitcat-kontots token utan att byta gh-konto.
