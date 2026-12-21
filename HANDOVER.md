# Supermarket Tycoon: Grocery – överlämning (avslutande, 2026-12-21 sent)

## Läget nu
- **1.0 är ute i App Store** (bygge 3). App 6849538850, `io.eightbitcat.supermarkettycoongrocery`.
- **Självuppdateringen 1.1.0 är släppt.** Allt efter den går ut med appversion 1.1, så inga självuppdateringar nu.
- **Appversion 1.1 är INTE inskickad.** Den nya utsidan (9afad71: gräs runt butiken och parkering framför, Carls önskan)
  kom efter bygge 4, så 1.1 ska skickas med ett nytt bygge 5.
- **Klart i ASC:**
  - Version 1.1 med texter, undertitel och info på 15 språk och Notes. Bygge 4 är kopplat och ska bytas mot 5.
  - Vinterpaketet `vinter` ($1.99) är READY_TO_SUBMIT.
  - Händelsen «Bygg ut-veckan» 6850386509 (DRAFT) har texter och bilder COMPLETE på 15 språk.
- **Skärmbilderna är blandade.** `app/store/skarmbilder`: de/fr/en/sv har tegelfasaden, resten gräset.
  `asc-app.mjs bilder --om` stoppades mitt i uppladdningen.
- **Rapport 2:** 23/26 i tornet. r2-p3 (--nu), r2-p4 och r2-p5 är byggda och väntar på inskicket.
- Sessionen supermarket-tycoon-grocery-58 sa att den tar bygge 5, bilderna och inskicket. Den gick inte att nå efteråt.
- Inget körs i bakgrunden från den här sessionen. Byggkön har inget jobb från mig (job-000368 är klart).

## Nästa steg (den som tar 1.1)
1. Bygg 5: `jobb.mjs ny --ko bygg …` och sedan `jobb.mjs kor <jobb> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/supermarket-tycoon-grocery/ios-linux/bygg.sh grocery 1.1`.
   Därefter `asc-app.mjs bygge` och `asc-testflight.mjs --bundle io.eightbitcat.supermarkettycoongrocery`.
2. `node tools/storebilder.mjs alla` och `node app/tools/asc-app.mjs bilder --om` (ersätter allt).
3. `node app/tools/asc-event.mjs utkast byggut` (skapar utkastet) och sedan `node app/tools/asc-app.mjs skicka`.
   Skicka tar med Vinterpaketet. AFTER_APPROVAL.
4. `framsteg.mjs --rapport supermarket-tycoon-grocery --klar r2-p3,r2-p4,r2-p5`, klart-notisen, och ett minne om släppet.
5. Efter godkännandet: kolla att händelsen syns från 4 jan och att Vinterpaketet går att köpa i sandlådan.
   Nästa självuppdatering måste vara högre än 1.1.1 (`js/config.js`).

## Öppna frågor
- AI-ljud (Stable Audio/ACE-Step) bara om Carl säger ja.

## Bevis
- **Beslut:** BESLUT.md, raderna från 21 dec (Vinterpaketet, r2-p3, p4, p5 och appversion 1.1).
- **Prov:**
  - `node tools/kopprov.mjs vinter` (Vinterpaketet) och `VAL=byggut node tools/bygg.mjs` (Bygg ut-veckan) gav «inga fel».
  - `node tools/i18n.mjs koll`: alla ✓.
  - Likhetskollen: högst 2 % mot cafe/burger/car-wash/hotel/hospital/fitness/airport.
- **Bygge 4:** job-000368, VALID, IN_BETA_TESTING, Carl INSTALLED.
- **Bilduppladdningen som stoppades:** `shots/bilder-upp-1.1.log`.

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
