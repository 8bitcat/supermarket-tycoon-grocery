// Supermarket Tycoon – butikens bakgrund (golv, vägg och fasad) målad pixel för pixel i Pixelcity-stilen och
// cachad som en enda bild per butikssteg (scen.js ritar bara hyllor, kassor och folk ovanpå varje bildruta).
// Steg 0 mormor Hildas slitna hörnbutik: spräckligt linoleum, flagnande färg, mörk träpanel, gammal träfasad.
// Steg 1 uppfräschad: skurat linoleum, nymålad vägg med bröstpanel i butikens färg, målad fasad.
// Steg 2 riktig butik: grå vinylplattor, vitt kakel, tak med lysrör, aluminiumfasad med glas.
// Steg 3 stormarknaden: flingig vinyl med accentplattor, ekgolv under första hyllraden, kakel, sprinklerrör,
// ventilationstrumma, ljuskäglor, gummimattor och kölinjer vid kassorna.
import { Pix, mul, mix, hash, bayer, vnoise, ramp, qd, clamp, STEEL, OAK, GREEN_HI } from './pix.js';
import { accent, SLITEN, kassaBana, SKYLT_STIL } from './ritverk.js';

// ---------- golven ----------
function vinyl(x, y, w, acc, fin) {
  const tx = x >> 4, ty = y >> 4, lx = x & 15, ly = y & 15;
  let c = (tx + ty) & 1 ? 0xe8e5dc : 0xdedacf;
  if (fin && ty % 4 === 3 && tx % 2 === 0) c = mix(0xe8e5dc, acc, 0.16);     // en accentplatta ibland
  c = mul(c, 0.975 + hash(tx, ty, 8) * 0.05);
  c = mul(c, 1 + (vnoise(x, y, 22, 64) - 0.5) * 0.06 + (vnoise(x, y, 5, 67) - 0.5) * 0.03);
  const n = hash(x, y, 7);
  if (n > 0.972) c = mix(c, 0x8e887c, 0.42); else if (n > 0.95) c = mix(c, 0xb8b0a0, 0.4); else if (n > 0.935) c = mix(c, 0x9ab0a0, 0.25); else if (n < 0.022) c = mix(c, 0xffffff, 0.55);
  if (lx === 0 || ly === 0) { c = mix(c, 0x9e988c, 0.5); if (vnoise(x, y, 7, 65) > 0.58) c = mix(c, 0x6e685e, 0.35); }
  else if (lx === 1 || ly === 1) c = mix(c, 0xffffff, 0.28);
  else if (lx === 15 || ly === 15) c = mul(c, 0.975);
  else if (lx === 2 && ly === 2) c = mix(c, 0xffffff, 0.35);
  if (w > 0) c = mix(c, (tx + ty) & 1 ? 0xc4beb2 : 0xbcb6aa, w * 0.3);
  return mul(c, 0.985 + hash(x, y, 66) * 0.03);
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
  const tx = x >> 3, ty = y >> 3, lx = x & 7, ly = y & 7;
  if (steg === 0) {
    let c = (tx + ty) & 1 ? 0xb4a884 : 0x8c9680;
    c = mul(c, 0.93 + hash(tx, ty, 8) * 0.12);
    c = mul(c, 1 + (vnoise(x, y, 26, 64) - 0.5) * 0.24);
    const n = hash(x, y, 7);
    if (n > 0.9) c = mix(c, 0x5a5040, 0.3); else if (n < 0.05) c = mix(c, 0xe0d8c0, 0.3);
    if (lx === 0 || ly === 0) c = mix(c, 0x4a4236, 0.5);
    if (vnoise(x, y, 11, 73) > 0.76) c = mul(c, 0.84);                        // fläckar
    const v = vnoise(x, y, 17, 72) + w * 0.22;                                // slitet ända ner till underlaget
    if (v > 0.8) c = mix(0x6a5a48, 0x54463a, hash(x, y, 3)); else if (v > 0.77) c = mul(c, 0.66);
    if (Math.abs(vnoise(x, y, 31, 75) - 0.5) < 0.007) c = 0x3a3228;           // sprickor
    return c;
  }
  let c = (tx + ty) & 1 ? 0xeae0c6 : 0xa8c2a6;
  c = mul(c, 0.97 + hash(tx, ty, 8) * 0.05);
  c = mul(c, 1 + (vnoise(x, y, 22, 64) - 0.5) * 0.07);
  const n = hash(x, y, 7);
  if (n > 0.96) c = mix(c, 0x8a8a78, 0.25); else if (n < 0.03) c = mix(c, 0xffffff, 0.4);
  if (lx === 0 || ly === 0) c = mix(c, 0x8a8a78, 0.38); else if (lx === 1 && ly === 1) c = mix(c, 0xffffff, 0.4);
  if (w > 0) c = mix(c, 0xc8c0aa, w * 0.22);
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
    const W = steg === 0 ? SLITEN : null, panel = steg === 0 ? null : [mul(acc, 0.55), mul(acc, 0.8), mix(acc, 0xf4f1ea, 0.45), mix(acc, 0xffffff, 0.62), mix(acc, 0xffffff, 0.8)];
    for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
      let c;
      if (y < 2) c = steg === 0 ? (y ? 0x3a2e28 : 0x241a18) : (y ? 0xcfc6ae : 0xe8e0c8);                 // taklisten
      else if (y < 18) {
        if (stil) c = tapet(stil, x, y);
        else if (steg === 0) {
          // flagnande gulgrön färg: putsen syns där färgen släppt, med en skuggad kant, sprickor och en fuktfläck
          c = mul(0xc4be92, 0.95 + hash(x >> 1, y, 80) * 0.08 + (vnoise(x, y, 14, 82) - 0.5) * 0.12);
          const f = vnoise(x, y, 5, 81) + (vnoise(x, y, 23, 83) - 0.5) * 0.5;
          if (f > 0.7) c = mul(0xa8a296, 0.94 + hash(x, y, 84) * 0.1); else if (f > 0.66) c = 0x7e7868; else if (f > 0.63) c = mix(c, 0xe8e4c8, 0.5);
          if (Math.abs(vnoise(x, y, 19, 85) - 0.5) < 0.008) c = 0x5a5448;
          const fx = (x - w * 0.72) / 16, fukt = 1 - Math.hypot(fx, (y - 2) / 13);
          if (fukt > 0 && vnoise(x, y, 4, 86) < fukt + 0.3) c = mix(c, 0x7a6a44, Math.min(0.4, fukt * 0.55));
        } else c = mix(0xf6eeda, 0xe6dcc4, qd((y - 2) / 16, x, y, 3) * 0.8 + hash(x >> 1, y >> 1, 80) * 0.15);
        if (y === 2) c = mul(c, 0.8); else if (y === 3) c = mul(c, 0.92);
      } else if (y < 28) {
        // bröstpanelen: stående brädor
        const lx = x % 6, ton = hash(Math.floor(x / 6), 1, 87);
        if (steg === 0) { c = mul(W[2], 0.86 + ton * 0.3); if (lx === 5) c = W[0]; if (hash(x, y, 88) > 0.93) c = W[1]; if (y === 18) c = W[3]; else if (y === 27) c = W[0]; }
        else { c = mul(panel[2], 0.97 + ton * 0.05); if (lx === 5) c = panel[1]; else if (lx === 0) c = panel[3]; if (y === 18) c = acc; else if (y === 19) c = panel[4]; else if (y === 27) c = panel[0]; }
      } else c = y === 28 ? 0x2a2230 : 0x1a1422;
      P.px(x, y, c);
    }
    if (steg === 1) {
      // enkla taklampor med ljuskäglor
      for (let x = 30; x < w - 20; x += 62) { P.ell(x + 9, 9, 22, 12, 0xfffbe8, 0.2, 3); P.rect(x, 0, 18, 3, 0x8a8478); P.rect(x + 1, 1, 16, 2, 0xfffbe8); P.hl(x + 1, 1, 16, 0xffffff); }
    }
    return;
  }
  const fog = mix(acc, 0xdde8dc, 0.66);
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
    let c;
    if (y < 5) {                                                                     // tak med akustikplattor
      c = mix(0x464a54, 0x3a3e48, y / 5);
      if (x % 32 === 0 || y === 4) c = 0x2e323a;
      if (hash(x, y, 61) > 0.9) c = mix(c, 0x5a5e68, 0.5);
    } else if (y < 24) {
      if (stil) c = tapet(stil, x, y);
      else {
        // vitt kakel i förband med fog i butikens färg (steg 3) eller grå fog (steg 2)
        const row = Math.floor((y - 5) / 4), off = (row & 1) * 4, lx = (x + off) % 8, ly = (y - 5) % 4;
        c = mix(0xeef4ec, 0xdde8dc, hash(Math.floor((x + off) / 8), row, 62) * 0.6);
        if (ly === 3 || lx === 7) c = steg === 3 ? fog : 0xbcc4c8; else if (ly === 0) c = mix(c, 0xffffff, 0.5);
      }
    } else if (y < 28) {                                                             // randen i butikens färg
      c = y === 24 ? mix(acc, 0xffffff, 0.35) : y === 27 ? mul(acc, 0.5) : mix(acc, mul(acc, 0.7), (y - 24) / 4);
      if (steg === 2 && y > 24 && y < 27) c = mix(c, 0xd8dce2, 0.25);
    } else c = y === 28 ? 0x2a2230 : 0x1a1422;
    P.px(x, y, c);
  }
  if (steg === 3) {
    // rött sprinklerrör och ventilationstrumma längs taket
    for (let x = 0; x < w; x++) {
      P.px(x, 5, 0xc03030); P.px(x, 6, 0x7a1818);
      P.px(x, 7, STEEL[4]); P.px(x, 8, STEEL[3]); P.px(x, 9, STEEL[1]);
      if (x % 40 === 0) { P.vl(x, 7, 3, STEEL[0]); P.vl(x + 1, 7, 3, STEEL[3]); }
    }
    for (let x = 22; x < w; x += 90) { P.rect(x, 6, 2, 2, 0xe0e0e0); P.px(x, 8, 0xc03030); }
    P.darken(0, 10, w, 1, 0.86);
  } else P.darken(0, 5, w, 1, 0.84);
  // lysrörsarmaturer i taket och ljuskäglor på väggen
  for (let x = 12; x < w - 10; x += 56) {
    P.ell(x + 12, 15, 26, 13, 0xfffbe8, 0.18, 4);
    P.rect(x, 0, 24, 4, 0x2a2e36); P.rect(x + 1, 1, 22, 2, 0xfffbe8); P.hl(x + 1, 1, 22, 0xffffff);
    for (let k = 6; k < 22; k += 6) P.px(x + k, 2, 0xd8d4c0);
  }
}

// ---------- fasaden längst ner (22 rader, sedd inifrån) ----------
export function malaFasad(P, y0, w, steg, butik) {
  const acc = accent(butik);
  if (steg >= 2) {
    for (let y = 0; y < 22; y++) for (let x = 0; x < w; x++) {
      let c;
      if (y === 0) c = STEEL[4]; else if (y === 1) c = STEEL[2];
      else if (y === 2) c = steg === 3 ? acc : STEEL[1];
      else if (y < 19) {
        c = mix(0xa8dcf4, 0x5a9ac8, qd((y - 3) / 15, x, y, 4));
        const d = (x + y) % 23; if (d < 2) c = mix(c, 0xffffff, 0.34); else if (d === 4) c = mix(c, 0xffffff, 0.15);
        if (x % 24 === 0) c = STEEL[3]; else if (x % 24 === 1) c = STEEL[1];
      } else c = y === 19 ? STEEL[3] : y === 20 ? STEEL[1] : STEEL[0];
      P.px(x, y0 + y, c);
    }
    return;
  }
  const W = steg === 0 ? SLITEN : [mul(acc, 0.35), mul(acc, 0.55), mul(acc, 0.8), acc, mix(acc, 0xffffff, 0.35)];
  for (let y = 0; y < 22; y++) for (let x = 0; x < w; x++) {
    let c = mul(W[2], 0.94 + hash(x >> 2, y >> 3, 90) * 0.12);
    if (y === 0) c = W[4]; else if (y === 1) c = W[0];
    else if (y >= 19) c = steg === 0 ? [0x7a746a, 0x5a5650, 0x3a3834][y - 19] : [0xc8c4b8, 0x9a968a, 0x5a5650][y - 19];
    else {
      const lx = (x - 2 + 220) % 22;
      if (lx < 19 && y >= 4 && y < 17) {
        c = steg === 0 ? mix(0x9ab0b0, 0x7a9098, (y - 4) / 13) : mix(0xb4e0f4, 0x7ab8dc, qd((y - 4) / 13, x, y, 3));
        if (steg === 0) { if (hash(x, y, 91) > 0.7) c = mix(c, 0x8a8468, 0.35); if (vnoise(x, y, 6, 92) > 0.7) c = mix(c, 0x6a6650, 0.3); }
        else { const d = (x + y) % 17; if (d < 2) c = mix(c, 0xffffff, 0.35); }
        if (lx === 9 || y === 10) c = W[steg === 0 ? 1 : 3];                                   // spröjs
        if (lx === 0 || y === 4) c = W[0];
      } else if (lx === 19 || y === 17) c = W[1];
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
    const len = 3 + ((hash(i, 4, 81) * 5) | 0), a0 = hash(i, 5, 81) * Math.PI, a = 0.14 + hash(i, 7, 81) * 0.2;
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
  // dörrmattan innanför entrén
  {
    const mw = 24, mx = clamp(Math.round(o.inX - mw / 2), 0, w - mw), my = o.dorrY - 12;
    for (let y = my; y < o.dorrY; y++) for (let x = mx; x < mx + mw; x++) {
      let c;
      if (steg === 0) { c = hash(x, y, 51) > 0.35 ? 0x6a4a3a : 0x4a3428; if (vnoise(x, y, 4, 52) > 0.66) continue; }
      else if (steg === 1) c = mul(acc, 0.62 + ((x + y) % 2) * 0.1);
      else { c = (x - mx) % 3 === 0 ? 0x2a2e36 : 0x3a3e48; if (x < mx + 2 || x >= mx + mw - 2 || y < my + 2) c = mul(acc, 0.5); if (hash(x, y, 51) > 0.9) c = mix(c, 0x5a5e68, 0.5); }
      P.px(x, y, c);
    }
    if (steg >= 1) P.hl(mx, my, mw, steg === 1 ? mix(acc, 0xffffff, 0.3) : acc);
    if (steg >= 2) { const cx = mx + (mw >> 1); for (let k = 0; k < 3; k++) P.hl(cx - k, my + 4 + k, 1 + k * 2, GREEN_HI); P.rect(cx - 1, my + 7, 3, 3, GREEN_HI); }   // pil in
  }
  // taklampornas spegling i det blanka golvet
  if (steg >= 2 && !ek || steg >= 2) for (let y = VH + 44, r = 0; y < o.dorrY - 20; y += 58, r++) for (let x = 30 + (r & 1) * 28; x < w - 16; x += 56) {
    if (y < ek + 8) continue;
    P.ell(x, y, 15, 4, 0xffffff, 0.2, 4); P.ell(x, y, 7, 2, 0xffffff, 0.28, 3);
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

// ---------- s9 / r2-u2: det som ligger utanför butiken ----------
// Butiken är bara en del av huset. Runt och ovanför den syns husets tegelfasad med fönster (r2-u2: förut mörka
// golvbrädor, som gjorde att den lilla butiken såg ut att sväva i en tom tredjedel av skärmen), och under ligger gatan
// med kullersten. Fasaden följer butikens steg: steg 0 sotigt tegel med ett par igenspikade fönster, steg 1 rent tegel,
// steg 2–3 varmare tegel med blomlådor. Fönstren sitter i ett fast rutnät räknat från gatan, så att de står still när
// butiken byggs ut. Ljuset kommer uppifrån vänster. Cachas per storlek och steg.
const TEGEL = [
  [0x2e1a1a, 0x4e2c26, 0x6a3c30, 0x82503c, 0x9a6448],     // steg 0: sotigt
  [0x3a1c1c, 0x62302a, 0x8a4434, 0xa65a42, 0xc0765a],     // steg 1: rent
  [0x3e1e1c, 0x6c362a, 0x985036, 0xb66848, 0xd08660],     // steg 2–3: varmt
];
const FOG = [0x241a1e, 0x5a4a44, 0x6e5e56];
const FONSTER_W = 14, FONSTER_H = 18, FONSTER_DX = 30, FONSTER_DY = 38;
const uteMinne = new Map();
export function utsida(w, h, gataY, steg = 0) {
  const nyckel = `${w}:${h}:${gataY}:${steg}`;
  let b = uteMinne.get(nyckel);
  if (b) return b;
  if (uteMinne.size > 6) uteMinne.clear();
  const P = new Pix(w, h), pal = TEGEL[Math.min(2, steg)], fog = FOG[Math.min(2, steg)];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (y >= gataY) {
      // kullersten: rundade stenar i grått med mörka fogar
      const ry = Math.floor((y - gataY) / 5), off = (ry & 1) * 3, lx = (x + off) % 6, ly = (y - gataY) % 5;
      let c = mul(0x6a6670, 0.85 + hash(Math.floor((x + off) / 6), ry, 21) * 0.3);
      if (lx === 5 || ly === 4) c = 0x2e2a30; else if (ly === 0 || lx === 0) c = mix(c, 0xb8b4bc, 0.3);
      P.px(x, y, c);
      continue;
    }
    // tegel: 8 × 4 bildpunkter i förband, fog nere och till höger, ljus överkant
    const yy = gataY - 1 - y, rad = Math.floor(yy / 4), off = (rad & 1) * 4, bx = (x + off) % 8, ly = 3 - (yy % 4);
    const sten = Math.floor((x + off) / 8), v = hash(sten, rad, 41);
    let c;
    if (ly === 3 || bx === 7) c = fog;
    else {
      const i = v < 0.18 ? 1 : v > 0.86 ? 3 : 2;
      c = pal[ly === 0 || bx === 0 ? Math.min(4, i + 1) : i];
      if (steg === 0 && vnoise(x, y, 11, 43) > 0.62) c = mix(c, 0x1a1012, 0.35);                  // sot
    }
    if (yy < 3) c = mix(c, 0x1a1012, 0.4 - yy * 0.12);                                              // skugga mot gatan
    P.px(x, y, c);
  }
  // fönstren: rader uppåt från gatan, kolumner från vänster
  for (let rad = 0; ; rad++) {
    const fy = gataY - 14 - FONSTER_H - rad * FONSTER_DY;
    if (fy < 2) break;
    for (let kol = 0; kol * FONSTER_DX + 8 + FONSTER_W <= w; kol++) fonster(P, kol * FONSTER_DX + 8, fy, steg, hash(kol, rad, 47));
  }
  b = P.flush(); uteMinne.set(nyckel, b);
  return b;
}
// ett fönster med krämvit karm, spröjs, mörkblått glas med en ljusstrimma uppe till vänster och en fönsterbänk
function fonster(P, x, y, steg, v) {
  const W = FONSTER_W, H = FONSTER_H, KARM = [0xa89a86, 0xd8ccb8, 0xf2e8d6];
  P.rect(x - 1, y - 1, W + 2, H + 2, 0x221a26);
  P.rect(x, y, W, H, KARM[1]); P.hl(x, y, W, KARM[2]); P.vl(x, y, H, KARM[2]);
  const gx = x + 2, gy = y + 2, gw = W - 4, gh = H - 4;
  P.rect(gx, gy, gw, gh, steg === 0 ? 0x26283a : 0x2e3c5e);
  P.rect(gx, gy + gh - 4, gw, 4, steg === 0 ? 0x1e2030 : 0x26304c);                               // mörkare nertill
  for (let i = 0; i < 4; i++) P.px(gx + 1 + i, gy + 4 - i, 0x6a86b0, 0.8);                          // ljusstrimma
  P.vl(x + (W >> 1), gy, gh, KARM[0]); P.hl(gx, y + (H >> 1), gw, KARM[0]);                          // spröjs
  // fönsterbänken
  P.rect(x - 2, y + H + 1, W + 4, 2, 0x221a26); P.hl(x - 1, y + H + 1, W + 2, KARM[2]);
  if (steg === 0 && v > 0.8) {
    // igenspikat: tre brädor på snedden
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) P.hl(x - 1, y + 3 + i * 5 + j, W + 2, [0x6a4424, 0x9a6a3a, 0x4a2e18][j]);
    P.px(x + 1, y + 4, 0x221a26); P.px(x + W - 2, y + 9, 0x221a26); P.px(x + 2, y + 14, 0x221a26);  // spikar
  } else if (steg >= 2 && v > 0.45) {
    // blomlåda under fönstret
    P.rect(x - 1, y + H + 3, W + 2, 4, 0x221a26); P.rect(x, y + H + 3, W, 3, 0x6a4424); P.hl(x, y + H + 3, W, 0x9a6a3a);
    for (let i = 0; i < W; i += 2) { P.px(x + i, y + H + 1, i % 4 ? 0x5ad07a : 0x229a4a); P.px(x + i + 1, y + H + 2, 0x229a4a); if (i % 6 === 2) P.px(x + i, y + H, i % 12 === 2 ? 0xe0303a : 0xf8d838); }
  } else if (v < 0.25) {
    // varm lampa inne i ett av fönstren
    P.rect(gx + 1, gy + 1, gw - 2, gh - 6, steg === 0 ? 0x5a4a30 : 0x8a7040); P.vl(x + (W >> 1), gy, gh, KARM[0]); P.hl(gx, y + (H >> 1), gw, KARM[0]);
  }
}
