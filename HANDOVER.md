# Supermarket Tycoon: Grocery – överlämning (uppdaterad 2026-12-21 kväll)

## Läget nu
- **1.0 bygge 3 är INSKICKAD till App Review.** Inskick `c5d67112`, AFTER_APPROVAL, alla 7 köp med i samma inskick.
  App 6849538850, `io.eightbitcat.supermarkettycoongrocery`. Den inskickade koden har git-taggen `v1.0-bygge3` (pushad).
- **TestFlight:** bygge 3 är VALID och IN_BETA_TESTING, och Carl står som INSTALLED.
- **Inget arbete pågår.** Inga bakgrundsskal, inga köjobb och inga väntloopar. Byggjobben job-000317 och job-000323 är klara.
- **Rapporten:** https://kingensdator.taildec823.ts.net/rapport/supermarket-tycoon-grocery/. Carl valde alla 40 förslag, och
  tornets framsteg står på 39/40.
  - 24 delar ligger i 1.0: u1–u13, m1, m5, m7, m8, a1, a3, a4, a8 och p1–p3.
  - 15 delar är byggda, provade och pushade på main, men INTE släppta: m9, a2, m15, a5, a6, a7, p4, s1–s8.
    version.json är orörd, så appen under granskning påverkas inte.
  - Kvar: p5. Det blir ett vinterpaket i stället för julpaket, se BESLUT.md 20 dec.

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

## Väntar på
**Apples granskning av 1.0.** Tornet väcker sessionen när läget ändras.

## Nästa steg när du väcks
**Om 1.0 är GODKÄND,** gör stegen i den här ordningen:
1. **Driftsätt servern.** s7 Veckans topp behöver de nya veckofälten. Ändringen är bakåtkompatibel.
   - Kör `bash tools/server-deploy.sh`.
   - Kör sedan `node server/test.mjs`. Alla rader ska stå OK, även de 7 nya för veckotoppen.
2. **Släpp självuppdateringen.** Kör `node tools/slapp.mjs 1.1.0 "<nytt>"`.
   - Nytt: kvällsljus och stängning kl. 20, animationer (avtäckning, ny nivå, leveranslådan), Veckans stånd, önskningar,
     rusningen kl. 17, julpynt 1–26 dec, butikens utseende, packa upp leveransen, händelser i butiken och veckans topp med pokal.
   - Skriv texten på engelska och svenska, som tidigare slapp.
3. **Kolla och meddela.**
   - Kolla att https://8bitcat.github.io/supermarket-tycoon-grocery/version.json visar 1.1.0.
   - Skicka `node D:/GamesProjects/kontrolltorn/app/tools/klart.mjs --app 'Supermarket Tycoon: Grocery' --typ slappt --text '…'`.
   - Säg till App Store-läget.
4. **Bygg p5, vinterpaketet.**
   - Innehåll: snö-utseende för butiken (s4-systemet), 2 000 mynt och 40 gem. Säljs januari–februari.
   - Lägg köpet i `app/tools/asc-iap.mjs` med det rekommenderade priset från spelets butik, och i `js/shop.js` + `js/data.js`.
   - Gör en ny appversion (1.1) och ett nytt bygge.
   - Skicka köpet som inAppPurchaseVersion i samma inskick, med `asc-app.mjs skicka`.
   - Markera `framsteg.mjs --rapport supermarket-tycoon-grocery --klar p5`.

**Om 1.0 är AVSLAGEN:**
- Läs mejlet och rätta i koden från taggen `v1.0-bygge3`. main innehåller självuppdateringarna, så välj medvetet vilken gren
  som byggs.
- Följ D:\GamesProjects\APPLE-FEL.md. Ett 4.3-avslag skickas inte in igen förrän Carl har sett en plan.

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
