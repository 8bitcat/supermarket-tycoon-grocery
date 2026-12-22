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
export const SLITEN = [0x241a18, 0x3e2e28, 0x5a463a, 0x76604e, 0x92806c];

// Bokstäverna i kartorna nedan → färg. Versal = ljusare ton av samma material.
const K = {
  r: 0xd8323a, R: 0xf47a6e, d: 0xa81a22, D: 0x6a0a10, y: 0xf8d838, Y: 0xfff2a0, j: 0xd89a1a, J: 0x9a6410,
  o: 0xe07a2e, O: 0xf8b060, b: 0xb07e50, B: 0x6e4628, l: 0xe2b880, n: 0x8e603a, N: 0x4a2e1c,
  g: 0x46a35a, G: 0x8ad07a, h: 0x1e6a34, H: 0x5ad07a, w: 0xf4f1ea, W: 0xc4c8d0, e: 0xe4dfd2,
  u: 0x3a7bd5, U: 0xa8cdf8, q: 0x2d3a8c, p: 0xe87aa8, P: 0xf8c0d4, v: 0x8e5bd1, V: 0xc8a8f0, x: 0x5a3a94,
  k: 0x2a2e36, s: 0x8e98a2, S: 0xbcc4cc, t: 0x646c76, c: 0xe8d8b0, C: 0xc8b080, m: 0xc85a50, M: 0xf0988a,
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
    ['..h..', '.rRr.', 'rRrrr', 'rrrrd', '.rdd.'],
    ['....y', '...yj', '.yyj.', 'yYyj.', '.jj..'],
    ['..g..', '.oOo.', 'oOooo', 'ooooj', '.ojj.'],
    ['.GgG.', 'GgHgG', 'gHgGg', 'hgGgh', '.hhh.'],
  ],
  brod: [
    ['.lll.', 'lbbbl', 'bbbbn', 'nnnnn'],
    ['....l', '...lb', '..lbn', '.lbn.', 'lbn..', 'bn...'],
    ['.lbl.', 'lbBbl', 'bBlBb', '.bnb.'],
  ],
  mejeri: [
    ['.ww.', 'wuuw', 'wUuw', 'wwwW', 'wuuW', 'wwWW'],
    ['....y', '..yYy', '.yYyy', 'yyjyj', 'jjjjj'],
    ['ppppp', 'wwwww', 'wwwwW', '.wwW.'],
  ],
  frys: [
    ['.ppp.', 'pPwPp', 'wwwww', 'uuuuu', 'quuuq'],
    ['rrrrr', 'rYyrr', 'ryYyr', 'rrrrd', 'ddddd'],
    ['.GG..', 'GgggG', 'gGgHg', 'ggggh', '.hhh.'],
  ],
  kott: [
    ['.mmm.', 'mMwMm', 'mmwmm', 'dmmmd', '.ddd.'],
    ['.r.r.', 'rRrRr', 'rrrrr', 'd.d.d'],
    ['..lb.', '.lbbb', 'lbbbn', '.wnn.', '..w..'],
  ],
  godis: [
    ['.pRp.', 'pRwRp', 'RwpwR', '.pRp.', '..W..', '..W..'],
    ['rrrrr', 'rBBBr', 'rBNBr', 'rrrrd'],
    ['.Vvv.', 'VvpVv', 'vYvpv', 'vvvvx', '.xxx.'],
  ],
  blommor: [
    ['.r.r.', 'rRrRr', '.rdr.', '..g..', '.hgh.'],
    ['.y.y.', 'yYoYy', '.yoy.', '..g..', '.hgh.'],
    ['.v.v.', 'vVvVv', '.vxv.', '..g..', '.hgh.'],
  ],
  kaffe: [
    ['.www.', 'wBBBw', 'wnnnww', 'wwwwW', '.WWW.'],
    ['...p.', '..pwp', '.pwwp', 'cwwwC', 'CCCCi'],
    ['.lll..', 'lbybbl', 'bylybn', '.nnnn.'],
  ],
  halsa: [
    ['.gg.', '.ww.', 'gGGg', 'gGgg', 'gggh', 'hhhh'],
    ['cccc.', 'cyCcj', 'cCyCj', 'cccCj', 'CCCj.'],
    ['..h..', '.gGh.', 'gGyGh', 'gyYgh', '.hhh.'],
  ],
  deli: [
    ['.mm..', 'mMwmm', 'mwMmd', 'mmmdd', '.ddd.'],
    ['.ss.', 'UhhU', 'UhGU', 'UhhU', 'sssS'],
    ['..yyy', '.yYyj', 'yYyjj', 'yyjjj', 'jjjj.'],
  ],
};
export const vara = (d, v) => karta(`v${d}${v % VAROR[d].length}`, VAROR[d][v % VAROR[d].length]);
export const varaRa = (d, v) => kartaRa(`v${d}${v % VAROR[d].length}`, VAROR[d][v % VAROR[d].length]);
// avdelningens färg (skyltbandet på hyllan, varorna i korgen och vagnen)
export const AVD_FARG = { frukt: 0xd8323a, brod: 0xc89a5a, mejeri: 0xf4f1ea, frys: 0x4ab8d8, kott: 0xc85a50, godis: 0xe87aa8, blommor: 0x8e5bd1, kaffe: 0x8e603a, halsa: 0x46a35a, deli: 0xf8d838 };
const TYP_FARG = { lador: GREEN, brodhylla: 0xb8562e, kyl: 0x1f5ab0, frysbox: 0x2a8ad0, disk: RED, burkar: 0xc84a8a, hinkar: 0x8e5bd1, bar: 0x6e4628, hylla: 0x2f8f6f, deli: 0xd89a1a };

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
const traPlan = (P, w, y, W) => { P.hl(1, y, w - 2, W[4]); P.hl(1, y + 1, w - 2, W[1]); P.hl(3, y + 2, w - 6, 0x1a1422, 0.3); };
function traStomme(P, w, W) {
  // ryggen: stående brädor i skugga
  for (let y = 1; y <= 22; y++) for (let x = 1; x <= w - 2; x++) {
    const br = Math.floor((x - 1) / 6);
    let c = mul(W[2], 0.74 + hash(br, 3, 5) * 0.14);
    if ((x - 1) % 6 === 5) c = W[0];
    P.px(x, y, mul(c, 0.96 + hash(x, y, 9) * 0.08));
  }
  P.hl(1, 1, w - 2, W[4]); P.hl(1, 2, w - 2, W[3]); P.hl(1, 3, w - 2, W[0], 0.45);
  traPlan(P, w, 12, W); traPlan(P, w, 21, W);
  for (const x of [1, w - 3]) { P.vl(x, 1, 26, W[3]); P.vl(x + 1, 1, 26, W[1]); }
  // benen, med mörker under nedersta planet
  P.rect(3, 23, w - 6, 2, 0x1a1422, 0.45);
  for (const x of [1, w - 4]) { P.rect(x, 23, 3, 4, W[2]); P.vl(x, 23, 4, W[3]); P.vl(x + 2, 23, 4, W[0]); }
}
// hyllkant i plåt med prisremsa
function stalPlan(P, w, y) {
  P.hl(1, y, w - 2, 0xeef2f6); P.hl(1, y + 1, w - 2, 0x4a5260);
  for (let x = 4; x < w - 7; x += 9) { const gul = hash(x, y, 3) > 0.5; P.rect(x, y + 1, 4, 1, gul ? 0xf8d838 : 0xf4f4f0); P.px(x + 1, y + 1, gul ? 0xc0202a : 0x3a3e48); }
  P.hl(3, y + 2, w - 6, 0x1a1422, 0.2);
}
function stalStomme(P, w) {
  // bakstycket: perforerad plåt
  for (let y = 1; y <= 22; y++) for (let x = 1; x <= w - 2; x++) {
    let c = mix(0xd4d8de, 0xb8bec6, (y - 1) / 22);
    if ((x - 1) % 4 === 2 && y % 4 === 0) c = 0x8a909a;
    P.px(x, y, c);
  }
  P.hl(1, 1, w - 2, 0xf4f6f8); P.hl(1, 2, w - 2, 0xd8dce2); P.hl(1, 3, w - 2, 0x9aa0aa);
  stalPlan(P, w, 12); stalPlan(P, w, 21);
  sockel(P, w);
  for (const x of [1, w - 3]) { P.vl(x, 1, 26, 0xc8ced6); P.vl(x + 1, 1, 26, 0x7a808c); }
}
function sockel(P, w) {
  P.rect(1, 23, w - 2, 4, 0x3a3e48); P.hl(1, 23, w - 2, 0x6a7280); P.hl(1, 26, w - 2, 0x1a1e24);
  for (let x = 4; x < w - 6; x += 8) P.hl(x, 25, 4, 0x2a2e36);
}
// avdelningens skyltband överst på hyllan (steg 3): färgat band med vita streck som text och en vit list under
function skyltband(P, w, col) {
  const r = rampOf(col);
  P.rect(1, 1, w - 2, 3, r[2]); P.hl(1, 1, w - 2, r[3]); P.hl(1, 3, w - 2, r[1]); P.hl(1, 4, w - 2, 0xf8f8f4);
  P.rect(3, 2, 2, 1, 0xf8d838);
  for (let x = 7, i = 0; x < w - 6; i++) { const l = 2 + Math.floor(hash(i, w, 7) * 4); if (x + l > w - 4) break; P.hl(x, 2, l, 0xf8f8f4); x += l + 2; }
}
// randig markis (frukten och diskarna)
function markis(P, w, col, y = 1) {
  const r = rampOf(col), v = rampOf(0xf4f1ea);
  for (let x = 1; x <= w - 2; x++) {
    const f = Math.floor((x - 1) / 4) % 2 ? v : r;
    P.px(x, y, f[3]); P.px(x, y + 1, f[2]); P.px(x, y + 2, f[2]);
    if ((x - 1) % 4 !== 0 && (x - 1) % 4 !== 3) P.px(x, y + 3, f[1]);
  }
}
// slitaget i Hildas butik: fläckar, flagor, en spricka och spindelväv i hörnet
function slit(P, w, rost) {
  for (let y = 1; y < 27; y++) for (let x = 1; x < w - 1; x++) {
    if (!P.has(x, y)) continue;
    const n = hash(x, y, 31);
    if (n > 0.955) P.px(x, y, rost ? 0x8a4a22 : 0x2a1c14, 0.45); else if (n < 0.03) P.px(x, y, 0xd8d0c0, 0.22);
  }
  for (let i = 0; i < 5; i++) { P.px(w - 3 - i, 1 + i, 0xe8e4dc, 0.7); if (i % 2) P.px(w - 3 - i, 1, 0xe8e4dc, 0.5); if (i < 3) P.px(w - 3, 2 + i * 2, 0xe8e4dc, 0.5); }
  for (let i = 0; i < 7; i++) P.px(5 + i + (i > 3 ? 1 : 0), 23 + Math.floor(i / 2), 0x1a1210, 0.5);
}
function kylskap(P, w, steg) {
  const r = rampOf(steg === 0 ? 0xcfc6a8 : steg === 1 ? 0xe8e2d0 : 0xe6ecf0), ny = steg >= 2;
  P.rect(1, 1, w - 2, 26, r[2]); P.hl(1, 1, w - 2, r[4]); P.vl(1, 2, 25, r[3]); P.vl(w - 2, 2, 25, r[1]); P.hl(1, 4, w - 2, r[1]);
  if (steg === 3) { P.rect(2, 2, w - 4, 2, 0xf8f8f4); for (let x = 4; x < w - 5; x += 7) { P.rect(x, 2, 3, 1, 0x1e2026); P.px(x + 1 + (x % 2), 3, 0x1e2026); } P.hl(1, 4, w - 2, 0x1f5ab0); }
  else if (steg === 2) P.hl(2, 3, w - 4, 0x4a82d8);
  // det kalla skåpet
  for (let y = 5; y <= 22; y++) for (let x = 3; x <= w - 4; x++) {
    let c = mix(0xeaf4fa, 0xc4d6e6, (y - 5) / 17);
    if (!ny) c = mix(c, 0xb0ac98, steg === 0 ? 0.4 : 0.2);
    P.px(x, y, c);
  }
  P.hl(3, 5, w - 6, steg === 3 ? 0xffffff : 0x7a94ac);
  for (const y of [12, 21]) {
    P.hl(3, y, w - 6, 0xf4f8fb); P.hl(3, y + 1, w - 6, 0x8aa0b4);
    if (ny) for (let x = 5; x < w - 8; x += 9) { P.rect(x, y + 1, 4, 1, 0xf8d838); P.px(x + 1, y + 1, 0xc0202a); }
  }
  // gallret nertill
  P.rect(2, 23, w - 4, 4, ny ? 0x3a3e48 : r[1]); P.hl(2, 23, w - 4, ny ? 0x6a7280 : r[2]);
  for (let x = 4; x < w - 4; x += 2) P.vl(x, 24, 2, ny ? 0x1a1e24 : r[0]);
}
function frysbox(P, w, steg) {
  const r = rampOf(steg === 0 ? 0xcfc6a8 : steg === 1 ? 0xe8e2d0 : 0xf0f3f6);
  P.rect(1, 5, w - 2, 22, r[2]); P.hl(1, 5, w - 2, r[4]); P.hl(1, 6, w - 2, r[3]); P.vl(1, 6, 21, r[3]); P.vl(w - 2, 6, 21, r[1]);
  for (let y = 8; y <= 20; y++) for (let x = 3; x <= w - 4; x++) {
    let c = mix(0xdff0fa, 0xa8cfe8, (y - 8) / 12);
    if (steg < 2) c = mix(c, 0xa8a898, 0.25);
    if (hash(x, y, 41) > 0.9) c = 0xffffff;
    P.px(x, y, c);
  }
  P.hl(3, 8, w - 6, 0x5a86a8); P.hl(3, 9, w - 6, 0x8ab4d0, 0.6); P.vl(3, 8, 13, 0x7aa4c0);
  P.hl(1, 21, w - 2, r[3]); P.hl(1, 26, w - 2, r[1]);
  if (steg >= 2) {
    P.rect(1, 23, w - 2, 2, 0x1f5ab0); P.hl(1, 23, w - 2, 0x4a82d8);
    for (let x = 4; x < w - 4; x += steg === 3 ? 5 : 9) P.px(x, 24, 0xffffff);
    if (steg === 3) { const m = Math.round(w / 2); P.px(m, 22, 0xa8e4f0); P.hl(m - 1, 23, 3, 0xffffff); P.px(m, 25, 0xa8e4f0); }
  } else P.rect(1, 23, w - 2, 1, steg ? 0x8ab0c8 : 0x8a5a3a);
}
function disk(P, w, steg, col) {
  const W = steg === 0 ? SLITEN : OAK, r = rampOf(col), ny = steg >= 2;
  // montern med vita brickor
  for (let y = 1; y <= 22; y++) for (let x = 1; x <= w - 2; x++) P.px(x, y, mix(ny ? 0xf0f2f4 : 0xe6dfd0, ny ? 0xcfd6de : 0xc0b8a4, (y - 1) / 22));
  if (steg >= 1) markis(P, w, col); else { P.hl(1, 1, w - 2, W[4]); P.rect(1, 2, w - 2, 2, W[2]); P.hl(1, 4, w - 2, W[0]); }
  for (const y of [12, 21]) { P.hl(1, y, w - 2, 0xfbfbf8); P.hl(1, y + 1, w - 2, ny ? 0x9aa0aa : W[2]); P.hl(3, y + 2, w - 6, 0x1a1422, 0.18); }
  for (const x of [1, w - 3]) { P.vl(x, 5, 18, ny ? 0xc8ced6 : W[3]); P.vl(x + 1, 5, 18, ny ? 0x7a808c : W[1]); }
  // diskens front
  for (let y = 23; y <= 26; y++) for (let x = 1; x <= w - 2; x++) {
    let c = ny ? r[2] : W[2];
    if (steg === 3 && ((x >> 2) + y) % 2) c = mix(col, 0xffffff, 0.2);
    if (!ny && (x - 1) % 5 === 4) c = W[1];
    P.px(x, y, y === 23 ? (ny ? r[3] : W[3]) : y === 26 ? (ny ? r[0] : W[0]) : c);
  }
  if (ny) P.hl(1, 22, w - 2, STEEL[4]);
}
function bar(P, w, steg) {
  const W = steg === 0 ? SLITEN : steg === 1 ? OAK : WALNUT, ny = steg >= 2;
  for (let y = 1; y <= 22; y++) for (let x = 1; x <= w - 2; x++) {
    let c = mul(W[1], 0.9 + hash(Math.floor(x / 5), 2, 6) * 0.18);
    if (x % 5 === 0) c = W[0];
    P.px(x, y, c);
  }
  P.hl(1, 1, w - 2, W[3]);
  if (ny) {
    // griffeltavlan med menyn
    P.rect(2, 1, w - 4, 4, 0x1e2622); P.hl(2, 1, w - 4, 0x3a4640);
    for (let x = 4, i = 0; x < w - 8; i++) { const l = 3 + Math.floor(hash(i, 5, 9) * 4); P.hl(x, 2 + (i % 2), Math.min(l, w - 6 - x), i % 3 === 2 ? 0xf8d838 : 0xf4f1ea); x += l + 2; }
  }
  traPlan(P, w, 12, W);
  // bänkskivan och fronten med ribbor
  P.hl(1, 21, w - 2, ny ? STEEL[4] : W[4]); P.hl(1, 22, w - 2, steg === 3 ? GREEN : ny ? STEEL[2] : W[2]);
  for (let y = 23; y <= 26; y++) for (let x = 1; x <= w - 2; x++) P.px(x, y, (x - 1) % 3 === 2 ? W[0] : y === 23 ? W[3] : y === 26 ? W[0] : W[2]);
  // kaffemaskinen (eller Hildas gamla kopparkanna)
  const mx = w - 13;
  if (ny) {
    P.rect(mx, 12, 10, 9, 0x2a2e36); P.hl(mx, 12, 10, 0x5a5e68); P.vl(mx + 9, 13, 8, 0x14181e);
    P.rect(mx + 2, 14, 6, 2, 0x4a82d8); P.hl(mx + 2, 14, 6, 0x8ab8f0);
    P.rect(mx + 2, 17, 2, 2, 0x8e98a2); P.rect(mx + 6, 17, 2, 2, 0x8e98a2); P.rect(mx + 4, 19, 3, 2, 0xf4f1ea); P.px(mx + 6, 20, 0xc4c8d0);
  } else {
    const k = rampOf(0xb08a3a);
    P.rect(mx + 2, 14, 6, 7, k[2]); P.vl(mx + 2, 14, 7, k[3]); P.vl(mx + 7, 14, 7, k[1]); P.hl(mx + 3, 13, 4, k[3]); P.px(mx + 5, 12, k[1]); P.px(mx + 1, 15, k[2]); P.px(mx, 16, k[1]); P.px(mx + 8, 16, k[1]); P.px(mx + 8, 17, k[1]);
  }
}
function hinkar(P, w, steg) {
  const ny = steg >= 2, W = steg === 0 ? SLITEN : OAK, hink = rampOf(ny ? 0x8e98a2 : 0xb8623e);
  // ryggen: spaljé
  for (let y = 1; y <= 11; y++) for (let x = 1; x <= w - 2; x++) P.px(x, y, (x + y) % 4 === 0 || (x - y + 40) % 4 === 0 ? (ny ? 0x3a5a44 : W[2]) : ny ? 0x1e3226 : W[0]);
  P.hl(1, 1, w - 2, ny ? 0x5a8a64 : W[3]);
  if (steg === 3) skyltband(P, w, TYP_FARG.hinkar);
  const rad = (y, h) => {
    P.rect(1, y, w - 2, h, hink[1]);
    for (let x = 2; x < w - 2; x += 7) { const bw = Math.min(6, w - 2 - x); P.rect(x, y, bw, h, hink[2]); P.hl(x, y, bw, hink[4]); P.vl(x, y + 1, h - 1, hink[3]); P.vl(x + bw - 1, y + 1, h - 1, hink[1]); P.hl(x + 1, y + h - 1, bw - 1, hink[1]); }
  };
  rad(12, 4);
  P.hl(1, 16, w - 2, ny ? 0x3a3e48 : W[3]); P.rect(1, 17, w - 2, 4, ny ? 0x24282e : W[0]);
  rad(21, 5);
  P.hl(1, 26, w - 2, ny ? 0x1a1e24 : W[0]);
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
      if (steg === 3) {
        // torgståndet: mörk fond, grönvit markis, trälådor med griffeltavlor och en grön list över sockeln
        for (let y = 1; y <= 22; y++) for (let x = 1; x <= w - 2; x++) P.px(x, y, mix(0x1e3a28, 0x16281e, (y - 1) / 22));
        markis(P, w, GREEN);
        for (const y of [12, 21]) {
          P.hl(1, y, w - 2, WOOD[4]); P.hl(1, y + 1, w - 2, WOOD[2]);
          for (let x = 1; x <= w - 2; x += 5) P.px(x, y + 1, WOOD[0]);
          for (let x = 6; x < w - 10; x += 14) { P.rect(x, y, 6, 2, 0x1e2622); P.hl(x + 1, y, 3, 0xf4f1ea); P.px(x + 4, y + 1, 0xf4f1ea); }
        }
        P.hl(1, 23, w - 2, GREEN_HI); P.hl(1, 24, w - 2, GREEN);
        for (let x = 1; x <= w - 2; x++) { P.px(x, 25, (x - 1) % 4 === 3 ? WALNUT[0] : WALNUT[2]); P.px(x, 26, (x - 1) % 4 === 3 ? WALNUT[0] : WALNUT[1]); }
        for (const x of [1, w - 2]) P.vl(x, 5, 18, STEEL[3]);
      } else if (ny) {
        stalStomme(P, w);
        for (const y of [12, 21]) { P.hl(1, y, w - 2, GREEN_HI); P.hl(1, y + 1, w - 2, GREEN); }
      } else {
        traStomme(P, w, W);
        for (const y of [12, 21]) for (let x = 1; x <= w - 2; x += 5) P.px(x, y + 1, W[0]);
        if (steg === 1) { P.hl(1, 1, w - 2, GREEN_HI); P.hl(1, 2, w - 2, GREEN); }
      }
    } else if (typ === 'brodhylla') {
      const B = steg === 0 ? SLITEN : steg === 1 ? OAK : WOOD;
      traStomme(P, w, B);
      if (ny) for (const y of [12, 21]) for (let x = 1; x <= w - 2; x++) { P.px(x, y, x % 2 ? B[4] : B[3]); P.px(x, y + 1, x % 2 ? B[1] : B[2]); }
      if (steg === 3) { const r = rampOf(col); P.rect(1, 1, w - 2, 3, r[2]); P.hl(1, 1, w - 2, r[3]); for (let x = 1; x <= w - 2; x++) P.px(x, 4, x % 4 < 2 ? 0xf4e6c8 : r[1]); for (let x = 4; x < w - 6; x += 8) P.hl(x, 2, 4, 0xf4e6c8); }
      else if (steg === 1) { P.hl(1, 1, w - 2, mix(col, 0xffffff, 0.3)); P.hl(1, 2, w - 2, col); }
    } else {
      // burkar (godis) och hylla (hälsokost)
      if (ny) stalStomme(P, w); else traStomme(P, w, W);
      if (steg === 3) skyltband(P, w, col);
      else if (steg >= 1) { P.hl(1, 1, w - 2, mix(col, 0xffffff, 0.3)); P.hl(1, 2, w - 2, col); }
      if (typ === 'burkar' && ny) for (const y of [13, 22]) for (let x = 2; x < w - 2; x++) if (hash(x, y, 11) > 0.35) P.px(x, y, PACKS[Math.floor(hash(x, y, 12) * 8)]);
    }
    if (steg === 0) slit(P, w, typ === 'kyl' || typ === 'frysbox');
    P.outline(OUT, 0.5);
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
    const him = [[0x7ec8f0, 0xb8e4f8], [0xe8843a, 0xf8c890], [0x1e2a5a, 0x34467e]][fas], mark = sno ? [0xf4f6fa, 0xe8dcd0, 0xa8b4cc][fas] : [0x7ac06a, 0x5a9a4a, 0x1e4a34][fas];
    const kam = steg === 0 ? SLITEN : steg === 1 ? OAK : [STEEL[0], STEEL[1], STEEL[3], STEEL[4], 0xffffff];
    P.rect(1, 1, 24, 14, kam[2]); P.hl(1, 1, 24, kam[4]); P.vl(1, 2, 13, kam[3]); P.vl(24, 2, 13, kam[1]); P.hl(1, 14, 24, kam[1]);
    for (let y = 3; y < 9; y++) for (let x = 3; x < 23; x++) P.px(x, y, y < 7 ? him[0] : him[1]);
    P.rect(3, 9, 20, 4, mark);
    if (sno) for (let x = 4; x < 23; x += 4) P.px(x, 12, fas === 2 ? 0x7a8aac : 0xc4c8d0);
    if (fas === 1) { P.rect(18, 6, 4, 2, 0xfff2a0); P.rect(19, 5, 2, 1, 0xfff2a0); }
    if (fas === 2) { P.px(6, 4, 0xffffff); P.px(10, 5, 0xfff2a0); P.px(20, 4, 0xffffff); }
    const hus = fas === 2 ? [0x6a2a2e, 0x3a1a22, 0x7a6a4a, 0x2a3450] : [0xd8563e, 0x9a3028, 0xf0dca0, 0x4a6a8a];
    P.rect(5, 7, 6, 4, hus[0]); P.hl(5, 6, 6, hus[1]); P.rect(15, 6, 6, 5, hus[2]); P.hl(15, 5, 6, hus[3]);
    if (sno) { const s = fas === 2 ? 0xa8b4cc : 0xffffff; P.hl(5, 6, 6, s); P.hl(15, 5, 6, s); }
    if (fas === 2) { P.px(7, 8, 0xf8d838); P.px(17, 7, 0xf8d838); P.px(19, 8, 0xf8d838); }
    P.vl(12, 3, 10, kam[3]); P.vl(13, 3, 10, kam[1]); P.hl(3, 8, 20, kam[2]);
    if (steg === 0) { for (let y = 3; y < 13; y++) for (let x = 3; x < 23; x++) if (hash(x, y, 55) > 0.72) P.px(x, y, 0x8a8468, 0.3); P.line(4, 4, 8, 7, 0xe8e4dc, 0.6); }
    else P.glare(3, 3, 20, 10, 0.25, 14);
    P.outline(OUT, 0.5);
  });
}
export function lagerdorr(steg = 3) {
  return cache('lagerdorr:' + steg, 24, 28, (P) => {
    if (steg >= 2) {
      // grå ståldörr med ruta, sparkplåt och gul varningsrand
      P.rect(1, 1, 22, 27, 0x3a3e48); P.rect(3, 3, 18, 25, STEEL[2]); P.vl(3, 3, 25, STEEL[3]); P.vl(20, 3, 25, STEEL[1]); P.hl(3, 3, 18, STEEL[4]);
      P.vl(12, 3, 25, STEEL[0]); P.vl(11, 3, 25, STEEL[3]);
      for (const x of [5, 14]) { P.rect(x, 6, 5, 6, 0x2a3a4a); P.hl(x, 6, 5, 0x8ab0c8); P.px(x + 1, 8, 0xcfe8f8); }
      P.rect(3, 22, 18, 4, STEEL[1]); P.hl(3, 22, 18, STEEL[3]);
      if (steg === 3) for (let x = 3; x < 21; x++) P.px(x, 20, (x >> 1) % 2 ? 0xf8d838 : 0x1e2026);
      P.px(9, 15, 0x1e2026); P.px(14, 15, 0x1e2026);
    } else {
      const W = steg === 0 ? SLITEN : OAK;
      P.rect(1, 1, 22, 27, W[0]); P.rect(3, 3, 18, 25, W[2]); P.hl(3, 3, 18, W[4]); P.vl(3, 4, 24, W[3]); P.vl(20, 4, 24, W[1]);
      for (let x = 7; x < 20; x += 4) P.vl(x, 4, 24, W[1]);
      P.hl(3, 10, 18, W[1]); P.hl(3, 21, 18, W[1]); P.rect(17, 14, 2, 3, steg ? 0xf8d838 : 0x8a7a4a);
      if (steg === 0) { P.line(5, 22, 9, 26, W[0]); P.px(15, 6, W[0]); }
    }
    // kartonger framför dörren
    P.sbox(1, 20, 9, 8, 0xc09a68); P.vl(5, 20, 3, 0xe8d8b0); P.sbox(3, 15, 6, 5, 0xb08a58);
    P.outline(OUT, 0.5);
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
    const W = steg === 0 ? SLITEN : steg === 1 ? OAK : [STEEL[0], STEEL[1], STEEL[2], STEEL[3], STEEL[4]];
    P.rect(1, 1, 22, 14, W[2]); P.hl(1, 1, 22, W[4]); P.vl(22, 2, 13, W[1]); P.hl(1, 14, 22, W[1]);
    for (let y = 2; y < 14; y++) for (let x = 2; x < 22; x++) P.px(x, y, mul(steg === 0 ? 0x8a6a48 : 0xc8985a, 0.92 + hash(x, y, 61) * 0.14));
    const lapp = (x, y, w, h, c) => { P.rect(x, y, w, h, c); P.hl(x, y, w, mix(c, 0xffffff, 0.5)); P.hl(x + 1, y + h, w - 1, 0x1a1422, 0.3); for (let j = 2; j < h - 1; j += 2) P.hl(x + 1, y + j, w - 2 - (j % 3), mul(c, 0.72)); };
    lapp(3, 3, 7, 5, steg === 0 ? 0xd8d0b0 : 0xf4f1ea); lapp(12, 2, 8, 5, steg === 0 ? 0xc8a8a0 : 0xf8c0d4); lapp(5, 9, 7, 4, steg === 0 ? 0xa8b4b8 : 0xa8cdf8); lapp(14, 8, 6, 5, steg === 0 ? 0xd0c080 : 0xfff2a0);
    P.px(6, 3, RED); P.px(16, 2, 0x3a7bd5); P.px(8, 9, 0x46a35a); P.px(17, 8, RED);
    P.outline(OUT, 0.5);
  });
}
export function klocka(steg = 3) {
  return cache('klocka:' + steg, 15, 15, (P) => {
    const ram = steg === 0 ? SLITEN[2] : steg === 1 ? OAK[2] : steg === 2 ? STEEL[1] : 0x2a2e36, r = rampOf(ram);
    P.ellips(7, 7, 6, 6, r[2]); for (let i = 0; i < 4; i++) P.px(3 + i, 2 + (i < 2 ? 1 - i : 0), r[3]);
    P.ellips(7, 7, 4, 4, steg === 0 ? 0xe0d8c0 : 0xf8f8f4); P.px(5, 4, 0xffffff);
    P.px(7, 3, 0x2a2e36); P.px(11, 7, 0x2a2e36); P.px(7, 11, 0x2a2e36); P.px(3, 7, 0x2a2e36);
    P.outline(OUT, 0.6);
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
    if (steg >= 2) {
      P.rect(0, 0, 10, 14, STEEL[2]); P.hl(0, 0, 10, STEEL[4]); P.vl(9, 1, 13, STEEL[1]);
      for (let y = 1; y < 13; y++) for (let x = 1; x < 9; x++) P.px(x, y, mix(0xa8dcf4, 0x6aa8d4, y / 13));
      P.glare(1, 1, 8, 12, 0.35, 9); P.rect(4, 6, 2, 1, GREEN_HI);
    } else {
      const W = steg === 0 ? SLITEN : OAK;
      P.rect(0, 0, 10, 14, W[2]); P.hl(0, 0, 10, W[4]); P.vl(9, 1, 13, W[1]); P.vl(0, 1, 13, W[3]);
      for (let y = 2; y < 8; y++) for (let x = 2; x < 8; x++) P.px(x, y, steg ? mix(0xa8dcf4, 0x7ab4d8, y / 8) : 0x8aa0a4);
      P.vl(5, 2, 6, W[2]); P.rect(2, 9, 6, 3, W[1]); P.hl(2, 9, 6, W[3]); P.px(7, 8, steg ? 0xf8d838 : 0x8a7a4a);
    }
  });
}
// dörrmattan i en öppning i fasaden
export function matta(w, steg = 3, butik = 0) {
  return cache(`matta:${w}:${steg}:${butik}`, w, 6, (P) => {
    const a = accent(butik);
    for (let y = 0; y < 6; y++) for (let x = 0; x < w; x++) {
      let c = steg >= 2 ? (x % 3 === 0 ? 0x2a2e36 : 0x3a3e48) : steg === 1 ? mul(a, 0.7 + (x + y) % 2 * 0.12) : (hash(x, y, 71) > 0.3 ? 0x6a4a3a : 0x4a3428);
      if (steg >= 2 && (x === 0 || x === w - 1 || y === 0)) c = mul(a, 0.6);
      P.px(x, y, c);
    }
    if (steg >= 2) P.hl(0, 0, w, a);
  });
}
// öppningen i fasaden (trottoaren utanför syns i dörrhålet)
export function oppning(w, steg = 3) {
  return cache(`oppning:${w}:${steg}`, w, 17, (P) => {
    for (let y = 0; y < 17; y++) for (let x = 0; x < w; x++) { let c = mix(0xb8b4aa, 0xd8d4c8, y / 17); if ((x + (y >> 2) * 3) % 7 === 0 || y % 6 === 5) c = mul(c, 0.9); P.px(x, y, mul(c, 0.97 + hash(x, y, 77) * 0.06)); }
    P.vl(0, 0, 17, steg >= 2 ? STEEL[1] : 0x3a2e28); P.vl(w - 1, 0, 17, steg >= 2 ? STEEL[1] : 0x3a2e28); P.hl(0, 0, w, 0x1a1422, 0.5);
  });
}

// ---------- kassorna ----------
// kassabanan (16 × 34): disken står lodrätt med rullband uppifrån, skanner, kassaapparat längst ner och nummerlampa
// på stolpe. s4: stil = retro eller krom (köpt utseende), annars butikens egen kassa för steget.
export function kassaBana(oppen, sjalv, stil = null, steg = 3, butik = 0) {
  return cache(`bana:${oppen}:${sjalv}:${stil}:${steg}:${butik}`, 16, 34, (P) => {
    const acc = sjalv ? 0x1f6ab8 : stil === 'retro' ? 0xd8323a : stil === 'krom' ? 0x8e98a2 : accent(butik), a = rampOf(acc);
    const tra = steg < 2 && !stil && !sjalv, W = steg === 0 ? SLITEN : OAK;
    // bänkens ovansida
    const top = stil === 'retro' ? rampOf(0xf0e4c8) : tra ? [W[0], W[1], steg ? 0xe8e0cc : W[2], steg ? 0xf4eee0 : W[3], steg ? 0xffffff : W[4]] : [STEEL[0], 0x9aa0aa, 0xd8dce2, 0xf4f6f8, 0xffffff];
    P.rect(1, 1, 14, 29, top[2]); P.hl(1, 1, 14, top[3]); P.vl(1, 2, 28, top[3]); P.vl(14, 2, 28, top[1]);
    if (tra && steg === 0) for (let y = 2; y < 30; y++) for (let x = 2; x < 14; x++) P.px(x, y, (x - 2) % 4 === 3 ? W[1] : mul(W[2], 0.92 + hash(x >> 2, y >> 3, 81) * 0.2));
    if (tra && steg === 0) {
      // Hildas disk: en sliten gummimatta och en gammal kassaapparat i mässing med prisflagga
      for (let y = 3; y < 19; y++) for (let x = 3; x < 9; x++) P.px(x, y, (x + y) % 2 ? 0x3a4238 : 0x2e342c);
      P.hl(3, 3, 6, 0x5a6254); P.px(5, 9, W[2]); P.px(6, 10, W[2]); P.px(4, 15, W[2]);
      const k = rampOf(0xa88438);
      P.rect(4, 21, 10, 8, k[2]); P.hl(4, 21, 10, k[4]); P.vl(4, 22, 7, k[3]); P.vl(13, 22, 7, k[1]); P.hl(4, 28, 10, k[0]);
      P.rect(6, 22, 6, 2, 0x2a2420); P.px(7, 22, oppen ? 0xf4f1ea : 0x5a5248); P.px(9, 22, oppen ? 0xf4f1ea : 0x5a5248);
      for (let x = 5; x < 13; x += 2) { P.px(x, 25, 0xf4ead0); P.px(x, 27, 0xf4ead0); }
      P.vl(12, 2, 6, W[1]); P.rect(10, 1, 5, 3, oppen ? 0xe8dcc0 : 0x6a6258); P.px(12, 2, 0x2a2420);
    } else {
      // rullbandet med avskiljare, skannerglaset och kassaapparaten med skärm
      P.rect(3, 2, 6, 18, 0x2a2a30); P.hl(3, 2, 6, 0x4a4a52); P.vl(8, 3, 17, 0x18181c);
      for (let y = 4; y < 20; y += 3) P.hl(4, y, 4, 0x3e3e48);
      P.vl(2, 2, 18, top === STEEL ? STEEL[4] : top[4]); P.vl(9, 2, 18, STEEL[2]);
      if (steg >= 2 || stil || sjalv) { P.rect(3, 20, 6, 3, 0x1a1e24); P.rect(4, 21, 4, 1, 0x3a4652); P.px(6, 21, 0xff3a3a); P.hl(3, 20, 6, 0x8ab0c8, 0.5); }
      else P.rect(3, 20, 6, 2, STEEL[2]);
      const m = sjalv ? [0x1f5ab0, 0x4a82d8] : steg === 1 && !stil ? [0xc8b890, 0xe8dcc0] : [0x2a2e36, 0x5a5e68];
      P.rect(9, 21, 5, 6, m[0]); P.hl(9, 21, 5, m[1]); P.vl(13, 22, 5, mul(m[0], 0.6));
      P.rect(10, 22, 3, 3, oppen ? (sjalv ? 0xa8cdf8 : 0x1a3a2a) : 0x14181e); if (oppen) P.px(11, 23, sjalv ? 0xffffff : 0x6ad0a0);
      P.rect(9, 28, 5, 1, 0x3a3e48); P.px(10, 28, 0xb8bec8); P.px(12, 28, 0xb8bec8);
      P.rect(4, 25, 3, 4, 0x2a2e36); P.hl(4, 25, 3, 0x6ad0a0); P.px(5, 27, 0x5a6270);
      // nummerlampan på stolpen
      P.vl(12, 6, 4, STEEL[2]); P.rect(10, 1, 5, 5, 0x1a1e24); P.rect(11, 2, 3, 3, oppen ? (steg >= 2 || stil ? 0x2aba5a : 0xf8d838) : 0x6a1a1a); if (oppen) P.px(12, 3, 0xffffff);
    }
    if (stil === 'retro') for (let y = 4; y < 30; y += 5) P.rect(13, y, 1, 2, 0xd8323a);
    if (stil === 'krom') for (let y = 3; y < 30; y += 4) P.px(13, y, 0xffffff);
    // fronten mot kunden: butikens färg (eller trä), ljus överkant och mörk fot
    for (let y = 30; y <= 32; y++) for (let x = 1; x <= 14; x++) {
      let c = tra && steg === 0 ? W[y - 29] && W[2] : mix(acc, mul(acc, 0.55), (y - 30) / 3);
      if (y === 30) c = tra && steg === 0 ? W[3] : a[3]; if (x === 14) c = mul(c, 0.7);
      P.px(x, y, c);
    }
    if (!(tra && steg === 0) && (steg === 3 || stil)) P.rect(3, 31, 5, 1, 0xf4f1ea);
    P.hl(1, 33, 14, 0x1a1e24);
    P.outline(OUT, 0.5);
  });
}
export function stangtSkylt() { return karta('stangt', ['wwwwwww', 'wrrrrrw', 'wwwwwww', '...S...', '...S...']); }
// s4: kampanjskyltens stilar (CSS-färger, scen.js ritar skylten): bas, överkant, text, ram innanför kanten
export const SKYLT_STIL = {
  null: { bas: '#e0303a', ljus: '#f47a6e', text: '#ffffff', ram: null },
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
export function byggplats(w) {
  return cacheK(`bygg:${w}`, w, (P) => {
    // ställning i stål, lådor, en kon och en gulsvart avspärrning
    for (const x of [3, w - 5]) { P.vl(x, 4, 19, STEEL[3]); P.vl(x + 1, 4, 19, STEEL[1]); }
    P.hl(3, 4, w - 6, STEEL[4]); P.hl(3, 5, w - 6, STEEL[1]); P.hl(3, 13, w - 6, STEEL[2]);
    P.sbox(8, 15, 10, 7, 0xc09a68); P.vl(13, 15, 2, 0xe8d8b0); P.sbox(w - 17, 17, 9, 5, 0xbcc4cc);
    const x = Math.round(w / 2) - 3; P.rect(x + 1, 13, 3, 3, 0xe07a2e); P.rect(x, 16, 5, 6, 0xe07a2e); P.vl(x, 16, 6, 0xf8b060); P.hl(x, 18, 5, 0xf4f1ea); P.hl(x - 1, 22, 7, 0xa84a12);
    for (let xx = 1; xx < w - 1; xx++) for (let y = 23; y < 27; y++) P.px(xx, y, Math.floor((xx + y) / 3) % 2 ? 0xf8d838 : 0x1e2026);
    P.hl(1, 23, w - 2, 0xfff2a0, 0.6);
    P.outline(OUT, 0.5);
    P.shadow(w / 2, 28, w / 2 - 1, 2, 0.3);
  });
}
export function lastbil() {
  return cache('lastbil', 36, 22, (Q) => {
    const P = { rect: (x, y, w, h, c) => Q.rect(x + 1, y + 1, w, h, c), px: (x, y, c) => Q.px(x + 1, y + 1, c), ellips: (x, y, a, b, c) => Q.ellips(x + 1, y + 1, a, b, c) };
    P.rect(0, 2, 22, 13, 0xf4f1ea); P.rect(0, 2, 22, 1, 0xffffff); P.rect(21, 3, 1, 12, 0xc4c8d0); P.rect(2, 6, 18, 4, GREEN); P.rect(2, 6, 18, 1, GREEN_HI);
    P.rect(22, 6, 10, 9, RED); P.rect(23, 7, 6, 4, 0xa8dcf4); P.rect(22, 6, 10, 1, 0xf47a6e); P.rect(31, 7, 1, 8, RED_DK);
    P.rect(0, 14, 33, 2, 0x3a3e48);
    for (const x of [5, 25]) { P.ellips(x, 16, 3, 3, 0x1e2026); P.px(x, 16, 0x8e98a2); }
    Q.outline(OUT, 0.6);
  });
}
export function lada(farg = 0xc09a68) {
  return cache(`lada:${farg}`, 12, 11, (P) => { P.sbox(1, 1, 10, 9, farg); P.rect(5, 1, 2, 3, 0xe8d8b0); P.hl(2, 5, 8, mul(farg, 0.8)); P.outline(OUT, 0.6); });
}
// a7: leveranslådan i stort när den packas upp: lådan (24 × 15) och locket med rosett (26 × 9) var för sig
export function storLada() {
  return cache('storlada', 26, 17, (P) => {
    P.sbox(1, 1, 24, 15, 0xc09a68); P.rect(1, 1, 24, 2, 0x6e4a28); P.hl(1, 3, 24, 0x8e6a40);
    for (const y of [8, 13]) { P.hl(2, y, 22, 0xa07c4c); P.hl(2, y - 1, 22, 0xd8b888); }
    P.rect(11, 1, 4, 15, RED); P.vl(11, 1, 15, 0xf47a6e); P.vl(14, 1, 15, RED_DK);
    P.outline(OUT, 0.6);
  });
}
export function storLock() {
  return cache('storlock', 28, 11, (P) => {
    P.sbox(1, 5, 26, 5, 0xc09a68);
    P.rect(12, 5, 4, 5, RED); P.vl(12, 5, 5, 0xf47a6e); P.vl(15, 5, 5, RED_DK);
    P.rect(8, 2, 4, 3, RED); P.rect(16, 2, 4, 3, RED); P.hl(8, 2, 4, 0xf47a6e); P.hl(16, 2, 4, 0xf47a6e);
    P.rect(12, 3, 4, 2, RED_DK); P.px(9, 3, RED_DK); P.px(18, 3, RED_DK);
    P.outline(OUT, 0.6);
  });
}
export function gavolada() {
  return cache('gavolada', 14, 13, (P) => { P.sbox(1, 3, 12, 9, 0xc09a68); P.rect(6, 3, 2, 9, RED); P.rect(1, 6, 12, 2, RED); P.hl(1, 6, 12, 0xf47a6e); P.rect(4, 1, 3, 2, RED); P.rect(8, 1, 3, 2, RED); P.outline(OUT, 0.6); });
}

// ---------- kundkorgarna och kundvagnarna ----------
// korgen kunden bär: röd plastkorg med stålhandtag, och det hon har plockat sticker upp över kanten
export function korg(farger = []) {
  const f = farger.slice(-4);
  return cache('korg:' + f.join(), 11, 10, (P) => {
    const r = rampOf(0xd8303a);
    P.hl(3, 1, 5, STEEL[4]); P.px(2, 2, STEEL[2]); P.px(8, 2, STEEL[2]);
    f.forEach((c, i) => { const x = 2 + i * 2; P.rect(x, 3 - (i % 2), 2, 2 + (i % 2), c); P.px(x, 3 - (i % 2), mix(c, 0xffffff, 0.45)); });
    P.hl(1, 4, 9, r[3]); P.px(1, 4, r[4]);
    for (let y = 5; y < 9; y++) for (let x = (y > 7 ? 2 : 1); x < 10 - (y > 7 ? 1 : 0); x++) P.px(x, y, (x + y) % 3 === 0 && y < 8 ? r[0] : x === 1 ? r[3] : x === 9 ? r[1] : r[2]);
    P.outline(OUT, 0.6);
  });
}
// kundvagnen: sida = från sidan med nosen åt vänster (spegla för höger), annars framifrån/bakifrån (14 bred).
// farger = varorna i vagnen (syns över kanten), guld = guldkundvagnen från Startkorgen
export function vagn(sida, farger = [], guld = false, spegel = false) {
  const f = farger.slice(-6), nyckel = `vagn:${sida}:${guld}:${spegel}:${f.join()}`;
  let b = minne.get(nyckel);
  if (b) return b;
  const S = guld ? [0x6a4a10, 0x9a6a14, 0xd89a1a, 0xf8d838, 0xfff2a0] : STEEL, nat = guld ? 0xfbe488 : mix(STEEL[3], 0xd8dee6, 0.35);
  b = bild(sida ? 18 : 16, 16, (P) => {
    if (sida) {
      f.forEach((c, i) => { const x = 4 + i * 2 - (i > 3 ? 7 : 0), y = i > 3 ? 1 : 3 - (i % 2); P.rect(x, y, 2, 3, c); P.px(x, y, mix(c, 0xffffff, 0.45)); });
      for (let y = 5; y <= 10; y++) { const l = Math.round(2 + ((y - 5) / 5) * 2); for (let x = l; x <= 12; x++) P.px(x, y, x === l ? S[4] : x === 12 ? S[1] : (x % 2 === 0 || (y - 5) % 2 === 0) ? S[2] : nat); }
      P.hl(1, 5, 13, S[4]); P.hl(4, 11, 9, S[1]);
      P.line(13, 5, 15, 3, S[3]); P.rect(15, 1, 2, 2, guld ? RED : GREEN); P.px(15, 1, guld ? 0xf47a6e : GREEN_HI);
      P.px(5, 12, S[2]); P.px(11, 12, S[1]); P.hl(4, 13, 9, S[2]);
      for (const x of [4, 11]) { P.rect(x, 14, 2, 1, 0x1a1a1e); P.px(x, 14, 0x6a6e76); }
    } else {
      f.forEach((c, i) => { const x = 3 + (i % 5) * 2, y = i > 4 ? 1 : 3 - (i % 2); P.rect(x, y, 2, 3, c); P.px(x, y, mix(c, 0xffffff, 0.45)); });
      for (let y = 5; y <= 11; y++) { const ins = y > 9 ? 1 : 0; for (let x = 2 + ins; x <= 13 - ins; x++) P.px(x, y, x === 2 + ins ? S[4] : x === 13 - ins ? S[1] : (x % 2 === 0 || (y - 5) % 2 === 0) ? S[2] : nat); }
      P.hl(1, 5, 14, S[4]); P.hl(3, 12, 10, S[1]);
      for (const x of [3, 11]) { P.px(x, 13, S[2]); P.rect(x, 14, 2, 1, 0x1a1a1e); P.px(x, 14, 0x6a6e76); }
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
    const b = 21, r = rampOf(0xd8303a);
    // korgstället
    P.rect(2, b - 3, 11, 3, STEEL[2]); P.hl(2, b - 3, 11, STEEL[4]); P.hl(2, b - 1, 11, STEEL[0]);
    for (let k = 0; k < 4; k++) { const y = b - 8 - k * 2; P.hl(3, y, 9, r[3]); P.px(3, y, r[4]); for (let j = 1; j < 4; j++) for (let x = 3; x < 12; x++) P.px(x, y + j, (x + j) % 3 === 0 ? r[0] : x === 3 ? r[3] : x === 11 ? r[1] : r[2]); }
    P.hl(5, b - 16, 5, STEEL[4]); P.px(4, b - 15, STEEL[2]); P.px(10, b - 15, STEEL[2]);
    P.vl(13, b - 19, 17, STEEL[2]); P.rect(9, b - 20, 6, 4, GREEN); P.hl(9, b - 20, 6, GREEN_HI); P.hl(10, b - 18, 3, 0xffffff); P.px(11, b - 19, 0xffffff);
    if (vagnar) {
      const S = guld ? [0x6a4a10, 0x9a6a14, 0xd89a1a, 0xf8d838, 0xfff2a0] : STEEL, x0 = 15;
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
      P.rect(sx, b - 22, 7, 5, 0x1f5ab0); P.hl(sx, b - 22, 7, 0x4a82d8); P.px(sx + 1, b - 21, 0xffffff); P.hl(sx + 2, b - 20, 4, 0xffffff); P.hl(sx + 2, b - 19, 3, 0xffffff);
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
        P.px(x, 1 + dy, 0x5ad07a); P.px(x, 2 + dy, 0x229a4a); P.px(x, 3 + dy, (x + i) % 3 ? 0x229a4a : 0x0e4a24);
      }
      const mx = Math.round((x0 + x1) / 2), kula = i % 2 ? [0xf8d838, 0xfff2a0, 0x9a6410] : [RED, 0xf47a6e, RED_DK];
      P.rect(mx - 1, 4, 2, 2, kula[0]); P.px(mx - 1, 4, kula[1]); P.px(mx, 5, kula[2]);
      P.px(x0, 1, RED); P.px(x0 + 1, 1, RED); P.px(x0, 2, RED_DK);
    }
    P.outline(OUT, 0.6);
  });
}

// ---------- s1: veckans stånd ----------
// en marknadsvagn (28 × 30): randig markis i kampanjens färg, två stolpar, bordsskiva, ett tygskynke i samma färg och
// två hjul. Varorna ställs på bordet av scen.js.
const STAND_FARG = { frukt: 0xd8323a, brod: 0xe07a2e, mejeri: 0x3a7bd5, frys: 0x4ab8d8, kott: 0xa81a22, godis: 0xe87aa8, blommor: 0x8e5bd1, kaffe: 0x8e603a, deli: 0x46a35a };
export const STAND_H = 30;   // bilden är 30 × 32: vagnen (28 × 30) med en bildpunkt runt om för konturen
export function stand(avd) {
  const r = rampOf(STAND_FARG[avd] || STAND_FARG.frukt), v = rampOf(0xf4f1ea);
  return cache('stand:' + avd, 30, STAND_H + 2, (Q) => {
    const P = { rect: (x, y, w, h, f) => Q.rect(x + 1, y + 1, w, h, f), px: (x, y, f) => Q.px(x + 1, y + 1, f), ellips: (x, y, rx, ry, f) => Q.ellips(x + 1, y + 1, rx, ry, f) };
    for (const x of [2, 24]) { P.rect(x, 7, 2, 15, STEEL[1]); P.rect(x, 7, 1, 15, STEEL[3]); }
    for (let x = 0; x < 28; x += 4) {
      const f = (x / 4) % 2 === 0 ? r : v;
      P.rect(x, 1, 4, 5, f[2]); P.rect(x, 1, 4, 1, f[3]); P.rect(x, 6, 4, 1, f[1]); P.rect(x, 7, 4, 1, f[2]); P.rect(x + 1, 8, 2, 1, f[1]);
    }
    P.rect(1, 0, 26, 1, r[1]);
    P.rect(0, 18, 28, 1, WOOD[4]); P.rect(0, 19, 28, 1, WOOD[2]);
    P.rect(1, 20, 26, 5, r[2]); P.rect(1, 20, 26, 1, r[3]); P.rect(1, 20, 1, 5, r[3]); P.rect(26, 20, 1, 5, r[1]); P.rect(1, 24, 26, 1, r[1]);
    for (let x = 4; x < 26; x += 6) P.px(x, 22, 0xf4f1ea);
    P.rect(1, 25, 26, 1, WOOD[0]);
    for (const x of [6, 21]) { P.ellips(x, 27, 2, 2, 0x1e2026); P.px(x, 27, STEEL[3]); P.px(x - 1, 26, STEEL[1]); }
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
  hjarta: ['.rr.rr..', 'rwRrrrr.', 'rRrrrrr.', 'rrrrrrr.', '.rrrrr..', '..rrr...', '...r....'],
  mynt: ['..yyyy..', '.yYYyyj.', 'yYyjjyjJ', 'yYyjyyjJ', 'yYyjyyjJ', 'yyyjjyjJ', '.yjjjjJ.', '..JJJJ..'],
  gem: ['..aAAa..', '.aAwAaz.', 'aAAaaazz', 'zaaaazzz', '.zaaazz.', '..zazz..', '...zz...'],
  stjarna: ['...y....', '...yy...', 'yyyYyyyy', '.yyYyyj.', '..yyyj..', '.yyjjyj.', '.yj..jj.'],
  lager: ['bbbbbbbb', 'lllnllll', 'bbbnbbbb', 'bbbnbbbb', 'nnnnnnnn', 'bbbnbbbb', 'bbbnbbbB', 'BBBBBBBB'],
  folk: ['..NNN...', '.NNNNN..', '.NfffN..', '..fFf...', '.ggggg..', 'gggGggg.', 'gggggg..', '.g...g..'],
  bygg: ['.ssss...', 'sSSssk..', '.ssssk..', '...bk...', '...b....', '...b....', '...b....', '...n....'],
  mal: ['..sss...', 'bbWWWbb.', 'bwwwwwb.', 'bwkkwwb.', 'bwwwwwb.', 'bwkkkwb.', 'bwwwwwb.', 'bbbbbbb.'],
  kop: ['..BB.B..', '.B..B...', 'yyyyyyy.', 'yaAaayj.', 'yAaazyj.', 'yaazzyj.', 'yjjjjjj.', '.JJJJJ..'],
  meny: ['wwwwwwww', '........', 'wwwwwwww', '........', 'wwwwwwww'],
  gava: ['.rr..rr.', 'r..rr..r', 'bbbrrbbb', 'llllrlll', 'bbbrrbbb', 'bbbrrbbb', 'bbbrrbbb', 'nnnnnnnn'],
  vanner: ['.NN..BB.', 'NffNBffB', '.ff..ff.', 'uuuurrrr', 'uUuurRrr', 'uuuurrrr'],
  las: ['..sss...', '.s...s..', '.s...s..', 'yyyyyyy.', 'yYyjyyj.', 'yyjJjyj.', 'yyyjyyj.', 'jjjjjjj.'],
  bock: ['.......g', '......gg', 'g....gg.', 'gg..gg..', '.gggg...', '..gg....'],
  kryss: ['r.....r', '.r...r.', '..r.r..', '...r...', '..r.r..', '.r...r.', 'r.....r'],
  klocka: ['..WWW...', '.WwwwW..', 'WwwkwwW.', 'WwwkkwW.', 'WwwwwwW.', '.WwwwW..', '..WWW...'],
  vagn: ['k.......', '.kSSSSSS', '.ksSsSss', '.kSsSsSs', '..ssssss', '..k...k.', '..k...k.'],
  guldvagn: ['J.......', '.JYYyyyy', '.JyYyYyj', '.Jyyyyyj', '..yjjjjj', '..k...k.', '..k...k.'],
  skylt: ['bbbbbbbb', 'bYyyyyyb', 'byrrrryb', 'byyyyyyb', 'bbbbbbbb', '...nn...', '...nn...'],
  hylla: ['SSSSSSSS', 'Srgyruys', 'Skkkkkks', 'Syrugrys', 'Skkkkkks', 't......t'],
  kyl: ['.U..U..U', '..U.U.U.', '...UUU..', 'UUUUUUUU', '...UUU..', '..U.U.U.', '.U..U..U'],
  radio: ['......k.', '.....k..', 'rrrrrrrr', 'rkkkrwwr', 'rkkkrwwr', 'rkkkrrrr', 'rrrrrrrr'],
  rea: ['...yyyyy', '..yYyyyy', '.yyyyrry', 'ykyyyyyy', '.yyyrryy', '..yyyyyy', '...jjjjj'],
  kassa: ['...GGG..', '..sssss.', 'ssssssss', 'sSkSkSks', 'ssssssss', 'gggggggg', 'hhhhhhhh'],
  blixt: ['....yy..', '...yy...', '..yyyy..', '...yy...', '..yy....', '.yy.....'],
  topp: ['yyyyyyy.', 'yYyyyyj.', '.yyyyj..', '..yyj...', '...j....', '..jjj...', '.JJJJJ..'],
  ljud: ['...k....', '..kk.k..', 'kkkk..k.', 'kkkk..k.', '..kk.k..', '...k....'],
  musik: ['...kkkk.', '...k..k.', '...k..k.', '.kkk.kk.', 'kkkkkkk.', '.kk.kk..'],
  notis: ['...y....', '..yyy...', '.yYyyj..', '.yyyyj..', '.yyyyj..', 'yyyyyyj.', '...j....'],
  sprak: ['..uuu...', '.ugugu..', 'uggguuu.', 'uguggu u', '.ugguu..', '..uuu...'],
  hjalp: ['.www..', 'w...w.', '...w..', '..w...', '......', '..w...'],
  hem: ['...r....', '..rrr...', '.rrrrr..', 'rrrrrrr.', '.wwbww..', '.wwbww..'],
  spel: ['.uuuuuu.', 'uUwUUrUq', 'uwwwuuyq', 'uUwUUuUq', 'qqq..qqq'],
  bok: ['rrrrrr..', 'rwwwwr..', 'rwkkwr..', 'rwwwwr..', 'rwkkwr..', 'rrrrrr..'],
  tidning: ['wwwwwww.', 'wkkkkwW.', 'wwwwwwW.', 'wkk.wwW.', 'wkk.wwW.', 'wwwwwwW.', 'wkkkkwW.', 'WWWWWWW.'],
  stand: ['RRwwRRww', 'rrwwrrww', '.r.w.r.w', '.t....t.', '.tyrgot.', 'llllllll', 'rrrrrrrr', '.k....k.'],
  larm: ['k.....k.', 'Sr...rS.', 'S.....S.', 'S.....S.', 'S.....S.', 'S.....S.', 'k.....k.'],
  utbygg: ['yyy..yyy', 'yy....yy', 'y.y..y.y', '........', '........', 'y.y..y.y', 'yy....yy', 'yyy..yyy'],
  in: ['...g....', '..ggg...', '.ggggg..', 'ggggggg.', '..ggg...', '..ggg...', '..ggg...', '........'],
  ut: ['..rrr...', '..rrr...', '..rrr...', 'rrrrrrr.', '.rrrrr..', '..rrr...', '...r....', '........'],
  flytta: ['...y....', '..yyy...', '...y....', 'y..y..y.', 'yyyyyyy.', 'y..y..y.', '...y....', '..yyy...'],
  korg: ['..SSSS..', '.S....S.', 'RRRRRRRR', 'rdrrdrrd', 'rrdrrdrr', '.rrrrrr.', '.dddddd.'],
};
export function ikon(namn) { return karta('i:' + namn, (IKON[namn] || IKON.hjalp).map((r) => r.replace(/ /g, '.'))); }

// en tom plats: i Hildas butik dammiga kartonger, en kvast och spindelväv; i den nya butiken en lastpall med
// inplastade kartonger som väntar på att packas upp
export function dammigt(w, n, steg = 0) {
  return cache(`damm:${w}:${n}:${steg}`, w, 20, (P) => {
    const r = rng(n * 97 + 3), ny = steg >= 2;
    if (ny) {
      const x0 = Math.round(w / 2) - 11;
      P.rect(x0, 16, 22, 3, WOOD[2]); P.hl(x0, 16, 22, WOOD[4]); for (const x of [x0 + 1, x0 + 10, x0 + 19]) P.rect(x, 18, 2, 1, WOOD[0]);
      for (let i = 0; i < 4; i++) { const bx = x0 + 1 + (i % 2) * 10 + (i > 1 ? 2 : 0), by = i > 1 ? 4 : 10; P.sbox(bx, by, 9, 6, i % 2 ? 0xb08a58 : 0xc09a68); P.vl(bx + 4, by, 2, 0xe8d8b0); }
      for (let y = 4; y < 16; y++) for (let x = x0 + 1; x < x0 + 22; x++) if ((x + y) % 5 === 0 && P.has(x, y)) P.px(x, y, 0xffffff, 0.35);
    } else {
      for (let i = 0; i < 3; i++) {
        const bw = 9 + Math.floor(r() * 6), bh = 6 + Math.floor(r() * 5), x = 2 + Math.floor(r() * (w - bw - 4)), y = 19 - bh;
        P.sbox(x, y, bw, bh, steg ? 0xc09a68 : 0xa08a68); P.vl(x + Math.floor(bw / 2), y, bh, steg ? 0x8e6a40 : 0x6e5a44);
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
      // terrakottakruka med kant, och en rund buske med blad i tre toner
      const k = rampOf(0xc8643a), g = [0x14401e, 0x1e6a2c, 0x2e8e3a, 0x52b24a, 0x9ad86a];
      P.rect(4, b - 6, 8, 6, k[2]); P.vl(4, b - 6, 6, k[3]); P.vl(11, b - 6, 6, k[1]); P.hl(5, b - 1, 6, k[1]);
      P.rect(3, b - 8, 10, 2, k[3]); P.hl(3, b - 8, 10, k[4]); P.px(12, b - 7, k[1]);
      const blad = [[8, 3, 4], [5, 7, 4], [11, 7, 4], [8, 9, 5], [4, 12, 3], [12, 12, 3], [8, 14, 4]];
      for (const [cx, cy, r] of blad) for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r) P.px(cx + xx, cy + yy, (xx + yy < -r / 2) ? g[3] : (xx + yy > r / 2) ? g[1] : g[2]);
      for (const [px, py] of [[6, 4], [9, 6], [4, 10], [11, 9], [7, 12]]) { P.px(px, py, g[4]); P.px(px + 1, py, g[3]); }
      for (const [px, py] of [[10, 15], [5, 14], [12, 13]]) P.px(px, py, g[0]);
    } else if (x === 'bank') {
      // trädgårdsbänk från sidan: ryggstöd, sits och två ben i järn
      const w = WOOD, j = [0x2a2a30, 0x3e3e48, 0x5a5a66];
      P.rect(1, b - 15, 14, 3, w[2]); P.hl(1, b - 15, 14, w[4]); P.hl(1, b - 13, 14, w[1]);
      P.rect(1, b - 11, 14, 2, w[2]); P.hl(1, b - 11, 14, w[3]);
      P.rect(0, b - 7, 16, 3, w[2]); P.hl(0, b - 7, 16, w[4]); P.hl(0, b - 5, 16, w[1]);
      for (const lx of [2, 12]) { P.vl(lx, b - 16, 12, j[1]); P.vl(lx + 1, b - 16, 12, j[0]); P.rect(lx - 1, b - 4, 4, 4, j[1]); P.hl(lx - 1, b - 4, 4, j[2]); P.hl(lx - 1, b - 1, 4, j[0]); }
    } else if (x === 'docka') {
      // skyltdocka på en fot, i en röd klänning med gul skärp och en hatt
      const r = rampOf(0xd8303a), hy = [0xc89a78, 0xe8c4a0, 0xf8dcc0];
      P.rect(5, b - 2, 6, 2, STEEL[1]); P.hl(5, b - 2, 6, STEEL[3]); P.vl(8, b - 6, 4, STEEL[2]);
      for (let yy = 0; yy < 10; yy++) { const ww = 4 + Math.floor(yy / 2); const x0 = 8 - Math.ceil(ww / 2); for (let xx = 0; xx < ww; xx++) P.px(x0 + xx, b - 16 + yy, xx === 0 ? r[3] : xx === ww - 1 ? r[1] : r[2]); }
      P.hl(5, b - 13, 6, 0xf8d838); P.px(10, b - 13, 0xc89a20);
      P.rect(6, b - 18, 4, 2, hy[1]); P.px(6, b - 18, hy[2]);
      P.rect(6, b - 23, 4, 5, hy[1]); P.vl(6, b - 23, 5, hy[2]); P.vl(9, b - 23, 5, hy[0]);
      P.rect(4, b - 24, 8, 1, 0x3a2a5a); P.rect(5, b - 26 + 1, 6, 2, 0x4a3a7a); P.hl(5, b - 25, 6, 0x6a5aa0);
    } else {
      // fontän i sten: skål, pelare och en liten skål överst (vattnet ritas i scen.js)
      const s = [0x5a5e6a, 0x7e8490, 0xa4aab4, 0xc8ced6, 0xe8ecf0], v = [0x2a6ab0, 0x3e8ad0, 0x7cc0f0];
      P.rect(0, b - 6, 16, 6, s[2]); P.hl(0, b - 6, 16, s[4]); P.hl(1, b - 5, 14, s[3]); P.hl(0, b - 1, 16, s[0]); P.vl(15, b - 5, 4, s[1]);
      P.rect(2, b - 5, 12, 2, v[1]); P.hl(2, b - 5, 12, v[2]);
      P.rect(7, b - 14, 2, 9, s[2]); P.vl(7, b - 14, 9, s[3]); P.vl(8, b - 14, 9, s[1]);
      P.rect(4, b - 16, 8, 2, s[2]); P.hl(4, b - 16, 8, s[4]); P.hl(5, b - 15, 6, v[1]);
    }
    P.outline(OUT, 0.6);
  });
}
