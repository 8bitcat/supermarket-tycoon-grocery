// Supermarket Tycoon: Grocery – siffrorna och innehållet. Varje text är paret [engelska, svenska] (översätts med T()).
// Mormor Hildas hörnbutik i Plumbrook blir stadens mysigaste stormarknad, avdelning för avdelning.

// ---------- avdelningarna, i den ordning de byggs ----------
// pris = vad kunden betalar per vara i första butiken · inkop = andel av priset som en påfyllning kostar
// farsk = sekunder tills varorna på hyllan blir gamla (0 = håller) · niva = butikens nivå som krävs
// kost = mynt för att bygga · tid = byggtid i sekunder · typ = hur hyllan ser ut
export const AVD = {
  frukt:   { namn: ['Fruit & Veg', 'Frukt & grönt'], pris: 6, farsk: 75, niva: 1, kost: 0, tid: 0, typ: 'lador', stam: 0 },
  brod:    { namn: ['Bakery', 'Bageri'], pris: 10, farsk: 60, niva: 1, kost: 120, tid: 8, typ: 'brodhylla', stam: 0 },
  mejeri:  { namn: ['Dairy', 'Mejeri'], pris: 16, farsk: 95, niva: 3, kost: 900, tid: 45, typ: 'kyl', stam: 3 },
  frys:    { namn: ['Freezer', 'Frysgång'], pris: 28, farsk: 0, niva: 5, kost: 2600, tid: 180, typ: 'frysbox', stam: 2 },
  kott:    { namn: ['Butcher', 'Charkdisk'], pris: 48, farsk: 85, niva: 7, kost: 8000, tid: 600, typ: 'disk', stam: 4 },
  godis:   { namn: ['Sweets', 'Godis'], pris: 80, farsk: 0, niva: 9, kost: 20000, tid: 1800, typ: 'burkar', stam: 5 },
  blommor: { namn: ['Flowers', 'Blommor'], pris: 140, farsk: 110, niva: 11, kost: 40000, tid: 3600, typ: 'hinkar', stam: 1 },
  kaffe:   { namn: ['Coffee Bar', 'Kaffebar'], pris: 240, farsk: 0, niva: 13, kost: 65000, tid: 7200, typ: 'bar', stam: 6 },
  halsa:   { namn: ['Health Food', 'Hälsokost'], pris: 420, farsk: 0, niva: 15, kost: 125000, tid: 14400, typ: 'hylla', stam: 7 },
  deli:    { namn: ['Delicatessen', 'Delikatess'], pris: 700, farsk: 130, niva: 17, kost: 230000, tid: 28800, typ: 'deli', stam: 3 },
};
export const AVD_ORDNING = ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis', 'blommor', 'kaffe', 'halsa', 'deli'];
export const INKOP = 0.35;            // en påfyllning kostar 35 % av försäljningspriset
export const GAMMALT_PRIS = 0.5;      // gamla varor säljs för halva priset (och kunden blir sur)
export const HYLLA_BAS = 6;           // varor på en hylla från början

// ---------- butikerna (Plumbrook och tre stadsdelar till) ----------
export const BUTIKER = [
  { namn: ['Hilda\'s Corner Shop', 'Hildas hörnbutik'], del: ['Old Town', 'Gamla stan'], f: 1, kost: 0, golv: 0 },
  { namn: ['Harbour Market', 'Hamnens livs'], del: ['The Harbour', 'Hamnen'], f: 5, kost: 1100000, golv: 1 },
  { namn: ['Square Food Hall', 'Torgets saluhall'], del: ['Market Square', 'Torget'], f: 25, kost: 5500000, golv: 2 },
  { namn: ['Station Superstore', 'Stationens stormarknad'], del: ['Station Hill', 'Stationsbacken'], f: 125, kost: 27500000, golv: 3 },
];
// 23 dec: nästa butik köps i delar (andel av kost, avd = så många avdelningar som krävs). Varje del som är betald ger 10 % fler kunder tills butiken öppnar.
// 24 dec: fem delar i stället för fyra (Inredning 50 % blev 19 minuters väntan utan något att köpa), och Byggnad kräver nio avdelningar i stället för tio.
// gammal = andelen för den som redan betalat Byggnad med den gamla andelen 30 %, så att resten blir lika mycket som förut (S.delGammal i spar.js).
export const BUTIK_DELAR = [
  { namn: ['Blueprint', 'Ritning'], andel: 0.07, avd: 8 }, { namn: ['Plot', 'Tomt'], andel: 0.13, avd: 9 },
  { namn: ['Building', 'Byggnad'], andel: 0.2, avd: 9 }, { namn: ['Interior', 'Inredning'], andel: 0.3, avd: 10, gammal: 0.25 },
  { namn: ['Grand opening', 'Invigning'], andel: 0.3, avd: 10, gammal: 0.25 },
];
export const DEL_KUNDER = 0.1;
export const KEDJA_PER_MIN = 2;       // en tidigare butik tjänar (summan av avdelningarnas priser) × detta × butikens f per minut

// ---------- förbättringar av butiken ----------
export const FORB = {
  skylt:  { namn: ['Shop Window', 'Skyltfönster'], text: ['+15% customers', '+15 % kunder'], kost: [300, 1500, 6000, 20000, 55000], ikon: 'skylt' },
  vagn:   { namn: ['Shopping Carts', 'Kundvagnar'], text: ['Customers push carts and buy 1 more item', 'Kunderna kör kundvagn och köper en vara till'], kost: [800, 4500, 20000, 80000], ikon: 'vagn' },
  hylla:  { namn: ['Bigger Shelves', 'Större hyllor'], text: ['+2 items per shelf', '+2 varor per hylla'], kost: [500, 3000, 14000, 55000, 170000], ikon: 'hylla' },
  kyl:    { namn: ['Cool Counters', 'Kyldiskar'], text: ['Fresh goods last 40% longer', 'Färskvaror håller 40 % längre'], kost: [1200, 8000, 40000, 130000, 200000], ikon: 'kyl' },
  musik:  { namn: ['Shop Radio', 'Butiksradio'], text: ['Customers wait 25% longer', 'Kunderna väntar 25 % längre'], kost: [700, 6000, 30000, 85000, 170000], ikon: 'radio' },
  pris:   { namn: ['Price Labels', 'Prislappar'], text: ['+10% on every sale', '+10 % på allt som säljs'], kost: [2000, 10000, 40000, 130000, 320000], ikon: 'rea' },
};
export const FORB_ORDNING = ['skylt', 'hylla', 'vagn', 'larm', 'musik', 'kyl', 'pris'];
// s9: larmbågen vid dörren tar kunder som försöker smita (nivå 1 hälften, nivå 2 alla)
FORB.larm = { namn: ['Shop Alarm', 'Larmbåge'], text: ['The alarm stops customers who sneak out', 'Larmet stoppar kunder som smiter'], kost: [1200, 9000], ikon: 'larm' };

// ---------- s9: spelaren bygger butiken själv ----------
// Butiken är ett rutnät (RUTA bildpunkter per ruta). Den största butiken är MAX_K × MAX_R rutor; en mindre butik ligger
// längst ner i mitten av det rutnätet, så att det som står ute behåller sina rutor när butiken byggs ut.
// YTOR: butikens storlek i steg (kolumner × rader), priset (× butikens f), nivån som krävs och utseendet (0 Hildas
// slitna hörnbutik … 3 stormarknaden). Den första butiken rymmer ungefär fyra hyllor och kassan.
export const RUTA = 16, MAX_K = 11, MAX_R = 10;
export const YTOR = [
  { k: 7, r: 4, kost: 0, niva: 1, steg: 0 },
  { k: 8, r: 5, kost: 700, niva: 3, steg: 1 },
  { k: 9, r: 6, kost: 5000, niva: 6, steg: 2 },
  { k: 10, r: 8, kost: 22000, niva: 9, steg: 2 },
  { k: 11, r: 10, kost: 65000, niva: 13, steg: 3 },
];
// det som ställs ut: bredd × höjd i rutor. Hyllorna och diskarna har en framsida (raden under) där kunderna plockar.
// Kassan är två rutor bred: banan till vänster (där kön står och kunden betalar) och disken till höger.
export const SAKER = { avd: { w: 2, h: 1, fram: true }, kassa: { w: 2, h: 2 }, station: { w: 2, h: 1 }, stand: { w: 2, h: 1, fram: true }, dekor: { w: 1, h: 1 } };
// r2-s2: inredning på en ruta, en av varje. Verkar inom DEKOR_NARA rutor: glad = kunderna vid hyllorna blir oftare
// glada, talamod = kön vid kassorna tappar tålamod långsammare, kunder = fler kunder (dockan nära entrén, fontänen
// var som helst)
export const DEKOR = {
  vaxt: { namn: ['Potted plant', 'Krukväxt'], mynt: 300, niva: 2, glad: true, text: ['Customers at shelves nearby are happier.', 'Kunderna vid hyllorna intill blir gladare.'] },
  bank: { namn: ['Bench', 'Bänk'], mynt: 1200, niva: 3, talamod: true, text: ['Queues at tills nearby wait longer.', 'Kön vid kassorna intill väntar längre.'] },
  docka: { namn: ['Mannequin', 'Skyltdocka'], gem: 8, niva: 4, kunder: 'dorr', text: ['Near the entrance: 10% more customers.', 'Nära entrén: 10 % fler kunder.'] },
  fontan: { namn: ['Fountain', 'Fontän'], gem: 25, niva: 6, kunder: 'alla', glad: true, text: ['10% more customers, happier nearby.', '10 % fler kunder, gladare intill.'] },
  // 24 dec: två saker till för den som kommit långt (skala = priset gånger butikens f), så att det finns något nytt även i andra veckan
  akvarium: { namn: ['Aquarium', 'Akvarium'], mynt: 25000, skala: true, niva: 19, glad: true, text: ['Customers at shelves nearby are happier.', 'Kunderna vid hyllorna intill blir gladare.'] },
  automat: { namn: ['Gumball machine', 'Tuggummiautomat'], mynt: 35000, skala: true, niva: 22, talamod: true, text: ['Queues at tills nearby wait longer.', 'Kön vid kassorna intill väntar längre.'] },
};
export const DEKOR_ORDNING = ['vaxt', 'bank', 'docka', 'fontan', 'akvarium', 'automat'], DEKOR_NARA = 2, DEKOR_TALAMOD = 0.7, DEKOR_KUNDER = 0.1;
export const STATION_KOST = 60;      // korgstationen vid entrén: med korgar köper kunderna en vara till
// kunder som försöker smita: andelen av kunderna (aldrig första dagen eller under guiden) och hur långsamt de smyger
// 22 dec: kassa = chansen att den som står i en kassa ser en smitare som går förbi, bonus = extra när spelaren själv trycker
export const SMIT = { andel: 0.06, fart: 0.62, kassa: 0.5, bonus: 0.25 };
// r2-s6: Snattarveckan (andra veckan i månaden): fler smitare, ett samlarkort för fångade och larmbågen till halva priset
// r2-p5: Bygg ut-veckan, In-App Event i App Store (app/tools/asc-event.mjs): all erfarenhet räknas dubbelt måndag–söndag
export const BYGGUT = { fran: '2027-01-18', till: '2027-01-24', xp: 2 };
export const SNATT = { andel: 0.14, bockar: 5, gem: 10, larm: 0.5 };

// ---------- kassorna och personalen ----------
// kassa 0 sköter spelaren själv (eller Mira), kassa 1–2 öppnar när någon är anställd, kassa 3 är självscanningen (köp)
export const KASSOR = [
  { kost: 0, niva: 1 }, { kost: 2500, niva: 4 }, { kost: 30000, niva: 10 },
];
export const FOLK = {
  mira:   { namn: 'Mira', jobb: ['Cashier at till 1', 'Kassörska i kassa 1'], kost: 300, niva: 2, kassa: 0, farg: 0 },
  olle:   { namn: 'Olle', jobb: ['Restocks the shelves', 'Fyller på hyllorna'], kost: 1500, niva: 4, farg: 1 },
  tove:   { namn: 'Tove', jobb: ['Cashier at till 2', 'Kassörska i kassa 2'], kost: 3500, niva: 4, kassa: 1, farg: 2 },
  greta:  { namn: 'Greta', jobb: ['Swaps old fresh goods', 'Byter ut gamla färskvaror'], kost: 6000, niva: 6, farg: 3 },
  sixten: { namn: 'Sixten', jobb: ['Cashier at till 3', 'Kassör i kassa 3'], kost: 38000, niva: 10, kassa: 2, farg: 4 },
};
export const FOLK_ORDNING = ['mira', 'olle', 'tove', 'greta', 'sixten'];
export const TRANA = [600, 3500, 13000, 45000, 70000, 100000];   // nästa nivå för en anställd (nivå 1 → 7; 6 och 7 kom 24 dec), × butikens f

// ---------- dagen och kunderna ----------
export const DAG_SEK = 150;           // en butiksdag 08:00–20:00 tar så här många sekunder
export const KUND_SEK = 4.2;          // sekunder mellan kunderna med en avdelning (fler avdelningar = tätare)
export const TALAMOD = 38;            // sekunder en kund står i kön innan hon går
export const BORTA_MAX_H = 8;         // butiken säljer högst så här länge medan spelaren är borta
// 23 dec (balansen): tiden borta ger som BORTA_PASS sekunders spel efter 8 timmar (ungefär ett dubbelt pass), mest i
// början. Förut gav en natt 32 gånger mer än att spela. Priserna är sänkta lika mycket, så framstegen tar inte längre tid.
export const BORTA_PASS = 800;
export const bortaTid = (sek) => { const m = BORTA_MAX_H * 3600, s = Math.min(m, Math.max(0, sek)); return Math.min(s, BORTA_PASS * Math.sqrt(s / m)); };
export const SCAN_SEK = 0.85;         // sekunder per vara för en kassörska på nivå 1
export const PLOCK_SEK = 0.7;         // så länge kunden står vid hyllan
export const xpTill = (n) => Math.round(14 * Math.pow(n, 1.65));   // erfarenhet från nivå n till n + 1

// ---------- stamkunderna (ritas med fasta utseenden och berättar stadens skvaller) ----------
export const STAM = [
  { namn: 'Bertil', seed: 11, gammal: true, keps: true },
  { namn: 'Saga', seed: 27, lang: true },
  { namn: 'Ivar', seed: 40, barn: true },
  { namn: 'Doris', seed: 53, gammal: true, lang: true },
  { namn: 'Kenneth', seed: 68 },
  { namn: 'Lisen', seed: 74, barn: true, lang: true },
  { namn: 'Arvid', seed: 81, keps: true },
  { namn: 'Nora', seed: 99, lang: true },
];
// vad stamkunden vill ha när avdelningen är nästa på tur (mätaren längst ner)
export const ONSKAN = {
  brod: ['Fresh bread would make my morning!', 'Nybakat bröd skulle göra min morgon!'],
  mejeri: ['I need milk for my coffee, dear.', 'Jag behöver mjölk till kaffet, kära du.'],
  frys: ['Ice cream! Please, ice cream!', 'Glass! Snälla, glass!'],
  kott: ['A proper steak for Sunday dinner, yes?', 'En riktig stek till söndagsmiddagen, va?'],
  godis: ['Can you sell sweets? Pretty please?', 'Kan du sälja godis? Snälla?'],
  blommor: ['Flowers for my sweetheart, that\'s all I ask.', 'Blommor till min käresta, det är allt jag ber om.'],
  kaffe: ['A coffee bar would be the town\'s new heart!', 'En kaffebar skulle bli stadens nya hjärta!'],
  halsa: ['I\'m running a marathon. I need oat bars!', 'Jag ska springa maraton. Jag behöver havrebars!'],
  deli: ['Olives, fine ham, a real cheese counter. Dreamy.', 'Oliver, fin skinka och en riktig ostdisk. Ljuvligt.'],
};
// s2: stamkundens önskan när hon kommer in (kort, med varan i bubblan). Bara avdelningar som butiken har.
export const ONSKA = {
  frukt: ['Apples, please!', 'Äpplen, tack!'], brod: ['Fresh bread, please!', 'Nybakat bröd, tack!'],
  mejeri: ['Milk for my coffee!', 'Mjölk till kaffet!'], frys: ['Ice cream, please!', 'Glass, tack!'],
  kott: ['A steak for Sunday!', 'En stek till söndag!'], godis: ['Sweets, please!', 'Godis, tack!'],
  blommor: ['Roses for my sweetheart!', 'Rosor till min käresta!'], kaffe: ['A coffee to go!', 'En kaffe att ta med!'],
  halsa: ['Oat bars, please!', 'Havrebars, tack!'], deli: ['Olives and fine ham!', 'Oliver och fin skinka!'],
};
export const ONSKA_ANDEL = 0.67;   // så många av stamkunderna kommer in med en önskan (de andra skvallrar vid hyllan som förut)
export const SKVALLER = [
  ['The mayor\'s goat ate the parade flags again.', 'Borgmästarens get åt upp paradflaggorna igen.'],
  ['Did you hear? The baker\'s cat has a girlfriend.', 'Har du hört? Bagarens katt har fått flickvän.'],
  ['Hilda used to give me a free plum. Just saying.', 'Hilda brukade ge mig ett gratis plommon. Bara så du vet.'],
  ['The church bell rang thirteen times last night!', 'Kyrkklockan slog tretton slag i natt!'],
  ['Someone painted the harbour crane pink.', 'Någon har målat hamnkranen rosa.'],
  ['My grandson says your shop is the best in town.', 'Mitt barnbarn säger att din butik är stadens bästa.'],
  ['The fire brigade rescued the same cat twice today.', 'Brandkåren räddade samma katt två gånger i dag.'],
  ['Rumour has it the postman is learning the tuba.', 'Det sägs att brevbäraren lär sig spela tuba.'],
  ['The ducks in the park are on strike. No bread, no quack.', 'Ankorna i parken strejkar. Inget bröd, inget kvack.'],
  ['I won the pumpkin contest! Second year running!', 'Jag vann pumpatävlingen! Andra året i rad!'],
  ['The new librarian whistles. All. Day. Long.', 'Den nya bibliotekarien visslar. Hela. Dagen.'],
  ['Plumbrook is busier than ever since you took over.', 'Plumbrook har aldrig varit livligare sedan du tog över.'],
];

// ---------- veckans kampanj: en avdelning säljer för 150 % och fler vill ha den ----------
export const KAMPANJER = [
  { namn: ['Fruit Week', 'Fruktvecka'], avd: 'frukt' }, { namn: ['Baking Week', 'Bakvecka'], avd: 'brod' },
  { namn: ['Cheese Week', 'Ostvecka'], avd: 'mejeri' }, { namn: ['Ice Cream Week', 'Glassvecka'], avd: 'frys' },
  { namn: ['Barbecue Week', 'Grillvecka'], avd: 'kott' }, { namn: ['Candy Week', 'Godisvecka'], avd: 'godis' },
  { namn: ['Flower Week', 'Blomstervecka'], avd: 'blommor' }, { namn: ['Coffee Week', 'Fikavecka'], avd: 'kaffe' },
];
export const JUL = { namn: ['Christmas Feast', 'Julbord'], avd: 'deli' };
export const KAMPANJ_F = 1.5;
// r2-s1: avdelningar som hör ihop säljer för 10 % mer när de står nära varandra (högst en ruta emellan)
export const GRANNAR = [{ a: 'brod', b: 'mejeri' }, { a: 'kott', b: 'frys' }, { a: 'blommor', b: 'kaffe' }], GRANN_F = 1.1;
// s1: veckans stånd. Kampanjen har en egen vagn i butiken med kampanjens varor (samma pris som kampanjvaran).
// andel = chansen att en kund handlar från ståndet · per dag = så många sålda för dagens bock i Mål ·
// bockar = kortet är fullt (högst en bock per dag, så två missade dagar i veckan förlåts) · gem = belöningen
export const STAND = { andel: 0.4, perDag: 10, bockar: 5, gem: 15 };

// ---------- dagens uppdrag från stamkunderna ----------
export const UPPDRAG_TYPER = ['salj', 'kunder', 'fyll', 'tjana'];
export const UPPDRAG_GEM = [3, 4, 5];
export const UPPDRAG_GEM_NY = [1, 2, 2];   // 24 dec: sparfiler från och med nu (S.gemNy). Annars tjänar man in nästan alla gem som byggena kostar att hoppa över

// ---------- dagens leverans (gåvan), förlåtande svit ----------
export const LEVERANS = [
  { mynt: 150, gem: 1 }, { mynt: 250, gem: 1 }, { mynt: 400, gem: 2 }, { mynt: 600, gem: 2 },
  { mynt: 800, gem: 3 }, { mynt: 1100, gem: 3 }, { mynt: 1500, gem: 6 },
];

// ---------- gem används till ----------
export const GEM_SNABB = 3;           // fyll alla hyllor direkt utan att betala varorna
export const GEM_SKYLT = 5;           // kampanjskylt: dubbelt så många kunder i 5 minuter
export const SKYLT_SEK = 300;
// hoppa över ett bygge: 1 gem per 4 minuter, med mängdrabatt från ungefär 2 timmar (6 h = 62 gem i stället för 90)
// 24 dec: ny = sparfiler från och med nu (S.gemNy): 10 min = 6, 45 min = 15. Den som redan spelar behåller 3 och 12.
export const gemForTid = (sek, ny) => Math.max(1, Math.ceil(Math.min(sek / (ny ? 100 : 240), 62 * Math.pow(Math.max(0, sek) / 21600, 0.7))));

// ---------- s4: butikens utseende (Bygg → Utseende) ----------
// Golv, väggar, kassor och kampanjskylten i andra stilar, köpta för mynt (× butikens f) eller gem. Det köpta gäller i
// alla butiker. Standard (null) är butikens eget utseende och kostar inget. kop = finns bara i det köpet (p5 Vinterpaketet).
export const UTSEENDE = {
  golv: [
    { id: 'schack', namn: ['Checkerboard', 'Schackrutor'], mynt: 1500 },
    { id: 'fiskben', namn: ['Herringbone', 'Fiskbensparkett'], mynt: 6000 },
    { id: 'terrazzo', namn: ['Terrazzo', 'Terrazzo'], gem: 12 },
    { id: 'mosaik', namn: ['Blue mosaic', 'Blå mosaik'], gem: 20 },
    { id: 'sno', namn: ['Snowflake tiles', 'Snöflingeplattor'], kop: 'vinter' },
  ],
  vagg: [
    { id: 'rosa', namn: ['Pink stripes', 'Rosa ränder'], mynt: 1000 },
    { id: 'gul', namn: ['Butter yellow', 'Smörgul tapet'], mynt: 4000 },
    { id: 'tegel', namn: ['Red brick', 'Rött tegel'], gem: 10 },
    { id: 'frost', namn: ['Winter frost', 'Vinterfrost'], kop: 'vinter' },
  ],
  kassa: [
    { id: 'retro', namn: ['Retro red', 'Retroröd'], mynt: 3000 },
    { id: 'krom', namn: ['Chrome', 'Krom'], gem: 15 },
  ],
  skylt: [
    { id: 'tra', namn: ['Wooden sign', 'Träskylt'], mynt: 800 },
    { id: 'gron', namn: ['Green and gold', 'Grönt och guld'], gem: 8 },
  ],
};
export const UTSEENDE_DELAR = [['golv', ['Floor', 'Golv']], ['vagg', ['Walls', 'Väggar']], ['kassa', ['Tills', 'Kassor']], ['skylt', ['Campaign sign', 'Kampanjskylten']]];

// ---------- s6: händelser i butiken (högst en per speldag, aldrig första dagen eller under guiden) ----------
// Varje händelse har två val. {0} i texterna är stamkunden (eller avdelningen för rean). kost = mynt × butikens f ×
// (1 + 0,3 per nivå över 1), 'rea' = halva priset för att fylla alla hyllor. Minst ett val i varje händelse är gratis.
// gor: talamod (sekunder för alla kunder i butiken), gem, mynt (samma skala som kost), kunder (sekunder med dubbelt så
// många kunder), fyllAlla, fyllEn, glad (stamkunden kommer in glad och ger gem)
export const HANDELSER = {
  spill: { titel: ['Spilt milk!', 'Spilld mjölk!'], stam: true, text: ['{0} knocked over a carton of milk in the aisle. Customers are slipping around!', '{0} har vält ett mjölkpaket i gången. Kunderna halkar omkring!'],
    val: [
      { knapp: ['Mop it up', 'Torka upp'], foljd: ['Free. Customers in the shop get 15 s more patience.', 'Gratis. Kunderna i butiken får 15 s mer tålamod.'], gor: { talamod: 15 }, svar: ['Sparkling clean! The customers are happy to wait.', 'Skinande rent! Kunderna väntar gärna.'] },
      { knapp: ['Call the cleaners', 'Ring städfirman'], kost: 60, foljd: ['They clean under the shelves too: +1 gem.', 'De städar under hyllorna också: +1 gem.'], gor: { gem: 1 }, svar: ['The cleaners found a gem under a shelf! +1 gem', 'Städfirman hittade en gem under en hylla! +1 gem'] },
    ] },
  rea: { titel: ['Supplier sale!', 'Rea hos leverantören!'], ikon: 'rea', text: ['The supplier has too much stock and sells it at half price today.', 'Leverantören har för mycket på lager och säljer till halva priset i dag.'],
    val: [
      { knapp: ['Buy the whole lot', 'Köp hela partiet'], kost: 'rea', foljd: ['Every shelf is filled at half price.', 'Alla hyllor fylls till halva priset.'], gor: { fyllAlla: true }, svar: ['Every shelf is full!', 'Alla hyllor är fulla!'] },
      { knapp: ['Just a free sample', 'Bara ett gratisprov'], foljd: ['The {0} shelf is filled for free.', 'Hyllan med {0} fylls gratis.'], gor: { fyllEn: true }, svar: ['The {0} shelf is full!', 'Hyllan med {0} är full!'] },
    ] },
  planbok: { titel: ['A forgotten wallet', 'En glömd plånbok'], stam: true, text: ['{0} left a wallet at the till and is already out on the street.', '{0} glömde plånboken vid kassan och är redan ute på gatan.'],
    val: [
      { knapp: ['Run after {0}', 'Spring efter {0}'], foljd: ['{0} will be overjoyed: +1 gem.', '{0} blir överlycklig: +1 gem.'], gor: { glad: 1 } },
      { knapp: ['Keep it safe', 'Lägg den i hittegodset'], foljd: ['{0} comes back for it and buys extra: +{1} coins.', '{0} hämtar den sedan och handlar extra: +{1} mynt.'], gor: { mynt: 200 }, svar: ['{0} came back and bought extra: +{1} coins', '{0} kom tillbaka och handlade extra: +{1} mynt'] },
    ] },
  tidning: { titel: ['The local paper', 'Lokaltidningen'], ikon: 'tidning', text: ['The Plumbrook Post wants to write about your shop.', 'Plumbrook-Posten vill skriva om din butik.'],
    val: [
      { knapp: ['Pose for a photo', 'Ställ upp på bild'], foljd: ['Free. Twice the customers for 1 minute.', 'Gratis. Dubbelt så många kunder i 1 minut.'], gor: { kunder: 60 }, svar: ['You are in the paper! Twice the customers for 1 minute.', 'Du är med i tidningen! Dubbelt så många kunder i 1 minut.'] },
      { knapp: ['Buy an ad', 'Köp en annons'], kost: 150, foljd: ['Twice the customers for 3 minutes.', 'Dubbelt så många kunder i 3 minuter.'], gor: { kunder: 180 }, svar: ['The ad is out! Twice the customers for 3 minutes.', 'Annonsen är ute! Dubbelt så många kunder i 3 minuter.'] },
    ] },
  fodelsedag: { titel: ['A birthday!', 'Födelsedag!'], stam: true, text: ['It is {0}\'s birthday today!', 'Det är {0}s födelsedag i dag!'],
    val: [
      { knapp: ['Give a cake', 'Ge en tårta'], kost: 100, foljd: ['{0} will be overjoyed: +2 gems.', '{0} blir överlycklig: +2 gem.'], gor: { glad: 2 } },
      { knapp: ['Sing for {0}', 'Sjung för {0}'], foljd: ['Free. Customers in the shop get 10 s more patience.', 'Gratis. Kunderna i butiken får 10 s mer tålamod.'], gor: { talamod: 10 }, svar: ['Everyone sang along! The customers are happy to wait.', 'Alla sjöng med! Kunderna väntar gärna.'] },
    ] },
};
export const HANDELSE_ORDNING = ['spill', 'rea', 'planbok', 'tidning', 'fodelsedag'];

// ---------- köpen i App Store (id: io.eightbitcat.supermarkettycoongrocery.<nyckel>) ----------
export const KOP = {
  startkorg: { namn: ['Starter Basket', 'Startkorgen'], text: ['5,000 coins, 30 gems and the Golden Cart: every customer buys one more item.', '5 000 mynt, 30 gem och guldkundvagnen: varje kund köper en vara till.'], usd: '$1.99' },
  gemficka:  { namn: ['Pocket of Gems', 'Gemficka'], text: ['25 gems', '25 gem'], usd: '$0.99', forbruk: true, gem: 25 },
  gemsack:   { namn: ['Bag of Gems', 'Gemsäck'], text: ['120 gems to speed up building', '120 gem att snabba upp bygget med'], usd: '$2.99', forbruk: true, gem: 120 },
  extrakassa:{ namn: ['Self-Checkout', 'Självscanning'], text: ['A self-checkout till that scans on its own, in every shop, forever.', 'En självscanningskassa som scannar själv, i alla butiker, för alltid.'], usd: '$4.99' },
  dubbla:    { namn: ['Double Takings', 'Dubbla intäkter'], text: ['Every sale pays double, forever, even while you are away.', 'All försäljning ger dubbelt, för alltid, även när du är borta.'], usd: '$7.99' },
  chef:      { namn: ['Store Manager Pack', 'Butikschefspaketet'], text: ['Double Takings, Self-Checkout, 300 gems and the Coffee Bar right away.', 'Dubbla intäkter, självscanning, 300 gem och kaffebaren direkt.'], usd: '$11.99', markning: ['Best value', 'Bäst värde'] },
  vinter:    { namn: ['Winter Pack', 'Vinterpaketet'], text: ['2,000 coins, 40 gems, snowflake floor tiles and frosty walls for your shop.', '2 000 mynt, 40 gem, snöflingegolv och frostiga väggar till butiken.'], usd: '$1.99', gem: 40, sasong: true, markning: ['Winter only', 'Bara i vinter'] },
  gemkista:  { namn: ['Chest of Gems', 'Gemkista'], text: ['1,000 gems', '1 000 gem'], usd: '$19.99', forbruk: true, gem: 1000 },
};
// p5: Vinterpaketet visas bara under vintern (20 dec–28/29 feb, se vinterNu i spar.js) eller när man redan äger det
export const KOP_ORDNING = ['vinter', 'chef', 'startkorg', 'dubbla', 'extrakassa', 'gemficka', 'gemsack', 'gemkista'];
