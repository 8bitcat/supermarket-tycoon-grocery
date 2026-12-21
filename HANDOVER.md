# Supermarket Tycoon: Grocery – överlämning (uppdaterad 2026-12-21 kväll)

## Läget nu (21 dec sent)
- **1.0 är ute i App Store** (bygge 3). App 6849538850, `io.eightbitcat.supermarkettycoongrocery`.
- **Självuppdateringen 1.1.0 är släppt.** Allt efter den (rapport 2 s3–s6, p1–p5) går ut med appversion 1.1.
- **Appversion 1.1, bygge 4:** VALID, IN_BETA_TESTING, Carl INSTALLED. Paketet har spelversion 1.1.1 (`js/config.js`), högre
  än självuppdateringen 1.1.0. Version 1.1 finns i ASC med texter (15 språk), undertitel, Notes och bygge 4 kopplat.
- **Vinterpaketet** (`vinter`, $1.99) är READY_TO_SUBMIT och följer med 1.1-inskicket (`asc-app.mjs skicka` tar med köpen).
- **In-App Event «Bygg ut-veckan»** (6850386509): texter och bilder COMPLETE på 15 språk. Läggs i samma inskick med
  `asc-event.mjs utkast byggut` före `asc-app.mjs skicka`.
- Likhetskollen: högst 2 % mot de andra tycoon-spelen. APPLE-FEL avbockad.
- **Inga självuppdateringar medan 1.1 ligger i granskning.**

## Nästa steg
**Överlämning 21 dec sent (efter 9afad71, gräset och parkeringen):** jag stoppade inskicket. Bygge 5 med den nya utsidan
ska ersätta bygge 4. Bilderna i `app/store/skarmbilder` är blandade (de/fr/en/sv har tegel, resten gräs), och
`bilder --om` stoppades mitt i uppladdningen. Ta om alla bilder och kör `bilder --om` igen. Koppla bygge 5 med
`asc-app.mjs bygge` och kör `asc-testflight.mjs`. Därefter `asc-event.mjs utkast byggut` och `asc-app.mjs skicka`.

1. Skärmbilderna (`node tools/storebilder.mjs alla`) → `asc-app.mjs bilder --om` → `asc-event.mjs utkast byggut` →
   `asc-app.mjs skicka`. Sedan `framsteg.mjs --klar` för r2-p3, r2-p4, r2-p5.
2. Efter godkännandet: kolla att händelsen syns från 4 jan och att Vinterpaketet går att köpa i TestFlight-sandlådan.
3. Nästa självuppdatering måste vara högre än 1.1.1.

## Öppna frågor
- AI-ljud (Stable Audio/ACE-Step) bara om Carl säger ja. Filer i `audio/sfx/<namn>.m4a` tar då över syntljuden, och
  404-raderna i proven gäller just de valfria filerna.

## Bevis
- **Beslut:** BESLUT.md, med en rad per del under «19 dec – rapportvalen», «Självuppdatering 1–3», «inskick» och «20 dec».
- **Byggloggar:** `shots/bygg2.log` och `shots/bygg3.log`.
- **Skärmbilder och uppladdning:** `shots/storebilder.log` och `shots/bilder-upp.log`, med 45 bilduppsättningar som alla är COMPLETE.
- **Likhetskollen:** `shots/likhet.txt`, högst 8 %.
- **Provskript per del:** tools/{spela,utan-nat,ko,kvall,borta,anim,stand,onskan,rusning,jul,vagg,utseende,packa,handelse,veckotopp,kopprov}.mjs.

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
