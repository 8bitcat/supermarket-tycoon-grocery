# Supermarket Tycoon: Grocery – beslut

Rekommenderade val som jag tog själv (Carls regel: fråga inte, ta det rekommenderade valet och skriv en rad).

## 2026-12-19 – 1.0 från noll (koncept k-202612181934-1)

- **Egen kod från början, inget gafflat spel.** Burger Tycoon fick 4.3(a) 18 dec, och Car Wash låg på 47 % mot TCG.
  Spelet, gränssnittet, typsnittet, rutorna, guiden, ljudet och figurerna är skrivna nya här. Från Car Wash togs bara
  det osynliga: byggkedjan (ios-linux, app/), servern (server/), ASC-verktygen och hjälpfilerna (shop, rate, vanner,
  appupdate, stats8, flerspel8, notify, kit).
- **Likhetskollen mot alla 98 spel:** högst 9 % (TCG), 8 % (Ski Resort, Rollbrook, Burrowbright). Gränsen är 30 %.
- **Egen formgivning:** rutorna är kvittopapper som skrivs ut, rubrikerna är prislappar, knapparna är kassatangenter och
  typsnittet är fyrkantigt som på ett kvitto. Kassorna står lodrätt och kön ringlar uppåt. Väggen är en del av
  gränssnittet: klockan visar dagen, anslagstavlan är kompisarna, lagerdörren är Lager och kampanjskylten visar veckans
  kampanj. Gåvolådan står vid entrén.
- **Spelmoment som skiljer sig:** tryck på kassan för att scanna (pip per vara), fyll hyllor, färskvaror blir gamla
  (flugor, halva priset, sura kunder), inköpslistor, stamkunder med önskningar och dagliga uppdrag, dagens kvitto vid
  stängning kl. 20, fyra butiker.
- **Drömgården-stilen:** allt ritat i kod med ARK (kit.js), 1 bildpunkt = 2×2 punkter på telefon. iPad får större pixlar
  (heltal) så att butiken inte blir för bred.
- **Ljud:** syntljud och en jazzig syntlåt i WebAudio i 1.0. AI-ljud (Stable Audio/ACE-Step) görs först när Carl har sagt
  ja och grafikkortet är ledigt; filer i audio/sfx/<namn>.m4a tar över syntljuden utan kodändring.
- **Köpen (USD, prisstegen G3):** Gemficka 0,99, Startkorgen 1,99, Gemsäck 2,99, Självscanning 4,99, Dubbla intäkter
  7,99, Butikschefspaketet 11,99, Gemkista 19,99. Konceptets kronpriser räknades om till närmaste USD-steg. Startkorgen
  erbjuds från session 3 (variant b: 2) i 72 timmar.
- **Åldersgräns 4+, inga slumplådor:** leveranslådan följer en fast stege (dag 1–7), och inget slumpas för pengar.
- **Kategori:** Games → Simulation, Casual.
- **Undertitel:** «Grocery shop simulator & idle» (konceptets sökordsval). Svenska: «Mataffär, kassa och idle».
- **Servern:** grocery.8bitcat.io (Cloudflare Worker, gratisnivån, ingen ny kostnad). Servertestet: godkänt.
- **App Privacy:** User ID + Gameplay Content (kompisarna), Purchase History (ASN), statistiken (Product Interaction,
  Device ID, Other Diagnostic Data). Allt «inte kopplat till dig», ingen spårning.
- **Guiden:** 5 steg som går vidare först när spelaren gör saken: kassan, hyllan, Bygg, bageriet, Mål.
  Kan hoppas över och startas om under Meny → Guiden.

## 19 dec – Drömgården-passet (App Store-läget, Carls beställning)
- Figurerna var 12×18 bildpunkter och såg för små och fina ut bredvid marken. Jag ritade om dem som 16×25 med stort huvud (1/3), 2×2-ögon med gräddvit glimt, rosa kind, lugg, keps och glasögon, och samma sel-out som stilens bönder. Kassörer, personal och kunder fick nya ankarpunkter.
- Rent vitt (0xffffff) byttes mot #fff8ec överallt i ritkoden. Ikonerna är 8×8 + kontur (README tillåter 8×8 för små platser) och fick stå kvar.
- Likhetskollen efteråt ligger på högst 9 % mot alla spel.
- Bygge 2 görs med den nya grafiken, och alla skärmbilder görs om och laddas upp med `bilder --om` före inskick.

## 19 dec – rapportvalen
- **u2 + m7:** guidens sista steg (Mål) ger 150 mynt en gång (`S.sett.startkassa`, inte när guiden körs om från menyn), så spelaren inte står med 0 mynt efter bageriet. Mätaren säger «Tryck på kassan! N i kö» med kassaikon och blinkande gul stapel så länge någon köar och kassa 1 saknar kassör; ett tryck på mätaren scannar. Mätpunkten `forsta_kund_gick` skickas en gång när första kunden går utan att betala (tröttnade på kön eller hittade inget).
- **u3:** «Tryck!» sitter ovanför kassan (med en liten pil ner) i stället för till höger över låset, och ingår i kassans tryckyta. Guiden lyser upp ytan och lappen tillsammans (`lys` på tryckytan). Kassornas ytor är 30 + 2 bildpunkter i marginal på 32 isär, så de rör inte varandra. Låset för nästa kassa är en egen knapp på 22 × 22 (44 pt) mitt i den tomma banan, med «+N» ovanför. Översättningarna av «Tap!» kortades på finska (Paina!), franska (Tape !) och polska (Klik!) så att lappen ryms.
- **u4:** i Mål radbryts stamkundens önskan och uppdragen över hela bredden (nytt val `titelBred` i `rad()`, knappen flyttar ner bredvid texten), så inget klipps med «…». Bygg-knappen är grå med «Nivå N» när nivån inte räcker och visar tiden medan det byggs. Uppdragen står utan namn (porträttet visar vem), och belöningen säger «3 gem + 440 mynt».
- **u5:** en byggd kassa med kassör säger «Öppen · Tove jobbar här» (Sixten i kassa 3), och «Byggd. Anställ en kassör …» bara när ingen finns. Självscanningens rad i Personal och kassor fick den korta texten «Scannar själv, i alla butiker.» (köpets egen text i erbjudandet är orörd).
- **u6:** lagret börjar med två korta rader och en «?»-knapp som visar hela förklaringen (och går tillbaka till lagret). Reaskylten ligger överst. Priset per vara heter «7 mynt/st» (ny nyckel «{0} coins each» på alla språk, eftersom «st» lästes som antal). Expressleveransen heter «Fyll alla direkt · 3» med gem-ikon, utan «gratis», eftersom den kostar gem. Reaskyltens text kortades på tyska, polska, finska, indonesiska och malajiska så att den ryms på knappen.
- **u7:** i Köp står hela namnet som titel (radbryts vid behov) och märket på en egen liten prislapp under: gul för «Bäst värde» och «Populärast», röd «En gång · 50 h kvar» för Startkorgen så länge erbjudandet gäller, och då är också Startkorgens knapp röd. De andra knapparna är blå, så att det enda röda i listan är erbjudandet som går ut. Priser och köp-id är orörda.
- **u8:** erbjudandet för Startkorgen visar innehållet som tre brickor (mynt, gem, guldvagnen +1 vara per kund) och en rad under om guldvagnen. Mynten är det köpet faktiskt ger (5 000 × butikens faktor). Koden höll inte vad köpet lovar: guldvagnen höjde bara taket för korgen och gav inget med Kundvagnar på nivå 3 eller högre. Nu köper varje kund en vara till, som köpets text och granskningsanteckningen säger. Guldvagnen fick en egen guldikon. Priset och id:t är orörda.
- **u9:** dagens kvitto slutar med nästa mål före «Öppna dag N»: bygget som pågår och tiden kvar, nästa avdelning med nivån som krävs och din nivå, eller priset och hur mycket du har («Nästa mål: Blommor för 170 000 mynt. Du har 53 607.»), «… kan byggas nu!» när det räcker, och sedan nästa butik.
- **u10:** veckans kampanj väljs bland de kampanjer vars avdelning butiken har (veckonumret går runt i den listan), så en ny spelare får Fruktvecka eller Bakvecka i stället för en grå skylt. Julbordet (Delikatess) kommer i december först när delikatessen finns; annars blir det en vanlig kampanj. Valet kan byta mitt i veckan när en ny avdelning byggs, vilket jag tog som det billigaste.
- **u11:** «Hoppa över» står direkt under guidens lapp, högerställd och 20 bildpunkter hög (40 pt + marginal), i stället för uppe på gem och menyknappen. Lappen och knappen placeras som ett block ovanför eller under målet, så knappen aldrig hamnar på det som ska tryckas. Guiden går fortfarande att hoppa över i varje steg och att starta om under Meny → Guiden.
- **u12:** Musik, Ljud och Notiser är hela rader som skriver läget: «Musik: På» / «Av» (nya nycklar «On», «Off» och «Music: {0}» osv. på alla språk). «Återställ köp» står med hela namnet på en egen rad, långt från Köp och nollställningen. Fler spel fick en egen ikon (en blå handkontroll, `spel` i ritverk.js) i stället för samma stjärna som Betygsätt. «Betygsätt» kortades på spanska och nederländska så att den ryms på en halv knapp, och språkknappen tappar sin ikon när språknamnet är för långt (Bahasa Indonesia).
- **u13:** knappraden har egna korta namn per språk (nycklarna «nav:Stock» osv. i js/i18n; engelskan är texten efter «nav:»), t.ex. tyska Team, franska Bâtir/Buts/Achats, finska Hyllyt/Tiimi/Kauppa. Får ett namn ändå inte plats bryts det på två rader (radbrytning i översättningen, mellanslag eller avstavning), och då blir knappraden 8 bildpunkter högre. Finskan har två rader för «Raken-na» och «Teh-tävät». Kampanjskylten visar namnet på en eller två rader när det får plats och annars avdelningens vara och «×1,5»; hela namnet står i rutan vid tryck. Inget kapas längre med «…» på något av de 15 språken (koll i 188, 195 och 215 bildpunkters bredd).
- **m1:** guidens första lapp syns direkt vid start med «Din första kund är på väg till kassan!», utan nedtoning så att spelaren ser kunden gå, med en ram runt kassan och «Hoppa över». När kunden står vid kassan byter lappen till den vanliga texten, tonar ner resten och visar handen; steget går vidare först när spelaren trycker på kassan. `tools/spela.mjs` väntar nu på kunden innan den trycker. (Ändringen i main.js och översättningen kom med i u13-committen.)
- **m5 + a8:** guidens steg 5 (Mål) väntar ut bageriet: medan det byggs ritas varken nedtoning, lapp eller spärr, så spelaren kan scanna och fylla på och ser mätaren «Bygger Bageri: 6 s». Steget visas först när rutan «Bageri har öppnat!» är stängd (`redo` i main.js). Startkassan på 150 mynt ges som förut när bygget startar. Trycker spelaren själv på Mål under bygget räknas steget som klart.
- **m8 + a1:** kön står i en rad snett uppåt höger från kassan med 12 bildpunkters steg (3 åt sidan per steg), så att huvud och axlar syns på alla fem. Kön börjar 5 bildpunkter högre än förut, så att «Tryck!» inte täcker den som står näst på tur. Står en hylla ovanför kön (nedersta hyllraden på låga telefoner, kassa 3 och självscanningen när delikatessen finns) krymper steget till 10 så att hela kön står framför hyllan. Över kassan sitter en lapp med antalet i kö (som mätaren räknar, från 2), röd när kön är full och nästa kund går direkt. Kunder med mindre än 10 sekunder kvar av tålamodet får svettdroppar. Provat med `tools/ko.mjs` (1 + 1 kassa med «Tryck!», 3 kassor + självscanning, alla tio avdelningar) i 390×844 och 375×667: inga kunder utanför skärmen.
- **a3:** de yttersta gångarna ligger 11 bildpunkter från kanten (förut 5) och kundens egen fil (±5) kläms så att ingen figur hamnar närmare kanten än 9 bildpunkter, så hela figuren syns. Kunder som plockar och Olle som fyller på ställer sig till vänster om hyllans prislapp (scen.js skriver lappens läge, `vidHyllan` i plan.js), så lappen syns. Före: upp till 1 kund i taget halvt utanför skärmen; efter: 0 i `tools/ko.mjs` (390×844, vanliga kunder), och 0 plockande kunder framför en lapp. Kunder som går längs gången framför en låst plats («Blommor · Nivå 11») går fortfarande förbi den; det är gången, och de står aldrig still där.
