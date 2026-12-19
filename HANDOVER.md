# Supermarket Tycoon: Grocery – överlämning

**Läge 2026-12-19:** 1.0 bygge 1 är VALID i TestFlight och kopplat till versionen i App Store Connect (app 6849538850,
`io.eightbitcat.supermarkettycoongrocery`). Inskick till App Review med AFTER_APPROVAL när skärmbilderna är uppladdade.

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
