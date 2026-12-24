// Supermarket Tycoon – butikens inredning, varor och ikoner, ritade i kod i Pixelcity-stilen (js/pix.js): ramper med
// fem toner, perforerad plåt, hyllkanter med prisremsor, mörklila kontur och slagskugga. Butiken har fyra steg
// (spar.js stegNu): 0 mormor Hildas slitna hörnbutik, 1 uppfräschad, 2 riktig butik, 3 stormarknaden. Varje hylla,
// kassa och skylt finns i alla fyra. Allt cachas första gången.
import { bild, mul, mix, hash, rampOf, rng, spegla, OUT, GREEN, GREEN_DK, GREEN_HI, RED, RED_DK, STEEL, OAK, WALNUT, WOOD, PACKS } from './pix.js';

const minne = new Map();
function cache(nyckel, w, h, f) {
  let b = minne.get(nyckel);
  if (!b) { b = bild(w, h, f); minne.set(nyckel, b); }
  return b;
}
export const rensa = () => minne.clear();
// butikens egen färg (kassornas front, väggens rand, mattorna): grön, hamnblå, torgets tegelorange, stationens lila
export const ACCENT = [GREEN, 0x1f6ab8, 0xd0662a, 0x7a4ab8];
export const accent = (butik = 0) => ACCENT[butik % ACCENT.length];
// slitet, grånat trä i Hildas gamla butik
export const SLITEN = [0x2c1c1a, 0x4a322a, 0x6c4c3a, 0x8c6a4e, 0xb0906a];

// Bokstäverna i kartorna nedan → färg. Versal = ljusare ton av samma material.
const K = {
  r: 0xdc3c38, R: 0xff8a70, d: 0xa82430, D: 0x741824, y: 0xffd23c, Y: 0xfff2a8, j: 0xe09a2a, J: 0xa4641c,
  o: 0xe07a2e, O: 0xf8b060, b: 0xb07e50, B: 0x6e4628, l: 0xe2b880, n: 0x8e603a, N: 0x4a2e1c,
  g: 0x46a35a, G: 0x8ad07a, h: 0x1e6a34, H: 0x5ad07a, w: 0xfffaee, W: 0xd8cfc4, e: 0xe4dfd2,
  u: 0x3a7bd5, U: 0xa8cdf8, q: 0x2d3a8c, p: 0xe87aa8, P: 0xf8c0d4, v: 0x8e5bd1, V: 0xc8a8f0, x: 0x5a3a94,
  k: 0x3a2a34, s: 0x93a2ae, S: 0xc8d4da, t: 0x66707e, c: 0xe8d8b0, C: 0xc8b080, m: 0xc85a50, M: 0xf0988a,
  a: 0x4ab8d8, A: 0xa8e4f0, z: 0x1f5ab0, f: 0xeec3a0, F: 0xc68a5c, i: 0x8a6a3a, '#': OUT,
};
// en liten bild ur en karta med tecken, med kontur runt om (bilden blir 2 punkter större)
export function karta(nyckel, rader) {
  const h = rader.length, w = Math.max(...rader.map((r) => r.length));
  return cache('k:' + nyckel, w + 2, h + 2, (P) => {
    rader.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') P.px(x + 1, y + 1, K[r[x]]); });
    P.outline(OUT, 0.75);
  });
}
// samma bild utan kontur (varorna på hyllan, i korgen och i vagnen står tätt som i stormarknaden)
function kartaRa(nyckel, rader) {
  const h = rader.length, w = Math.max(...rader.map((r) => r.length));
  return cache('kr:' + nyckel, w, h, (P) => {
    rader.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') P.px(x, y, K[r[x]]); });
    // en mörk fot under varan, så att den står på hyllkanten
    for (let x = 0; x < w; x++) if (P.has(x, h - 1)) P.px(x, h - 1, mix(P.get(x, h - 1), OUT, 0.35));
  });
}

// ---------- varorna (5×5–6×6, 3 sorter per avdelning) ----------
const VAROR = {
  frukt: [
    ['..Ng.', '.rrg.', 'rRrrr', 'rRrrd', 'rrrdd', '.ddd.'],
    ['....n', '...yy', '..Yyj', 'yYyyj', 'jyyj.', '.jj..'],
    ['..hg.', '.oOo.', 'oOOoo', 'ooooj', 'oojjj', '.jjj.'],
    ['.gGg.', 'gGGgh', 'GgHgh', 'gGghh', 'hgghh', '.hhh.'],
  ],
  brod: [
    ['.lllb.', 'lcllbb', 'lblbbn', 'bbbbnn', '.nnnn.'],
    ['...lb', '..lcb', '..lbn', '.lcb.', '.lbn.', '.bn..'],
    ['.lcl.', 'lblbb', 'lb.nb', 'bbnbn', '.nnn.'],
  ],
  mejeri: [
    ['.WW..', 'wwwW.', 'wwwW.', 'uUuq.', 'uwuq.', 'wwwW.'],
    ['...Yy', '.Yyyy', 'Yyyyy', 'yjyyj', 'yyyjj', 'jjjjj'],
    ['.SSs.', 'ppppv', 'wwwwW', 'wppwW', 'wwwwW', '.WWW.'],
  ],
  frys: [
    ['.www.', 'wPwpw', 'ppppp', 'zaaaz', 'zaAaz', 'zzzzz'],
    ['rrrrd', 'rYYrd', 'rYorD', 'rrrrd', 'wwwwW', 'ddddD'],
    ['ggggh', 'gGwGh', 'gwGwh', 'gGwGh', 'ggggh', 'hhhhh'],
  ],
  kott: [
    ['.MMm.', 'Mwwmm', 'MwMmd', 'mmmdd', '.ddd.'],
    ['.m.m.', 'mMmMm', 'mMmMd', 'mdmdd', '.d.d.'],
    ['..lb.', '.lcbb', 'lcbbn', 'bbbn.', '.wn..', 'ww...'],
  ],
  godis: [
    ['.pPp.', 'pRwRp', 'PwpwP', 'pRwRp', '.ppp.', '..w..'],
    ['yyyyy', 'NnNnN', 'nNnNB', 'NnNnN', 'rrrrd', 'rrrdd'],
    ['.kkk.', 'WpaWw', 'WayWv', 'WvpWw', 'WyaWv', '.WWW.'],
  ],
  blommor: [
    ['.rRr.', 'rRdRr', '.rRr.', '.hgh.', '..g..', '.gg..'],
    ['.yYy.', 'yYoYy', '.yYy.', '.hgh.', '..g..', '..gg.'],
    ['.vVv.', 'vVxVv', '.vVv.', '.hgh.', '..g..', '.gg..'],
  ],
  kaffe: [
    ['.S.S..', 'wwwwW.', 'wBBWWw', 'wwwWWw', 'wwwWW.', '.WWW..'],
    ['..pp.', '.pwpp', 'wwwww', 'nbnbn', 'wwwwW', 'bnbnb'],
    ['.nnn.', 'BbbbN', 'BcwbN', 'BwcbN', 'BbbbN', 'NNNNN'],
  ],
  halsa: [
    ['.WW.', '.gg.', 'gGgh', 'gwwh', 'gwwh', 'hhhh'],
    ['cCcC.', 'ccccC', 'cgGgC', 'cGgGC', 'ccccC', 'CCCCi'],
    ['..hg.', '.gGgg', 'gGggh', 'gGyyh', '.gyh.', '..h..'],
  ],
  deli: [
    ['.dDd.', 'dMmMd', 'MmwmM', 'mMmwd', 'dmmdd', '.DDd.'],
    ['SsSs.', 'ghgh.', 'GgHg.', 'gHgh.', 'gghh.', 'hhhh.'],
    ['..rrr', '.yYyr', 'yYyyr', 'yyjyr', 'jyyrr', 'jjjr.'],
  ],
};
export const vara = (d, v) => karta(`v${d}${v % VAROR[d].length}`, VAROR[d][v % VAROR[d].length]);
export const varaRa = (d, v) => kartaRa(`v${d}${v % VAROR[d].length}`, VAROR[d][v % VAROR[d].length]);
// avdelningens färg (skyltbandet på hyllan, varorna i korgen och vagnen)
export const AVD_FARG = { frukt: 0xd8323a, brod: 0xc89a5a, mejeri: 0xf4f1ea, frys: 0x4ab8d8, kott: 0xc85a50, godis: 0xe87aa8, blommor: 0x8e5bd1, kaffe: 0x8e603a, halsa: 0x46a35a, deli: 0xf8d838 };
const TYP_FARG = { lador: 0x3aa04e, brodhylla: 0xc8622e, kyl: 0x2e74c4, frysbox: 0x2a9ac8, disk: 0xd8403a, burkar: 0xdc5c94, hinkar: 0x8e5cc8, bar: 0x8a5230, hylla: 0x3a9a78, deli: 0xe0a02a };

// ---------- hyllorna ----------
// hylla(typ, w, steg) ger hyllans bild (w × HYLLA_H). Varorna står på två plan: foten på rad YB1 och YB2.
// s9: hyllorna är mindre sedan spelaren ställer ut dem själv i rutnätet (två rutor breda, 24 höga). De ritas på 30 rader
// som förut och krymps sedan genom att rader med bara luft tas bort (ovanför varorna, över nedre planet och i sockeln),
// så att stilen och varorna är desamma. KRYMP_BORT = raderna som tas bort ur 30-radersbilden.
const H30 = 30, KRYMP_BORT = [4, 5, 14, 24, 25, 29];
export const HYLLA_H = H30 - KRYMP_BORT.length;
const YB1 = 11, YB2 = 20;
const nyY = (y) => y - KRYMP_BORT.filter((k) => k < y).length;
function krymp(b) {
  const ut = Object.assign(document.createElement('canvas'), { width: b.width, height: HYLLA_H }), g = ut.getContext('2d');
  for (let y = 0, ny = 0; y < H30; y++) { if (KRYMP_BORT.includes(y)) continue; g.drawImage(b, 0, y, b.width, 1, 0, ny++, b.width, 1); }
  return ut;
}
function cacheK(nyckel, w, f) {
  let b = minne.get(nyckel);
  if (!b) { b = krymp(bild(w, H30, f)); minne.set(nyckel, b); }
  return b;
}
const KRAM = [0x7a6656, 0xc4b092, 0xecdfc2, 0xfaf2de, 0xfffcf2];      // gräddvit lack (stommarna i steg 2–3)
const traPlan = (P, w, y, W) => { P.hl(1, y, w - 2, W[4]); P.hl(1, y + 1, w - 2, W[2]); P.hl(1, y + 2, w - 2, W[0], 0.5); };
// gavlarna: en ljus kant mot ljuset till vänster och en i skugga till höger
const gavlar = (P, w, W, y0, y1) => { P.vl(1, y0, y1 - y0 + 1, W[4]); P.vl(2, y0, y1 - y0 + 1, W[2]); P.vl(w - 3, y0, y1 - y0 + 1, W[2]); P.vl(w - 2, y0, y1 - y0 + 1, W[1]); };
// ryggen: en platt ton som mörknar i två steg upptill, där hyllan ovanför skuggar
function rygg(P, w, c, y0 = 1, y1 = 22) {
  const m = mix(mul(c, 0.82), 0x2a1430, 0.12), d = mix(mul(c, 0.64), 0x2a1430, 0.18);
  for (let y = y0; y <= y1; y++) P.hl(1, y, w - 2, y === 3 || y === 14 || y === 15 ? d : y === 6 || y === 16 ? m : c);
}
// ryggen i stående brädor (trähyllorna)
function bradrygg(P, w, W) {
  for (let y = 1; y <= 22; y++) for (let x = 1; x <= w - 2; x++) {
    const br = Math.floor((x - 1) / 6), k = (x - 1) % 6;
    let c = mix(W[1], W[2], 0.3 + hash(br, 3, 5) * 0.35);
    if (k === 5) c = W[0]; else if (k === 0) c = mix(c, W[3], 0.25);
    if (y === 3 || y === 14 || y === 15) c = mul(c, 0.72); else if (y === 6 || y === 16) c = mul(c, 0.86);
    P.px(x, y, c);
  }
}
// hyllkanten i lackad plåt med gula och vita prislappar
function kantlist(P, w, y, r) {
  P.hl(1, y, w - 2, r[4]); P.hl(1, y + 1, w - 2, r[1]);
  for (let x = 4, i = 0; x < w - 6; x += 7, i++) { P.hl(x, y + 1, 3, i % 2 ? 0xffd84a : 0xfffaea); P.px(x + 1, y + 1, i % 2 ? 0xc03a2a : 0x6a5a58); }
  P.hl(1, y + 2, w - 2, 0x2a1430, 0.3);
}
function sockel(P, w, r) {
  P.rect(1, 23, w - 2, 4, r[1]); P.hl(1, 23, w - 2, r[3]); P.hl(1, 26, w - 2, r[0]);
  for (let x = 3; x < w - 5; x += 7) P.hl(x, 25, 5, mix(r[1], r[0], 0.5));
}
// skylttaket överst (steg 2–3): avdelningens färg med ljuslist; i steg 3 vit skylttext och en gul stjärna
function skylttak(P, w, r, steg) {
  P.hl(1, 1, w - 2, r[4]); P.hl(1, 2, w - 2, r[2]); P.hl(1, 3, w - 2, r[1]);
  if (steg < 3) return;
  P.rect(1, 1, w - 2, 3, r[2]); P.hl(1, 1, w - 2, r[3]);
  P.px(3, 2, 0xffe070); P.px(w - 4, 2, 0xffe070);
  for (let x = 7, i = 0; x < w - 7; i++) { const l = 2 + Math.floor(hash(i, w, 7) * 3); if (x + l > w - 6) break; P.hl(x, 2, l, 0xfffaea); x += l + 1; }
  P.hl(1, 3, w - 2, 0xfff2c0); P.hl(2, 6, w - 4, 0xfff2c0, 0.28);                  // ljuset faller ner på varorna
}
// randig markis med rundade flikar (frukten och diskarna)
function markis(P, w, col, y = 1) {
  const r = rampOf(col), v = [0, 0xd8c4a4, 0xf6ead0, 0xfffaea];
  for (let x = 1; x <= w - 2; x++) {
    const k = (x - 1) % 5, f = Math.floor((x - 1) / 5) % 2 ? v : r;
    P.px(x, y, f[3]); P.px(x, y + 1, k === 4 ? f[1] : f[2]); P.px(x, y + 2, k === 4 ? f[1] : f[2]);
    if (k > 0 && k < 4) P.px(x, y + 5, f[1]);
  }
}
// slitaget i Hildas butik: nötta kanter, en spricka, spindelväv i hörnet
function slit(P, w, rost) {
  for (let y = 1; y < 27; y++) for (let x = 1; x < w - 1; x++) {
    if (!P.has(x, y)) continue;
    const n = hash(x >> 1, y, 31);
    if (n > 0.975) P.px(x, y, rost ? 0xa05a2a : 0x2a1c14, 0.45); else if (n < 0.02) P.px(x, y, 0xe8d8b8, 0.25);
  }
  for (let i = 0; i < 5; i++) { P.px(w - 3 - i, 1 + i, 0xf4ecdc, 0.7); if (i % 2) P.px(w - 3 - i, 1, 0xf4ecdc, 0.5); if (i < 3) P.px(w - 3, 2 + i * 2, 0xf4ecdc, 0.5); }
  for (let i = 0; i < 7; i++) P.px(5 + i + (i > 3 ? 1 : 0), 23 + Math.floor(i / 2), 0x1a1210, 0.5);
}
function trahylla(P, w, W, col, steg) {
  bradrygg(P, w, W);
  P.hl(1, 1, w - 2, W[4]); P.hl(1, 2, w - 2, W[3]); P.hl(1, 3, w - 2, W[0], 0.6);
  if (steg === 1 && col != null) { const r = rampOf(col); P.hl(1, 1, w - 2, r[3]); P.hl(1, 2, w - 2, r[2]); P.hl(1, 3, w - 2, r[1]); }
  traPlan(P, w, 12, W); traPlan(P, w, 21, W); gavlar(P, w, W, 1, 26);
  // benen, med mörker under nedersta planet
  P.rect(3, 23, w - 6, 4, W[0]); P.hl(3, 26, w - 6, W[1]); P.hl(3, 23, w - 6, mix(W[0], 0x140c1e, 0.4));
}
function lackhylla(P, w, col, steg, fond) {
  const r = rampOf(col);
  rygg(P, w, fond ?? mix(col, 0xf6ead0, 0.62));
  kantlist(P, w, 12, KRAM); kantlist(P, w, 21, KRAM); gavlar(P, w, KRAM, 3, 22); sockel(P, w, r); skylttak(P, w, r, steg);
}
function kylskap(P, w, steg) {
  const r = steg === 0 ? rampOf(0xd0c09a) : steg === 1 ? rampOf(0xf0e4c4) : KRAM, bl = rampOf(TYP_FARG.kyl), ny = steg >= 2;
  P.rect(1, 1, w - 2, 26, r[2]); P.hl(1, 1, w - 2, r[4]); P.vl(1, 2, 25, r[3]); P.vl(w - 2, 2, 25, r[1]);
  // det kalla skåpet: djupt blått inuti så att mjölken lyser, med ett ljusrör i taket
  const inne = ny ? [0x3a78b4, 0x4e90c8, 0x62a4d6] : steg ? [0x5686a4, 0x6a9ab4, 0x7eacc2] : [0x5a7276, 0x6c8484, 0x7e9490];
  for (let y = 5; y <= 22; y++) P.hl(3, y, w - 6, y === 14 || y === 15 ? inne[0] : y < 9 ? inne[2] : inne[1]);
  P.hl(3, 3, w - 6, ny ? 0xf2fbff : r[1]); P.hl(3, 6, w - 6, 0xd8f0fc, ny ? 0.6 : 0.2);
  for (const y of [12, 21]) { P.hl(3, y, w - 6, 0xe4f4fc); P.hl(3, y + 1, w - 6, ny ? bl[1] : inne[0]); if (ny) for (let x = 5, i = 0; x < w - 7; x += 7, i++) P.hl(x, y + 1, 3, i % 2 ? 0xffd84a : 0xfffaea); }
  if (ny) { skylttak(P, w, bl, steg); sockel(P, w, bl); } else { P.rect(2, 23, w - 4, 4, r[1]); P.hl(2, 23, w - 4, r[3]); for (let x = 4; x < w - 4; x += 3) P.vl(x, 24, 2, r[0]); }
}
function frysbox(P, w, steg) {
  const r = steg === 0 ? rampOf(0xd0c09a) : steg === 1 ? rampOf(0xf0e4c4) : KRAM, is = rampOf(TYP_FARG.frysbox);
  P.rect(1, 5, w - 2, 22, r[2]); P.rect(1, 3, w - 2, 4, r[3]); P.hl(1, 3, w - 2, r[4]); P.vl(1, 6, 21, r[4]); P.vl(w - 2, 6, 21, r[1]);
  for (let y = 7; y <= 20; y++) for (let x = 3; x <= w - 4; x++) {
    let c = y < 9 ? 0x5e9cc0 : y < 15 ? 0x9ccfe6 : 0xc2e6f2;
    if (steg < 1) c = mix(c, 0x9a9480, 0.3);
    if (hash(x, y, 41) > 0.93) c = 0xffffff;
    P.px(x, y, c);
  }
  P.vl(3, 7, 14, 0x4e86a8); P.hl(3, 7, w - 6, 0x3e7698); P.hl(3, 20, w - 6, 0xf0fbff);
  P.hl(1, 21, w - 2, r[4]); P.hl(1, 22, w - 2, r[1]);
  const f = steg >= 1 ? is : rampOf(0x8a6a4a);
  P.rect(1, 23, w - 2, 3, f[2]); P.hl(1, 23, w - 2, f[3]); P.hl(1, 26, w - 2, f[0]);
  if (steg >= 2) for (let x = 5; x < w - 4; x += 7) { P.px(x, 24, 0xffffff); P.px(x - 1, 25, 0xffffff, 0.7); P.px(x + 1, 25, 0xffffff, 0.7); }     // iskristaller
}
function disk(P, w, steg, col) {
  const W = steg === 0 ? SLITEN : steg === 1 ? OAK : KRAM, r = rampOf(col), ny = steg >= 2, fond = steg === 0 ? 0xc8b48e : mix(col, 0xfff4e0, 0.78);
  rygg(P, w, fond);
  for (const y of [12, 21]) { P.hl(1, y, w - 2, 0xfffdf4); P.hl(1, y + 1, w - 2, ny ? 0xa8b4bc : W[2]); P.hl(1, y + 2, w - 2, 0x2a1430, 0.22); if (steg) for (let x = 3; x < w - 3; x += 2) P.px(x, y, x % 4 === 3 ? 0x58b04a : 0x8ed062); }   // persiljekanten
  gavlar(P, w, W, 3, 22);
  if (steg >= 1) markis(P, w, col); else { P.hl(1, 1, w - 2, W[4]); P.rect(1, 2, w - 2, 2, W[2]); P.hl(1, 3, w - 2, W[0]); }
  for (let x = 1; x <= w - 2; x++) { const k = (x - 1) % 5; P.px(x, 23, ny ? r[3] : W[3]); P.px(x, 24, ny ? r[2] : k === 4 ? W[1] : W[2]); P.px(x, 25, ny ? r[2] : k === 4 ? W[1] : W[2]); P.px(x, 26, ny ? r[0] : W[0]); if (steg === 3 && k === 2) P.px(x, 24, 0xfffaea); }
}
function bar(P, w, steg) {
  const W = steg === 0 ? SLITEN : steg === 1 ? OAK : WALNUT, ny = steg >= 2;
  bradrygg(P, w, W);
  P.hl(1, 1, w - 2, W[4]); P.hl(1, 2, w - 2, W[2]); P.hl(1, 3, w - 2, W[0]);
  if (ny) {
    // griffeltavlan med menyn
    P.rect(2, 1, w - 4, 3, 0x2c3a34); P.hl(2, 1, w - 4, 0x4a5c52);
    for (let x = 4, i = 0; x < w - 8; i++) { const l = 2 + Math.floor(hash(i, 5, 9) * 3); P.hl(x, 2, Math.min(l, w - 6 - x), i % 3 === 2 ? 0xffd84a : 0xfffaea); x += l + 2; }
  }
  traPlan(P, w, 12, W); gavlar(P, w, W, 3, 22);
  P.hl(1, 21, w - 2, ny ? 0xfffaea : W[4]); P.hl(1, 22, w - 2, ny ? 0xd8c4a4 : W[2]);
  for (let y = 23; y <= 26; y++) for (let x = 1; x <= w - 2; x++) P.px(x, y, (x - 1) % 4 === 3 ? W[0] : y === 23 ? W[3] : y === 26 ? W[0] : W[2]);
  // espressomaskinen (eller Hildas kopparkanna)
  const mx = w - 13;
  if (ny) {
    const m = rampOf(0xd0463c);
    P.rect(mx, 12, 10, 9, m[2]); P.hl(mx, 12, 10, m[4]); P.vl(mx, 13, 8, m[3]); P.vl(mx + 9, 13, 8, m[1]); P.hl(mx + 1, 11, 8, 0xe4e8ec);
    P.rect(mx + 2, 14, 6, 1, 0xf4f8fa); P.px(mx + 7, 14, 0x5ad07a);
    P.rect(mx + 1, 16, 8, 4, 0x3a2830); P.px(mx + 3, 16, 0xd8dee2); P.px(mx + 6, 16, 0xd8dee2); P.rect(mx + 2, 18, 3, 2, 0xfffaea); P.rect(mx + 6, 18, 2, 2, 0xfffaea); P.px(mx + 3, 17, 0xb87a4a); P.hl(mx + 1, 20, 8, 0xc8d0d6);
  } else {
    const k = rampOf(0xc88a3e);
    P.rect(mx + 2, 14, 6, 7, k[2]); P.vl(mx + 2, 14, 7, k[3]); P.px(mx + 3, 15, k[4]); P.px(mx + 3, 16, k[4]); P.vl(mx + 7, 14, 7, k[1]); P.hl(mx + 3, 13, 4, k[3]); P.px(mx + 5, 12, k[1]); P.px(mx + 1, 15, k[2]); P.px(mx, 16, k[1]); P.px(mx + 8, 16, k[1]); P.px(mx + 8, 17, k[1]);
  }
}
function hinkar(P, w, steg) {
  const ny = steg >= 2, W = steg === 0 ? SLITEN : steg === 1 ? OAK : KRAM, hink = rampOf(ny ? 0x8ea8b8 : 0xc46a42), gr = [0x24482e, 0x2f5e3a, 0x3f7848];
  // ryggen: en grön häck bakom spaljén
  for (let y = 1; y <= 20; y++) for (let x = 1; x <= w - 2; x++) { const n = hash(x >> 1, y >> 1, 23); let c = steg === 0 ? mix(gr[n > 0.6 ? 1 : 0], W[1], 0.45) : gr[n > 0.75 ? 2 : n > 0.35 ? 1 : 0]; if ((x + y) % 6 === 0 || (x - y + 60) % 6 === 0) c = mix(c, W[2], steg === 0 ? 0.4 : 0.5); P.px(x, y, c); }
  const rad = (y, h) => {
    P.hl(1, y, w - 2, 0x1e3426);
    for (let x = 2; x < w - 3; x += 7) { const bw = Math.min(6, w - 2 - x); P.rect(x, y, bw, h, hink[2]); P.hl(x, y, bw, hink[4]); P.vl(x, y + 1, h - 1, hink[3]); P.vl(x + bw - 1, y + 1, h - 1, hink[1]); P.hl(x + 1, y + h - 1, bw - 1, hink[1]); P.hl(x + 1, y + 2, bw - 2, 0xffe9b0, 0.7); }
  };
  rad(12, 4); P.hl(1, 16, w - 2, W[3]); P.hl(1, 17, w - 2, W[1]); rad(21, 5); P.hl(1, 26, w - 2, W[0]); gavlar(P, w, W, 3, 25);
  if (ny) skylttak(P, w, rampOf(TYP_FARG.hinkar), steg); else { P.hl(1, 1, w - 2, W[4]); P.hl(1, 2, w - 2, steg ? TYP_FARG.hinkar : W[2]); P.hl(1, 3, w - 2, W[0]); }
}
export function hylla(typ, w, steg = 3) {
  return cacheK(`h:${typ}:${w}:${steg}`, w, (P) => {
    const col = TYP_FARG[typ], W = steg === 0 ? SLITEN : OAK, ny = steg >= 2;
    if (typ === 'frysbox') frysbox(P, w, steg);
    else if (typ === 'kyl') kylskap(P, w, steg);
    else if (typ === 'disk' || typ === 'deli') disk(P, w, steg, col);
    else if (typ === 'bar') bar(P, w, steg);
    else if (typ === 'hinkar') hinkar(P, w, steg);
    else if (typ === 'lador') {
      trahylla(P, w, ny ? WOOD : W, col, steg);
      // trälådornas framsidor med springor, och i de finare butikerna gräs i botten och griffellappar
      const L = ny ? WOOD : W;
      for (const y of [12, 21]) { P.hl(3, y, w - 6, L[4]); P.hl(3, y + 1, w - 6, L[2]); for (let x = 3; x < w - 3; x += 9) P.vl(x, y, 2, L[0]); if (steg) for (let x = 4; x < w - 4; x += 2) P.px(x, y, x % 4 ? 0x8ed062 : 0x4c9a40); if (ny) for (let x = 6; x < w - 7; x += 9) { P.hl(x, y + 1, 4, 0x2c3a34); P.px(x + 1, y + 1, 0xfffaea); P.px(x + 2, y + 1, 0xffd84a); } }
      if (ny) { markis(P, w, GREEN); if (steg === 3) { P.hl(3, 24, w - 6, GREEN); P.hl(3, 23, w - 6, GREEN_HI); P.hl(3, 25, w - 6, GREEN_DK); } }
    } else if (typ === 'brodhylla') {
      const B = steg === 0 ? SLITEN : OAK;
      trahylla(P, w, B, col, steg);
      for (const y of [12, 21]) for (let x = 3; x <= w - 4; x++) { P.px(x, y, x % 3 ? B[4] : B[3]); P.px(x, y + 1, x % 3 ? B[2] : B[1]); }     // flätade korgar
      if (ny) { skylttak(P, w, rampOf(col), steg); P.hl(1, 5, w - 2, B[1]); }
    } else if (ny) {
      lackhylla(P, w, col, steg, typ === 'burkar' ? 0xf8cadc : 0xc4e0c4);
      if (typ === 'burkar') for (const y of [13, 22]) for (let x = 3; x < w - 3; x++) if (hash(x, y, 11) > 0.3) P.px(x, y, PACKS[Math.floor(hash(x, y, 12) * 8)]);
    } else trahylla(P, w, W, col, steg);
    if (steg === 0) slit(P, w, typ === 'kyl' || typ === 'frysbox');
    P.outline(OUT, 0.6);
    P.shadow(w / 2, 28, w / 2 - 1, 2.2, 0.34);
  });
}
// var varorna står på en hylla i den ordning de fylls: [x, fotens rad, antal i bredd (1 eller 2)]
export function platser(typ, w, antal) {
  const ut = [], fot = (typ === 'frysbox' ? [13, 19] : [YB1, YB2]).map(nyY), per = Math.ceil(antal / 2);
  const bredd = w - 8 - (typ === 'bar' ? 12 : 0), steg = bredd / per, kop = steg >= 11 ? 2 : 1;
  for (let r = 1; r >= 0; r--) for (let i = 0; i < per && ut.length < antal; i++) ut.push([Math.round(4 + i * steg + Math.max(0, (steg - (kop === 2 ? 11 : 6)) / 2)), fot[r], kop]);
  return ut;
}
// glaset framför kylen, disken och frysboxen (ritas ovanpå varorna)
export function glas(typ, w, steg = 3) {
  if (!['kyl', 'disk', 'deli', 'frysbox'].includes(typ)) return null;
  return cacheK(`g:${typ}:${w}:${steg}`, w, (P) => {
    const a = steg === 0 ? 0.1 : 0.22;
    if (typ === 'kyl') {
      const n = steg >= 2 ? 3 : 2;
      P.glare(3, 5, w - 6, 18, a, 11);
      if (steg === 0) for (let y = 5; y < 23; y++) for (let x = 3; x < w - 3; x++) if (hash(x, y, 51) > 0.8) P.px(x, y, 0x8a8468, 0.25);
      for (let k = 1; k < n; k++) { const x = Math.round(1 + ((w - 2) * k) / n); P.vl(x, 5, 18, STEEL[3]); P.vl(x + 1, 5, 18, STEEL[1]); P.vl(x - 2, 11, 5, 0x2a2e36); P.px(x - 2, 11, 0x6a7280); }
      P.vl(w - 6, 11, 5, 0x2a2e36);
    } else if (typ === 'frysbox') {
      P.glare(3, 8, w - 6, 13, a, 9); P.hl(3, 8, w - 6, 0xffffff, 0.4);
      const m = Math.round(w / 2); P.vl(m, 8, 13, STEEL[3]); P.vl(m + 1, 8, 13, STEEL[1]);
    } else {
      P.hl(2, 5, w - 4, 0xffffff, 0.55); P.hl(2, 6, w - 4, 0xffffff, 0.2); P.glare(2, 5, w - 4, 17, a, 15);
    }
  });
}
// gamla varor: små flugor och en brun ton
export const fluga = () => karta('fluga', ['k.k', '.k.']);
export const gammalTon = (w) => cacheK(`gt:${w}`, w, (P) => { for (let y = 5; y < 21; y++) for (let x = 2; x < w - 2; x++) P.px(x, y, 0x4a3a12, 0.3); });

// ---------- väggens saker ----------
// fönstret i väggen (himmel och en bit av gatan). fas 0 = dag, 1 = kväll (solnedgång efter 18), 2 = stängt (natt)
// sno = julpyntet (s8): snö på marken och taken (scen.js låter flingorna falla)
export function fonster(fas = 0, sno = false, steg = 3) {
  return cache(`fonster:${fas}:${sno}:${steg}`, 26, 16, (P) => {
    const him = [[0x74c4ec, 0xb4e6f8], [0xf08a4a, 0xfcc888], [0x26306a, 0x44528e]][fas], mark = sno ? [0xf6f8fc, 0xf0dcd0, 0xa8b8d8][fas] : [0x6cb852, 0x6a9a48, 0x2a5444][fas];
    const kam = steg === 0 ? SLITEN : steg === 1 ? OAK : KRAM;
    P.rect(1, 1, 24, 14, kam[2]); P.hl(1, 1, 24, kam[4]); P.vl(1, 2, 13, kam[3]); P.vl(24, 2, 13, kam[1]); P.hl(1, 14, 24, kam[0]); P.hl(1, 13, 24, kam[4]);
    P.rect(3, 3, 20, 3, him[0]); P.rect(3, 6, 20, 3, him[1]); P.rect(3, 9, 20, 3, mark); P.hl(3, 9, 20, mix(mark, 0xffffff, 0.25));
    if (fas === 0) { P.hl(15, 4, 5, 0xffffff); P.hl(16, 3, 3, 0xffffff); } else if (fas === 1) { P.rect(17, 5, 4, 3, 0xffe684); P.hl(18, 4, 2, 0xffe684); } else { P.px(6, 4, 0xffffff); P.px(10, 3, 0xffe684); P.px(20, 4, 0xffffff); P.px(16, 5, 0xffffff); }
    // husen över gatan med tak, skorsten och tända fönster på kvällen
    const n = fas === 2, hus = n ? [0x7a3a40, 0x4a2430, 0x8a7a60, 0x34406a] : [0xe0705a, 0xa83e34, 0xf6e0a8, 0x5a86a8], l = fas ? 0xffd84a : 0x8ac4e0;
    P.rect(5, 7, 6, 4, hus[0]); P.hl(5, 6, 6, hus[1]); P.hl(6, 5, 4, hus[1]); P.px(9, 4, hus[1]); P.rect(15, 7, 6, 4, hus[2]); P.hl(15, 6, 6, hus[3]); P.hl(16, 5, 4, hus[3]);
    P.px(6, 8, l); P.px(9, 8, l); P.px(16, 8, l); P.px(19, 8, l); P.vl(8, 9, 2, hus[1]); P.vl(18, 9, 2, hus[3]);
    if (sno) { const v = n ? 0xc4d0ea : 0xffffff; P.hl(5, 6, 6, v); P.hl(6, 5, 4, v); P.hl(15, 6, 6, v); P.hl(16, 5, 4, v); }
    P.vl(12, 3, 10, kam[4]); P.vl(13, 3, 10, kam[1]);
    if (steg === 0) { for (let y = 3; y < 13; y++) for (let x = 3; x < 23; x++) if (hash(x, y, 55) > 0.8) P.px(x, y, 0xa89a70, 0.4); P.line(4, 4, 8, 7, 0xf4ecdc, 0.7); }
    else {
      // rutiga gardiner åt sidorna och en kappa upptill
      const g = steg === 1 ? 0xe0584a : 0x4fae58; for (const [x, d] of [[3, 1], [22, -1]]) for (let y = 3; y < 12; y++) { const br = y < 6 ? 3 : y < 9 ? 2 : 1; for (let k = 0; k < br; k++) P.px(x + d * k, y, (k + y) % 2 ? 0xfffaea : g); }
      for (let x = 3; x < 23; x++) { P.px(x, 3, x % 2 ? 0xfffaea : g); if (x % 4 < 2) P.px(x, 4, g); }
    }
    P.outline(OUT, 0.6);
  });
}
export function lagerdorr(steg = 3) {
  return cache('lagerdorr:' + steg, 24, 28, (P) => {
    const W = steg === 0 ? SLITEN : steg === 1 ? OAK : [0x35505a, 0x4a6e78, 0x6a98a0, 0x8abcc0, 0xc4e4e2], K = steg >= 2 ? KRAM : W;
    P.rect(1, 1, 22, 27, K[1]); P.hl(1, 1, 22, K[4]); P.vl(1, 2, 26, K[3]); P.vl(22, 2, 26, K[0]);
    P.rect(3, 3, 18, 25, W[2]); P.hl(3, 3, 18, W[0]); P.vl(3, 4, 24, W[4]); P.vl(20, 4, 24, W[1]);
    if (steg >= 2) {
      // svängdörrar med runda fönster, sparkplåt och varningsrand
      P.vl(12, 4, 24, W[0]); P.vl(11, 4, 24, W[1]); P.vl(13, 4, 24, W[3]);
      for (const x of [5, 14]) { P.rect(x, 6, 5, 5, W[0]); P.rect(x + 1, 6, 3, 5, 0xffe6a0); P.rect(x, 7, 5, 3, 0xffe6a0); P.px(x + 1, 7, 0xfffbe8); P.px(x + 4, 10, W[0]); P.px(x + 3, 9, 0xe8b860); }
      P.rect(4, 22, 16, 5, 0xb8c4c8); P.hl(4, 22, 16, 0xe8f0f0); P.vl(12, 22, 6, W[0]);
      if (steg === 3) for (let x = 4; x < 20; x++) P.px(x, 20, (x >> 1) % 2 ? 0xffd84a : 0x4a3230);
      P.vl(9, 14, 3, 0xfffaea); P.vl(15, 14, 3, 0xfffaea);
    } else {
      for (let x = 7; x < 20; x += 4) { P.vl(x, 4, 24, W[1]); P.vl(x + 1, 4, 24, W[3]); }
      for (const y of [9, 21]) { P.rect(4, y, 16, 2, W[3]); P.hl(4, y, 16, W[4]); P.hl(4, y + 2, 16, W[0], 0.6); P.px(5, y + 1, W[0]); P.px(18, y + 1, W[0]); }
      P.rect(17, 14, 2, 3, steg ? 0xffd84a : 0xa88a4a); P.px(17, 14, 0xfff2b0);
      if (steg === 0) { P.line(5, 23, 9, 27, W[0]); P.px(15, 6, W[0]); }
    }
    // kartonger framför dörren
    P.sbox(1, 20, 10, 8, 0xcf9f62); P.vl(5, 20, 8, 0xe8cc98); P.vl(6, 20, 8, 0xdcb87c); P.px(8, 25, 0x8a5a34); P.px(9, 25, 0x8a5a34);
    P.sbox(3, 14, 7, 6, 0xbd8a50); P.vl(6, 14, 6, 0xe0be88); P.hl(1, 27, 10, 0x6e4628);
    P.outline(OUT, 0.6);
  });
}
// s7: veckans pokal bland kompisarna (1 guld, 2 silver, 3 brons). hylla = en liten hylla under, för väggen.
const POKAL_TON = { 1: 0xe8b230, 2: 0xaab2c0, 3: 0xc07840 };
export function pokal(plats = 1, hylla = false) {
  const [d, s, m, l, t] = rampOf(POKAL_TON[plats] || POKAL_TON[1]), h = hylla ? 12 : 10;
  return cache(`pokal:${plats}:${hylla}`, 10, h + 2, (Q) => {
    const P = { px: (x, y, c) => Q.px(x + 1, y + 1, c), rect: (x, y, w, hh, c) => Q.rect(x + 1, y + 1, w, hh, c) };
    P.px(0, 2, m); P.px(0, 3, s); P.px(7, 2, s); P.px(7, 3, d);
    P.rect(1, 1, 6, 1, l); P.rect(1, 2, 6, 3, m); P.rect(1, 2, 1, 3, l); P.rect(6, 2, 1, 3, s); P.rect(2, 5, 4, 1, s);
    P.px(2, 2, t);
    P.rect(3, 6, 2, 1, m); P.px(4, 6, s);
    P.rect(2, 7, 4, 1, s); P.rect(1, 8, 6, 1, 0x3a3e48); P.px(1, 8, 0x6a7280);
    if (hylla) { P.rect(0, 9, 8, 1, STEEL[4]); P.rect(0, 10, 8, 1, STEEL[2]); P.px(1, 11, STEEL[1]); P.px(6, 11, STEEL[1]); }
    Q.outline(OUT, 0.6);
  });
}
export function anslagstavla(steg = 3) {
  return cache('anslag:' + steg, 24, 16, (P) => {
    const W = steg === 0 ? SLITEN : steg === 1 ? OAK : WOOD;
    P.rect(1, 1, 22, 14, W[2]); P.hl(1, 1, 22, W[4]); P.vl(1, 2, 13, W[3]); P.vl(22, 2, 13, W[1]); P.hl(1, 14, 22, W[1]);
    P.rect(3, 3, 18, 10, steg === 0 ? 0x9a7248 : 0xd09a58); P.hl(3, 3, 18, steg === 0 ? 0x70502e : 0xa8743c); P.vl(3, 4, 9, steg === 0 ? 0x7e5a36 : 0xb8824a);
    for (let y = 5; y < 13; y++) for (let x = 4; x < 21; x++) if (hash(x, y, 61) > 0.88) P.px(x, y, steg === 0 ? 0x84603a : 0xbc864a);
    const lapp = (x, y, w, h, c) => { if (steg === 0) c = mix(c, 0xb09a70, 0.35); P.rect(x + 1, y + 1, w, h, 0x3a1f1a, 0.35); P.rect(x, y, w, h, c); P.hl(x, y, w, mix(c, 0xffffff, 0.6)); for (let j = 2; j < h - 1; j += 2) P.hl(x + 1, y + j, w - 2 - (j % 3), mix(c, 0x6a4a5a, 0.45)); };
    lapp(3, 3, 7, 5, 0xfff8e8); lapp(12, 3, 8, 4, 0xf8b8c8); lapp(5, 9, 6, 4, 0xa8d4f0); lapp(14, 8, 6, 5, 0xffe684);
    P.px(6, 3, 0xe04a3a); P.px(16, 3, 0x3f8ad8); P.px(8, 9, 0x4fae58); P.px(17, 8, 0xe04a3a); P.px(17, 11, 0xe04a3a); P.px(16, 10, 0xe04a3a); P.px(18, 10, 0xe04a3a);   // ett hjärta på en lapp
    P.outline(OUT, 0.6);
  });
}
export function klocka(steg = 3) {
  return cache('klocka:' + steg, 15, 15, (P) => {
    const r = steg === 0 ? SLITEN : steg === 1 ? OAK : rampOf(steg === 2 ? 0x5a8aa0 : 0xd8483c);
    const rund = (R2, f) => { for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (x * x + y * y <= R2) P.px(7 + x, 7 + y, f(x, y)); };
    rund(38, (x, y) => (x + y < -5 ? r[4] : x + y > 5 ? r[1] : r[2])); rund(21, (x, y) => (steg === 0 ? (y < -3 ? 0xb8a47c : 0xe8dab4) : y < -3 ? 0xdccfb4 : 0xfffaea));
    for (const [x, y] of [[7, 3], [11, 7], [7, 11], [3, 7]]) P.px(x, y, 0x6a4a42);
    P.outline(OUT, 0.7);
  });
}
// lysrörsarmaturen i Hildas tak (scen.js låter den flimra): tänd eller släckt
export function lysror(tand = true, w = 26) {
  return cache(`lysror:${tand}:${w}`, w, 5, (P) => {
    P.rect(0, 0, w, 4, 0x4a4640); P.hl(0, 0, w, 0x6a665c);
    P.rect(1, 1, w - 2, 2, tand ? 0xfffbe8 : 0x8a8a7c); P.hl(1, 1, w - 2, tand ? 0xffffff : 0xa0a092); P.px(1, 2, 0x5a564c); P.px(w - 2, 2, 0x5a564c);
    P.hl(1, 4, w - 2, 0x1a1422, 0.4);
  });
}

// ---------- entrén ----------
export function dorrblad(steg = 3) {
  return cache('dorrblad:' + steg, 10, 14, (P) => {
    const W = steg === 0 ? SLITEN : steg === 1 ? OAK : KRAM;
    P.rect(0, 0, 10, 14, W[2]); P.hl(0, 0, 10, W[4]); P.vl(9, 1, 13, W[1]); P.vl(0, 1, 13, W[3]); P.hl(0, 13, 10, W[1]);
    const y1 = steg >= 2 ? 11 : 8, g = steg === 0 ? [0x7e9a9c, 0x92aca8] : [0x7cbfe0, 0xa8e0f0];
    for (let y = 2; y < y1; y++) for (let x = 2; x < 8; x++) P.px(x, y, y < 5 ? g[0] : g[1]);
    P.hl(2, 2, 6, W[0], 0.5); if (steg) { P.line(3, 6, 6, 3, 0xffffff, 0.8); if (steg >= 2) P.line(3, 9, 6, 6, 0xffffff, 0.5); } else P.px(5, 5, 0xe8f0e8);
    if (steg < 2) { P.vl(5, 2, 6, W[2]); P.rect(2, 9, 6, 3, W[1]); P.hl(2, 9, 6, W[0]); P.hl(2, 11, 6, W[3]); }
    P.rect(8, 7, 1, 2, steg ? 0xffd84a : 0xa88a4a);
  });
}
// dörrmattan i en öppning i fasaden
export function matta(w, steg = 3, butik = 0) {
  return cache(`matta:${w}:${steg}:${butik}`, w, 6, (P) => {
    const a = accent(butik);
    for (let y = 0; y < 6; y++) for (let x = 0; x < w; x++) {
      let c = steg >= 2 ? ((x + y) % 4 === 0 ? 0x5e444a : x % 2 ? 0x4c363e : 0x443038) : steg === 1 ? mul(a, 0.7 + (x + y) % 2 * 0.12) : (hash(x, y, 71) > 0.3 ? 0x6a4a3a : 0x4a3428);
      if (steg >= 2 && (x === 0 || x === w - 1 || y === 0)) c = mul(a, 0.6);
      P.px(x, y, c);
    }
    if (steg >= 2) P.hl(0, 0, w, a);
  });
}
// öppningen i fasaden (trottoaren utanför syns i dörrhålet)
export function oppning(w, steg = 3) {
  return cache(`oppning:${w}:${steg}`, w, 17, (P) => {
    for (let y = 0; y < 17; y++) for (let x = 0; x < w; x++) { let c = mix(0xb8a898, 0xe2d4c0, y / 17); if ((x + (y >> 2) * 3) % 7 === 0 || y % 6 === 5) c = mul(c, 0.9); P.px(x, y, mul(c, 0.97 + hash(x, y, 77) * 0.06)); }
    P.vl(0, 0, 17, steg >= 2 ? STEEL[1] : 0x3a2e28); P.vl(w - 1, 0, 17, steg >= 2 ? STEEL[1] : 0x3a2e28); P.hl(0, 0, w, 0x1a1422, 0.5);
  });
}

// ---------- kassorna ----------
// kassabanan (16 × 34): disken står lodrätt med rullband uppifrån, skanner, kassaapparat längst ner och nummerlampa
// på stolpe. s4: stil = retro eller krom (köpt utseende), annars butikens egen kassa för steget.
export function kassaBana(oppen, sjalv, stil = null, steg = 3, butik = 0) {
  return cache(`bana:${oppen}:${sjalv}:${stil}:${steg}:${butik}`, 16, 34, (P) => {
    const acc = sjalv ? 0x2e74c4 : stil === 'retro' ? 0xdc443a : stil === 'krom' ? 0x8fa0ac : accent(butik), a = rampOf(acc);
    const hilda = steg === 0 && !stil && !sjalv;
    const top = hilda ? SLITEN : steg === 1 && !stil && !sjalv ? OAK : stil === 'krom' ? STEEL : KRAM;
    // bänkskivan
    P.rect(1, 1, 14, 29, top[2]); P.hl(1, 1, 14, top[4]); P.vl(1, 2, 28, top[4]); P.vl(14, 2, 28, top[1]);
    if (top !== KRAM && top !== STEEL) for (let x = 5; x < 14; x += 4) P.vl(x, 2, 28, top[1]);
    if (hilda) {
      // Hildas disk: grön skrivmatta, en skål karameller och en mässingskassa med prisflagga
      P.rect(3, 3, 7, 15, 0x3a5a44); P.hl(3, 3, 7, 0x24402e); P.vl(3, 4, 14, 0x24402e); P.box(4, 5, 5, 12, 0x5a7c5a);
      P.rect(11, 12, 3, 3, 0xcfe4e4); P.px(11, 12, 0xffffff); P.px(12, 11, 0xe0584a); P.px(13, 11, 0xffd84a);
      const k = rampOf(0xc4943c);
      P.rect(3, 21, 11, 8, k[2]); P.hl(3, 21, 11, k[4]); P.vl(3, 22, 7, k[3]); P.vl(13, 22, 7, k[1]); P.hl(3, 28, 11, k[0]); P.hl(4, 24, 9, k[1]);
      P.rect(5, 19, 7, 4, k[2]); P.hl(5, 19, 7, k[4]); P.rect(6, 20, 5, 2, 0x3a2830); if (oppen) { P.px(7, 20, 0xfffaea); P.px(9, 20, 0xfffaea); P.px(9, 21, 0xffd84a); }
      for (let x = 5; x < 13; x += 2) { P.px(x, 25, 0xfff6de); P.px(x, 27, 0xfff6de); P.px(x + 1, 26, 0xe8c070); }
      P.vl(12, 2, 6, top[1]); P.rect(10, 1, 5, 4, oppen ? 0xfff6de : 0x7a6a5a); P.hl(11, 2, 3, oppen ? 0x4fae58 : 0x4a3a34);
    } else {
      // rullbandet i en ram, skannerglaset med röd stråle, skärmen och kortläsaren
      P.rect(2, 2, 8, 18, top[1]); P.rect(3, 3, 6, 17, 0x443a48); P.vl(3, 3, 17, 0x2e2634); P.hl(3, 3, 6, 0x2e2634);
      for (let y = 5; y < 20; y += 3) P.hl(4, y, 5, 0x5a4e5e);
      P.vl(10, 2, 18, top[4]);
      P.rect(2, 20, 8, 4, 0x8fa0ac); P.hl(2, 20, 8, 0xe0e8ec); P.rect(3, 21, 6, 2, 0x2e2634); P.hl(4, 22, 4, oppen ? 0xff5a4a : 0x6a3a40); P.px(4, 21, 0x7ab0c8);
      const m = sjalv ? rampOf(0x2e74c4) : rampOf(0x5a4e64);
      P.rect(9, 23, 6, 6, m[2]); P.hl(9, 23, 6, m[4]); P.vl(9, 24, 5, m[3]); P.vl(14, 24, 5, m[0]);
      P.rect(10, 24, 4, 3, oppen ? (sjalv ? 0xbfe6ff : 0x1f5a48) : 0x2e2634); if (oppen) { P.px(10, 24, sjalv ? 0xffffff : 0x7ae0a4); P.px(12, 25, sjalv ? 0xffffff : 0x7ae0a4); P.px(11, 26, sjalv ? 0x2e74c4 : 0x4ab884); }
      P.px(10, 28, 0xffd84a); P.px(12, 28, 0xfffaea);
      P.rect(3, 25, 4, 4, 0xfffaea); P.hl(3, 25, 4, a[2]); P.px(4, 27, 0xc8b89a); P.px(5, 27, 0xc8b89a); P.hl(3, 28, 4, 0xd8c8a8);        // kassar i en bunt
      // nummerlampan på stolpen
      P.vl(12, 6, 5, 0x8fa0ac); P.rect(10, 1, 5, 5, 0x3a2e40); P.rect(11, 2, 3, 3, oppen ? (steg >= 2 || stil ? 0x4ad07a : 0xffd84a) : 0x8a2e30); if (oppen) P.px(11, 2, 0xffffff);
    }
    if (stil === 'retro') for (let y = 8; y < 22; y += 4) { P.rect(12, y + 2, 2, 2, 0xdc443a); }
    if (stil === 'krom') for (let y = 3; y < 30; y += 4) P.px(13, y, 0xffffff);
    // fronten mot kunden: butikens färg (eller trä), ljus överkant och mörk fot
    const f = hilda ? SLITEN : a;
    P.hl(1, 30, 14, f[3]); P.rect(1, 31, 14, 2, f[2]); P.px(14, 31, f[1]); P.px(14, 32, f[1]); P.hl(1, 32, 14, f[1]);
    if (hilda) for (let x = 4; x < 14; x += 4) P.vl(x, 31, 2, f[0]); else if (steg === 3 || stil) for (let x = 3; x < 13; x += 3) P.px(x, 31, 0xfffaea);
    P.hl(1, 33, 14, f[0]);
    P.outline(OUT, 0.6);
  });
}
export function stangtSkylt() { return karta('stangt', ['wwwwwww', 'wrrrrrw', 'wwwwwww', '...S...', '...S...']); }
// s4: kampanjskyltens stilar (CSS-färger, scen.js ritar skylten): bas, överkant, text, ram innanför kanten
export const SKYLT_STIL = {
  null: { bas: '#d8403a', ljus: '#ff9078', text: '#ffffff', ram: null },
  tra: { bas: '#c4925a', ljus: '#e2b880', text: '#2a1a10', ram: '#6a4424' },
  gron: { bas: '#229a4a', ljus: '#5ad07a', text: '#fff2a0', ram: '#e8b230' },
};
// en tom kassaplats: streckad ruta som syns mot alla golv
export function tomBana() {
  return cache('tombana', 16, 34, (P) => {
    const pr = (x, y) => { P.px(x, y, 0xffffff, 0.75); P.px(x + (x ? -1 : 1) * 0, y, 0xffffff, 0.75); };
    for (let y = 0; y < 34; y += 3) { pr(0, y); pr(15, y); P.px(1, y, OUT, 0.3); P.px(14, y, OUT, 0.3); }
    for (let x = 0; x < 16; x += 3) { pr(x, 0); pr(x, 33); P.px(x, 1, OUT, 0.3); P.px(x, 32, OUT, 0.3); }
  });
}

// ---------- bygget, lådorna, lastbilen ----------
// papplådornas toner: varm wellpapp, tejpen och presentbandets röda ramp
const PAPP = [0x6e4630, 0x9a6a42, 0xc08c58, 0xdcae78, 0xf2d0a0], TEJP = [0xc8a878, 0xecd8b0], BAND = [0x741824, 0xa82430, 0xdc3c38, 0xff8a70];
// en papplåda sedd snett framifrån: ljus lucka upptill, tejp, wellränder och en liten etikett
function kartong(P, x, y, w, h, o = {}) {
  const c = o.ton || PAPP, t = Math.min(3, Math.max(2, Math.round(h / 4))), m = x + Math.floor(w / 2) - 1;
  P.rect(x, y, w, h, c[2]); P.rect(x, y, w, t, c[3]); P.hl(x, y, w, c[4]); P.hl(x, y + t, w, c[1]);
  P.vl(x, y + t + 1, h - t - 1, c[3]); P.vl(x + w - 1, y + t, h - t, c[1]); P.hl(x, y + h - 1, w, c[1]);
  if (o.tejp !== false) { P.rect(m, y, 2, t, TEJP[1]); P.rect(m, y + t, 2, Math.max(1, Math.floor(h / 4)), TEJP[0]); }
  if (o.lapp && w > 7 && h > 6) { P.rect(x + w - 4, y + h - 4, 2, 2, 0xfffaee); P.px(x + w - 3, y + h - 3, 0x8c6a5a); }
}
export function byggplats(w) {
  return cacheK(`bygg:${w}`, w, (P) => {
    // en ställning i trä och stål med en plankbräda, lådor, en färghink, en kon och en gulsvart avspärrning
    for (const x of [3, w - 5]) { P.vl(x, 4, 19, STEEL[4]); P.vl(x + 1, 4, 19, STEEL[1]); }
    P.rect(2, 4, w - 4, 2, WOOD[3]); P.hl(2, 4, w - 4, WOOD[4]); P.hl(2, 6, w - 4, WOOD[0]);
    for (let x = 7; x < w - 6; x += 7) P.px(x, 5, WOOD[1]);
    P.line(5, 13, w - 6, 7, STEEL[2]); P.hl(4, 13, w - 8, STEEL[3]); P.hl(4, 14, w - 8, STEEL[1]);
    kartong(P, 7, 15, 10, 8, { lapp: true });
    P.rect(w - 14, 17, 7, 6, 0xd8cfc4); P.vl(w - 14, 17, 6, 0xfffaee); P.vl(w - 8, 17, 6, 0x9a8c88); P.hl(w - 14, 17, 7, GREEN); P.px(w - 12, 18, GREEN); P.px(w - 12, 19, GREEN_HI);
    const x = Math.round(w / 2) - 3; P.rect(x + 1, 13, 3, 3, 0xf08a34); P.px(x + 1, 13, 0xffc070); P.rect(x, 16, 5, 6, 0xe8742c); P.vl(x, 16, 6, 0xffb060); P.vl(x + 4, 16, 6, 0xb84c1c); P.rect(x, 18, 5, 2, 0xfffaee); P.px(x + 4, 18, 0xd8cfc4); P.hl(x - 1, 22, 7, 0xb84c1c);
    for (let xx = 1; xx < w - 1; xx++) for (let y = 23; y < 27; y++) P.px(xx, y, Math.floor((xx + y) / 3) % 2 ? 0xffd23c : 0x4a2c34);
    P.hl(1, 23, w - 2, 0xfff2a8, 0.6); P.hl(1, 26, w - 2, 0x3a1a24, 0.35);
    P.outline(OUT, 0.5);
    P.shadow(w / 2, 28, w / 2 - 1, 2, 0.3);
  });
}
export function lastbil() {
  return cache('lastbil', 40, 25, (P) => {
    // skåpet: gräddvitt med rundade hörn, grön bård, ett äpple på sidan och en skuggad underkant
    P.rect(1, 3, 25, 15, 0xfff4e0); P.hl(2, 2, 23, 0xfffcf2); P.hl(1, 3, 25, 0xfffcf2); P.vl(25, 3, 15, 0xc8b8a8); P.vl(24, 4, 14, 0xe6d8c6); P.hl(1, 17, 25, 0xc8b8a8);
    P.rect(1, 13, 24, 3, GREEN); P.hl(1, 13, 24, GREEN_HI); P.hl(1, 15, 24, mul(GREEN, 0.75));
    for (let x = 4; x < 24; x += 5) P.vl(x, 4, 9, 0xeadcc8);
    P.rect(10, 7, 6, 5, 0xdc3c38); P.rect(11, 6, 1, 1, 0xdc3c38); P.rect(14, 6, 1, 1, 0xdc3c38); P.rect(11, 12, 4, 1, 0xa82430); P.px(11, 8, 0xffb09a); P.px(11, 7, 0xff8a70); P.vl(15, 8, 3, 0xa82430); P.vl(13, 4, 3, 0x6e4630); P.rect(14, 4, 2, 1, 0x7ad88a); P.px(14, 5, GREEN);
    // hytten: rund ruta med himmel, dörr med handtag, lykta och stötfångare
    P.rect(27, 8, 10, 10, 0xdc3c38); P.hl(28, 7, 7, 0xff8a70); P.hl(27, 8, 9, 0xf05a4c); P.vl(37, 11, 7, 0xa82430); P.rect(36, 11, 1, 7, 0xc03030);
    P.rect(30, 9, 6, 4, 0xa8dcf0); P.px(36, 12, 0xa8dcf0); P.line(31, 12, 33, 9, 0xeafaff); P.hl(30, 13, 7, 0x741824); P.vl(29, 9, 8, 0xa82430); P.hl(31, 15, 2, 0xffd0b8);
    P.rect(36, 14, 2, 2, 0xffe48a); P.px(37, 15, 0xe09a2a); P.rect(26, 9, 1, 8, 0x5a4450);
    P.rect(1, 18, 37, 2, 0x5a4450); P.hl(1, 18, 37, 0x8a7480); P.rect(36, 17, 3, 2, 0xc8d4da);
    for (const x of [8, 31]) { P.ellips(x, 20, 3.4, 3.4, 0x38262e); P.ellips(x, 20, 1.5, 1.5, 0xb8c4cc); P.px(x, 20, 0x66707e); P.px(x - 2, 18, 0x6a525c); }
    P.outline(OUT, 0.6);
  });
}
export function lada(farg = 0) {
  return cache(`lada:${farg}`, 12, 11, (P) => { kartong(P, 1, 1, 10, 9, { lapp: true, ton: farg ? rampOf(farg) : null }); P.outline(OUT, 0.6); });
}
// a7: leveranslådan i stort när den packas upp: lådan (24 × 15) och locket med rosett (26 × 9) var för sig
export function storLada() {
  return cache('storlada', 26, 17, (P) => {
    P.rect(1, 1, 24, 15, PAPP[2]); P.rect(1, 1, 24, 2, PAPP[0]); P.hl(1, 1, 24, 0x4a2c28); P.hl(1, 3, 24, PAPP[4]);
    P.vl(1, 3, 13, PAPP[3]); P.vl(24, 3, 13, PAPP[1]); P.hl(1, 15, 24, PAPP[1]); P.hl(2, 14, 22, mix(PAPP[1], PAPP[2], 0.5));
    for (const y of [6, 9, 12]) for (let x = 3; x < 23; x += 2) P.px(x, y, mix(PAPP[2], PAPP[1], 0.35));
    // «den här sidan upp»: två små pilar
    for (const x of [4, 19]) { P.px(x + 1, 8, PAPP[0]); P.hl(x, 9, 3, PAPP[0]); P.vl(x + 1, 10, 2, PAPP[0]); }
    P.rect(11, 1, 4, 15, BAND[2]); P.vl(11, 1, 15, BAND[3]); P.vl(14, 1, 15, BAND[1]); P.rect(11, 1, 4, 2, BAND[1]);
    P.outline(OUT, 0.6);
  });
}
export function storLock() {
  return cache('storlock', 28, 11, (P) => {
    P.rect(1, 5, 26, 5, PAPP[2]); P.hl(1, 5, 26, PAPP[4]); P.hl(1, 6, 26, PAPP[3]); P.hl(1, 9, 26, PAPP[1]); P.vl(26, 6, 4, PAPP[1]);
    P.rect(12, 5, 4, 5, BAND[2]); P.vl(12, 5, 5, BAND[3]); P.vl(15, 5, 5, BAND[1]);
    // rosetten: två rundade öglor med mörk insida, en knut och två band
    for (const x of [7, 16]) { P.rect(x + 1, 1, 3, 4, BAND[2]); P.rect(x, 2, 5, 2, BAND[2]); P.hl(x + 1, 1, 3, BAND[3]); P.px(x, 2, BAND[3]); P.hl(x + 1, 3, 3, BAND[0]); P.hl(x + 1, 4, 3, BAND[1]); }
    P.rect(12, 2, 4, 3, BAND[2]); P.hl(12, 2, 4, BAND[3]); P.hl(12, 4, 4, BAND[1]); P.px(10, 5, BAND[1]); P.px(9, 6, BAND[2]); P.px(17, 5, BAND[1]); P.px(18, 6, BAND[2]);
    P.outline(OUT, 0.6);
  });
}
export function gavolada() {
  return cache('gavolada', 14, 13, (P) => {
    // vitt papper med små röda prickar, lock med skugga under, band och rosett
    P.rect(1, 6, 12, 6, 0xfff4e0); P.vl(12, 6, 6, 0xd8c4b0); P.hl(1, 11, 12, 0xd8c4b0); P.rect(1, 4, 12, 2, 0xfffcf2); P.hl(1, 6, 12, 0xc8b0a0);
    for (const [x, y] of [[3, 8], [4, 10], [10, 8], [9, 10], [2, 10], [11, 10]]) P.px(x, y, 0xf0a08c);
    P.rect(6, 4, 2, 8, BAND[2]); P.vl(6, 4, 8, BAND[3]); P.vl(7, 6, 6, BAND[1]);
    P.rect(3, 1, 3, 3, BAND[2]); P.rect(8, 1, 3, 3, BAND[2]); P.hl(3, 1, 3, BAND[3]); P.hl(8, 1, 3, BAND[3]); P.px(4, 2, BAND[0]); P.px(9, 2, BAND[0]); P.rect(6, 2, 2, 2, BAND[1]); P.px(6, 2, BAND[3]);
    P.outline(OUT, 0.6);
  });
}

// ---------- kundkorgarna och kundvagnarna ----------
// korgen kunden bär: röd plastkorg med stålhandtag, och det hon har plockat sticker upp över kanten
export function korg(farger = []) {
  const f = farger.slice(-4);
  return cache('korg:' + f.join(), 11, 10, (P) => {
    const r = BAND;
    P.hl(3, 1, 5, STEEL[4]); P.px(2, 2, STEEL[2]); P.px(8, 2, STEEL[2]);
    f.forEach((c, i) => { const x = 2 + i * 2; P.rect(x, 3 - (i % 2), 2, 2 + (i % 2), c); P.px(x, 3 - (i % 2), mix(c, 0xffffff, 0.45)); });
    P.hl(1, 4, 9, r[3]); P.hl(2, 4, 3, 0xffc0a8);
    for (let y = 5; y < 9; y++) for (let x = (y > 7 ? 2 : 1); x < 10 - (y > 7 ? 1 : 0); x++) P.px(x, y, y === 8 ? r[1] : x === 1 ? r[3] : x === 9 ? r[1] : y !== 5 && x % 2 === 1 ? r[0] : r[2]);
    P.outline(OUT, 0.6);
  });
}
// kundvagnen: sida = från sidan med nosen åt vänster (spegla för höger), annars framifrån/bakifrån (14 bred).
// farger = varorna i vagnen (syns över kanten), guld = guldkundvagnen från Startkorgen
export function vagn(sida, farger = [], guld = false, spegel = false) {
  const f = farger.slice(-6), nyckel = `vagn:${sida}:${guld}:${spegel}:${f.join()}`;
  let b = minne.get(nyckel);
  if (b) return b;
  const S = guld ? [0x7a4a18, 0xa4641c, 0xe09a2a, 0xffd23c, 0xfff2a8] : STEEL, nat = guld ? 0xfbe488 : mix(STEEL[3], 0xd8dee6, 0.35);
  b = bild(sida ? 18 : 16, 16, (P) => {
    if (sida) {
      f.forEach((c, i) => { const x = 4 + i * 2 - (i > 3 ? 7 : 0), y = i > 3 ? 1 : 3 - (i % 2); P.rect(x, y, 2, 3, c); P.px(x, y, mix(c, 0xffffff, 0.45)); });
      for (let y = 5; y <= 10; y++) { const l = Math.round(2 + ((y - 5) / 5) * 2); for (let x = l; x <= 12; x++) P.px(x, y, x === l ? S[4] : x === 12 ? S[1] : (x % 2 === 0 || (y - 5) % 2 === 0) ? S[2] : nat); }
      P.hl(1, 5, 13, S[4]); P.hl(4, 11, 9, S[1]);
      P.line(13, 5, 15, 3, S[3]); P.rect(15, 1, 2, 2, guld ? RED : GREEN); P.px(15, 1, guld ? 0xf47a6e : GREEN_HI);
      P.px(5, 12, S[2]); P.px(11, 12, S[1]); P.hl(4, 13, 9, S[2]);
      for (const x of [4, 11]) { P.rect(x, 14, 2, 1, 0x3a2a34); P.px(x, 14, 0x8a7480); }
    } else {
      f.forEach((c, i) => { const x = 3 + (i % 5) * 2, y = i > 4 ? 1 : 3 - (i % 2); P.rect(x, y, 2, 3, c); P.px(x, y, mix(c, 0xffffff, 0.45)); });
      for (let y = 5; y <= 11; y++) { const ins = y > 9 ? 1 : 0; for (let x = 2 + ins; x <= 13 - ins; x++) P.px(x, y, x === 2 + ins ? S[4] : x === 13 - ins ? S[1] : (x % 2 === 0 || (y - 5) % 2 === 0) ? S[2] : nat); }
      P.hl(1, 5, 14, S[4]); P.hl(3, 12, 10, S[1]);
      for (const x of [3, 11]) { P.px(x, 13, S[2]); P.rect(x, 14, 2, 1, 0x3a2a34); P.px(x, 14, 0x8a7480); }
    }
    P.outline(OUT, 0.6);
  });
  if (spegel) b = spegla(b);
  minne.set(nyckel, b);
  return b;
}
// korg- och vagnstationen vid entrén: en hög röda korgar på ett stålställ med grön skylt, och (med uppgraderingen
// Kundvagnar) tre vagnar inskjutna i varandra vid ett räcke med blå skylt
export const STATION_H = 24;
export const stationW = (vagnar) => (vagnar ? 30 : 16);
export function station(vagnar = false, guld = false) {
  return cache(`station:${vagnar}:${guld}`, stationW(vagnar), STATION_H, (P) => {
    const b = 21, r = BAND;
    // korgstället
    P.rect(2, b - 3, 11, 3, STEEL[2]); P.hl(2, b - 3, 11, STEEL[4]); P.hl(2, b - 1, 11, STEEL[0]);
    for (let k = 0; k < 4; k++) { const y = b - 8 - k * 2; for (let j = 1; j < 4; j++) for (let x = 3; x < 12; x++) P.px(x, y + j, x === 3 ? r[3] : x === 11 ? r[0] : j > 1 && x % 2 ? r[0] : j > 1 ? r[1] : r[2]); P.hl(3, y, 9, r[3]); P.hl(4, y, 3, 0xffc0a8); }
    P.hl(5, b - 16, 5, STEEL[4]); P.px(4, b - 15, STEEL[2]); P.px(10, b - 15, STEEL[2]);
    P.vl(13, b - 19, 17, STEEL[2]); P.rect(9, b - 20, 6, 4, GREEN); P.hl(9, b - 20, 6, GREEN_HI); P.hl(10, b - 18, 3, 0xffffff); P.px(11, b - 19, 0xffffff);
    if (vagnar) {
      const S = guld ? [0x7a4a18, 0xa4641c, 0xe09a2a, 0xffd23c, 0xfff2a8] : STEEL, x0 = 15;
      for (const x of [x0, x0 + 12]) P.vl(x, b - 13, 13, STEEL[1]);
      P.hl(x0, b - 13, 13, STEEL[4]);
      for (let i = 0; i < 3; i++) {
        const x = x0 + 1 + i * 2;
        for (let y = b - 10; y <= b - 5; y++) { const l = x + Math.round(((y - b + 10) / 5) * 2); for (let xx = l; xx <= x + 8; xx++) P.px(xx, y, xx === l ? S[4] : xx === x + 8 ? S[1] : (xx % 2 === 0 || y % 2 === 0) ? S[2] : mix(S[3], 0xd8dee6, 0.35)); }
        P.hl(x - 1, b - 10, 10, S[4]); P.hl(x + 2, b - 4, 7, S[1]);
        P.rect(x + 2, b - 2, 2, 1, 0x1a1a1e); P.rect(x + 7, b - 2, 2, 1, 0x1a1a1e); P.px(x + 3, b - 3, S[2]); P.px(x + 7, b - 3, S[1]);
        if (i === 2) { P.line(x + 9, b - 10, x + 10, b - 12, S[3]); P.rect(x + 10, b - 14, 2, 2, guld ? RED : GREEN); }
      }
      const sx = x0 + 4; P.vl(sx + 3, b - 17, 4, STEEL[2]);
      P.rect(sx, b - 22, 7, 5, 0x2f6cc0); P.hl(sx, b - 22, 7, 0x7ab4f0); P.px(sx + 1, b - 21, 0xffffff); P.hl(sx + 2, b - 20, 4, 0xffffff); P.hl(sx + 2, b - 19, 3, 0xffffff);
    }
    P.outline(OUT, 0.5);
    P.shadow(stationW(vagnar) / 2, b + 1, stationW(vagnar) / 2 - 1, 2, 0.3);
  });
}

// ---------- s8: julpyntet ----------
// en girland längs hyllans överkant (w × 7): granris i tre gröna toner som hänger i bågar om 12, med röda och gula
// kulor där bågarna hänger lägst och en liten rosett vid varje fäste
export function girland(w) {
  return cache('girland:' + w, w, 8, (P) => {
    const n = Math.max(2, Math.round((w - 2) / 12)), steg = (w - 2) / n;
    for (let i = 0; i < n; i++) {
      const x0 = 1 + Math.round(i * steg), x1 = 1 + Math.round((i + 1) * steg);
      for (let x = x0; x < x1; x++) {
        const u = (x - x0) / Math.max(1, x1 - x0 - 1), dy = Math.round(Math.sin(u * Math.PI) * 2);
        P.px(x, 1 + dy, (x * 5 + i) % 4 ? 0x7ac86a : 0xa8e088); P.px(x, 2 + dy, x % 3 ? 0x3a9250 : 0x5ab05c); P.px(x, 3 + dy, (x + i) % 3 ? 0x2a7044 : 0x1c4c38);
      }
      const mx = Math.round((x0 + x1) / 2), kula = i % 2 ? [0xffd23c, 0xfff2a8, 0xa4641c] : [BAND[2], 0xffb09a, BAND[1]];
      P.rect(mx - 1, 4, 2, 2, kula[0]); P.px(mx - 1, 4, kula[1]); P.px(mx, 5, kula[2]);
      P.px(x0, 1, RED); P.px(x0 + 1, 1, RED); P.px(x0, 2, RED_DK);
    }
    P.outline(OUT, 0.6);
  });
}

// ---------- s1: veckans stånd ----------
// en marknadsvagn (28 × 30): randig markis i kampanjens färg, två stolpar, bordsskiva, ett tygskynke i samma färg och
// två hjul. Varorna ställs på bordet av scen.js.
const STAND_FARG = { frukt: 0xdc3c38, brod: 0xe8842c, mejeri: 0x3f82d0, frys: 0x4ab4d0, kott: 0xb42c34, godis: 0xe87aa8, blommor: 0x8e5bd1, kaffe: 0x8e603a, deli: 0x46a35a };
export const STAND_H = 30;   // bilden är 30 × 32: vagnen (28 × 30) med en bildpunkt runt om för konturen
export function stand(avd) {
  const r = rampOf(STAND_FARG[avd] || STAND_FARG.frukt), v = [0xb89c8c, 0xe0cdb8, 0xfff4e0, 0xfffaee, 0xffffff];
  return cache('stand:' + avd, 30, STAND_H + 2, (Q) => {
    const P = { rect: (x, y, w, h, f) => Q.rect(x + 1, y + 1, w, h, f), px: (x, y, f) => Q.px(x + 1, y + 1, f), ellips: (x, y, rx, ry, f) => Q.ellips(x + 1, y + 1, rx, ry, f) };
    // trästolpar, ett skuggat bakre tygstycke under markisen och en ljusslinga med tre små lampor
    P.rect(4, 8, 20, 3, mix(r[0], 0x4a2c34, 0.5), 0.35);
    for (const x of [2, 24]) { P.rect(x, 7, 2, 15, WOOD[1]); P.rect(x, 7, 1, 15, WOOD[3]); P.rect(x, 17, 2, 1, WOOD[4]); }
    for (let x = 4; x < 24; x++) P.px(x, 9 + ((x - 4) % 7 > 1 && (x - 4) % 7 < 6 ? 1 : 0), 0x5e3c34);
    for (const x of [8, 14, 20]) { P.px(x, 11, 0xffe48a); P.px(x, 12, 0xffb84a); }
    // markisen: ljus nock, våder i tre toner och rundade flikar med skuggkant
    for (let x = 0; x < 28; x += 4) {
      const f = (x / 4) % 2 === 0 ? r : v;
      P.rect(x, 1, 4, 6, f[2]); P.rect(x, 1, 4, 1, f[4]); P.rect(x, 2, 4, 1, f[3]); P.rect(x, 5, 4, 1, f[1]); P.rect(x, 6, 4, 1, f[3]); P.rect(x, 7, 4, 1, f[2]); P.rect(x + 1, 8, 2, 1, f[1]); P.rect(x + 3, 2, 1, 5, f[1]);
    }
    P.rect(1, 0, 26, 1, r[1]); P.rect(2, 0, 8, 1, r[3]);
    // bordet: en ljus planka med ådring, tygkjol i veck med spetskant, och två ekerhjul
    P.rect(0, 18, 28, 1, WOOD[4]); P.rect(0, 19, 28, 1, WOOD[2]); for (const x of [5, 12, 19]) P.rect(x, 19, 3, 1, WOOD[1]);
    for (let x = 1; x < 27; x++) { const k = x % 5; P.rect(x, 20, 1, 5, k === 0 ? r[1] : k === 2 ? r[3] : r[2]); P.px(x, 20, r[1]); P.px(x, 23 + (x % 2), x % 2 ? 0xfffaee : r[1]); }
    P.rect(1, 25, 26, 1, WOOD[0]);
    for (const x of [6, 21]) { P.ellips(x, 27, 2, 2, WOOD[0]); P.px(x, 27, WOOD[4]); P.px(x - 1, 26, WOOD[3]); P.px(x, 25, WOOD[2]); P.px(x + 1, 27, WOOD[2]); P.px(x - 1, 27, WOOD[2]); P.px(x, 28, WOOD[2]); }
    Q.outline(OUT, 0.5);
  });
}
// kampanjens egna varor på vagnen (en sort per kampanj)
const STAND_VAROR = {
  frukt: ['.rGy.', 'yrRgo', 'bbbbb', 'bnbnb', '.nnn.'],                         // fruktkorg
  brod: ['..R..', '.wPw.', 'wwwww', 'pPpPp', 'lllll', 'bbbbb'],                 // tårtbit
  mejeri: ['.yYy.', 'yYyjy', 'yyyyj', 'jyyjj', '.jjj.'],                      // osthjul
  frys: ['.PpP.', 'pPpwp', 'bllbl', '.lbl.', '..b..'],                        // glasstrut
  kott: ['.mmmm.', 'mMmMmd', 'mmmmmd', '.dddd.'],                             // grillkorv
  godis: ['V.ppp.V', 'vVpPpVv', 'V.ppp.V'],                                   // inslagen karamell
  blommor: ['.r.y.', 'rRvYy', '.vVv.', '.whw.', '..w..'],                     // bukett
  kaffe: ['.lwl.', 'lbwbl', 'bwBwb', 'lbbbn', '.nnn.'],                       // kanelbulle
  deli: ['.bbb.', '.wbw.', 'bbbbb', '.bwb.', '.b.b.'],                        // pepparkaksgubbe (julbordet)
};
export const standVara = (avd) => (STAND_VAROR[avd] ? karta('sv:' + avd, STAND_VAROR[avd]) : vara(avd, 0));

// ---------- ikonerna (10×10 med kontur = 12×12) ----------
const IKON = {
  hjarta: ['..rr..rr..', '.rRrrrrrr.', 'rRwRrrrrrd', 'rRRrrrrrrd', 'rrrrrrrrrd', '.rrrrrrrd.', '..rrrrrd..', '...rrrd...', '....rd....'],
  mynt: ['...yyyy...', '.yyYYYyyj.', '.yYyyyyjj.', 'yYyyJJyyjJ', 'yYyJyyyyjJ', 'yYyJyyyyjJ', 'yyyyJJyyjJ', '.yyyyyyjJ.', '.jjjjjjJJ.', '...JJJJ...'],
  gem: ['..AAAAAA..', '.AwwAAaaa.', 'AAAAaaaazz', 'aAAaaaazzz', '.aaAaaazz.', '..aaaazz..', '...aazz...', '....az....'],
  stjarna: ['....yy....', '....Yy....', '...yYyy...', 'yyyYYyyyyj', 'yYYYyyyyyj', '.yyyyyyyj.', '..yyyyyj..', '..yyyyyjj.', '.yyyj.yyj.', '.yj.....j.'],
  lager: ['llllllllll', 'lbbbccbbbn', 'lbbbccbbbn', 'bbbbccbbbn', 'NNNNNNNNNN', 'llllccllln', 'lbbbccbbbn', 'lbbbbbbkbn', 'lbbbbbkkbn', 'nnnnnnnnnN'],
  folk: ['...NNNN...', '..NnnNNN..', '..NfffFN..', '..fkffkF..', '..fffffF..', '...fFFF...', '..GgwwgG..', '.GggggggH.', '.GggggggH.', '.fggggghF.'],
  bygg: ['.SSSSss...', 'SWsssssst.', 'Sssssssttt', '.tttsstt..', '...lbn....', '...lbn....', '...lbn....', '...lbn....', '...lbn....', '...nnN....'],
  mal: ['...SssS...', 'bbbStttbbb', 'bWwwwwwwWn', 'bwgwkkkkwn', 'bwwwwwwwwn', 'bwgwkkkkwn', 'bwwwwwwwwn', 'bwrwkkkwwn', 'bwwwwwwwwn', 'nnnnnnnnnn'],
  kop: ['...N..N...', '..N....N..', 'YyyyyyyyyJ', 'yyyyyyyyyJ', 'yyaAAAaayJ', 'yyAAaazzyJ', 'yyyaazzyyJ', 'yyyyazyyyJ', 'yjjjjjjjjJ', '.JJJJJJJJ.'],
  meny: ['WwwwwwwwwW', '..........', '..........', 'WwwwwwwwwW', '..........', '..........', 'WwwwwwwwwW'],
  gava: ['.rRr..rRr.', '.rdrrrrdr.', '..rrddrr..', 'WwwwrRwwwW', 'wwwwrrwwwW', 'rrrrrrrrrd', 'wwwwrrwwwW', 'wwwwrrwwwW', 'wwwwrrwwwW', 'WWWWddWWWW'],
  vanner: ['..NN...oo.', '.NnnN.oOoo', '.Nffn.offo', '.fkkf.fkkf', '.FffF.FffF', '..FF...FF.', '.uUuu.rRrr', 'uUuuurrRrr', 'uuuuqrrrrd', 'uuuuqrrrrd'],
  las: ['...SSSS...', '..S....s..', '..S....s..', '..S....s..', 'yyyyyyyyyj', 'yYyyyyyyyj', 'yYyyJJyyyj', 'yYyyJJyyyj', 'yyyyyJyyyj', 'jjjjjjjjjJ'],
  bock: ['.......gG', '......gGg', '.....gGg.', 'G...gGg..', 'gG.gGg...', '.gGGg....', '..gg.....'],
  kryss: ['wW....wW', '.wW..wW.', '..wWwW..', '...ww...', '..wWwW..', '.wW..wW.', 'wW....wW'],
  klocka: ['..rrrrrr..', '.rwwwwwwd.', 'rwwwkwwwWd', 'rwwwkwwwWd', 'rwwwkwwwWd', 'rwwwkkkwWd', 'rwwwwwwwWd', 'rwwwwwwWWd', '.dwWWWWWd.', '..dddddd..'],
  vagn: ['RR........', '.SS.......', '..SSSSSSSS', '..SwSwSwSs', '..swswswS.', '..SwSwSws.', '...ssssss.', '...S......', '...ssssss.', '...kk..kk.'],
  guldvagn: ['RR........', '.YY.......', '..YYYYYYYY', '..YyYyYyYj', '..jyjyjyY.', '..YyYyYyj.', '...jjjjjj.', '...Y......', '...jjjjjj.', '...kk..kk.'],
  skylt: ['llllllllll', 'lwwwwwwwwn', 'lwrrwggwwn', 'lwrrwggwwn', 'lwwwwwwwwn', 'lwkkkkkwwn', 'lnnnnnnnnn', '....bn....', '....bn....', '...bbnn...'],
  hylla: ['cccccccccC', 'cBrrBggBBC', 'cBrrBggBoC', 'cccccccccC', 'cBuuByyBBC', 'cBuuByyBpC', 'cccccccccC', 'cBoBwwBrBC', 'cccccccccC', 'C........C'],
  kyl: ['....UU....', '.U..UU..U.', '..U.UU.U..', '...UUUU...', 'UUUUwwUUUU', 'UUUUwwUUUU', '...UUUU...', '..U.UU.U..', '.U..UU..U.', '....UU....'],
  radio: ['........S.', '.......S..', '......S...', 'RrrrrrrrrD', 'rkkkkrYYrD', 'rktktrrrrD', 'rktktrwkrD', 'rkkkkrrrrD', 'dDDDDDDDDD'],
  rea: ['....yyyyyy', '...yYyyyyj', '..yYyyyJyj', '.yYrryyyyj', 'yYyrryryyj', 'yyyyyryyj.', 'yyyyryrrj.', 'yyyyyyrrj.', '.yyyyyyj..', '..jjjjj...'],
  kassa: ['..kkkkkk..', '..kAAAAk..', '..kkkkkk..', '....ss....', '.SSSSSSSs.', '.SrSgSySs.', '.SwSwSwSs.', 'SSSSSSSSSs', 'bbbbyybbbn', 'nnnnnnnnnn'],
  blixt: ['.....YYy', '....YYy.', '...YYy..', '..YYyyyy', '.YYYYyj.', '....Yj..', '...Yj...', '..Yj....', '..j.....'],
  topp: ['..yyyyyy..', 'jyYyyyyjyj', 'j.Yyyyyj.j', 'jyYyyyyjyj', '..yyyyyj..', '...yyyj...', '....yj....', '....yj....', '..nbbbbn..', '..nNNNNn..'],
  ljud: ['....q.....', '...uq..q..', '.uuUq...q.', 'uuUUq.q..q', 'uuUUq..q.q', 'uuUUq..q.q', 'uuUUq.q..q', '.uuUq...q.', '...uq..q..', '....q.....'],
  musik: ['...vvvvvvv', '...vVVVVVv', '...v.....v', '...v.....v', '...v.....v', '...v.....v', '.vvv...vvv', 'vVvv..vVvv', 'vvvx..vvvx', '.xx....xx.'],
  notis: ['....yy....', '...yYyy...', '..yYyyyj..', '..yYyyyj..', '..yYyyyj..', '..yYyyyj..', '.yYyyyyyj.', 'yYyyyyyyyj', 'jjjjjjjjjj', '....rr....'],
  sprak: ['...uuuu...', '.ugguuUUu.', '.gGgguuuu.', 'ugGggugguq', 'uugguuggGq', 'uuuguuuggq', 'uuuggguuuq', '.uuggguuq.', '.uuuguuqq.', '...qqqq...'],
  hjalp: ['..uuuuuu..', '.uUwwwwuq.', 'uUww..wwuq', 'uuuuuuwwuq', 'uuuuuwwuuq', 'uuuuwwuuuq', 'uuuuuuuuuq', 'uuuuwwuuuq', '.uuuuuuqq.', '..qqqqqq..'],
  hem: ['....rr....', '...rRrr...', '..rRrrrrd.', '.rRrrrrrrd', 'rRrrrrrrrd', '.wwwwwwwW.', '.wUUwwbnW.', '.wUuwwbnW.', '.wwwwwbyW.', '.CCCCCNNC.'],
  spel: ['.uUUUUUUu.', 'uUuuuuuuuq', 'uUwuuuuruq', 'uwwwuuyugq', 'uuwuuuuoqq', 'uuuuuuuuuq', 'uuqqqqqquq', 'uuq....quq', '.q......q.'],
  bok: ['.rRrrrrrr.', 'rRrrrrrrrd', 'rrwwwwwrrd', 'rrwkkkwrrd', 'rrwwwwwrrd', 'rrrrrrrrrd', 'rrrrrrrrrd', 'rwwwwwwwwd', 'rWWWWWWWWd', '.dddddddd.'],
  tidning: ['wwwwwwwww.', 'wkkkkkkwW.', 'wwwwwwwwWw', 'wuUuwkkwWw', 'wuGuwwwwWw', 'wggGwkkwWw', 'wwwwwwwwWw', 'wkkkkkkwWw', 'WWWWWWWWWW'],
  stand: ['rrwwrrwwrr', 'RRwwRRwwRR', 'rrwwrrwwrr', '.r.ww.rr.w', '.S......s.', '.SroygyrS.', 'llllllllll', 'rrrrrrrrrd', 'rwrrwrrwrd', '.kk....kk.'],
  larm: ['kk......kk', 'Srr....Srr', 'Ss......Ss', 'SS......SS', 'S.S....S.S', 'SS......SS', 'S.S....S.S', 'SS......SS', 'Ss......Ss', 'kk......kk'],
  utbygg: ['yyyy..yyyy', 'yYy....yYy', 'yyy....yyy', 'y..yccy..y', '...cbbc...', '...cbbc...', 'y..yccy..y', 'yyy....yyy', 'yYy....yyy', 'yyyy..yyyy'],
  in: ['....GG....', '...GGgg...', '..GGgggg..', '.GGgggggg.', 'GGGgggghhh', '...GggH...', '...GggH...', '...GggH...', '...GggH...'],
  ut: ['...RrrD...', '...RrrD...', '...RrrD...', '...RrrD...', 'RRRrrrrDDD', '.Rrrrrrd..', '..Rrrrd...', '...Rrd....', '....d.....'],
  flytta: ['....uu....', '...uUuu...', '..uuUuuu..', '.u..Uu..u.', 'uuUUUUUUuu', 'uuuuuuuuuq', '.u..Uu..q.', '..uuUuuq..', '...uuuq...', '....uq....'],
  korg: ['...SSSS...', '..S....S..', '.S......S.', 'RRRRRRRRRR', 'rDrrDrrDrd', 'rrDrrDrrDd', '.rrDrrDrd.', '.DrrDrrDd.', '..dddddd..'],
};
export const IKON_NAMN = Object.keys(IKON);
const NAV = {
  lager: ['....llllllll......', '...lcccccccln.....', '..llllllllllnn....', '..lbbbbcccbbnn....', '..lbbbbcccbbnn....', '..lbbbbbbbbbnn....', '.llllllllllllllll.', '.lbbbcccbnlbbcccbn', '.lbbbcccbnlbbcccbn', '.lbbbbbbbnlbbbbbbn', '.lbbbbkkbnlbbbbkbn', '.nnnnnnnnNnnnnnnnN'],
  folk: ['......NNNN........', '.....NnnNNN...oo..', '.....NnfffN.oOoo..', '.....fkffkf.oOffo.', '.....ffffff.fkfkf.', '......fMMf..fffff.', '....gGwffwgg.FFF..', '...gGggwwgggrrRrr.', '...gGggggggrRrrrd.', '...ggHHHHggrrrrrd.', '...fgHyyHgfrrrrrd.', '....hHHHHhh.dddd..'],
  bygg: ['.....SSSSSSSs.....', '...SSWWWWsssstt...', '..Ssssssssssstt...', '..ttttsssttt.tt...', '......lbbn........', '......lbbn........', '......lbbn........', '......lbbn........', '......rRrd........', '......rRrd........', '......rRrd........', '......dddD........'],
  mal: ['......SSSS........', '...bbbSttSbbb.....', '...bWwwwwwwWn.....', '...bwGgwkkkwn.....', '...bwggwwwwwn..yy.', '...bwwwwwwwwn.yYyj', '...bwGgwkkkwnyYyj.', '...bwggwwwwyYyj...', '...bwwwwwwwNyj....', '...bwRrwkkwNN.....', '...bwrrwwwwwn.....', '...nnnnnnnnnn.....'],
  kop: ['......NNNNN.......', '.....N.....N......', '....N.......N.....', '...YYYYYYYYYYYj...', '...YyyyyyyyyyyJ...', '...YyyAAAAAayyJ...', '...YyAAwAaaazyJ...', '...YyyaaaazzyyJ...', '...YyyyaazzyyyJ...', '...YyyyyazyyyyJ...', '...yjjjjjjjjjjJ...', '....JJJJJJJJJJ....'],
};
export const NAV_NAMN = Object.keys(NAV);
// menyradens egna ikoner (18 × 12 + kontur), en per flik
export const navIkon = (namn) => karta('nav:' + namn, NAV[namn]);
export function ikon(namn) { return karta('i:' + namn, (IKON[namn] || IKON.hjalp).map((r) => r.replace(/ /g, '.'))); }

// en tom plats: i Hildas butik dammiga kartonger, en kvast och spindelväv; i den nya butiken en lastpall med
// inplastade kartonger som väntar på att packas upp
export function dammigt(w, n, steg = 0) {
  return cache(`damm:${w}:${n}:${steg}`, w, 20, (P) => {
    const r = rng(n * 97 + 3), ny = steg >= 2;
    if (ny) {
      const x0 = Math.round(w / 2) - 11;
      P.rect(x0, 16, 22, 3, WOOD[2]); P.hl(x0, 16, 22, WOOD[4]); for (const x of [x0 + 1, x0 + 10, x0 + 19]) P.rect(x, 18, 2, 1, WOOD[0]);
      for (let i = 0; i < 4; i++) { const bx = x0 + 1 + (i % 2) * 10 + (i > 1 ? 2 : 0), by = i > 1 ? 4 : 10; kartong(P, bx, by, 9, 6, { lapp: i > 1 }); }
      for (let y = 4; y < 16; y++) for (let x = x0 + 1; x < x0 + 22; x++) if ((x + y) % 5 === 0 && P.has(x, y)) P.px(x, y, 0xffffff, 0.35);
    } else {
      for (let i = 0; i < 3; i++) {
        const bw = 9 + Math.floor(r() * 6), bh = 6 + Math.floor(r() * 5), x = 2 + Math.floor(r() * (w - bw - 4)), y = 19 - bh;
        kartong(P, x, y, bw, bh, { ton: steg ? null : [0x5a4438, 0x7c6250, 0x9c8068, 0xb89c80, 0xd0b898], lapp: i === 1 });
      }
      if (n % 2) { P.vl(w - 8, 4, 15, WOOD[1]); P.rect(w - 10, 16, 5, 3, 0xd8a838); P.hl(w - 10, 18, 5, 0x9a6410); }
      if (steg === 0) { for (let i = 0; i < 8; i++) P.px(Math.floor(r() * w), 12 + Math.floor(r() * 8), 0xd8d0c0, 0.7); for (let i = 0; i < 5; i++) { P.px(1 + i, 6 + i, 0xe8e4dc, 0.6); if (i % 2) P.px(1, 6 + i * 2, 0xe8e4dc, 0.5); } }
    }
    P.outline(OUT, 0.5);
  });
}
// s4: en liten bild av en stil till listan i Bygg → Utseende, med en mörk ram. f = funktion som ritar i en 16 × 20-ruta
export function utseRuta(nyckel, w, h, rita) {
  let b = minne.get(nyckel);
  if (b) return b;
  b = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const g = b.getContext('2d');
  g.fillStyle = '#221a26'; g.fillRect(0, 0, w, h);
  rita(g);
  minne.set(nyckel, b);
  return b;
}

// ---------- r2-s2: inredningen (16 × 26, står på en ruta med foten i nedersta raden) ----------
// Ljuset uppifrån vänster: ljus kant till vänster och överst, mörk till höger och nertill.
export const DEKOR_H = 26;
export function dekor(x) {
  return cache('dekor:' + x, 16, DEKOR_H, (P) => {
    const b = DEKOR_H - 2;
    if (x === 'vaxt') {
      // monstera i en terrakottakruka: stora blad med ljus mittnerv
      const k = rampOf(0xd07048), g = [0x1e4a2e, 0x2e6e3a, 0x42964a, 0x6cbc58, 0xb0e07c];
      P.rect(4, b - 6, 8, 6, k[2]); P.vl(4, b - 6, 6, k[3]); P.vl(5, b - 5, 4, k[4]); P.vl(11, b - 6, 6, k[1]); P.hl(5, b - 1, 6, k[1]);
      P.rect(3, b - 8, 10, 2, k[3]); P.hl(3, b - 8, 10, k[4]); P.px(12, b - 7, k[1]); P.hl(4, b - 6, 8, k[0], 0.6);
      // en tät, rund krona av överlappande blad: mörkt i botten till höger, ljust upptill till vänster
      const blad = (cx, cy, m) => { P.hl(cx - 1, cy - 1, 3, g[m + 1]); P.hl(cx - 2, cy, 5, g[m]); P.hl(cx - 1, cy + 1, 3, g[m - 1]); P.px(cx - 1, cy, g[m + 1]); P.px(cx + 2, cy + 1, g[0]); };
      P.ellips(8, 9, 6, 7, g[1]); P.ellips(7, 8, 5, 6, g[2]);
      for (const [cx, cy, m] of [[11, 13, 1], [5, 14, 1], [8, 15, 1], [12, 9, 1], [3, 11, 2], [8, 11, 2], [11, 6, 2], [4, 7, 3], [7, 4, 3], [10, 3, 2], [7, 8, 3]]) blad(cx, cy, m);
      P.px(6, 3, g[4]); P.px(3, 6, g[4]); P.px(6, 7, g[4]); P.px(7, 10, g[3]);
    } else if (x === 'bank') {
      // parkbänk: tre varma ribbor i ryggen, sits i ljus och skugga, svängda järnben
      const w = WOOD, j = [0x33282e, 0x54464e, 0x867680];
      for (const y of [b - 16, b - 12]) { P.rect(0, y, 16, 3, w[2]); P.hl(0, y, 16, w[4]); P.hl(0, y + 2, 16, w[1]); }
      P.rect(0, b - 8, 16, 4, w[2]); P.hl(0, b - 8, 16, w[4]); P.hl(0, b - 6, 16, w[3]); P.hl(0, b - 5, 16, w[1]); for (let xx = 3; xx < 16; xx += 5) P.px(xx, b - 7, w[1]);
      for (const lx of [2, 12]) { P.vl(lx, b - 17, 10, j[2]); P.vl(lx + 1, b - 17, 10, j[1]); P.rect(lx, b - 4, 2, 4, j[1]); P.vl(lx, b - 4, 4, j[2]); P.hl(lx - 1, b - 1, 4, j[0]); }
    } else if (x === 'docka') {
      // skyltdocka på en mässingsfot: röd klänning med vita prickar, halsband och en bredbrättad hatt
      const r = rampOf(0xdc443a), hy = [0xc89470, 0xe8bf98, 0xfadcb8], m = rampOf(0xc4943c);
      P.rect(4, b - 2, 8, 2, m[2]); P.hl(4, b - 2, 8, m[4]); P.hl(4, b - 1, 8, m[1]); P.vl(8, b - 6, 4, m[3]);
      for (let yy = 0; yy < 11; yy++) { const ww = yy < 3 ? 6 : yy < 5 ? 5 : 5 + Math.floor((yy - 3) * 0.9), x0 = 8 - Math.floor(ww / 2); for (let xx = 0; xx < ww; xx++) P.px(x0 + xx, b - 16 + yy, xx === 0 ? r[3] : xx === ww - 1 ? r[1] : (xx + yy * 2) % 5 === 0 && yy > 4 ? 0xfff2e0 : r[2]); }
      P.hl(6, b - 12, 5, 0xffd84a); P.vl(4, b - 15, 5, hy[1]); P.vl(11, b - 15, 5, hy[0]);
      P.rect(7, b - 18, 2, 2, hy[0]); P.px(7, b - 16, 0xfffaea); P.px(8, b - 16, 0xfffaea);
      P.rect(6, b - 22, 4, 4, hy[1]); P.vl(6, b - 22, 4, hy[2]); P.vl(9, b - 22, 4, hy[0]);
      P.rect(3, b - 22, 10, 1, 0xf0c878); P.hl(3, b - 22, 5, 0xffe9a8); P.rect(5, b - 24, 6, 2, 0xf0c878); P.hl(5, b - 24, 4, 0xffe9a8); P.hl(5, b - 23, 6, r[2]);
    } else if (x === 'akvarium') {
      // akvarium på ett träskåp: glasruta med ljus kant uppe till vänster, sand, sjögräs och två fiskar
      const v = [0x1e5c94, 0x2e7cc0, 0x4aa0dc, 0x9adcf4], w = WOOD;
      P.rect(1, b - 9, 14, 9, w[2]); P.hl(1, b - 9, 14, w[4]); P.vl(1, b - 8, 8, w[3]); P.vl(14, b - 8, 8, w[1]); P.hl(1, b - 1, 14, w[0]); P.vl(8, b - 7, 6, w[1]); P.px(6, b - 5, 0xf0c878); P.px(10, b - 5, 0xf0c878);
      P.rect(0, b - 21, 16, 12, v[1]); P.rect(1, b - 19, 14, 4, v[2]); P.rect(1, b - 12, 14, 2, 0xe8cc8c); P.hl(1, b - 11, 14, 0xc49c5c);
      P.rect(0, b - 22, 16, 2, 0x54464e); P.hl(0, b - 22, 16, 0x867680); P.hl(0, b - 10, 16, 0x54464e); P.vl(0, b - 20, 10, 0x867680); P.vl(15, b - 20, 10, 0x33282e);
      P.vl(3, b - 17, 5, 0x42964a); P.px(2, b - 16, 0x6cbc58); P.px(4, b - 14, 0x6cbc58); P.vl(13, b - 15, 3, 0x42964a); P.px(12, b - 14, 0x6cbc58);
      P.rect(6, b - 18, 4, 2, 0xf08838); P.hl(6, b - 18, 3, 0xffc070); P.px(5, b - 18, 0xf08838); P.px(5, b - 16, 0xf08838); P.px(9, b - 18, 0x33282e);
      P.rect(8, b - 14, 3, 2, 0xf0d048); P.px(11, b - 15, 0xf0d048); P.px(11, b - 13, 0xf0d048); P.px(8, b - 14, 0x33282e);
      P.px(11, b - 18, 0xd8f4ff); P.px(12, b - 19, 0xd8f4ff); P.vl(1, b - 19, 3, v[3]); P.px(2, b - 19, v[3]);
    } else if (x === 'automat') {
      // tuggummiautomat: röd fot och lock, glaskula full av kulor, myntlucka i mässing
      const r = rampOf(0xdc443a), m = rampOf(0xc4943c), kulor = [0xf0d048, 0x4aa0dc, 0xf08838, 0x6cbc58, 0xf0f0e8, 0xe86c9c];
      P.rect(4, b - 2, 8, 2, r[1]); P.hl(4, b - 2, 8, r[3]); P.rect(6, b - 5, 4, 3, r[2]); P.vl(6, b - 5, 3, r[4]); P.vl(9, b - 5, 3, r[1]);
      P.rect(4, b - 11, 8, 6, r[2]); P.hl(4, b - 11, 8, r[4]); P.vl(4, b - 10, 5, r[3]); P.vl(11, b - 10, 5, r[1]); P.hl(4, b - 6, 8, r[1]);
      P.rect(6, b - 10, 4, 3, m[2]); P.hl(6, b - 10, 4, m[4]); P.px(9, b - 8, m[1]); P.hl(7, b - 9, 2, m[0]);
      P.ellips(8, b - 16, 6, 5, 0x9adcf4); P.ellips(8, b - 15, 5, 4, 0x6ab4dc);
      for (const [cx, cy, k] of [[4, 14, 0], [6, 13, 1], [8, 13, 2], [10, 13, 3], [12, 14, 5], [5, 16, 5], [7, 15, 4], [9, 15, 0], [11, 16, 1], [6, 17, 3], [10, 17, 2]]) { P.px(cx, b - cy, kulor[k]); P.px(cx, b - cy + 1, kulor[k]); P.px(cx + 1, b - cy, kulor[k]); }
      P.px(4, b - 19, 0xffffff); P.px(5, b - 20, 0xffffff); P.px(4, b - 18, 0xe8f8ff);
      P.rect(5, b - 23, 6, 2, r[2]); P.hl(5, b - 23, 6, r[4]); P.px(10, b - 22, r[1]); P.hl(7, b - 24, 2, r[3]);
    } else {
      // fontän i varm sandsten: bassäng med ornament, pelare och en liten skål överst (vattnet ritas i scen.js)
      const s = [0x7a6458, 0xa88e78, 0xcdb698, 0xe8d6b6, 0xfff4da], v = [0x2e7cc0, 0x4aa0dc, 0x9adcf4];
      P.rect(0, b - 6, 16, 6, s[2]); P.hl(0, b - 6, 16, s[4]); P.vl(0, b - 5, 5, s[3]); P.vl(15, b - 5, 5, s[1]); P.hl(0, b - 1, 16, s[0]); for (let xx = 2; xx < 15; xx += 4) { P.vl(xx, b - 3, 2, s[1]); P.vl(xx + 1, b - 3, 2, s[3]); }
      P.rect(1, b - 6, 14, 2, v[1]); P.hl(1, b - 6, 14, v[0]); P.px(3, b - 5, v[2]); P.px(4, b - 5, v[2]); P.px(11, b - 5, v[2]);
      P.rect(7, b - 14, 3, 8, s[2]); P.vl(7, b - 14, 8, s[4]); P.vl(9, b - 14, 8, s[1]); P.hl(6, b - 10, 5, s[3]);
      P.rect(3, b - 16, 10, 2, s[2]); P.hl(3, b - 16, 10, s[4]); P.hl(4, b - 14, 8, s[1]); P.hl(4, b - 16, 8, v[1]);
    }
    P.outline(OUT, 0.6);
  });
}
