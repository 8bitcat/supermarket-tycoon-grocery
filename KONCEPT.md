# Supermarket Tycoon: Grocery

*Butiks-tycoon (stormarknad)* · koncept k-202612181934-1 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-19 10:17:56

> Gör den lilla hörnbutiken i Plumbrook till stadens mysigaste stormarknad: fyll hyllorna, öppna kassor och bygg nya avdelningar.

Du ärver mormor Hildas slitna hörnbutik i den lilla staden Plumbrook. Hylla för hylla bygger du den till en stormarknad med fruktdisk, bageri, frysgång och kaffebar, medan stamkunderna kommer tillbaka och berättar om stadens små dramer.

## Namn och sökord
Undertitel: **Grocery shop simulator & idle**. «Supermarket Tycoon: Grocery» innehåller sökordet «supermarket»: de tio första träffarna i App Store har 500 k betyg tillsammans, och 3 av dem har över 100 000. Det ger 42 poäng, mot 42 för «Grocery Store Tycoon».

Sökord: supermarket, grocery store, store tycoon, shop simulator, idle tycoon, market, cashier

## Grafikstilen (jämförelse, 1–5)
- pixel: genre 5, målgrupp 4, sticker ut 5, bygga 5 = **19** – En butiks-tycoon snett ovanifrån med många små kunder, varor och hyllor passar 2×2-pixlarna perfekt, och ingen i topp 10 ser ut så.
- vektor/platt: genre 3, målgrupp 3, sticker ut 3, bygga 4 = **13** – Går snabbt och ser rent ut, men det känns mer som ett pussel än som en mysig butik som växer.
- low poly: genre 4, målgrupp 4, sticker ut 2, bygga 2 = **12** – Målgruppen känner igen 3D-butiker, men nästan hela topp 10 är redan tecknad 3D, och varje vara och hylla kräver en egen modell.

## Så spelas det
- Kunderna strömmar in genom dörren och plockar varor ur hyllorna.
- En hylla blir tom, du trycker på lådan i lagret och fyller på.
- Kön växer vid kassan, du trycker för att scanna eller anställer kassörskan Mira.
- Mynten rasslar in, och du köper en ny hylla med äpplen.
- Stamkunden Bertil vill ha färskt bröd, ett uppdrag som låser upp bageriet.
- Nivåmätaren fylls och mejeriavdelningen kan byggas.
- Du stänger för dagen och ser dagens kassa och nästa mål.

## Kärnloop
- Fyll på hyllorna från lagret
- Kunderna handlar och går till kassan
- Ta betalt och samla mynt
- Köp hyllor, avdelningar och personal
- Lås upp nästa avdelning och fler kunder

## Huvudskärmen (skiss)
```
 12480 mynt  Nivå 7  35 gem
+--------------------------+
| FRUKT   BRÖD    FRYS  ## |
| [===]  [===]   [===] lgr |
|   o>     o       <o      |
|      [v]    o   [v]      |
| KASSA1  KASSA2   (låst)  |
|  o o o   o o             |
|       -> dörr <-         |
+--------------------------+
 Nästa: MEJERI [#####---]
[Lager][Folk][Butik][Mål]
```

## Progression
Tio avdelningar låses upp i ordning (frukt, bröd, mejeri, frys, kött, godis, blommor, kaffebar, hälsokost, delikatess). Därefter kommer tre nya butiker i andra stadsdelar. Mätaren längst ner visar alltid nästa avdelning och vad den kostar, och stamkundernas uppdrag pekar dit.

## Skäl att komma tillbaka
- Butiken säljer medan du är borta, och kassan med mynten väntar när du kommer tillbaka.
- Dagens leverans: en ny lastbil med specialvaror och tre dagliga uppdrag från stamkunderna.
- Veckans kampanj (t.ex. grillvecka eller julbord) ger en tillfällig avdelning och en samlarbock.

## Notiser
- Lokal: «Hyllorna gapar tomma, Plumbrook vill handla!»
- Lokal: «Dagens leverans har kommit till lagret.»
- Server: «Din vän Saga har öppnat en kaffebar, kika in i hennes butik.»

## Pengar och drivkrafter
**Kroken** (de första 30 sekunderna: vad får spelaren att börja och fastna): De första 30 sekunderna ser spelaren en dammig hörnbutik där första kunden plockar ett äpple. Ett tryck på kassan ger ett rasslande mynt. Guiden låter spelaren fylla på första hyllan själv, och direkt köar tre nya kunder, så det känns som att butiken vaknar till liv.

**Loopen** (kärnloopen och varför man spelar en runda till): Fyll på, ta betalt, köp och bygg ut. Mätaren mot nästa avdelning syns hela tiden och är oftast bara några hundra mynt från målet. Varje ny hylla ger fler kunder direkt, så det lockar alltid till en dag till.

**Återkomsten** (varför man kommer tillbaka i morgon): Butiken säljer medan spelaren är borta (upp till 8 timmar), och leveransen kommer varje morgon. Tre dagliga uppdrag från stamkunderna och en förlåtande streak ger gem, och veckokampanjen öppnar en tillfällig avdelning.

**Så tjänar vi pengar** (köpen, priserna och modellen): Startkorgen 19 kr, Gemsäck 29 kr, Extra kassa 49 kr, Dubbla intäkter 79 kr och Butikschefspaketet 119 kr. Priserna i spelvaluta och kampanjerna styrs från servern. Inga annonser och ingen spårning.

**Varför man köper** (vad som får spelaren att vilja köpa, och i vilket ögonblick köpet erbjuds): Extra kassa erbjuds när kön syns och kunder går arga därifrån. Dubbla intäkter erbjuds efter en riktigt bra dag, när spelaren vet att hon stannar. Butikschefspaketet visas när kaffebaren syns bakom ett lås.

**Längre fram med köp** (hur köpen tar spelaren längre fram utan att det blir orättvist): Köpen ger fart och bekvämlighet: fler kassor, dubbla intäkter och tidigare tillgång. Alla avdelningar, butiker och kosmetika går att nå med mynt, och det finns inga topplistor att köpa sig till.

## Så får vi folk att betala
Gratis att spela. Köpen ger permanenta förbättringar som gör butiken snabbare och större, aldrig något som bara kan köpas. Spelaren betalar för att slippa vänta och för att butiken ska kännas som hennes egen.

- Startkorg (19 kr): 5 000 mynt, 30 gem och en guldkundvagn – erbjuds: En gång efter första nya avdelningen, från session 3, gäller i 72 timmar
- Gemsäck (29 kr): 120 gem att snabba upp bygget med – erbjuds: I butiken och när ett bygge tar över 1 timme
- Extra kassa (49 kr): En permanent tredje kassa med självscanning – erbjuds: När kön blir lång och kunder lämnar butiken
- Dubbla intäkter (79 kr): All försäljning ger dubbelt, för alltid, även när du är borta – erbjuds: Efter första butiksdagen med över 10 000 mynt
- Butikschefspaketet (119 kr): Dubbla intäkter, extra kassa, 300 gem och kaffebaren direkt – erbjuds: I butiken som Bäst värde, och när kaffebaren syns men är låst

Första erbjudandet: Startkorgen visas efter att första nya avdelningen öppnat, tidigast i tredje sessionen. Inga annonser och ingen spårning. Allt i spelet går att nå med mynt du tjänar själv, köpen gör det bara snabbare och bekvämare.

## Stil
Grafikstil: **pixel** – Topp 10 för «supermarket» består nästan bara av 3D-simulatorer och tecknade 3D-tycoons, så en varm pixelbutik syns direkt i listan och passar ändå det mysiga upplägget med mormor Hildas hörnbutik. Den bygger också snabbast, eftersom kit.js, figurerna och paletten från Drömgården redan finns och räcker till de många små kunderna, varorna och hyllorna. (pixelstilen: C:\Users\palss\.claude\rules\pixelstil.md)

Drömgården-stilen: rutor med 2×2-pixlar sedda snett ovanifrån, varmt trägolv, hyllor med röda tomater, gula bananer och bruna limpor. Små kunder med korgar och kundvagnar, Mira i grönt förkläde, kassaapparater som plingar, prislappar och en guldkundvagn. Menyer med kvittopapper och prisskyltar.

Palett: #3a2422, #8a5a3c, #fbeed6, #e2563a, #6fae4a

## Ljud
Glad, lätt jazzig butiksmusik från ACE-Step som byter stämning per avdelning. Ljud från Stable Audio: kassaapparatens pling, scannerpip, kundvagnsgnissel, myntregn och dörrklocka.

## Motor
Tycoon-motorn från Pixel Pizza (D:\GamesProjects\pizzeria) med kundflöde, köer och uppgraderingar, ny grafik i kit.js

## Konkurrensen i App Store (App Store-data)
- Idle Supermarket Tycoon - Shop (Codigames SL): 149530 betyg, 4.6★, Free
- My Supermarket Simulator 3D® (Game District LLC): 135269 betyg, 4.7★, Free
- My Mini Mart (SUPERSONIC STUDIOS LTD): 126114 betyg, 4.6★, Free
- Outlets Rush (Supercent Inc.): 123944 betyg, 4.6★, Free
- Supermarket Store Game 3D (Emir Tarek): 49707 betyg, 4.2★, Free

## Risker
- Många butikssimulatorer i App Store, så namnet och ikonen måste sticka ut
- Kundernas vägar mellan hyllor och kassor kan bli röriga när avdelningarna blir många
- Att stormarknaden känns för lik våra andra mat-tycoons

## Varför
Stormarknad är ett av de mest sökta tycoon-teman, och Carl godkänner tycoon-koncept varje gång. Vi har en beprövad motor, så spelet kan nå TestFlight på två dagar med en tydlig prisstege från 1.0.

Konceptsidan med bilder: tornet → Studio → Öppna sidan
