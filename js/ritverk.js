// Supermarket Tycoon – all butiksgrafik, ritad i kod med ARK.Pix (Drömgården-stilen: ljus uppifrån vänster,
// 3–5 toner per material, sel-out-kontur, varma bruna skuggor, inga bildfiler). Allt cachas första gången.
const A = () => window.ARK;
const minne = new Map();
function cache(nyckel, w, h, f) {
  let b = minne.get(nyckel);
  if (b) return b;
  const P = A().Pix(w, h);
  f(P);
  b = P.canvas(); minne.set(nyckel, b);
  return b;
}
export const rensa = () => minne.clear();

// Bokstäverna i kartorna nedan → färg (heltal). Versal = ljusare ton av samma material.
const K = {
  r: 0xe8604c, R: 0xff9a84, d: 0xc23e3a, D: 0x8c2636, y: 0xf6d050, Y: 0xfff0a0, j: 0xd8a030, J: 0xa87020,
  o: 0xf08a3c, O: 0xffbc8c, b: 0xc98e52, B: 0x7c4a2a, l: 0xe8b878, n: 0xa46a3a, N: 0x56321e,
  g: 0x67a63e, G: 0xa8d65a, h: 0x386c2e, H: 0x86c04a, w: 0xfff8ec, W: 0xd8c8ac, e: 0xf0e4cc,
  u: 0x5a90dc, U: 0xb8d8ff, q: 0x3d6cb8, p: 0xf4a0b0, P: 0xffd0d8, v: 0xa874d0, V: 0xe0b8f0, x: 0x7a4ca8,
  k: 0x443e3c, s: 0xb0a898, S: 0xd8d0c0, t: 0x8a8278, c: 0xf2e0b8, C: 0xe0c890, m: 0xd8786a, M: 0xf4b0a0,
  a: 0x6cc4e4, A: 0xa8e4f0, z: 0x2a70b0, f: 0xffe0c0, F: 0xd8986e, i: 0x9c7a48, '#': 0x2a1c1e,
};
// en liten bild ur en karta med tecken, med sel-out-kontur runt om (bilden blir 2 punkter större)
export function karta(nyckel, rader) {
  const h = rader.length, w = Math.max(...rader.map((r) => r.length));
  return cache('k:' + nyckel, w + 2, h + 2, (P) => {
    rader.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') P.px(x + 1, y + 1, K[r[x]]); });
    P.kontur();
  });
}

// ---------- varorna (5×5–6×6, 3 sorter per avdelning) ----------
const VAROR = {
  frukt: [
    ['..h..', '.rRr.', 'rRrrr', 'rrrrd', '.rdd.'],
    ['....y', '...yj', '.yyj.', 'yYyj.', '.jj..'],
    ['..g..', '.oOo.', 'oOooo', 'ooooj', '.ojj.'],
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
export const vara = (d, v) => karta(`v${d}${v % 3}`, VAROR[d][v % 3]);

// ---------- hyllorna ----------
// Varje avdelning har en egen sorts hylla. hylla(d, w) ger hyllans bild (w × 30) och var varorna står (2 rader).
const TYP_FARG = {
  lador: [0xe8b878, 0xc98e52, 0xa46a3a, 0x7c4a2a], brodhylla: [0xd8a868, 0xb98450, 0x96643c, 0x74482c],
  kyl: [0xe8f4fa, 0xc8dce8, 0x8cb0c0, 0x4e6e86], frysbox: [0xf4f8fa, 0xd0e2ec, 0x9ab8c8, 0x5a7a90],
  disk: [0xfff8ec, 0xf0e4cc, 0xd8c8ac, 0x8a8278], burkar: [0xf4c6d8, 0xe08aa8, 0xb85c82, 0x7a3a5c],
  hinkar: [0x9ad67e, 0x67a63e, 0x4c8a36, 0x2e5e2a], bar: [0x8c5a3c, 0x6c4028, 0x4c2c1c, 0x2e1a12],
  hylla: [0xf2dca0, 0xe2c27e, 0xc8a062, 0xa07c48], deli: [0xfff4dc, 0xf2e0b8, 0xe0c890, 0x9c7a48],
};
export const HYLLA_H = 30;
export function hylla(typ, w) {
  return cache(`h:${typ}:${w}`, w, HYLLA_H, (P) => {
    const [l, b, m, mm] = TYP_FARG[typ];
    if (typ === 'frysbox') {
      // en frysbox sedd snett uppifrån: vitt lock av glas med blå insida
      P.rect(1, 6, w - 2, 22, b); P.rect(1, 6, w - 2, 1, l); P.rect(1, 22, w - 2, 6, m); P.rect(1, 27, w - 2, 1, mm);
      P.rect(3, 8, w - 6, 13, 0x6cc4e4); P.rect(3, 8, w - 6, 1, 0x3e9ad0);
      for (let x = 5; x < w - 4; x += 9) P.px(x, 22 + 2, 0x6a8ea4);
      P.rect(w / 2 - 4, 24, 8, 1, mm);
    } else {
      // ryggen med två hyllplan och en sockel
      P.rect(1, 0, w - 2, 23, m); P.rect(2, 1, w - 4, 21, b); P.rect(2, 1, w - 4, 1, l); P.rect(2, 1, 1, 21, l);
      P.rect(2, 10, w - 4, 2, mm); P.rect(2, 10, w - 4, 1, l);
      P.rect(0, 21, w, 8, mm); P.rect(1, 21, w - 2, 1, l); P.rect(1, 22, w - 2, 5, m); P.rect(1, 27, w - 2, 1, 0x2a1c1e);
      if (typ === 'kyl') { P.rect(1, 0, w - 2, 2, 0x5a90dc); for (let x = Math.floor(w / 3); x < w - 4; x += Math.floor(w / 3)) P.rect(x, 2, 1, 19, 0x8cb0c0); }
      if (typ === 'lador' || typ === 'brodhylla') for (let x = 3; x < w - 3; x += 10) { P.rect(x, 4, 8, 6, 0x96643c); P.rect(x, 4, 8, 1, 0xd8a868); P.rect(x, 13, 8, 7, 0x96643c); P.rect(x, 13, 8, 1, 0xd8a868); }
      if (typ === 'burkar') for (let x = 4; x < w - 4; x += 8) { P.rect(x, 2, 6, 8, 0xe8f4fa); P.rect(x, 2, 6, 1, 0xfff8ec); P.rect(x, 12, 6, 8, 0xe8f4fa); P.rect(x + 1, 1, 4, 1, 0xe8604c); P.rect(x + 1, 11, 4, 1, 0x5a90dc); }
      if (typ === 'hinkar') for (let x = 3; x < w - 4; x += 9) { P.rect(x, 6, 7, 4, 0x8a8278); P.rect(x, 6, 7, 1, 0xd8d0c0); P.rect(x, 16, 7, 4, 0x8a8278); P.rect(x, 16, 7, 1, 0xd8d0c0); }
      if (typ === 'bar') { P.rect(w - 14, 1, 11, 9, 0xb0a898); P.rect(w - 14, 1, 11, 1, 0xd8d0c0); P.rect(w - 11, 4, 2, 4, 0x443e3c); P.rect(w - 7, 3, 2, 2, 0xe8604c); }
      if (typ === 'disk' || typ === 'deli') {
        const r1 = typ === 'disk' ? 0xe8604c : 0x67a63e;
        for (let x = 1; x < w - 1; x++) { P.px(x, 0, Math.floor(x / 4) % 2 ? r1 : 0xfff8ec); P.px(x, 1, Math.floor(x / 4) % 2 ? r1 : 0xfff8ec); }
        for (let x = 1; x < w - 1; x += 4) P.px(x + 1, 2, Math.floor(x / 4) % 2 ? r1 : 0xfff8ec);
      }
      if (typ === 'hylla') { P.rect(2, 21, w - 4, 1, 0x67a63e); P.rect(1, 0, w - 2, 1, 0x67a63e); }
    }
    P.kontur();
  });
}
// var varorna står på en hylla (x, y för varans övre vänstra hörn), i den ordning de fylls
export function platser(typ, w, antal) {
  const ut = [], rader = typ === 'frysbox' ? [9, 14] : [3, 13], per = Math.ceil(antal / 2), steg = (w - 10) / per;
  for (let r = 1; r >= 0; r--) for (let i = 0; i < per && ut.length < antal; i++) ut.push([Math.round(4 + i * steg + (r === 0 ? steg / 3 : 0)), rader[r]]);
  return ut;
}
// glaset framför kylen, disken och frysboxen (ritas ovanpå varorna)
export function glas(typ, w) {
  if (!['kyl', 'disk', 'deli', 'frysbox'].includes(typ)) return null;
  return cache(`g:${typ}:${w}`, w, HYLLA_H, (P) => {
    const y0 = typ === 'frysbox' ? 8 : 3, h = typ === 'frysbox' ? 13 : 18;
    for (let x = 4; x < w - 4; x += 14) for (let i = 0; i < 5; i++) P.px(x + i, y0 + h - 1 - i * 2, 0xfff8ec, 0.45);
    P.rect(2, y0, w - 4, 1, 0xfff8ec, 0.5);
  });
}
// gamla varor: små flugor och en brun ton
export const fluga = () => karta('fluga', ['k.k', '.k.']);
export const gammalTon = (w) => cache(`gt:${w}`, w, 22, (P) => P.rect(1, 1, w - 2, 20, 0x7c4a2a, 0.28));

// ---------- golvet, väggen, dörrarna ----------
// golvtyp: 0 varma brädor, 1 rutigt linoleum, 2 stenplattor, 3 ljusa klinkers
export function golvRuta(typ) {
  return cache(`golv:${typ}`, 16, 16, (P) => {
    if (typ === 0) {
      const t = [0xd8a868, 0xc99a5e, 0xb98450];
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const bracka = Math.floor(y / 4), off = (bracka % 2) * 8;
        P.px(x, y, (x + off) % 16 === 0 ? 0x96643c : t[(bracka + Math.floor((x + off) / 16)) % 3]);
      }
      for (let y = 3; y < 16; y += 4) for (let x = 0; x < 16; x++) P.px(x, y, 0xa87648);
      P.px(5, 1, 0xe8b878); P.px(12, 9, 0xe8b878);
    } else if (typ === 1) {
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P.px(x, y, (x < 8) === (y < 8) ? 0xfff4dc : 0x8cb0c0);
      P.px(1, 1, 0xfff8ec); P.px(9, 9, 0xfff8ec);
    } else if (typ === 2) {
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P.px(x, y, x === 0 || y === 0 ? 0x8a8278 : (x + y) % 7 ? 0xd8d0c0 : 0xc8c0b0);
    } else if (typ === 'schack') {
      // s4: röda och gräddvita rutor om 8, med ljus överkant och vänsterkant på varje ruta
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const rod = (x < 8) !== (y < 8), kant = x % 8 === 0 || y % 8 === 0, skugga = x % 8 === 7 || y % 8 === 7;
        P.px(x, y, rod ? (kant ? 0xe8705a : skugga ? 0xa03a32 : 0xc8503e) : (kant ? 0xfff8ec : skugga ? 0xe0c890 : 0xf2e0b8));
      }
    } else if (typ === 'fiskben') {
      // s4: fiskbensparkett: stavar om 4 som möts i ett V vid varje 8 bildpunkter breda band, med mörk fog
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const lx = x % 8, d = Math.floor(x / 8) % 2 ? y + 7 - lx : y + lx, fog = d % 4 === 3, ton = (Math.floor(d / 4) + Math.floor(x / 8)) % 2;
        P.px(x, y, fog ? 0x96643c : d % 4 === 0 ? 0xe8b878 : ton ? 0xc98e52 : 0xb98450);
      }
    } else if (typ === 'terrazzo') {
      // s4: varmgrå sten med några små stenar i rött, blått, grått och gräddvitt, och en tunn fog runt varje platta
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P.px(x, y, x === 0 || y === 0 ? 0xa89c88 : (x * 7 + y * 3) % 11 ? 0xc8bca8 : 0xbeb29c);
      for (const [x, y, f] of [[4, 3, 0xe8705a], [11, 5, 0xfff8ec], [6, 10, 0x5a90dc], [13, 12, 0x8a8278], [2, 13, 0xfff8ec], [9, 8, 0x8a8278]]) { P.px(x, y, f); P.px(x + 1, y, f); }
    } else if (typ === 'mosaik') {
      // s4: små blå plattor om 4 i två toner med ljus överkant och en mörkare blå fog
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        const fog = x % 4 === 3 || y % 4 === 3, ljus = (Math.floor(x / 4) + Math.floor(y / 4)) % 2;
        P.px(x, y, fog ? 0x6a8ea4 : y % 4 === 0 ? (ljus ? 0xb8d8ff : 0xa8c8dc) : ljus ? 0x9cc0d8 : 0x8cb0c0);
      }
    } else {
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P.px(x, y, x % 8 === 0 || y % 8 === 0 ? 0xe0c890 : 0xfff8ec);
      P.px(3, 3, 0xfff8ec);
    }
  });
}
// stil = s4-väggen (null = butikens egen randiga tapet)
export function vagg(w, typ, stil = null) {
  const fg = [[0xa8d65a, 0x86c04a], [0x8cb0c0, 0x6a8ea4], [0xe8b878, 0xc98e52], [0xe0b8f0, 0xa874d0]][typ % 4];
  return cache(`vagg:${w}:${typ}:${stil}`, w, 30, (P) => {
    if (stil === 'rosa') {
      // rosa tapet med smala ränder och en ljus rand i varje
      P.rect(0, 0, w, 18, 0xffd0d8);
      for (let x = 0; x < w; x += 6) { P.rect(x, 0, 2, 18, 0xf4a0b0); P.rect(x + 3, 0, 1, 18, 0xfff8ec); }
    } else if (stil === 'gul') {
      // smörgul tapet med små ljusa och mörka ruter i ett diagonalt mönster
      P.rect(0, 0, w, 18, 0xf6d050);
      for (let y = 3; y < 18; y += 6) for (let x = (y % 12 === 3 ? 0 : 4); x < w; x += 8) { P.px(x + 1, y - 1, 0xfff0a0); P.rect(x, y, 3, 1, 0xfff0a0); P.px(x + 1, y + 1, 0xd8a030); }
    } else if (stil === 'tegel') {
      // rött tegel i rader om 4, förskjutna, med ljus överkant och ljus fog
      P.rect(0, 0, w, 18, 0xd8c8ac);
      for (let r = 0; r * 4 < 18; r++) for (let x = (r % 2) * -5; x < w; x += 10) {
        const y = r * 4 + 1;
        P.rect(x, y, 9, 3, 0xc8503e); P.rect(x, y, 9, 1, 0xe8705a); P.rect(x + 8, y + 1, 1, 2, 0xa03a32);
      }
    } else {
      P.rect(0, 0, w, 30, fg[0]);
      for (let x = 0; x < w; x += 6) P.rect(x, 0, 3, 18, fg[1]);
    }
    P.rect(0, 0, w, 2, 0x56321e);
    // panelen: trä, grön under den gula tapeten och lila under den rosa
    const panel = stil === 'gul' ? [0x67a63e, 0x86c04a, 0x2e5e2a, 0x4c8a36] : stil === 'rosa' ? [0xa874d0, 0xe0b8f0, 0x52307c, 0x7a4ca8] : [0xa46a3a, 0xe8b878, 0x56321e, 0x7c4a2a];
    P.rect(0, 18, w, 10, panel[0]); P.rect(0, 18, w, 1, panel[1]); P.rect(0, 27, w, 1, panel[2]);
    for (let x = 2; x < w; x += 12) P.rect(x, 20, 1, 6, panel[3]);
    P.rect(0, 28, w, 2, 0x2a1c1e);
  });
}
// fönstret i väggen (himmel och en bit av gatan). fas 0 = dag, 1 = kväll (solnedgång efter 18), 2 = stängt (natt)
// sno = julpyntet (s8): snö på marken och taken (scen.js låter flingorna falla)
export function fonster(fas = 0, sno = false) {
  return cache('fonster:' + fas + (sno ? 's' : ''), 26, 16, (P) => {
    const him = [[0x6cc4e4, 0xa8e4f0], [0xf08a3c, 0xffbc8c], [0x284a88, 0x3d6cb8]][fas], mark = sno ? [0xfff8ec, 0xf0e4cc, 0xb8c8d8][fas] : [0xa8d65a, 0x86c04a, 0x386c2e][fas];
    P.rect(0, 0, 26, 16, 0x7c4a2a); P.rect(2, 2, 22, 7, him[0]); P.rect(2, 7, 22, 2, him[1]); P.rect(2, 9, 22, 5, mark);
    if (sno) for (let x = 3; x < 24; x += 4) P.px(x, 13, fas === 2 ? 0x8cb0c0 : 0xd8d0c0);
    if (fas === 1) { P.rect(18, 6, 4, 2, 0xfff0a0); P.rect(19, 5, 2, 1, 0xfff0a0); }
    if (fas === 2) { P.px(5, 3, 0xfff8ec); P.px(9, 5, 0xfff0a0); P.px(20, 3, 0xfff8ec); }
    const hus = fas === 2 ? [0x8c2636, 0x56321e, 0xa07c48, 0x364e68] : [0xe8705a, 0xa03a32, 0xf2dca0, 0x4e6e86];
    P.rect(4, 6, 6, 4, hus[0]); P.rect(4, 5, 6, 1, hus[1]); P.rect(15, 5, 7, 5, hus[2]); P.rect(15, 4, 7, 1, hus[3]);
    if (sno) { const s = fas === 2 ? 0xb8c8d8 : 0xfff8ec; P.rect(4, 5, 6, 1, s); P.rect(15, 4, 7, 1, s); }
    // på natten lyser fönstren i husen på gatan
    if (fas === 2) { P.px(6, 7, 0xf6d050); P.px(17, 6, 0xf6d050); P.px(20, 7, 0xf6d050); }
    P.rect(12, 2, 2, 12, 0x7c4a2a); P.rect(2, 7, 22, 1, 0x7c4a2a); P.rect(3, 3, 3, 1, fas === 2 ? 0x6a8ea4 : 0xfff8ec); P.rect(0, 0, 26, 1, 0xc98e52);
    P.kontur();
  });
}
export function lagerdorr() {
  return cache('lagerdorr', 24, 28, (P) => {
    P.rect(0, 0, 24, 28, 0x56321e); P.rect(2, 2, 20, 26, 0x8a8278); P.rect(2, 2, 20, 1, 0xb0a898);
    for (let y = 6; y < 28; y += 5) P.rect(3, y, 18, 1, 0x645e58);
    P.rect(17, 14, 2, 3, 0xf6d050);
    // lådor framför dörren
    P.rect(0, 20, 9, 8, 0xc98e52); P.rect(0, 20, 9, 1, 0xe8b878); P.rect(4, 20, 1, 8, 0x7c4a2a);
    P.kontur();
  });
}
// s7: veckans pokal bland kompisarna (1 guld, 2 silver, 3 brons). hylla = en liten trähylla under, för väggen.
const POKAL_TON = { 1: [0xfff0a0, 0xf6d050, 0xd8a030, 0xa07020], 2: [0xfff8ec, 0xd0d4dc, 0xa0a8b8, 0x6a7488], 3: [0xf0b888, 0xd08850, 0xa06030, 0x6c3c1c] };
export function pokal(plats = 1, hylla = false) {
  const [l, m, s, d] = POKAL_TON[plats] || POKAL_TON[1], h = hylla ? 12 : 10;
  return cache(`pokal:${plats}:${hylla}`, 8, h, (P) => {
    // öronen, skålen (ljus till vänster, skugga till höger), foten och sockeln
    P.px(0, 2, m); P.px(0, 3, s); P.px(7, 2, s); P.px(7, 3, d);
    P.rect(1, 1, 6, 1, l); P.rect(1, 2, 6, 3, m); P.rect(1, 2, 1, 3, l); P.rect(6, 2, 1, 3, s); P.rect(2, 5, 4, 1, s);
    P.px(2, 2, 0xfff8ec);
    P.rect(3, 6, 2, 1, m); P.px(4, 6, s);
    P.rect(2, 7, 4, 1, s); P.rect(1, 8, 6, 1, 0x7c4a2a); P.px(1, 8, 0xa46a3a);
    if (hylla) { P.rect(0, 9, 8, 1, 0xe8b878); P.rect(0, 10, 8, 1, 0xa46a3a); P.px(1, 11, 0x7c4a2a); P.px(6, 11, 0x7c4a2a); }
    P.kontur();
  });
}
export function anslagstavla() {
  return cache('anslag', 24, 16, (P) => {
    P.rect(0, 0, 24, 16, 0x7c4a2a); P.rect(1, 1, 22, 14, 0xc98e52);
    P.rect(3, 3, 7, 6, 0xfff4dc); P.rect(12, 2, 8, 5, 0xffd0d8); P.rect(5, 9, 8, 5, 0xb8d8ff); P.rect(15, 8, 6, 6, 0xfff0a0);
    P.px(6, 3, 0xe8604c); P.px(16, 2, 0x5a90dc); P.px(8, 9, 0x67a63e); P.px(17, 8, 0xe8604c);
    P.kontur();
  });
}
export function klocka() {
  return cache('klocka', 15, 15, (P) => { P.ellips(7, 7, 7, 7, 0x7c4a2a); P.ellips(7, 7, 5, 5, 0xfff8ec); P.px(7, 2, 0x443e3c); P.px(12, 7, 0x443e3c); P.px(7, 12, 0x443e3c); P.px(2, 7, 0x443e3c); P.kontur(); });
}
// entrén längst ner: glasdörrar som glider isär när någon kommer
export function dorrblad() {
  return cache('dorrblad', 10, 14, (P) => { P.rect(0, 0, 10, 14, 0x8a8278); P.rect(1, 1, 8, 12, 0xa8e4f0); P.rect(2, 2, 2, 5, 0xfff8ec); P.rect(1, 6, 8, 1, 0x8a8278); P.kontur(); });
}
export function matta(w) {
  return cache(`matta:${w}`, w, 6, (P) => { P.rect(0, 0, w, 6, 0xa03a32); P.rect(1, 1, w - 2, 4, 0xc8503e); for (let x = 2; x < w - 2; x += 3) P.px(x, 3, 0xe8705a); P.kontur(); });
}

// ---------- kassorna ----------
export const KASSA_W = 44, KASSA_H = 24;
export function kassadisk(oppen, sjalv) {
  return cache(`kassa:${oppen}:${sjalv}`, KASSA_W, KASSA_H, (P) => {
    // disken med löpande band
    P.rect(1, 8, 42, 14, 0xa46a3a); P.rect(1, 8, 42, 1, 0xe8b878); P.rect(1, 18, 42, 4, 0x7c4a2a);
    P.rect(4, 10, 26, 6, 0x443e3c); for (let x = 5; x < 30; x += 3) P.px(x, 12, 0x645e58);
    // kassaapparaten
    P.rect(31, 2, 11, 10, sjalv ? 0x5a90dc : 0xd8d0c0); P.rect(31, 2, 11, 1, sjalv ? 0xb8d8ff : 0xfff8ec);
    P.rect(33, 3, 7, 3, oppen ? 0x86c04a : 0x645e58); P.rect(32, 8, 9, 3, sjalv ? 0x3d6cb8 : 0xb0a898);
    for (let x = 33; x < 41; x += 2) P.px(x, 9, 0x8a8278);
    // lampan med kassans nummer
    P.rect(34, 0, 5, 2, oppen ? 0xf6d050 : 0x8a8278);
    P.kontur();
  });
}
export function stangtSkylt() { return karta('stangt', ['wwwwwww', 'wrrrrrw', 'wwwwwww', '...W...', '...W...']); }

// ---------- bygget, låset, lastbilen ----------
export function byggplats(w) {
  return cache(`bygg:${w}`, w, HYLLA_H, (P) => {
    for (let x = 0; x < w; x++) for (let y = 22; y < 26; y++) P.px(x, y, Math.floor((x + y) / 3) % 2 ? 0xf6d050 : 0x443e3c);
    P.rect(3, 4, 2, 18, 0xb0a898); P.rect(w - 5, 4, 2, 18, 0xb0a898); P.rect(3, 4, w - 6, 2, 0xb0a898); P.rect(3, 13, w - 6, 1, 0x8a8278);
    P.rect(8, 15, 10, 7, 0xc98e52); P.rect(8, 15, 10, 1, 0xe8b878); P.rect(w - 16, 17, 8, 5, 0xd8d0c0);
    for (const x of [Math.round(w / 2) - 3]) { P.rect(x, 16, 5, 6, 0xf08a3c); P.rect(x + 1, 13, 3, 3, 0xf08a3c); P.rect(x, 18, 5, 1, 0xfff8ec); }
    P.kontur();
  });
}
export function lastbil() {
  return cache('lastbil', 34, 20, (P) => {
    P.rect(0, 2, 22, 13, 0xfff8ec); P.rect(0, 2, 22, 1, 0xfffdf6); P.rect(2, 6, 18, 4, 0x67a63e);
    P.rect(22, 6, 10, 9, 0xe8604c); P.rect(23, 7, 6, 4, 0xa8e4f0); P.rect(22, 6, 10, 1, 0xff9a84);
    P.rect(0, 14, 33, 2, 0x645e58);
    for (const x of [5, 25]) { P.ellips(x, 16, 3, 3, 0x443e3c); P.px(x, 16, 0xb0a898); }
    P.kontur();
  });
}
export function lada(farg = 0xc98e52) {
  return cache(`lada:${farg}`, 10, 9, (P) => { P.rect(0, 0, 10, 9, farg); P.rect(0, 0, 10, 2, 0xe8b878); P.rect(0, 4, 10, 1, 0x7c4a2a); P.rect(4, 0, 2, 9, 0x7c4a2a); P.kontur(); });
}
// a7: leveranslådan i stort när den packas upp: lådan (24 × 15) och locket med rosett (26 × 9) var för sig
export function storLada() {
  return cache('storlada', 24, 15, (P) => {
    P.rect(0, 0, 24, 15, 0xc98e52); P.rect(0, 0, 24, 2, 0x7c4a2a); P.rect(0, 2, 24, 1, 0xa46a3a);
    for (const y of [7, 12]) { P.rect(0, y, 24, 1, 0xa46a3a); P.rect(0, y - 1, 24, 1, 0xe8b878); }
    P.rect(0, 3, 1, 12, 0xe8b878); P.rect(23, 3, 1, 12, 0x7c4a2a); P.rect(0, 14, 24, 1, 0x7c4a2a);
    P.rect(10, 0, 4, 15, 0xe8604c); P.rect(10, 0, 1, 15, 0xff9a84); P.rect(13, 0, 1, 15, 0xc23e3a);
    P.kontur();
  });
}
export function storLock() {
  return cache('storlock', 26, 9, (P) => {
    P.rect(0, 4, 26, 5, 0xc98e52); P.rect(0, 4, 26, 1, 0xe8b878); P.rect(0, 8, 26, 1, 0x7c4a2a); P.rect(25, 4, 1, 5, 0x7c4a2a);
    P.rect(11, 4, 4, 5, 0xe8604c); P.rect(11, 4, 1, 5, 0xff9a84); P.rect(14, 4, 1, 5, 0xc23e3a);
    // rosetten
    P.rect(7, 1, 4, 3, 0xe8604c); P.rect(15, 1, 4, 3, 0xe8604c); P.rect(7, 1, 4, 1, 0xff9a84); P.rect(15, 1, 4, 1, 0xff9a84);
    P.rect(11, 2, 4, 2, 0xc23e3a); P.px(8, 2, 0xc23e3a); P.px(17, 2, 0xc23e3a);
    P.kontur();
  });
}
export function gavolada() {
  return cache('gavolada', 12, 11, (P) => { P.rect(0, 2, 12, 9, 0xc98e52); P.rect(0, 2, 12, 2, 0xe8b878); P.rect(5, 2, 2, 9, 0xe8604c); P.rect(0, 5, 12, 2, 0xe8604c); P.rect(3, 0, 3, 2, 0xe8604c); P.rect(7, 0, 3, 2, 0xe8604c); P.kontur(); });
}

// ---------- s8: julpyntet ----------
// en girland längs hyllans överkant (w × 6 med kontur): granris i tre gröna toner som hänger i bågar om 12, med röda
// och gula kulor där bågarna hänger lägst och en liten rosett vid varje fäste
export function girland(w) {
  return cache('girland:' + w, w, 7, (P) => {
    const n = Math.max(2, Math.round((w - 2) / 12)), steg = (w - 2) / n;
    for (let i = 0; i < n; i++) {
      const x0 = 1 + Math.round(i * steg), x1 = 1 + Math.round((i + 1) * steg);
      for (let x = x0; x < x1; x++) {
        const u = (x - x0) / Math.max(1, x1 - x0 - 1), dy = Math.round(Math.sin(u * Math.PI) * 2);
        P.px(x, 1 + dy, 0x86c04a); P.px(x, 2 + dy, 0x67a63e); P.px(x, 3 + dy, (x + i) % 3 ? 0x67a63e : 0x386c2e);
      }
      const mx = Math.round((x0 + x1) / 2), kula = i % 2 ? [0xf6d050, 0xfff0a0, 0xa87020] : [0xe8604c, 0xff9a84, 0xa03a32];
      P.rect(mx - 1, 4, 2, 2, kula[0]); P.px(mx - 1, 4, kula[1]); P.px(mx, 5, kula[2]);
      P.px(x0, 0, 0xe8604c); P.px(x0 + 1, 0, 0xe8604c); P.px(x0, 1, 0xc23e3a);
    }
    P.kontur();
  });
}

// ---------- s1: veckans stånd ----------
// en marknadsvagn (28 × 30): randig markis i kampanjens färg, två stolpar, bordsskiva av trä, ett tygskynke i samma
// färg och två hjul. Varorna ställs på bordet av scen.js. Ljuset kommer uppifrån vänster: ljus överkant och vänsterkant,
// mörk underkant och högerkant.
const STAND_FARG = {
  frukt: [0xff9a84, 0xe8604c, 0xa03a32], brod: [0xffbc8c, 0xf08a3c, 0xb85c28], mejeri: [0xb8d8ff, 0x5a90dc, 0x3d6cb8],
  frys: [0xa8e4f0, 0x6cc4e4, 0x3e9ad0], kott: [0xff9a84, 0xc23e3a, 0x8c2636], godis: [0xffd0d8, 0xf4a0b0, 0xc87080],
  blommor: [0xe0b8f0, 0xa874d0, 0x7a4ca8], kaffe: [0xe8b878, 0xa46a3a, 0x7c4a2a], deli: [0xa8d65a, 0x67a63e, 0x386c2e],
};
export const STAND_H = 30;   // bilden är 30 × 32: vagnen (28 × 30) med en bildpunkt runt om för konturen
export function stand(avd) {
  const [l, m, mm] = STAND_FARG[avd] || STAND_FARG.frukt;
  return cache('stand:' + avd, 30, STAND_H + 2, (Q) => {
    const P = { rect: (x, y, w, h, f) => Q.rect(x + 1, y + 1, w, h, f), px: (x, y, f) => Q.px(x + 1, y + 1, f), ellips: (x, y, rx, ry, f) => Q.ellips(x + 1, y + 1, rx, ry, f) };
    // stolparna
    for (const x of [2, 24]) { P.rect(x, 7, 2, 15, 0x8a8278); P.px(x, 7, 0xb0a898); P.rect(x, 8, 1, 14, 0xb0a898); }
    // markisen: ränder om 4 i kampanjens färg och gräddvitt, en ljus överkant och en vågig nederkant
    for (let x = 0; x < 28; x += 4) {
      const rand = (x / 4) % 2 === 0, f = rand ? [l, m, mm] : [0xfff8ec, 0xf0e4cc, 0xd8c8ac];
      P.rect(x, 1, 4, 5, f[1]); P.rect(x, 1, 4, 1, f[0]); P.rect(x, 6, 4, 1, f[2]);
      P.rect(x, 7, 4, 1, f[1]); P.rect(x + 1, 8, 2, 1, f[2]);
    }
    P.rect(1, 0, 26, 1, mm);
    // bordsskivan och skynket
    P.rect(0, 18, 28, 1, 0xe8b878); P.rect(0, 19, 28, 1, 0xc98e52);
    P.rect(1, 20, 26, 5, m); P.rect(1, 20, 26, 1, l); P.rect(1, 20, 1, 5, l); P.rect(26, 20, 1, 5, mm); P.rect(1, 24, 26, 1, mm);
    for (let x = 4; x < 26; x += 6) P.px(x, 22, 0xfff8ec);
    P.rect(1, 25, 26, 1, 0x7c4a2a);
    // hjulen
    for (const x of [6, 21]) { P.ellips(x, 27, 2, 2, 0x544c46); P.px(x, 27, 0xb0a898); P.px(x - 1, 26, 0x8a8278); }
    Q.kontur();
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
  vagn: ['k.......', '.kssssss', '.ksSsSss', '.kssssss', '..ssssss', '..k...k.', '..k...k.'],
  guldvagn: ['J.......', '.JYYyyyy', '.JyYyYyj', '.Jyyyyyj', '..yjjjjj', '..k...k.', '..k...k.'],
  skylt: ['bbbbbbbb', 'bYyyyyyb', 'byrrrryb', 'byyyyyyb', 'bbbbbbbb', '...nn...', '...nn...'],
  hylla: ['bbbbbbbb', 'brgyruyb', 'bbbbbbbb', 'byrugryb', 'bbbbbbbb', 'n......n'],
  kyl: ['.U..U..U', '..U.U.U.', '...UUU..', 'UUUUUUUU', '...UUU..', '..U.U.U.', '.U..U..U'],
  radio: ['......k.', '.....k..', 'rrrrrrrr', 'rkkkrwwr', 'rkkkrwwr', 'rkkkrrrr', 'rrrrrrrr'],
  rea: ['...yyyyy', '..yYyyyy', '.yyyyrry', 'ykyyyyyy', '.yyyrryy', '..yyyyyy', '...jjjjj'],
  kassa: ['...GGG..', '..sssss.', 'ssssssss', 'sSkSkSks', 'ssssssss', 'bbbbbbbb', 'nnnnnnnn'],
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
};
export function ikon(namn) { return karta('i:' + namn, (IKON[namn] || IKON.hjalp).map((r) => r.replace(/ /g, '.'))); }

// ---------- kassabanan: disken står lodrätt med löpande band uppifrån och kassaapparaten längst ner ----------
// s4: kassamodellerna. disk = [bas, överkant, vänsterkant, högerkant, fot], app = kassaapparaten [bas, ljus, mörk]
const KASSA_STIL = {
  null: { disk: [0xa46a3a, 0xe8b878, 0xc98e52, 0x7c4a2a, 0x56321e], app: [0xd8d0c0, 0xfff8ec, 0xb0a898] },
  retro: { disk: [0xc8503e, 0xff9a84, 0xe8705a, 0xa03a32, 0x762a2a], app: [0xf2e0b8, 0xfff8ec, 0xc8a062] },
  krom: { disk: [0xb0a898, 0xfff8ec, 0xd8d0c0, 0x8a8278, 0x544c46], app: [0x8cb0c0, 0xb8d8ff, 0x4e6e86] },
};
export function kassaBana(oppen, sjalv, stil = null) {
  const ks = KASSA_STIL[stil] || KASSA_STIL.null, dk = ks.disk;
  return cache(`bana:${oppen}:${sjalv}:${stil}`, 16, 34, (P) => {
    P.rect(1, 0, 14, 32, dk[0]); P.rect(1, 0, 14, 1, dk[1]); P.rect(1, 0, 1, 32, dk[2]); P.rect(14, 0, 1, 32, dk[3]);
    P.rect(1, 30, 14, 3, dk[4]);
    if (stil === 'retro') for (let y = 4; y < 30; y += 5) P.rect(2, y, 1, 2, 0xfff8ec);   // vita prickar längs kanten
    if (stil === 'krom') for (let y = 3; y < 30; y += 4) P.px(13, y, 0xfff8ec);           // blanka nitar
    // bandet
    P.rect(3, 2, 6, 18, 0x443e3c); for (let y = 3; y < 20; y += 3) P.rect(4, y, 4, 1, 0x645e58);
    P.rect(3, 20, 6, 2, 0xb0a898);
    // kassaapparaten
    const kf = sjalv ? [0x5a90dc, 0xb8d8ff, 0x3d6cb8] : ks.app;
    P.rect(4, 22, 10, 8, kf[0]); P.rect(4, 22, 10, 1, kf[1]); P.rect(5, 23, 6, 3, oppen ? 0x86c04a : 0x645e58); P.rect(5, 27, 8, 2, kf[2]);
    // lampan på stolpen
    P.rect(11, 2, 2, 6, 0x8a8278); P.rect(10, 0, 4, 3, oppen ? 0xf6d050 : 0x8a8278);
    P.kontur();
  });
}
// s4: kampanjskyltens stilar (CSS-färger, scen.js ritar skylten): bas, överkant, text, ram innanför kanten
export const SKYLT_STIL = {
  null: { bas: '#e2563a', ljus: '#ff9a84', text: '#fff8ec', ram: null },
  tra: { bas: '#c98e52', ljus: '#e8b878', text: '#3a2422', ram: '#7c4a2a' },
  gron: { bas: '#4c8a36', ljus: '#6fae4a', text: '#fff0a0', ram: '#d8a030' },
};
// s4: en liten bild av en stil till listan i Bygg → Utseende, med en mörk ram: en golvruta, en bit vägg, kassans nederdel
// eller en liten kampanjskylt. typ = butikens eget golv (standardvalet).
export function utsePrev(del, id, typ = 0) {
  const nyckel = `prev:${del}:${id}:${typ}`;
  let b = minne.get(nyckel);
  if (b) return b;
  const [w, h] = { golv: [18, 18], vagg: [18, 22], kassa: [18, 22], skylt: [22, 14] }[del];
  b = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const g = b.getContext('2d');
  g.fillStyle = '#56321e'; g.fillRect(0, 0, w, h);
  if (del === 'golv') g.drawImage(golvRuta(id ?? typ), 0, 0, 16, 16, 1, 1, 16, 16);
  else if (del === 'vagg') g.drawImage(vagg(16, typ, id), 0, 8, 16, 20, 1, 1, 16, 20);
  else if (del === 'kassa') { g.fillStyle = '#d8a868'; g.fillRect(1, 1, 16, 20); g.drawImage(kassaBana(true, false, id), 0, 14, 16, 20, 1, 1, 16, 20); }
  else {
    const s = SKYLT_STIL[id] || SKYLT_STIL.null;
    g.fillStyle = '#a8d65a'; g.fillRect(1, 1, w - 2, h - 2);
    g.fillStyle = '#8a8278'; g.fillRect(6, 1, 1, 3); g.fillRect(w - 7, 1, 1, 3);
    g.fillStyle = '#2a1c1e'; g.fillRect(2, 4, w - 4, 9);
    g.fillStyle = s.ram || s.bas; g.fillRect(3, 5, w - 6, 7);
    g.fillStyle = s.bas; g.fillRect(s.ram ? 4 : 3, s.ram ? 6 : 5, s.ram ? w - 8 : w - 6, s.ram ? 5 : 7);
    g.fillStyle = s.ljus; g.fillRect(s.ram ? 4 : 3, s.ram ? 6 : 5, s.ram ? w - 8 : w - 6, 1);
    g.fillStyle = s.text; g.fillRect(6, 8, w - 12, 1); g.fillRect(6, 9, 4, 1);
  }
  minne.set(nyckel, b);
  return b;
}
export function tomBana() {
  return cache('tombana', 16, 34, (P) => { for (let y = 0; y < 34; y += 3) { P.px(0, y, 0xc8a062); P.px(15, y, 0xc8a062); } for (let x = 0; x < 16; x += 3) { P.px(x, 0, 0xc8a062); P.px(x, 33, 0xc8a062); } });
}
// skyltfönstret längst ner (glas med dörr) och entréns skjutdörr
export function fasad(w) {
  return cache(`fasad:${w}`, w, 22, (P) => {
    P.rect(0, 0, w, 22, 0x7c4a2a); P.rect(0, 0, w, 2, 0x56321e);
    for (let x = 2; x < w - 2; x += 22) { P.rect(x, 4, 19, 14, 0xa8e4f0); P.rect(x + 2, 5, 3, 6, 0xfff8ec); P.rect(x, 4, 19, 1, 0x6cc4e4); }
    P.rect(0, 19, w, 3, 0x8a8278); P.rect(0, 19, w, 1, 0xb0a898);
  });
}
// en tom plats i Hildas gamla butik: dammiga kartonger, en kvast och spindelväv (försvinner när avdelningen byggs)
export function dammigt(w, n) {
  return cache(`damm:${w}:${n}`, w, 20, (P) => {
    const r = A().rng(n * 97 + 3);
    for (let i = 0; i < 3; i++) {
      const bw = 9 + Math.floor(r() * 6), bh = 6 + Math.floor(r() * 5), x = 2 + Math.floor(r() * (w - bw - 4)), y = 19 - bh;
      P.rect(x, y, bw, bh, 0xc8a062); P.rect(x, y, bw, 1, 0xe2c27e); P.rect(x + Math.floor(bw / 2), y, 1, bh, 0xa07c48);
    }
    if (n % 2) { P.rect(w - 8, 4, 1, 15, 0x7c4a2a); P.rect(w - 10, 16, 5, 3, 0xd8a030); }
    for (let i = 0; i < 6; i++) P.px(Math.floor(r() * w), 12 + Math.floor(r() * 8), 0xd8c8ac);
    P.kontur();
  });
}
