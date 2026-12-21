# Supermarket Tycoon: Grocery – överlämning (uppdaterad 2026-12-21 kväll)

## Läget nu (21 dec kväll, efter godkännandet)
- **1.0 är GODKÄND och ute i App Store** (bygge 3, taggen `v1.0-bygge3`). App 6849538850, `io.eightbitcat.supermarkettycoongrocery`.
- **Servern är driftsatt** med veckofälten (`node server/test.mjs`: SERVERTEST GODKÄNT).
- **Självuppdateringen 1.1.0 är släppt** (commit 6f67a28, tagg v1.1.0). version.json visar 1.1.0 och paketet svarar 200.
  Den innehåller byggläget, den nya grafiken, rapport 1:s delar och rapport 2:s delar u1–u7, m1–m3, a1–a5, s1 och s2.
- **Rapport 2:** 17/26 klara. Kvar: s3 betyg (pågår), s4 ordna åt mig, s5 besök vänner, s6 snattarveckan, p1–p5.
- **App Store-läget (21 dec):** p5 Vinterpaketet får priset som spelets butik visar och skickas som inAppPurchaseVersion
  i samma inskick som 1.1. Kör likhetskollen före inskick, inga prisord i event eller metadata.
  **Inga självuppdateringar medan 1.1 ligger i granskning.**

## Ny grafik 21 dec (byggd och pushad på main, INTE släppt)
- Hela butiken är omritad i Pixelcity-stormarknadens stil (`js/pix.js`, `js/miljo.js`, `js/ritverk.js`, `js/folk.js`, `js/scen.js`).
- Butiken börjar som en sliten hörnbutik och lyfts i tre steg vid 3, 5 och 8 avdelningar (`stegFor` i `js/spar.js`, lyftet i `kollaSteg` i `js/main.js`).
- Kunderna bär kundkorg. Uppgraderingen Kundvagnar ger vagnar. Stationen vid entrén öppnar uppgraderingen.
- Prov: `node tools/steg.mjs` (alla steg, korg och vagn, jul, butik 2) och `node tools/lyft.mjs [språk]` (lyftet 0→3, gammal sparfil, stationen). Bilder i `shots/pixelcity-*.png`, jämförelsen med förlagan i `shots/pixelcity-jamfor-forlaga.png`.
- Går ut med nästa självuppdatering, i samma ordning som stegen nedan. App Store-bilderna (`tools/storebilder.mjs`) visar den gamla grafiken och bör tas om före nästa appversion.
- `tools/onskan.mjs` och `tools/rusning.mjs` ger samma utfall som före omritningen (1 av 6 önskningar, timeout rad 46). De är inte rättade.

## Byggläget 21 dec (byggt, provat och committat på main, INTE släppt)
- Spelaren bygger butiken själv: tom butik på 7 × 4 rutor, ställer ut disk, hyllor, kassor och korgstation i ett rutnät
  (`js/rutnat.js`) och bygger ut i fem storlekar. Kunderna visar känslor och kan smita. Detaljer: BESLUT.md «21 dec – spelaren bygger butiken själv».
- Prov: `node tools/bygg.mjs [bredd höjd] [språk]` (`VAL=guide,kanslor,utbygg,gammal` väljer delar). Senast grönt i sv, de och fi.
- Går ut med nästa självuppdatering, tillsammans med den nya grafiken. Ta om App Store-bilderna före nästa appversion.
- Kvar att putsa (grafik, inte funktion): fler och tydligare varor på hyllorna, skyltar och prislappar som i förlagan,
  mindre mörka fläckar på golvet i den slitna butiken och tomma ytan ovanför den lilla butiken.

## Nästa steg
1. Bygg resten av rapport 2 i ordning: s3, s4, s5 (serverändring), s6, p1, p2, p3 (nya App Store-bilder med den nya grafiken), p4 (undertitel och nyckelord, kolla NAMNVAL.md).
   En commit, en rad i BESLUT.md och `framsteg.mjs --klar <id>` per del.
2. Det som blir klart före 1.1-inskicket kan gå ut som självuppdatering 1.1.x. När 1.1 är inskickad: inga självuppdateringar.
3. **p5 Vinterpaketet + appversion 1.1:** snö-utseende (s4-systemet), 2 000 mynt och 40 gem, januari–februari.
   Köpet i `asc-iap.mjs`, `js/shop.js` och `js/data.js`. Bygge hemma (xtool/WSL), TestFlight-koll, inskick AFTER_APPROVAL
   med köpet i samma reviewSubmission, sedan `framsteg.mjs --klar r2-p5`.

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
