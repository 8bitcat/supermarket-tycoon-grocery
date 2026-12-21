# Supermarket Tycoon: Grocery – överlämning (22 dec natt)

## Läget nu
- **1.0 är ute** (bygge 3). App 6849538850, `io.eightbitcat.supermarkettycoongrocery`.
- **1.1 bygge 5 är inskickad** (`bece9aac`, AFTER_APPROVAL) med Vinterpaketet. Bygget har gräset och parkeringen runt butiken
  (9afad71), alla App Store-bilder är nya. Inga självuppdateringar medan 1.1 ligger i granskning.
- **Rapport 2:** 25/26. r2-p5 (händelsen Bygg ut-veckan 6850386509, DRAFT, texter och bilder COMPLETE) väntar på att 1.1 blir
  READY_FOR_SALE.

## Nästa steg
1. När 1.1 är READY_FOR_SALE: `node app/tools/asc-event.mjs skicka byggut`, sedan `framsteg.mjs --rapport supermarket-tycoon-grocery --klar r2-p5`.
   Händelsen ska vara godkänd före 4 jan (den syns från dess, veckan är 18–24 jan).
2. Kolla att Vinterpaketet går att köpa i TestFlight-sandlådan.
3. Nästa självuppdatering måste vara högre än 1.1.1 (`js/config.js`).
4. Vid avslag: läs D:\GamesProjects\APPLE-FEL.md och skicka om med `asc-app.mjs skicka`.

## Prov
- `node tools/utsida.mjs [bredd höjd]` och `node tools/utsida-steg.mjs`: gräset och parkeringen. `node tools/bygg.mjs`: hela byggläget.
- Kör inte två Playwright-prov samtidigt: då faller ordna- och smitarproven fast inget är fel.

## Öppna frågor
- AI-ljud (Stable Audio/ACE-Step) bara om Carl säger ja.

## Bevis
- **Beslut:** BESLUT.md, raderna från 21 dec (Vinterpaketet, r2-p3, p4, p5 och appversion 1.1).
- **Prov:**
  - `node tools/kopprov.mjs vinter` (Vinterpaketet) och `VAL=byggut node tools/bygg.mjs` (Bygg ut-veckan) gav «inga fel».
  - `node tools/i18n.mjs koll`: alla ✓.
  - Likhetskollen: högst 2 % mot cafe/burger/car-wash/hotel/hospital/fitness/airport.
- **Bygge 4:** job-000368, VALID, IN_BETA_TESTING, Carl INSTALLED.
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
