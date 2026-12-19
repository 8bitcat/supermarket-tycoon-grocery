# Supermarket Tycoon: Grocery – överlämning

**Läge 2026-12-19 kväll:** 1.0 bygge 3 är INSKICKAD till App Review (inskick c5d67112, AFTER_APPROVAL, alla 7 köp med),
app 6849538850, `io.eightbitcat.supermarkettycoongrocery`. Carl är INSTALLED i TestFlight.
Rapporten: https://kingensdator.taildec823.ts.net/rapport/supermarket-tycoon-grocery/. Carl valde alla 40 förslag; 24 är byggda
(u1–u13, m1, m5, m7, m8, a1, a3, a4, a8, p1–p3). **Kvar som självuppdatering efter godkännandet, i Carls ordning:**
m9, m15, a2, a5, a6, a7, s1–s8, p4, p5 (p5 = nytt köp i ASC). Markera varje del med
`node D:/GamesProjects/kontrolltorn/app/tools/framsteg.mjs --rapport supermarket-tycoon-grocery --klar <id>`.
Bygga iOS: `MSYS_NO_PATHCONV=1 node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor <jobb> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/supermarket-tycoon-grocery/ios-linux/bygg.sh grocery <version>`
(appens EGET bygg.sh, inte mobilfabrikens).
**Självuppdateringarna (39 av 40) är BYGGDA på main men inte släppta.** Den inskickade koden är taggen `v1.0-bygge3`.
När Apple har godkänt 1.0, i den här ordningen:
1. Driftsätt servern (s7 Veckans topp behöver den): `bash tools/server-deploy.sh` och sedan `node server/test.mjs` (alla rader OK).
2. Släpp självuppdateringen: `node tools/slapp.mjs 1.1.0 "<nytt>"`. Nytt: kvällen och stängningen, animationer, Veckans stånd,
   önskningar, rusningen, julpynt (1–26 dec), utseende, packa leveransen, händelser och veckans topp.
3. Kolla att version.json på Pages har den nya versionen, och skicka klart.mjs (typ slappt).
Kvar: p5 är nu ett VINTERPAKET (BESLUT.md 20 dec), i nästa appversion som inAppPurchaseVersion med rekommenderat pris från spelets butik.
Provskript för varje del: tools/{ko,kvall,borta,anim,stand,onskan,rusning,jul,vagg,utseende,packa,handelse,veckotopp,kopprov}.mjs.
I december: lägg `?jul=0` på storebilder om App Store-bilderna inte ska visa pyntet.

## Var saker ligger
- Spelet: `index.html` + `js/` (ES-moduler, ritat i kod med `js/kit.js`, Drömgården-stilen).
  - `main.js` limmet · `butik.js` simuleringen (kunder, köer, personal) · `scen.js` + `plan.js` butiksbilden
  - `kvitton.js` alla rutor (kvittopapper) · `guide.js` guiden · `yta.js` skärm, tangenter och tryckytor
  - `spar.js` sparfilen (`grocery.spar`) · `data.js` siffrorna · `ritverk.js` + `folk.js` grafiken · `ljud.js` syntljud
  - `typsnitt.js` kvittotypsnittet (genereras av `tools/gen/typsnitt.mjs`) · `oversatt.js` + `js/i18n/` 15 språk
- Prov: `node tools/spela.mjs [bredd höjd språk]` (spelar guiden, skärmbilder i `shots/`), `node tools/utan-nat.mjs`.
- Språk: `node tools/i18n.mjs ut` → översätt → `node tools/i18n.mjs koll`.
- Butiksbilder: `node tools/storebilder.mjs alla` och `… iap`. Ikon: `node tools/ikon.mjs` (ritad i `tools/ikon.html`).
- App Store: `app/appstore-en.md`, `app/appstore.md`, `tools/i18n/butik-*.json`; verktygen i `app/tools/`.
- Bygge: kön i `_lock/BYGGKO.md` (jobb.mjs), `ios-linux/bygg.sh grocery <version>`.
- Server: `server/` → grocery.8bitcat.io (`bash tools/server-deploy.sh`, test `node server/test.mjs`).
- Självuppdatering: `node tools/slapp.mjs <version> "<nytt>"` (GitHub Pages 8bitcat/supermarket-tycoon-grocery).

## Nästa
- AI-ljud (Stable Audio/ACE-Step) när Carl säger ja: filer i `audio/sfx/<namn>.m4a` tar över syntljuden.
- Följ App Review och tornets statistik (STATS_APP `grocery`).
