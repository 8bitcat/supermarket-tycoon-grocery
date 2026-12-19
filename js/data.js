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
  frys:    { namn: ['Freezer', 'Frysgång'], pris: 28, farsk: 0, niva: 5, kost: 4500, tid: 180, typ: 'frysbox', stam: 2 },
  kott:    { namn: ['Butcher', 'Charkdisk'], pris: 48, farsk: 85, niva: 7, kost: 16000, tid: 600, typ: 'disk', stam: 4 },
  godis:   { namn: ['Sweets', 'Godis'], pris: 80, farsk: 0, niva: 9, kost: 55000, tid: 1800, typ: 'burkar', stam: 5 },
  blommor: { namn: ['Flowers', 'Blommor'], pris: 140, farsk: 110, niva: 11, kost: 170000, tid: 3600, typ: 'hinkar', stam: 1 },
  kaffe:   { namn: ['Coffee Bar', 'Kaffebar'], pris: 240, farsk: 0, niva: 13, kost: 520000, tid: 7200, typ: 'bar', stam: 6 },
  halsa:   { namn: ['Health Food', 'Hälsokost'], pris: 420, farsk: 0, niva: 15, kost: 1600000, tid: 14400, typ: 'hylla', stam: 7 },
  deli:    { namn: ['Delicatessen', 'Delikatess'], pris: 700, farsk: 130, niva: 17, kost: 5000000, tid: 28800, typ: 'deli', stam: 3 },
};
export const AVD_ORDNING = ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis', 'blommor', 'kaffe', 'halsa', 'deli'];
export const INKOP = 0.35;            // en påfyllning kostar 35 % av försäljningspriset
export const GAMMALT_PRIS = 0.5;      // gamla varor säljs för halva priset (och kunden blir sur)
export const HYLLA_BAS = 6;           // varor på en hylla från början

// ---------- butikerna (Plumbrook och tre stadsdelar till) ----------
export const BUTIKER = [
  { namn: ['Hilda\'s Corner Shop', 'Hildas hörnbutik'], del: ['Old Town', 'Gamla stan'], f: 1, kost: 0, golv: 0 },
  { namn: ['Harbour Market', 'Hamnens livs'], del: ['The Harbour', 'Hamnen'], f: 5, kost: 25000000, golv: 1 },
  { namn: ['Square Food Hall', 'Torgets saluhall'], del: ['Market Square', 'Torget'], f: 25, kost: 600000000, golv: 2 },
  { namn: ['Station Superstore', 'Stationens stormarknad'], del: ['Station Hill', 'Stationsbacken'], f: 125, kost: 15000000000, golv: 3 },
];
export const KEDJA_PER_MIN = 2;       // en tidigare butik tjänar (summan av avdelningarnas priser) × detta × butikens f per minut

// ---------- förbättringar av butiken ----------
export const FORB = {
  skylt:  { namn: ['Shop Window', 'Skyltfönster'], text: ['+15% customers', '+15 % kunder'], kost: [300, 1500, 8000, 40000, 200000], ikon: 'skylt' },
  vagn:   { namn: ['Shopping Carts', 'Kundvagnar'], text: ['Customers buy 1 more item', 'Kunderna köper en vara till'], kost: [800, 6000, 60000, 600000], ikon: 'vagn' },
  hylla:  { namn: ['Bigger Shelves', 'Större hyllor'], text: ['+2 items per shelf', '+2 varor per hylla'], kost: [500, 4000, 30000, 250000, 2000000], ikon: 'hylla' },
  kyl:    { namn: ['Cool Counters', 'Kyldiskar'], text: ['Fresh goods last 40% longer', 'Färskvaror håller 40 % längre'], kost: [1200, 12000, 120000, 1200000], ikon: 'kyl' },
  musik:  { namn: ['Shop Radio', 'Butiksradio'], text: ['Customers wait 25% longer', 'Kunderna väntar 25 % längre'], kost: [700, 9000, 90000], ikon: 'radio' },
  pris:   { namn: ['Price Labels', 'Prislappar'], text: ['+10% on every sale', '+10 % på allt som säljs'], kost: [2000, 15000, 100000, 700000, 5000000], ikon: 'rea' },
};
export const FORB_ORDNING = ['skylt', 'hylla', 'vagn', 'musik', 'kyl', 'pris'];

// ---------- kassorna och personalen ----------
// kassa 0 sköter spelaren själv (eller Mira), kassa 1–2 öppnar när någon är anställd, kassa 3 är självscanningen (köp)
export const KASSOR = [
  { kost: 0, niva: 1 }, { kost: 2500, niva: 4 }, { kost: 90000, niva: 10 },
];
export const FOLK = {
  mira:   { namn: 'Mira', jobb: ['Cashier at till 1', 'Kassörska i kassa 1'], kost: 300, niva: 2, kassa: 0, farg: 0 },
  olle:   { namn: 'Olle', jobb: ['Restocks the shelves', 'Fyller på hyllorna'], kost: 1500, niva: 4, farg: 1 },
  tove:   { namn: 'Tove', jobb: ['Cashier at till 2', 'Kassörska i kassa 2'], kost: 3500, niva: 4, kassa: 1, farg: 2 },
  greta:  { namn: 'Greta', jobb: ['Swaps old fresh goods', 'Byter ut gamla färskvaror'], kost: 9000, niva: 6, farg: 3 },
  sixten: { namn: 'Sixten', jobb: ['Cashier at till 3', 'Kassör i kassa 3'], kost: 120000, niva: 10, kassa: 2, farg: 4 },
};
export const FOLK_ORDNING = ['mira', 'olle', 'tove', 'greta', 'sixten'];
export const TRANA = [600, 4000, 25000, 150000];   // nästa nivå för en anställd (nivå 1 → 5), × butikens f

// ---------- dagen och kunderna ----------
export const DAG_SEK = 150;           // en butiksdag 08:00–20:00 tar så här många sekunder
export const KUND_SEK = 4.2;          // sekunder mellan kunderna med en avdelning (fler avdelningar = tätare)
export const TALAMOD = 38;            // sekunder en kund står i kön innan hon går
export const BORTA_MAX_H = 8;         // butiken säljer högst så här länge medan spelaren är borta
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
// s1: veckans stånd. Kampanjen har en egen vagn i butiken med kampanjens varor (samma pris som kampanjvaran).
// andel = chansen att en kund handlar från ståndet · per dag = så många sålda för dagens bock i Mål ·
// bockar = kortet är fullt (högst en bock per dag, så två missade dagar i veckan förlåts) · gem = belöningen
export const STAND = { andel: 0.4, perDag: 10, bockar: 5, gem: 15 };

// ---------- dagens uppdrag från stamkunderna ----------
export const UPPDRAG_TYPER = ['salj', 'kunder', 'fyll', 'tjana'];
export const UPPDRAG_GEM = [3, 4, 5];

// ---------- dagens leverans (gåvan), förlåtande svit ----------
export const LEVERANS = [
  { mynt: 150, gem: 1 }, { mynt: 250, gem: 1 }, { mynt: 400, gem: 2 }, { mynt: 600, gem: 2 },
  { mynt: 800, gem: 3 }, { mynt: 1100, gem: 3 }, { mynt: 1500, gem: 6 },
];

// ---------- gem används till ----------
export const GEM_SNABB = 3;           // fyll alla hyllor direkt utan att betala varorna
export const GEM_SKYLT = 5;           // kampanjskylt: dubbelt så många kunder i 5 minuter
export const SKYLT_SEK = 300;
export const gemForTid = (sek) => Math.max(1, Math.ceil(sek / 240));   // hoppa över ett bygge: 1 gem per 4 minuter

// ---------- s4: butikens utseende (Bygg → Utseende) ----------
// Golv, väggar, kassor och kampanjskylten i andra stilar, köpta för mynt (× butikens f) eller gem. Det köpta gäller i
// alla butiker. Standard (null) är butikens eget utseende och kostar inget.
export const UTSEENDE = {
  golv: [
    { id: 'schack', namn: ['Checkerboard', 'Schackrutor'], mynt: 1500 },
    { id: 'fiskben', namn: ['Herringbone', 'Fiskbensparkett'], mynt: 6000 },
    { id: 'terrazzo', namn: ['Terrazzo', 'Terrazzo'], gem: 12 },
    { id: 'mosaik', namn: ['Blue mosaic', 'Blå mosaik'], gem: 20 },
  ],
  vagg: [
    { id: 'rosa', namn: ['Pink stripes', 'Rosa ränder'], mynt: 1000 },
    { id: 'gul', namn: ['Butter yellow', 'Smörgul tapet'], mynt: 4000 },
    { id: 'tegel', namn: ['Red brick', 'Rött tegel'], gem: 10 },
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

// ---------- köpen i App Store (id: io.eightbitcat.supermarkettycoongrocery.<nyckel>) ----------
export const KOP = {
  startkorg: { namn: ['Starter Basket', 'Startkorgen'], text: ['5,000 coins, 30 gems and the Golden Cart: every customer buys one more item.', '5 000 mynt, 30 gem och guldkundvagnen: varje kund köper en vara till.'], usd: '$1.99' },
  gemficka:  { namn: ['Pocket of Gems', 'Gemficka'], text: ['25 gems', '25 gem'], usd: '$0.99', forbruk: true, gem: 25 },
  gemsack:   { namn: ['Bag of Gems', 'Gemsäck'], text: ['120 gems to speed up building', '120 gem att snabba upp bygget med'], usd: '$2.99', forbruk: true, gem: 120, markning: ['Popular', 'Populärast'] },
  extrakassa:{ namn: ['Self-Checkout', 'Självscanning'], text: ['A self-checkout till that scans on its own, in every shop, forever.', 'En självscanningskassa som scannar själv, i alla butiker, för alltid.'], usd: '$4.99' },
  dubbla:    { namn: ['Double Takings', 'Dubbla intäkter'], text: ['Every sale pays double, forever, even while you are away.', 'All försäljning ger dubbelt, för alltid, även när du är borta.'], usd: '$7.99' },
  chef:      { namn: ['Store Manager Pack', 'Butikschefspaketet'], text: ['Double Takings, Self-Checkout, 300 gems and the Coffee Bar right away.', 'Dubbla intäkter, självscanning, 300 gem och kaffebaren direkt.'], usd: '$11.99', markning: ['Best value', 'Bäst värde'] },
  gemkista:  { namn: ['Chest of Gems', 'Gemkista'], text: ['1,000 gems', '1 000 gem'], usd: '$19.99', forbruk: true, gem: 1000 },
};
export const KOP_ORDNING = ['chef', 'startkorg', 'dubbla', 'extrakassa', 'gemficka', 'gemsack', 'gemkista'];
