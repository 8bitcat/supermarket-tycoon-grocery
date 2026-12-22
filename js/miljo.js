// Supermarket Tycoon – butikens bakgrund (golv, vägg och fasad) målad pixel för pixel i Pixelcity-stilen och
// cachad som en enda bild per butikssteg (scen.js ritar bara hyllor, kassor och folk ovanpå varje bildruta).
// Steg 0 mormor Hildas slitna hörnbutik: spräckligt linoleum, flagnande färg, mörk träpanel, gammal träfasad.
// Steg 1 uppfräschad: skurat linoleum, nymålad vägg med bröstpanel i butikens färg, målad fasad.
// Steg 2 riktig butik: grå vinylplattor, vitt kakel, tak med lysrör, aluminiumfasad med glas.
// Steg 3 stormarknaden: flingig vinyl med accentplattor, ekgolv under första hyllraden, kakel, sprinklerrör,
// ventilationstrumma, ljuskäglor, gummimattor och kölinjer vid kassorna.
import { Pix, mul, mix, hash, bayer, vnoise, ramp, qd, clamp, rng, STEEL, OAK, GREEN_HI } from './pix.js';
import { accent, SLITEN, kassaBana, SKYLT_STIL } from './ritverk.js';

// ---------- golven ----------
function vinyl(x, y, w, acc, fin) {
  // stora, blanka plattor i två varma gräddtoner: ljus kant upptill till vänster, fog i skugga, en diagonal glans på
  // var fjärde platta och glesa korn. I stormarknaden lyser butikens färg i en platta här och där.
  const tx = x >> 4, ty = y >> 4, lx = x & 15, ly = y & 15, ljus = (tx + ty) & 1;
  let c = ljus ? 0xf0e6d0 : 0xe4d8c0;
  if (fin && ty % 4 === 3 && tx % 2 === 0) c = mix(0xf0e6d0, acc, 0.24);
  if (hash(tx, ty, 8) > 0.72) c = mix(c, 0xd8c8b0, 0.3);
  if (w > 0.35) c = mix(c, 0xcdbca4, 0.3);
  if (lx === 15 || ly === 15) return mix(c, 0xa08c7c, 0.55);
  if (lx === 0 || ly === 0) return mix(c, 0xffffff, 0.45);
  if (hash(tx, ty, 9) > 0.55) { const d = lx + ly; if (d === 9 || d === 10 || d === 13) return mix(c, 0xffffff, d === 13 ? 0.25 : 0.4); }
  const n = hash(x, y, 7);
  if (n > 0.985) return mix(c, 0xa89684, 0.5); if (n < 0.012) return mix(c, 0xffffff, 0.6);
  return c;
}
function plank(x, y, pal, seed, w) {
  const PH = 7, row = Math.floor(y / PH), ly = y - row * PH;
  const off = (hash(row, 3, seed) * 97) | 0, len = 44 + ((hash(row, 4, seed) * 40) | 0);
  const seg = Math.floor((x + off) / len), lx = x + off - seg * len, ps = hash(seg, row, seed + 2);
  let v = 0.5 + (ps - 0.5) * 0.3;
  const gy = ly + Math.sin((lx + ps * 40) * 0.085) * 1.3;
  let grain = Math.sin(gy * 2.2 + ps * 9) * 0.06 + (vnoise(x * 0.14 + seg * 31, y * 1.1, 1, seed + 3) - 0.5) * 0.16;
  if (ps > 0.58) {
    const kx = 10 + ((hash(seg, row, seed + 6) * (len - 20)) | 0), ky = 2 + ((hash(seg, row, seed + 7) * 3) | 0), d = Math.hypot((lx - kx) / 2.1, ly - ky);
    if (d < 1) grain -= 0.3 - d * 0.1; else if (d < 3.2) grain += Math.cos(d * 3.4) * 0.07 - 0.03;
  }
  v += grain * (1 - w * 0.55) + (hash(x, y, seed) - 0.5) * 0.05 + w * 0.08;
  if (ly === PH - 1) v = v * 0.55 - 0.04; else if (ly === 0) v += 0.07;
  if (lx === len - 1) v = v * 0.55 - 0.03; else if (lx === 0) v += 0.05;
  let c = ramp(pal, v);
  if (w > 0) c = mix(c, 0xb8ac98, w * 0.16);
  return mul(c, 0.97 + hash(x, y, seed + 9) * 0.06);
}
// linoleum i rutor om 8: steg 0 spräckligt och genomslitet, steg 1 skurat och bonat
function linoleum(x, y, w, steg) {
  const tx = x >> 3, ty = y >> 3, lx = x & 7, ly = y & 7, rut = (tx + ty) & 1;
  if (steg === 0) {
    // slitna plattor i grädde och salvia; några har spruckit och på ett par ställen syns brädgolvet under
    const h = hash(tx, ty, 8), bort = h > 0.955 || (w > 0.55 && h > 0.86);
    if (bort) { const b = (y >> 2) + 1; let c = hash(tx + (b & 1), b, 5) > 0.5 ? 0x7a5638 : 0x6c4a30; if ((y & 3) === 3) c = 0x4a3022; if (ly === 0 || lx === 0) c = 0x3e281e; return c; }
    let c = rut ? 0xcdbb90 : 0x93a184;
    c = mix(c, rut ? 0xa8946c : 0x748068, h < 0.35 ? 0.4 : h < 0.6 ? 0.18 : 0);
    if (vnoise(x, y, 13, 73) > 0.7) c = mix(c, 0x6e5a44, 0.28);                  // gamla fläckar
    if (lx === 7 || ly === 7) return mix(c, 0x4e3c30, 0.55);
    if (lx === 0 || ly === 0) return mix(c, 0xf0e2bc, 0.25);
    if (h > 0.8 && h < 0.88 && lx === ly + (ly > 3 ? 1 : 0)) return 0x5a4638;      // sprickan
    if (h > 0.88 && lx > 4 && ly > 4 && lx + ly > 11) return 0x5e4632;             // avslaget hörn
    if (hash(x, y, 7) > 0.97) c = mix(c, 0x5a4636, 0.35);
    return c;
  }
  let c = rut ? 0xf6ead0 : 0x9fc8a0;
  if (hash(tx, ty, 8) > 0.7) c = mix(c, rut ? 0xe6d6b4 : 0x86b48c, 0.45);
  if (w > 0.4) c = mix(c, 0xd8caa8, 0.22);
  if (lx === 7 || ly === 7) return mix(c, rut ? 0xb89e7c : 0x5e8c6c, 0.5);
  if (lx === 0 || ly === 0) return mix(c, 0xffffff, 0.4);
  if (lx + ly === 5 && lx > 1 && ly > 1 && hash(tx, ty, 9) > 0.6) return mix(c, 0xffffff, 0.5);
  return c;
}
// s4: de köpta golven
function koptGolv(id, x, y, w) {
  if (id === 'schack') {
    const tx = x >> 3, ty = y >> 3, lx = x & 7, ly = y & 7, rod = (tx + ty) & 1;
    let c = mul(rod ? 0xc8323a : 0xf0e6d0, 0.96 + hash(tx, ty, 8) * 0.07);
    if (lx === 0 || ly === 0) c = mix(c, 0xffffff, 0.3); else if (lx === 7 || ly === 7) c = mul(c, 0.78);
    if (hash(x, y, 7) > 0.95) c = mul(c, 0.9);
    return mix(c, 0xb8ac98, w * 0.12);
  }
  if (id === 'fiskben') {
    const lx = x % 8, d = Math.floor(x / 8) % 2 ? y + 7 - lx : y + lx, stav = Math.floor(d / 4) + Math.floor(x / 8) * 7;
    let v = 0.55 + (hash(stav, 2, 5) - 0.5) * 0.3 + (hash(x, y, 6) - 0.5) * 0.06;
    if (d % 4 === 3) v = 0.2; else if (d % 4 === 0) v += 0.12;
    return mix(ramp(OAK, v), 0xb8ac98, w * 0.14);
  }
  if (id === 'terrazzo') {
    let c = mul(0xcfc6b6, 1 + (vnoise(x, y, 18, 64) - 0.5) * 0.08);
    const k = hash(x >> 1, (y + (x >> 1)) >> 1, 9);
    if (k > 0.9) c = [0xd8563e, 0xf4f1ea, 0x3a7bd5, 0x646c76, 0xe8b230][Math.floor(hash(x >> 1, y >> 1, 10) * 5)];
    else if (hash(x, y, 7) > 0.9) c = mix(c, 0x8e887c, 0.35);
    if ((x & 15) === 0 || (y & 15) === 0) c = mix(c, 0x8a8070, 0.5);
    return mix(c, 0xb8ac98, w * 0.14);
  }
  if (id === 'sno') {
    // p5: isblå och gräddvita plattor (8 × 8) med en snöflinga mitt på varannan
    const tx = x >> 3, ty = y >> 3, lx = x & 7, ly = y & 7, ljus = (tx + ty) & 1;
    let c = mul(ljus ? 0xf2f0ea : 0xb8d4e8, 0.97 + hash(tx, ty, 8) * 0.05);
    const dx = Math.abs(lx - 3), dy = Math.abs(ly - 3);
    if (!ljus && ((dx === 0 && dy <= 2) || (dy === 0 && dx <= 2) || (dx === dy && dx === 1))) c = dx + dy === 0 ? 0xffffff : 0xf4f8fa;
    else if (ljus && hash(x, y, 7) > 0.93) c = 0xd8e8f2;
    if (lx === 7 || ly === 7) c = mix(c, 0x6a8aa4, 0.45); else if (lx === 0 || ly === 0) c = mix(c, 0xffffff, 0.35);
    return mix(c, 0xb8ac98, w * 0.12);
  }
  // mosaik: små blå plattor
  const tx = x >> 2, ty = y >> 2, lx = x & 3, ly = y & 3;
  let c = mul((tx + ty) & 1 ? 0x8ec4e4 : 0x6aa8d4, 0.92 + hash(tx, ty, 8) * 0.14);
  if (hash(tx, ty, 9) > 0.9) c = 0xf4f1ea;
  if (lx === 3 || ly === 3) c = 0x3a6a8a; else if (ly === 0) c = mix(c, 0xffffff, 0.3);
  return mix(c, 0xb8ac98, w * 0.1);
}
// en golvruta på 16 × 16 till listan i Bygg → Utseende (id null = butikens eget golv för steget)
export function golvProv(g, id, steg, butik, x0, y0) {
  const P = new Pix(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) P.px(x, y, id ? koptGolv(id, x, y, 0) : steg >= 2 ? vinyl(x + 16, y + 48, 0, accent(butik), steg === 3) : linoleum(x, y, 0, steg));
  g.drawImage(P.flush(), x0, y0);
}

// ---------- väggen (30 rader) ----------
function tegel(x, y) {
  const row = Math.floor(y / 4), off = (row & 1) * 4, col = Math.floor((x + off) / 8), bx = (x + off) % 8, by = y % 4;
  if (by === 3 || bx === 7) return hash(x, y, 65) > 0.7 ? 0xb8ac9c : 0xcabfae;
  let c = mul(0xa8563a, 0.84 + hash(col, row, 66) * 0.3);
  if (hash(col, row, 67) > 0.88) c = mix(c, 0x5a2a22, 0.35);
  return by === 0 ? mix(c, 0xffe8d0, 0.16) : c;
}
function tapet(stil, x, y) {
  if (stil === 'tegel') return tegel(x, y);
  if (stil === 'frost') {
    // p5: kvällsblå tapet med små snöflingor i förband och en frostkant upptill
    const ry = y % 8, cx = (x + (Math.floor(y / 8) % 2 ? 5 : 0)) % 10, ry2 = Math.abs(ry - 4), dx = Math.abs(cx - 4);
    let c = mul(0x3a5a8a, 0.95 + hash(x >> 1, y >> 1, 62) * 0.06 + (vnoise(x, y, 16, 63) - 0.5) * 0.08);
    if ((dx === 0 && ry2 <= 1) || (ry2 === 0 && dx <= 1)) c = dx + ry2 === 0 ? 0xf4f8fa : 0xb8d0e4;
    if (y < 4 + hash(x, 1, 64) * 3) c = mix(c, 0xeaf2f6, 0.55 + (3 - y) * 0.1);
    return c;
  }
  if (stil === 'rosa') { const lx = x % 6; return mul(lx < 2 ? 0xe87aa8 : lx === 3 ? 0xfff4f0 : 0xf8c8d8, 0.97 + hash(x >> 1, y >> 1, 62) * 0.05); }
  // gul: smörgul med små ruter
  const ry = (y + 3) % 6, rx = (x + (Math.floor((y + 3) / 6) % 2 ? 4 : 0)) % 8;
  let c = mul(0xf4d458, 0.97 + hash(x >> 1, y >> 1, 62) * 0.05);
  if (ry === 2 && rx === 1) c = 0xfff2a0; else if (ry === 3 && rx < 3) c = 0xfff2a0; else if (ry === 4 && rx === 1) c = 0xc89a1a;
  return c;
}
export function malaVagg(P, w, steg, butik, stil = null) {
  const acc = accent(butik), H = 30;
  if (steg < 2) {
    const W = steg === 0 ? SLITEN : null, panel = steg === 0 ? null : [mul(acc, 0.5), mix(acc, 0xf6ead0, 0.3), mix(acc, 0xfff4dc, 0.55), mix(acc, 0xfff4dc, 0.74), 0xfffaea];
    for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
      let c;
      if (y < 2) c = steg === 0 ? (y ? 0x5a3e30 : 0x7a5a42) : (y ? 0xe0caa0 : 0xfffaea);                 // taklisten
      else if (y < 18) {
        if (stil) c = tapet(stil, x, y);
        else if (steg === 0) {
          // gammal gulgrön puts som har släppt i sjok: teglet syns under, med en ljus brottkant
          c = 0xd2c48e; const n = vnoise(x, y, 15, 82); if (n > 0.62) c = 0xdccf9e; else if (n < 0.36) c = 0xc0b07c;
          const f = vnoise(x, y, 7, 81) + (vnoise(x, y, 23, 83) - 0.5) * 0.55;
          if (f > 0.7) { const row = y >> 2, bx = (x + (row & 1) * 3) % 6; c = (y & 3) === 3 || bx === 5 ? 0x9a7660 : (y & 3) === 0 ? 0xc87e5c : hash(Math.floor((x + (row & 1) * 3) / 6), row, 66) > 0.5 ? 0xb0624a : 0xa0543e; } else if (f > 0.665) c = 0xf0e6c0;
          else if (Math.abs(vnoise(x, y, 19, 85) - 0.5) < 0.008) c = 0x8e7e58;
        } else {
          // randig tapet med små blad i de breda ränderna
          const k = x % 12; c = k < 6 ? 0xfaf0d8 : 0xf2e2c0; if (k === 0 || k === 6) c = 0xe4cfa6;
          const by = (y + (Math.floor(x / 12) & 1) * 4) % 8; if ((k === 9 && by < 3) || (k === 8 && by === 1) || (k === 10 && by === 0)) c = mix(acc, 0xf2e2c0, 0.45);
        }
        if (y === 2) c = mul(c, 0.78); else if (y === 3) c = mul(c, 0.9);
      } else if (y < 28) {
        // bröstpanelen: stående brädor med spår
        const lx = x % 7, ton = hash(Math.floor(x / 7), 1, 87);
        if (steg === 0) { c = ton > 0.6 ? 0x74523e : ton > 0.25 ? W[2] : 0x5e4234; if (lx === 6) c = W[0]; else if (lx === 0) c = W[3]; if (ton > 0.45 && lx === 3 && (y === 22 || y === 23)) c = W[1]; if (y === 18) c = W[4]; else if (y === 19) c = W[0]; else if (y === 27) c = W[0]; }
        else { c = panel[2]; if (lx === 6) c = panel[1]; else if (lx === 0) c = panel[3]; if (y === 18) c = mix(acc, 0xffffff, 0.35); else if (y === 19) c = acc; else if (y === 20) c = panel[1]; else if (y === 27) c = panel[0]; }
      } else c = y === 28 ? 0x4a3230 : 0x2a1a22;
      P.px(x, y, c);
    }
    if (steg === 1) for (let x = 30; x < w - 20; x += 62) {
      // skomakarlampor i butikens färg med en varm ljuskägla i tre plattor
      for (let k = 0; k < 9; k++) P.rect(x + 9 - 5 - k, 6 + k, 10 + 2 * k, 1, 0xffe9a0, 0.3 - k * 0.028);
      P.vl(x + 9, 0, 2, 0x6a4a42); P.rect(x + 6, 2, 7, 2, acc); P.hl(x + 6, 2, 4, mix(acc, 0xffffff, 0.4)); P.rect(x + 4, 4, 11, 1, mul(acc, 0.7)); P.hl(x + 6, 5, 7, 0xfffbe0);
    }
    return;
  }
  const fog = mix(acc, 0xe8dcc0, 0.6);
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
    let c;
    if (y < 5) c = y === 0 ? 0x5a4450 : y === 4 ? 0x3a2a36 : x % 24 === 0 ? 0x3a2a36 : x % 24 === 1 ? 0x5a4450 : 0x4a3844;                       // mörkt innertak i kassetter
    else if (y < 24) {
      if (stil) c = tapet(stil, x, y);
      else {
        // glaserat kakel i förband: gräddvitt, ljus överkant, och en rad i butikens färg i steg 3
        const row = Math.floor((y - 5) / 4), off = (row & 1) * 4, lx = (x + off) % 8, ly = (y - 5) % 4, h = hash(Math.floor((x + off) / 8), row, 62);
        c = h > 0.7 ? 0xf0e8d4 : h < 0.2 ? 0xfffaf0 : 0xf8f2e2;
        if (steg === 3 && row === 3) c = h > 0.5 ? mix(acc, 0xffffff, 0.22) : mix(acc, 0xffffff, 0.34);
        if (ly === 3 || lx === 7) c = steg === 3 ? fog : 0xcfc2ae; else if (ly === 0) c = mix(c, 0xffffff, 0.6); else if (lx === 0) c = mix(c, 0xffffff, 0.35);
      }
    } else if (y < 28) c = y === 24 ? mix(acc, 0xffffff, 0.45) : y === 27 ? mul(acc, 0.5) : y === 26 ? mul(acc, 0.8) : acc;                    // listen i butikens färg
    else c = y === 28 ? 0x4a3230 : 0x2a1a22;
    P.px(x, y, c);
  }
  P.darken(0, 5, w, 1, 0.8); P.darken(0, 6, w, 1, 0.92);
  if (steg === 3) {
    // en rad kopparrör längs taket med fästen
    for (let x = 0; x < w; x++) { P.px(x, 6, 0xe8a070); P.px(x, 7, 0xb8683e); P.px(x, 8, 0x8a4630, 0.5); if (x % 40 < 2) { P.px(x, 5, 0x6a4a42); P.px(x, 6, 0xf4c49a); P.px(x, 7, 0x8a4630); } }
  }
  // taklampor med varm ljuskägla i plattor
  for (let x = 12; x < w - 10; x += 56) {
    for (let k = 0; k < 10; k++) P.rect(x - k, 5 + k, 24 + 2 * k, 1, 0xffe9a0, 0.26 - k * 0.022);
    P.rect(x, 0, 24, 4, 0x3a2a36); P.rect(x + 1, 1, 22, 2, 0xfff6d0); P.hl(x + 1, 1, 22, 0xffffff); P.vl(x + 8, 1, 2, 0xe8cf98); P.vl(x + 16, 1, 2, 0xe8cf98);
  }
}

// ---------- fasaden längst ner (22 rader, sedd inifrån) ----------
export function malaFasad(P, y0, w, steg, butik) {
  const acc = accent(butik), a = [mul(acc, 0.45), mul(acc, 0.72), acc, mix(acc, 0xffffff, 0.3), mix(acc, 0xffffff, 0.55)];
  const K = steg === 0 ? SLITEN : steg === 1 ? a : [0x7a6656, 0xc4b092, 0xecdfc2, 0xfaf2de, 0xfffcf2];
  const sten = steg === 0 ? [0x8e8078, 0x6a5c58, 0x443a3c] : [0xd8ccb8, 0xae9e90, 0x6a5c58], del = steg >= 2 ? 26 : 22;
  for (let y = 0; y < 22; y++) for (let x = 0; x < w; x++) {
    const lx = (x - 2 + del * 10) % del; let c;
    if (y === 0) c = K[4]; else if (y === 1) c = K[2]; else if (y === 2) c = steg >= 2 ? acc : K[0]; else if (y === 3) c = steg >= 2 ? a[0] : K[1];
    else if (y >= 19) c = sten[y - 19];
    else if (y >= 16) c = steg >= 2 ? (y === 16 ? a[3] : y === 18 ? a[0] : a[2]) : y === 16 ? K[4] : y === 18 ? K[1] : K[2];
    else if (lx === del - 2) c = K[3]; else if (lx === del - 1) c = K[1]; else if (lx === 0) c = K[0];
    else {
      // glaset i två plattor blått, gatans ljus nertill och två sneda reflexer per ruta
      const g = steg === 0 ? [0x6c8e94, 0x8aa8a4, 0xa8bcac] : [0x66b0dc, 0x8accea, 0xb8e6f4];
      c = y < 8 ? g[0] : y < 13 ? g[1] : g[2];
      const d = lx + y; if (steg > 0) { if (d === 12 || d === 13 || d === 16) c = mix(c, 0xffffff, 0.55); } else { if (d === 13) c = mix(c, 0xffffff, 0.3); if (vnoise(x, y, 5, 92) > 0.68) c = mix(c, 0x8a7a58, 0.4); }
      if (y === 4) c = mix(c, 0x2a1a30, 0.35);
      if (steg < 2 && (lx === 10 || y === 10)) c = K[steg === 0 ? 2 : 3];                                  // spröjs
    }
    P.px(x, y0 + y, c);
  }
}

// ---------- hela bakgrunden ----------
// o = { w, h, steg, butik, golv, vagg (s4-val eller null), gangar: [[ax, ay, bx, by, r]…] (gångstråk, slitage),
//       ekTill (y där ekgolvet slutar, steg 3), kassor: [{ banaX, betalY, koY }…], inX, dorrY, lampor } – allt räknat från butikens
//       övre vänstra hörn. → canvas w × h
export function bakgrund(o) {
  const { w, h, steg, butik } = o, P = new Pix(w, h), acc = accent(butik), VH = 30;
  const slit = (x, y) => {
    let s = 0;
    for (const [ax, ay, bx, by, r] of o.gangar) {
      const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? clamp(((x - ax) * dx + (y - ay) * dy) / L, 0, 1) : 0, d = Math.hypot(x - ax - dx * t, y - ay - dy * t) / r;
      if (d < 1) s = Math.max(s, 1 - d * d);
    }
    return s * (0.45 + vnoise(x, y, 9, 61) * 0.55);
  };
  const ek = steg === 3 && !o.golv ? o.ekTill : 0;
  for (let y = VH; y < o.dorrY; y++) for (let x = 0; x < w; x++) {
    const s = slit(x, y);
    // s9: o.ox/o.oy flyttar golvets mönster så att plattorna följer butikens rutnät
    const gx = x + (o.ox || 0), gy = y + (o.oy || 0);
    P.px(x, y, o.golv ? koptGolv(o.golv, gx, gy, s) : y < ek ? plank(gx, gy, OAK, 11, s) : steg >= 2 ? vinyl(gx, gy, s, acc, steg === 3) : linoleum(gx, gy, s, steg));
  }
  if (ek) for (let x = 0; x < w; x++) { P.px(x, ek, STEEL[4]); P.px(x, ek + 1, STEEL[2]); }     // övergångslist i aluminium
  // skosulornas streck (alla golv utom Hildas, som redan är slitet)
  if (steg > 0) for (let i = 0; i < 90; i++) {
    const x = 4 + ((hash(i, 1, 81) * (w - 8)) | 0), y = VH + 12 + ((hash(i, 2, 81) * (o.dorrY - VH - 16)) | 0);
    if (hash(i, 3, 81) > 0.1 + slit(x, y) * 0.9) continue;
    if (i % 3) continue;
    const len = 3 + ((hash(i, 4, 81) * 3) | 0), a0 = hash(i, 5, 81) * Math.PI, a = 0.16;
    for (let k = 0; k < len; k++) P.px(Math.round(x + Math.cos(a0) * k), Math.round(y + Math.sin(a0) * k * 0.55), 0x2e2a2a, a);
  }
  // kassorna: ståmatta där kunden betalar, kölinje i butikens färg och gula «vänta här»-streck (steg 2–3)
  if (steg >= 2) for (const k of o.kassor) {
    const m0 = k.banaX - 6, my0 = k.betalY - 6;
    for (let y = my0; y < my0 + 9; y++) for (let x = m0; x < m0 + 11; x++) {
      let c = (x + y) & 1 ? 0x3a3e46 : 0x30343c;
      if ((x - m0) % 3 === 1 && (y - my0) % 3 === 1) c = 0x4a4e58;
      if (x === m0 || y === my0) c = 0x5a5e68; else if (x === m0 + 10 || y === my0 + 8) c = 0x1e2026;
      P.px(x, y, c);
    }
    if (steg === 3) { for (let x = m0; x < m0 + 11; x += 4) P.hl(x, k.koY + 1, 2, 0xf0c020); P.vl(m0 - 1, k.koY + 4, k.betalY - k.koY - 12, acc, 0.8); }
  }
  // dörrmattan innanför ingången och utgången (22 dec), med en pil in respektive ut från steg 2
  for (const [dX, ut] of [[o.inX, false], [o.utX, true]]) {
    if (dX == null) continue;
    const mw = 24, mx = clamp(Math.round(dX - mw / 2), 0, w - mw), my = o.dorrY - 12;
    for (let y = my; y < o.dorrY; y++) for (let x = mx; x < mx + mw; x++) {
      let c;
      if (steg === 0) { c = hash(x, y, 51) > 0.35 ? 0x6a4a3a : 0x4a3428; if (vnoise(x, y, 4, 52) > 0.66) continue; }
      else if (steg === 1) c = mul(acc, 0.62 + ((x + y) % 2) * 0.1);
      else { c = (x + y) % 2 ? 0x4a3e4c : 0x54485a; if (x < mx + 2 || x >= mx + mw - 2 || y < my + 2) c = mul(ut ? 0xc8443a : acc, 0.62); }
      P.px(x, y, c);
    }
    if (steg >= 1) P.hl(mx, my, mw, steg === 1 ? mix(acc, 0xffffff, 0.3) : ut ? 0xe86a5c : mix(acc, 0xffffff, 0.2));
    if (steg >= 1) for (let x = mx + 1; x < mx + mw; x += 2) P.px(x, my - 1, 0xe8d8b4);                      // fransar
    if (steg >= 2 && !ut) { const cx = mx + (mw >> 1); for (let k = 0; k < 3; k++) P.hl(cx - k, my + 4 + k, 1 + k * 2, GREEN_HI); P.rect(cx - 1, my + 7, 3, 3, GREEN_HI); }   // pil in
    if (steg >= 2 && ut) { const cx = mx + (mw >> 1); P.rect(cx - 1, my + 3, 3, 3, 0xf47a6e); for (let k = 0; k < 3; k++) P.hl(cx - 2 + k, my + 6 + k, 5 - k * 2, 0xf47a6e); }      // pil ut
  }
  // taklampornas spegling i det blanka golvet
  if (steg >= 2 && !ek || steg >= 2) for (let y = VH + 44, r = 0; y < o.dorrY - 20; y += 58, r++) for (let x = 30 + (r & 1) * 28; x < w - 16; x += 56) {
    if (y < ek + 8) continue;
    P.ellips(x, y, 13, 3, 0xffffff, 0.16); P.ellips(x - 1, y, 7, 1, 0xffffff, 0.26);
  }
  // väggens skugga på golvet
  P.darken(0, VH, w, 1, 0.72); P.darken(0, VH + 1, w, 1, 0.84); for (let x = 0; x < w; x++) if (bayer(x, VH + 2) < 0.5) P.darken(x, VH + 2, 1, 1, 0.9);
  malaVagg(P, w, steg, butik, o.vagg);
  malaFasad(P, o.dorrY, w, steg, butik);
  // fasadens skugga på golvet
  P.darken(0, o.dorrY - 1, w, 1, 0.86);
  return P.flush();
}
// s4: en liten bild av en stil till listan i Bygg → Utseende, med en mörk ram: en golvruta eller en bit vägg
export function vaggProv(g, id, steg, butik, x0, y0) {
  const P = new Pix(32, 30);
  malaVagg(P, 32, steg, butik, id);
  g.drawImage(P.flush(), 14, steg >= 2 ? 8 : 2, 16, 20, x0, y0, 16, 20);
}

// ---------- Bygg → Utseende: små förhandsbilder ----------
const prevMinne = new Map();
export function utsePrev(del, id, steg, butik) {
  const nyckel = `${del}:${id}:${steg}:${butik}`;
  let b = prevMinne.get(nyckel);
  if (b) return b;
  const [w, h] = { golv: [18, 18], vagg: [18, 22], kassa: [18, 22], skylt: [22, 14] }[del];
  b = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const g = b.getContext('2d');
  g.fillStyle = '#221a26'; g.fillRect(0, 0, w, h);
  if (del === 'golv') golvProv(g, id, steg, butik, 1, 1);
  else if (del === 'vagg') vaggProv(g, id, steg, butik, 1, 1);
  else if (del === 'kassa') {
    for (let y = 0; y < 20; y += 16) golvProv(g, null, steg, butik, 1, 1 + y);
    g.fillStyle = '#221a26'; g.fillRect(0, 21, w, 1);
    g.drawImage(kassaBana(true, false, id, steg, butik), 0, 12, 16, 20, 1, 1, 16, 20);
  } else {
    const s = SKYLT_STIL[id] || SKYLT_STIL.null;
    g.fillStyle = '#d8d2c6'; g.fillRect(1, 1, w - 2, h - 2);
    g.fillStyle = '#8a8690'; g.fillRect(6, 1, 1, 3); g.fillRect(w - 7, 1, 1, 3);
    g.fillStyle = '#221a26'; g.fillRect(2, 4, w - 4, 9);
    g.fillStyle = s.ram || s.bas; g.fillRect(3, 5, w - 6, 7);
    g.fillStyle = s.bas; g.fillRect(s.ram ? 4 : 3, s.ram ? 6 : 5, s.ram ? w - 8 : w - 6, s.ram ? 5 : 7);
    g.fillStyle = s.ljus; g.fillRect(s.ram ? 4 : 3, s.ram ? 6 : 5, s.ram ? w - 8 : w - 6, 1);
    g.fillStyle = s.text; g.fillRect(6, 8, w - 12, 1); g.fillRect(6, 9, 4, 1);
  }
  prevMinne.set(nyckel, b);
  return b;
}

// ---------- s9 / r2-u2 / 21 dec: det som ligger utanför butiken ----------
// Butiken står för sig själv på en gräsplätt, med trottoar och parkering framför (Carl 21 dec: «parkeringsplats
// framför och gräs runt själva butiken, inte ett hus som bakgrund»; förut husets tegelfasad). Gräset och parkeringen
// följer butikens steg: steg 0 torrt gräs med jordfläckar och en sprucken parkering med blekta linjer och en gammal
// bil, steg 1 grönt gräs och nymålade linjer, steg 2–3 frodigt gräs med blommor och fler bilar. Övergångsstället
// ligger mitt för dörren (dx), där kunderna går ut. Ljuset kommer uppifrån vänster. Cachas per storlek, steg och dörr.
const GRAS = [
  [0x5a6a30, 0x7c8a3e, 0x98a44c, 0xc0c468],     // steg 0: torrt
  [0x357240, 0x52984a, 0x6cb454, 0x9cd468],     // steg 1: grönt
  [0x2f7644, 0x4ca250, 0x68bc58, 0xa0dc6c],     // steg 2–3: frodigt
];
const JORD = [0x5c4030, 0x80603e, 0xa07e50];
const BLOMMOR = [[0xffd84a, 0xe8902e], [0xfffaea, 0xffd84a], [0xf88aa8, 0xffe9b0], [0xe8483e, 0xffd84a], [0xa890f0, 0xffe9b0]];
const BILAR = [[0x8a2430, 0xd8443c, 0xf47a62], [0x264a8c, 0x3f7fd0, 0x7ab4f0], [0xb8761e, 0xf0b63a, 0xffe07a],
  [0x24664a, 0x3a9e62, 0x78cc86], [0xa89884, 0xf0e6d0, 0xfffcf2], [0x5a3a78, 0x8e60c8, 0xb890e4], [0x1f6a70, 0x36a59a, 0x7ad4c4]];
const RUTA_P = 20, STALL_H = 22, ZEBRA_W = 14, KANT_H = 7;
// en rund buske eller trädkrona i fyra toner: ljuset uppifrån vänster, med bladklasar i kanten
function krona(P, cx, cy, rx, ry, g, fro) {
  const inne = (x, y) => { const v = Math.atan2(y / ry, x / rx), k = 1 + Math.sin(v * 7 + fro) * 0.09; return Math.hypot(x / rx, y / ry) <= k; };
  for (let y = -ry - 2; y <= ry + 2; y++) for (let x = -rx - 2; x <= rx + 2; x++) {
    if (!inne(x, y)) { if (inne(x - 1, y) || inne(x, y - 1) || inne(x + 1, y) || inne(x, y + 1)) P.px(cx + x, cy + y, mix(mul(g[0], 0.5), 0x2a1a2a, 0.35)); continue; }
    const l = -(x / rx) * 0.55 - (y / ry) * 0.8 + (hash((x + 40) >> 1, (y + 40) >> 1, fro) - 0.5) * 0.7;
    P.px(cx + x, cy + y, l > 0.62 ? g[3] : l > 0.1 ? g[2] : l > -0.45 ? g[1] : g[0]);
  }
}
const uteMinne = new Map();
// fri = [x0, x1, y0]: rutan där butiken står eller kan växa, där inget träd får stå
export function utsida(w, h, gataY, steg = 0, dx = -1, fri = null) {
  const nyckel = `${w}:${h}:${gataY}:${steg}:${dx}:${fri}`;
  let b = uteMinne.get(nyckel);
  if (b) return b;
  if (uteMinne.size > 6) uteMinne.clear();
  const P = new Pix(w, h), s = Math.min(2, steg), g = GRAS[s];
  // gräset: klippta ränder i två närliggande toner och mjuka fläckar; i steg 0 bara fläckar
  for (let y = 0; y < Math.min(h, gataY); y++) for (let x = 0; x < w; x++) {
    const n = vnoise(x, y, 20, 61);
    let c = g[1];
    if (s > 0 && ((x + y) >> 4) & 1) c = mix(g[1], g[2], 0.35);
    if (n > 0.68) c = mix(c, g[2], 0.6); else if (n < 0.24) c = mix(c, g[0], 0.45);
    if (y >= gataY - 3) c = mix(c, g[0], y === gataY - 1 ? 0.8 : 0.4);                                  // kanten mot trottoaren
    P.px(x, y, c);
  }
  // steg 0: nötta jordfläckar med ojämn kant, ljus nederkant och ett par stenar
  if (s === 0) for (let i = 0; i < Math.ceil(w * gataY / 2300); i++) {
    const cx = Math.floor(hash(i, 1, 77) * w), cy = Math.floor(hash(i, 2, 77) * (gataY - 8)), rx = 5 + Math.floor(hash(i, 3, 77) * 6), ry = 2 + Math.floor(hash(i, 4, 77) * 3);
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
      const d = (x * x) / (rx * rx) + (y * y) / (ry * ry) + (hash(cx + x, cy + y, 5) - 0.5) * 0.3;
      if (d <= 1) P.px(cx + x, cy + y, y < 0 && d > 0.55 ? JORD[0] : d < 0.3 ? mix(JORD[1], JORD[2], 0.4) : JORD[1]);
    }
    P.hl(cx - 1, cy, 2, 0xc8b89c); P.px(cx + 1, cy + 1, JORD[0]); P.px(cx, cy + 1, 0x9a8870);
  }
  // grästuvor i klungor: tre strån med ljusa toppar, glesare emellan
  for (let cy = 0; cy * 6 < gataY - 5; cy++) for (let cx = 0; cx * 8 < w; cx++) {
    const v = hash(cx, cy, 63), klunga = vnoise(cx * 8, cy * 6, 30, 91), x = cx * 8 + Math.floor(hash(cx, cy, 64) * 5), y = cy * 6 + 4 + Math.floor(hash(cx, cy, 65) * 3);
    if (y >= gataY - 3 || v < 0.75 - klunga * 0.6) continue;
    if (JORD.includes(P.get(x + 1, y))) continue;
    P.px(x, y, g[0]); P.px(x + 1, y, g[0]); P.px(x + 2, y, g[0]); P.px(x, y - 1, g[2]); P.px(x + 2, y - 1, g[2]); P.px(x + 1, y - 1, g[0]); P.px(x + 1, y - 2, g[3]); if (v > 0.8) P.px(x + 3, y - 1, g[3]);
  }
  // blommorna växer i grupper om tre till fem i samma färg, med blad och en skugga i gräset
  const grupper = s === 0 ? 4 : s === 1 ? 9 : 15;
  for (let i = 0; i < grupper; i++) {
    const gx = Math.floor(hash(i, 1, 97) * w), gy = 6 + Math.floor(hash(i, 2, 97) * (gataY - 16)), [f, m] = BLOMMOR[s === 0 ? 0 : i % BLOMMOR.length], n = 3 + Math.floor(hash(i, 3, 97) * 3);
    for (let k = 0; k < n; k++) {
      const x = gx + [0, 5, -4, 2, 8][k], y = gy + [0, 2, 3, 6, -2][k]; if (y > gataY - 5 || y < 3) continue;
      P.px(x + 1, y + 2, g[0]); P.px(x + 2, y + 2, g[0]); P.px(x, y + 1, g[0]);
      P.px(x, y - 1, f); P.px(x - 1, y, f); P.px(x + 1, y, f); P.px(x, y + 1, f); P.px(x, y, m); P.px(x - 1, y - 1, mix(f, 0xffffff, 0.45), 0.6);
    }
  }
  // buskar och träd i kanterna, aldrig där butiken står, kan växa eller har sin skylt (mitten)
  if (fri) {
    const [fx0, fx1, fy0] = fri, bl = s === 0 ? [0x566028, 0x74803a, 0x94a048, 0xbcc060] : [0x24603c, 0x3a8a48, 0x5cb052, 0x9cd868];
    const plats = [];
    for (let y = 16, i = 0; y < gataY - 8; y += 19 + Math.floor(hash(i, 5, 99) * 9), i++) for (const sida of [0, 1]) {
      const v = hash(i, 7 + sida, 99); if (v < 0.22) continue;
      const trad = v > 0.6, r = trad ? 9 : 5 + Math.floor(v * 4), x = sida ? w - 3 - Math.floor(hash(i, 9, 99) * 7) : 3 + Math.floor(hash(i, 11, 99) * 7);
      const yt = y + (sida ? 7 : 0);
      if (yt + r > fy0 - 6 ? (sida ? x - r - 2 < fx1 + 3 : x + r + 2 > fx0 - 1) : Math.abs(x - w / 2) < 74) continue;
      plats.push([x, yt, r, trad, i * 2 + sida]);
    }
    plats.sort((p, q) => p[1] - q[1]);
    for (const [x, y, r, trad, fro] of plats) {
      if (y + r + (trad ? 6 : 0) > gataY - 3) continue;
      if (trad) {
        P.ellips(x + 3, y + r + 5, r, 3, 0x1a2418, 0.3); P.rect(x - 2, y + r - 2, 5, 8, 0x4a2e26); P.rect(x - 1, y + r - 2, 3, 7, 0x86583a); P.vl(x - 1, y + r - 2, 7, 0xb07c50);
        krona(P, x, y, r, r - 1, bl, fro);
        if (s > 0 && fro % 3 === 0) for (const [ax, ay] of [[-4, -1], [2, -4], [4, 2], [-1, 4]]) { P.px(x + ax, y + ay, 0xe8483e); P.px(x + ax + 1, y + ay, 0xb8302e); P.px(x + ax, y + ay - 1, 0xff8a70); }   // äpplen
      } else {
        P.ellips(x + 2, y + r - 1, r, 2, 0x1a2418, 0.3); krona(P, x, y, r, Math.max(3, r - 2), bl, fro);
        if (s > 0) for (const [ax, ay] of [[-3, -1], [1, -2], [3, 1], [-1, 1]]) if (Math.abs(ax) < r - 1) { const f = BLOMMOR[(fro % 4) + 1][0]; P.px(x + ax, y + ay, f); P.px(x + ax + 1, y + ay, mix(f, 0x6a2a4a, 0.25)); }
      }
    }
  }
  if (gataY >= h) { b = P.flush(); uteMinne.set(nyckel, b); return b; }
  // trottoaren: varma stenplattor i två rader med ljus överkant, och kantstenen
  const ty = gataY, kant = Math.min(KANT_H, h - ty);
  for (let y = ty; y < ty + kant; y++) for (let x = 0; x < w; x++) {
    const ly = y - ty, rad2 = ly > 2 ? 1 : 0, lx = (x + rad2 * 5) % 10, t = hash(Math.floor((x + rad2 * 5) / 10), rad2, 70);
    let c = s === 0 ? (t > 0.6 ? 0x9a8c84 : 0x8e8078) : t > 0.6 ? 0xccbeae : 0xbeb0a2;
    if (ly === 0) c = s === 0 ? 0xb8aa9e : 0xe8dcc8;
    else if (ly === KANT_H - 2) c = s === 0 ? 0xa89a90 : 0xd8ccbc; else if (ly === KANT_H - 1) c = 0x54464e;
    else if (lx === 9 || ly === 2) c = s === 0 ? 0x6e605c : 0x978878;
    else if (s === 0 && hash(x, y, 71) > 0.93) c = 0x6e605c;
    if (s > 0 && dx >= 0 && Math.abs(x - dx) < 9 && ly === KANT_H - 2) c = (x >> 1) % 2 ? 0xffd84a : 0xe8a82e;     // gul kant vid övergången
    P.px(x, y, c);
  }
  // asfalten: varmgrå i plattor av två toner; i steg 0 lagade fläckar och sprickor med ogräs, sedan en brunn
  const ay = ty + KANT_H, asf = s === 0 ? 0x5e5458 : 0x504858;
  for (let y = ay; y < h; y++) for (let x = 0; x < w; x++) {
    let c = vnoise(x, y, 18, 78) > 0.6 ? mix(asf, 0xffffff, 0.05) : asf;
    const n = hash(x, y, 73); if (n > 0.98) c = mix(asf, 0xffffff, 0.16); else if (n < 0.015) c = mix(asf, 0x1a1020, 0.3);
    if (s === 0 && vnoise(x, y, 12, 79) > 0.7) c = 0x4a4048;
    if (y === ay) c = mix(asf, 0x1a1020, 0.45);
    P.px(x, y, c);
  }
  if (s === 0) for (let i = 0; i < 4; i++) {
    let x = Math.floor(hash(i, 1, 81) * w), y = ay + 2 + Math.floor(hash(i, 2, 81) * Math.max(1, h - ay - 8));
    P.px(x, y - 1, GRAS[0][3]); P.px(x + 1, y - 1, GRAS[0][1]); P.px(x - 1, y - 2, GRAS[0][2]);
    for (let j2 = 0; j2 < 7 && y < h; j2++) { P.px(x, y, 0x30262e); x += hash(i, j2, 83) > 0.5 ? 1 : -1; y++; }
  }
  const linje = s === 0 ? 0xb0a490 : 0xfff6e2;
  // övergångsstället mitt för dörren: vita ränder tvärs över asfalten
  const zx = dx >= 0 ? Math.round(dx - ZEBRA_W / 2) : -999;
  if (zx > -999) for (let y = ay + 1; y < h; y += 4) P.rect(zx, y, ZEBRA_W, 2, linje, s === 0 ? 0.7 : 1);
  // parkeringsrutorna och bilarna, om det finns plats; till vänster och höger om övergångsstället
  const py = ay + 2;
  if (h - py >= STALL_H) {
    const rutor = [];
    const fran = zx > -999 ? zx - 2 : Math.floor(w / 2);
    for (let x = fran - RUTA_P; x > -RUTA_P + 6; x -= RUTA_P) rutor.push(x);
    for (let x = (zx > -999 ? zx + ZEBRA_W + 2 : fran); x < w - 6; x += RUTA_P) rutor.push(x);
    // fler bilar ju finare butiken är: i steg 0 en eller två, i steg 2–3 drygt hälften av rutorna. Fast slumpföljd per
    // steg och bredd, så att bilarna står still mellan bildrutorna och när butiken byggs ut.
    const r = rng(w * 31 + s * 7 + 5), antal = Math.max(1, Math.round(rutor.length * [0.2, 0.4, 0.6][s]));
    const valda = new Set(rutor.map((_, i) => [i, r()]).sort((a, b) => a[1] - b[1]).slice(0, antal).map(([i]) => i));
    rutor.forEach((x, i) => {
      P.vl(x, py, STALL_H - 2, linje); P.vl(x + RUTA_P, py, STALL_H - 2, linje);
      if (valda.has(i)) bil(P, x + 2, py + 5, BILAR[Math.floor(r() * BILAR.length)], s === 0);
    });
    // körfältet nedanför: streckad mittlinje
    const my = py + STALL_H + 4;
    if (my < h - 1) for (let x = 0; x < w; x += 8) if (x + 4 < zx || x > zx + ZEBRA_W) P.hl(x, my, 4, linje, 0.8);
  }
  b = P.flush(); uteMinne.set(nyckel, b);
  return b;
}
// en parkerad bil bakifrån, 16 bred: rundat tak, bakruta med himlen i, lyktor, plåt, stötfångare, hjul och skugga
function bil(P, x, y, c, gammal) {
  const [m, f, l] = c, K = mix(mul(m, 0.45), 0x2a1a2a, 0.4), sk = mix(m, f, 0.5);
  P.rect(x - 1, y + 13, 19, 2, 0x1a1018, 0.4); P.rect(x + 1, y + 15, 15, 1, 0x1a1018, 0.25);
  P.rect(x, y + 10, 5, 4, 0x2a2028); P.rect(x + 11, y + 10, 5, 4, 0x2a2028); P.px(x + 1, y + 12, 0x54464e); P.px(x + 12, y + 12, 0x54464e);
  P.rect(x + 3, y - 2, 10, 2, K); P.rect(x + 2, y - 1, 12, 7, K); P.rect(x, y + 4, 16, 1, K); P.rect(x - 1, y + 5, 18, 7, K);
  P.hl(x + 4, y - 1, 8, l); P.rect(x + 3, y, 10, 5, f); P.vl(x + 3, y, 5, l); P.vl(x + 12, y, 5, m);
  P.rect(x + 4, y + 1, 8, 3, 0x3e6a94); P.hl(x + 4, y + 1, 8, 0x2e4e74); P.px(x + 5, y + 3, 0xa8dcf0); P.px(x + 6, y + 2, 0xa8dcf0); P.px(x + 9, y + 3, 0x7ab8d8);
  P.rect(x, y + 5, 16, 6, f); P.hl(x + 1, y + 5, 14, l); P.vl(x, y + 6, 4, l); P.vl(x + 15, y + 6, 5, m); P.hl(x + 1, y + 9, 14, sk);
  for (const lx of [x + 1, x + 13]) { P.rect(lx, y + 7, 2, 2, 0xe83a34); P.px(lx, y + 7, 0xffa080); }
  P.rect(x + 6, y + 7, 4, 2, 0xfff6de); P.px(x + 7, y + 8, 0x6a5a58); P.px(x + 8, y + 8, 0x6a5a58);
  P.hl(x, y + 11, 16, gammal ? 0x8a7a74 : 0xd8d0cc); P.hl(x, y + 12, 16, 0x5a4e58);
  if (gammal) { P.px(x + 3, y + 9, 0x8a5230); P.px(x + 4, y + 9, 0x8a5230); P.px(x + 4, y + 10, 0x6a3e28); P.px(x + 11, y + 6, m); }
}
