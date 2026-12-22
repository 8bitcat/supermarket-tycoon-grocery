// Supermarket Tycoon – ritar butiken: golvet, väggen (fönster, klocka, anslagstavla, lagerdörr, kampanjskylt),
// hyllorna med sina varor, byggplatsen, kassabanorna med personalen, kunderna med korgar och pratbubblor, entrén.
// Allt som står på golvet ritas i ordning efter fötternas höjd, så att den som står längre ner hamnar framför.
import { F, c, fyll, prick1, rita, genom, skriv, bredden, kapa, radbryt, markskugga, prislapp, lampa, yta, tangent, finger, stjarnor, STJ_W } from './yta.js';
import { T, mynt as tal, langTid, SPRAK } from './oversatt.js';
import { AVD, AVD_ORDNING, DAG_SEK, BUTIKER, FOLK, KAMPANJ_F, STAND, RUTA } from './data.js';
import { S, B, avdOppen, nastaAvd, avdKost, byggKvar, gammal, kap, kassorna, kampanj, gavaKlar, harFolk, folkNiva, standOppen, standLage, julPynt, utseNu, veckaForra, stegSett, forb, ager,
  korgar, nastaYta, ytaRekt, ytaNr, ytaKost, kanByggaUt, granne, grannarNara, grannPar, staller, betyg } from './spar.js';
import { L, planera, ordna, ordnad, rx, ry, VAGG_H, DORR_H, GLIPA, SIDA } from './plan.js';
import { vagarFor } from './rutnat.js';
import { SIM, dagOppen, kundVidKassa, kundTrott, KO_MAX, rusning, koDolda } from './butik.js';
import * as R from './ritverk.js';
import { figur, utseende, luva, luvaY } from './folk.js';
import { bakgrund, utsida } from './miljo.js';

export { L, planera };
// ---------- butikens steg och bakgrunden ----------
// Bakgrunden (golv, vägg, fasad) är en färdig bild per steg (miljo.js). Under lyftet (SIM.lyft, main.js startar det när
// butiken når nästa steg) sveper en rand uppifrån och ner: ovanför randen syns den nya butiken, under den gamla.
export const LYFT_SEK = 1.7;
const bgMinne = new Map();
function bg(steg) {
  const nyckel = [steg, S.butik, L.sx, L.sw, L.wy, L.dorrY, L.in.x, L.ut.x, utseNu('golv'), utseNu('vagg')].join();
  let b = bgMinne.get(nyckel);
  if (b) return b;
  if (bgMinne.size > 5) bgMinne.clear();
  const dy = L.dorrY - L.wy;
  b = bakgrund({ w: L.sw, h: dy + DORR_H, steg, butik: S.butik, golv: utseNu('golv'), vagg: utseNu('vagg'), gangar: [[L.in.x - L.sx, dy, L.in.x - L.sx, dy - 30, 10]].concat(L.tva ? [[L.ut.x - L.sx, dy, L.ut.x - L.sx, dy - 30, 10]] : []), ekTill: L.radY0 - L.wy + R.HYLLA_H,
    kassor: [], inX: L.in.x - L.sx, utX: L.tva ? L.ut.x - L.sx : null, dorrY: dy, ox: L.sx - L.gx0, oy: L.wy - L.gy0 });
  bgMinne.set(nyckel, b);
  return b;
}
let lyftY = null;   // randens rad under lyftet (null = inget lyft)
// steget för något som står på rad y
const stegVid = (y) => (SIM.lyft && lyftY != null ? (y < lyftY ? SIM.lyft.till : SIM.lyft.fran) : stegSett());
// Hildas lysrör flimrar: mest tänt, men var femte sekund blinkar det till ett par gånger
const flimmer = (t) => { const p = t % 5.3; return !((p > 4.6 && p < 4.68) || (p > 4.8 && p < 4.96) || (p > 5.1 && p < 5.15)); };
// en liten skylt med mörk kant (hyllornas lappar, i stormarknadens gula och vita prislappar)
function etikett(x, y, w, farg) {
  const [bas, ljus] = { vit: 'fff6e2 ffffff', gul: 'ffd23c fff2a8', rod: 'dc3c38 ff8a70', gron: '3a9e52 7ad88a' }[farg].split(' ').map((s) => '#' + s);
  fyll(x + 1, y, w - 2, 10, F.kant); fyll(x, y + 1, w, 8, F.kant); fyll(x + 1, y + 1, w - 2, 8, bas); fyll(x + 1, y + 1, w - 2, 1, ljus); genom(0.22, () => fyll(x + 1, y + 8, w - 2, 1, '#4a2020'));
}
const kassorFigurer = {};
function kassorska(namn) { return kassorFigurer[namn] || (kassorFigurer[namn] = utseende(FOLK[namn].farg * 13 + 5, { personal: true, lang: namn !== 'sixten', keps: false, barn: false, gammal: false })); }

// klockan på väggen: 08:00 → 20:00 under dagen
export function klockslag() { const m = Math.floor(8 * 60 + (SIM.tid / DAG_SEK) * 12 * 60); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }

// s9: väggarnas färg vid sidorna (samma ton som bakväggens panel)
const SIDFARG = [['#4a322a', '#6c4c3a', '#2c1c1a'], ['#fffaea', '#ecd8b0', '#a88a64'], ['#fffaea', '#ecdfc2', '#9a8672'], ['#fffaea', '#ecdfc2', '#9a8672']];
// där butiken står eller kan växa: där ritas inga träd och buskar (x räknas på skärmen, y från butiksbildens topp)
const friRuta = () => { const n = nastaYta(), q = n ? ytaRekt(ytaNr() + 1) : null; return q ? [rx(q.c0) - SIDA, rx(q.c1 + 1) + SIDA, ry(q.r0) - GLIPA - VAGG_H - L.top] : [L.sx, L.sx + L.sw, L.wy - L.top]; };
// lapparna (antal på hyllorna, ståndet) ritas efter alla figurer, så att de alltid syns (s9: hyllorna är små)
let lappar = [];
export function ritaButik(t, H) {
  const b = B();
  if (!ordnad()) ordna();
  lappar = [];
  // utanför butiken: gräset runt om och parkeringen framför (21 dec), och butikens skugga på gräset till höger
  c.drawImage(utsida(L.w, L.h, L.dorrY + DORR_H - L.top, stegSett(), L.ut.x, friRuta()), 0, L.top);
  fyll(L.sx + L.sw, L.wy + 3, 3, L.dorrY + DORR_H - L.wy - 3, 'rgba(16,24,8,0.3)');
  if (!utb) ritaUtbyggnad(t, H); else namnSkylt(L.wy - 6, H);   // r2-a1: skylten för nästa utbyggnad kommer när den här är klar
  // bakgrunden: en färdig bild, eller två under lyftet med randen emellan
  const bh = L.dorrY + DORR_H - L.wy;
  if (SIM.lyft) {
    const e = Math.min(1, (t - SIM.lyft.t0) / LYFT_SEK);
    lyftY = Math.round(L.wy + e * e * (3 - 2 * e) * (bh + 4));
    const ny = bg(SIM.lyft.till), gml = bg(SIM.lyft.fran), hy = Math.max(0, Math.min(bh, lyftY - L.wy));
    if (hy > 0) c.drawImage(ny, 0, 0, L.sw, hy, L.sx, L.wy, L.sw, hy);
    if (hy < bh) c.drawImage(gml, 0, hy, L.sw, bh - hy, L.sx, L.wy + hy, L.sw, bh - hy);
  } else { lyftY = null; c.drawImage(bg(stegSett()), L.sx, L.wy); }
  // sidoväggarna
  const sf = SIDFARG[stegVid(L.fy)];
  for (const x of [L.sx, L.sx + L.sw - SIDA]) { fyll(x, L.wy, SIDA, L.dorrY - L.wy + DORR_H, sf[1]); fyll(x + (x === L.sx ? SIDA - 1 : 0), L.fy, 1, L.dorrY - L.fy, sf[2]); fyll(x + (x === L.sx ? 0 : SIDA - 1), L.wy, 1, L.dorrY - L.wy + DORR_H, F.kant); }
  fyll(L.sx, L.wy - 1, L.sw, 1, F.kant);
  ritaVagg(t, H);
  ritaUtbyggGolv(t);
  const lista = [];
  // det som står ute (s9)
  for (const o0 of L.saker) {
    const fdy = fallDy(o0.id, t), o = fdy ? { ...o0, y: o0.y + fdy, bot: o0.bot + fdy } : o0;
    const typ = o.id.split(':')[0], arg = o.id.split(':')[1];
    if (typ === 'avd') {
      const d = arg, p = o;
      if (SIM.avtack?.d === d) lista.push({ y: p.y + R.HYLLA_H - 2, f: () => ritaAvtack(d, p, t, H) });
      else if (avdOppen(d)) lista.push({ y: p.y + R.HYLLA_H - 2, f: () => ritaHylla(d, p, t, H) });
      else if (b.bygge?.avd === d) lista.push({ y: p.y + R.HYLLA_H - 2, f: () => ritaBygge(d, p, t, H) });
    } else if (typ === 'stand') {
      if (standOppen()) { const p = o; lista.push({ y: p.y + R.HYLLA_H - 2, f: () => ritaStand(p, t, H) }); lappar.push(() => ritaStandLapp(p)); }
      else lista.push({ y: o.bot - 2, f: () => { rita(R.stand(kampanj().avd), o.x - 1, o.bot - R.STAND_H - 2); genom(0.45, () => fyll(o.x, o.bot - R.STAND_H, o.w, R.STAND_H, F.kant)); } });
    } else if (typ === 'dekor') {
      // r2-s2: inredningen står på sin ruta med markskugga; fontänen porlar
      const dx = o.x, dy = o.bot - R.DEKOR_H + 1;
      lista.push({ y: o.bot - 3, f: () => { markskugga(dx + 8, o.bot - 2, 6); rita(R.dekor(arg), dx, dy); if (arg === 'fontan') ritaFontan(dx, dy, t); } });
    } else if (typ === 'station') {
      const sv = forb('vagn') > 0, sw = R.stationW(sv), sx = o.x + Math.round((o.w - sw) / 2), sy = o.bot - R.STATION_H + 1;
      lista.push({ y: o.bot - 3, f: () => { rita(R.station(sv, ager('startkorg')), sx, sy); yta('station', sx, sy, sw, R.STATION_H, () => H.station?.(), { marg: 1 }); } });
    }
  }
  // kassorna
  const vem = kassorna();
  L.kassor.forEach((k0, i) => {
    if (!k0 || vem[i] === false) return;
    const fdy = fallDy('kassa:' + i, t), k = fdy ? { ...k0, y: k0.y + fdy, ry: k0.ry + fdy } : k0;
    const sjalv = vem[i] === 'själv', oppen = i === 0 || !!vem[i];
    lista.push({ y: k.ry - 20, f: () => ritaBana(k) });
    lista.push({ y: k.y + k.h - 2, f: () => ritaKassa(i, k, oppen, sjalv, vem[i], t, H) });
    if (vem[i] && !sjalv) lista.push({ y: k.betalY + 1, f: () => { const u = kassorska(vem[i]), st = Math.floor(t * 2) % 2 && SIM.ko[i][0]?.framme ? 2 : 0; markskugga(k.x + k.w + 6, k.betalY + 1, 4); rita(figur(u, 2, st), k.x + k.w - 2, k.betalY - 23); ritaLuva(u, 2, st, k.x + k.w - 2, k.betalY - 23); } });
  });
  // folk
  for (const k of SIM.kunder) lista.push({ y: k.y, f: () => ritaKund(k, t, H) });
  for (const f of SIM.folk) lista.push({ y: f.y, f: () => { const st = f.fas === 'vila' ? 0 : Math.floor(f.t) % 4, x = Math.round(f.x - 8), y = Math.round(f.y - 23); markskugga(f.x, f.y, 5); rita(figur(f.u, f.rikt, st), x, y); ritaLuva(f.u, f.rikt, st, x, y); } });
  lista.sort((a, b2) => a.y - b2.y);
  for (const o of lista) o.f();
  for (const f of lappar) f();
  // r2-s1: grannarna som ger bonus har ett litet grönt länkmärke mellan sig
  for (const [a, g] of grannPar()) { const p = L.plats[a], q = L.plats[g]; if (p && q) lankMarke(Math.round((p.x + p.w / 2 + q.x + q.w / 2) / 2), Math.round((p.y + q.y) / 2 + 8)); }
  // lådorna som flyger från lagret
  for (const o of SIM.flyg) {
    const a = o.t / o.dur, x = o.x0 + (o.x1 - o.x0) * a, y = o.y0 + (o.y1 - o.y0) * a - Math.sin(a * Math.PI) * 18;
    rita(R.lada(), Math.round(x - 5), Math.round(y - 4));
  }
  ritaFasad(t, H);
  // smitarna syns och går att trycka på ovanpå allt (utropstecknet)
  for (const k of SIM.kunder) if (k.fas === 'smyger') ritaSmit(k, t, H);
  // Hildas lysrör: när det blinkar till blir hela butiken lite mörkare
  if (stegVid(L.wy + 2) === 0 && !flimmer(t)) genom(0.13, () => fyll(L.sx, L.wy, L.sw, bh, '#140c1e'));
  // lyftet: en glittrande rand där den nya butiken rullas fram, med damm som virvlar under
  if (SIM.lyft && lyftY != null && lyftY < L.dorrY + DORR_H) {
    fyll(L.sx, lyftY - 1, L.sw, 1, '#ffffff'); fyll(L.sx, lyftY, L.sw, 1, '#fff2a0'); genom(0.5, () => fyll(L.sx, lyftY + 1, L.sw, 2, '#f8d838'));
    for (let i = 0; i < 16; i++) {
      const x = L.sx + (i * 37 + Math.floor(t * 30) * 13) % L.sw, dy = (i * 7 + Math.floor(t * 20)) % 9;
      if (i % 2) { fyll(x - 1, lyftY - 3 - dy, 3, 1, '#ffffff'); fyll(x, lyftY - 4 - dy, 1, 3, '#ffffff'); } else fyll(x, lyftY + 3 + dy, 2, 2, i % 4 ? '#e4dfd2' : '#c4c8d0');
    }
  }
  // a2: kvällsljuset. Från 18:00 lägger sig en svag varm ton över butiken som ökar i fyra steg fram till stängning.
  const kv = kvall();
  if (kv > 0) genom(kv, () => fyll(0, L.top, L.w, L.h, F.kvall));
  ritaRusning(t);
}
// s9: kassans bana: en gummimatta i två rutor där kön står och kunden betalar
function ritaBana(k) {
  const x = k.banaX - 6, y = k.ry + 2, h = k.rh - 4;
  // en vävd matta i butikens dova rött med gräddvit bård, och två fotspår där kunden betalar
  const hs = stegSett() === 0, m = hs ? ['#7a5a44', '#6a4c3a', '#a8886a'] : ['#b8504a', '#a4433f', '#f2dcb8'];
  fyll(x, y, 12, h, F.kant); fyll(x + 1, y + 1, 10, h - 2, m[0]);
  for (let yy = y + 3; yy < y + h - 3; yy += 2) fyll(x + 2, yy, 8, 1, m[1]);
  fyll(x + 2, y + 2, 8, 1, m[2]); fyll(x + 2, y + h - 3, 8, 1, m[2]); fyll(x + 2, y + 2, 1, h - 4, m[2]); fyll(x + 9, y + 2, 1, h - 4, m[2]);
  for (const fx of [x + 4, x + 7]) fyll(fx, y + h - 9, 1, 3, m[2]);
}
// r2-u2: butikens namnskylt på husets fasad, centrerad med underkanten på y (hoppas över om den inte får plats).
// Steg 0 är en gammal träskylt med mörk text, från steg 1 en grön skylt med ljus text och två små lampor.
function namnSkylt(y, H) {
  const s = T(BUTIKER[S.butik].namn), w = Math.min(L.w - 8, bredden(s) + 14), h = 15, x = Math.round(L.w / 2 - w / 2), sy = y - h;
  if (sy < L.top + 2) return;
  const tra = stegSett() === 0;
  // stolparna ner i gräset bakom skylten, och skylten med avfasade hörn och ram: sliten planka eller grön emalj med guldram
  for (const lx of [x + 10, x + w - 13]) { fyll(lx, sy + h, 3, 7, F.kant); fyll(lx + 1, sy + h, 1, 6, tra ? '#8c6a4e' : '#fffaea'); }
  genom(0.35, () => fyll(x + 2, sy + 3, w, h, '#1e1014'));
  fyll(x + 1, sy, w - 2, h, F.kant); fyll(x, sy + 1, w, h - 2, F.kant);
  const [bs, lj, mk, rm] = tra ? ['#a87848', '#d0a068', '#744c30', '#744c30'] : ['#2f9a50', '#7ad88a', '#1c6438', '#f0c050'];
  fyll(x + 1, sy + 1, w - 2, h - 2, rm); fyll(x + 2, sy + 2, w - 4, h - 4, bs); fyll(x + 1, sy + 1, w - 2, 1, tra ? lj : '#fff0a8'); fyll(x + 2, sy + 2, w - 4, 1, lj); fyll(x + 2, sy + h - 3, w - 4, 1, mk);
  if (tra) { for (const [ax, ay, aw] of [[6, 4, 14], [w - 26, 5, 16], [10, 11, 18], [w - 20, 10, 12]]) if (aw + ax < w - 3) fyll(x + ax, sy + ay, aw, 1, '#96683e'); for (const [ax, ay] of [[3, 3], [w - 4, 3], [3, h - 4], [w - 4, h - 4]]) fyll(x + ax, sy + ay, 1, 1, '#3a2420'); }
  else for (const lx of [x + 8, x + w - 11]) { fyll(lx - 1, sy - 4, 5, 4, F.kant); fyll(lx, sy - 3, 3, 2, '#f0c050'); fyll(lx, sy - 1, 3, 1, '#fffbe0'); genom(0.35, () => { fyll(lx - 1, sy + 2, 5, 2, '#fff2b0'); fyll(lx - 2, sy + 4, 7, 2, '#fff2b0'); }); }
  skriv(kapa(s, w - 8), L.w / 2, sy + 4, { mitt: true, f: tra ? F.text : F.blek });
  // r2-s3: butikens betyg på en liten skylt under namnet. Ett tryck på skyltarna förklarar betyget.
  const pw = STJ_W + 6, px = Math.round(L.w / 2 - pw / 2), py = sy + h - 1;
  fyll(px + 1, py + 1, pw, 9, 'rgba(20,10,8,0.45)'); fyll(px, py, pw, 9, F.kant); fyll(px + 1, py + 1, pw - 2, 7, '#3a2a30');
  stjarnor(px + 3, py + 2, betyg());
  yta('butik_betyg', Math.min(x, px), sy, Math.max(w, pw), h + 9, () => H.betyg?.(), { marg: 2 });
}
// ---------- r2-a1: utbyggnaden ----------
// Butiken har redan sina nya mått när animationen börjar. Väggarna glider ut på 1 s från de gamla måtten med en
// byggställning utanpå och damm vid foten; fasaden utanför ritas över det som inte är butik än. Sedan läggs det nya
// golvet rad för rad nerifrån, ruta för ruta från vänster, med ett dammpuff där plattan hamnar.
const UTB_VAGG = 1.0, UTB_RAD = 0.14, UTB_PUFF = 0.3;
let utb = null;
export function startUtbygg(fran, t0) { utb = { ...fran, R: { ...fran.R }, t0 }; }
export const utbyggPagar = () => !!utb;
const brus = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
function utbLage(t) {
  const a = t - utb.t0, N = L.R, G0 = utb.R;
  const ny = (cc, r) => !(cc >= G0.c0 && cc < G0.c0 + G0.k && r >= G0.r0 && r < G0.r0 + G0.r);
  const rader = [];
  for (let r = N.r0 + N.r - 1; r >= N.r0; r--) for (let cc = N.c0; cc < N.c0 + N.k; cc++) if (ny(cc, r)) { rader.push(r); break; }
  if (a > UTB_VAGG + rader.length * UTB_RAD + UTB_PUFF) return null;
  const e0 = Math.max(0, Math.min(1, a / UTB_VAGG)), e = e0 * e0 * (3 - 2 * e0), lerp = (p, q) => Math.round(p + (q - p) * e);
  return { a, N, ny, rader, e0, e, x0: lerp(utb.sx, L.sx), x1: lerp(utb.sx + utb.sw, L.sx + L.sw), wy: lerp(utb.wy, L.wy), bot: L.dorrY + DORR_H };
}
// golvet ritas i ritaButik under hyllorna och figurerna
function ritaUtbyggGolv(t) {
  if (!utb || !L.R) return;
  const u = utbLage(t); if (!u) { utb = null; return; }
  const { a, N, ny, rader } = u;
  // 1) golvet som inte är lagt: grå betong med fogar; rutan läggs när svepet når den
  rader.forEach((r, i) => {
    for (let cc = N.c0; cc < N.c0 + N.k; cc++) {
      if (!ny(cc, r)) continue;
      const x = rx(cc), y = ry(r), lagd = a - UTB_VAGG - i * UTB_RAD - ((cc - N.c0) / N.k) * UTB_RAD;
      if (lagd < 0) {
        fyll(x, y, RUTA, RUTA, '#6e625a'); fyll(x, y, RUTA, 1, '#544842'); fyll(x, y, 1, RUTA, '#544842');
        if (brus(cc, r) > 0.55) fyll(x + 4 + Math.floor(brus(r, cc) * 7), y + 5 + Math.floor(brus(cc + 3, r) * 7), 3, 1, '#827468');
      } else if (lagd < UTB_PUFF) {
        const k = lagd / UTB_PUFF;
        for (let j = 0; j < 6; j++) {
          const v = brus(cc * 7 + j, r), sida = j % 2 ? 1 : -1, st = k < 0.4 ? 2 : 1;
          fyll(Math.round(x + 8 + sida * (3 + 9 * v * k)), Math.round(y + 12 - 6 * k * (0.5 + v)), st, st, j % 3 ? '#e4dfd2' : '#c8c0b4');
        }
      }
    }
  });
}
// väggarna, fasaden, ställningen och dammet ritas ovanpå allt (main.js efter ritaButik)
export function ritaUtbyggAnim(t) {
  if (!utb || !L.R) return;
  const u = utbLage(t); if (!u) return;
  const { a, e0, e, x0, x1, wy, bot } = u;
  if (e0 >= 1 && a > UTB_VAGG + 0.25) return;
  // 2) fasaden utanför väggarna som inte har nått ut än
  const ut = utsida(L.w, L.h, L.dorrY + DORR_H - L.top, stegSett(), L.ut.x, friRuta());
  const klipp = (x, y, w, h) => { if (w > 0 && h > 0) c.drawImage(ut, x, y - L.top, w, h, x, y, w, h); };
  if (e < 1) {
    klipp(L.sx, L.wy, x0 - L.sx, bot - L.wy); klipp(x1, L.wy, L.sx + L.sw - x1, bot - L.wy); klipp(x0, L.wy, x1 - x0, wy - L.wy);
    // väggarna på väg ut
    const sf = SIDFARG[stegSett()] || SIDFARG[0];
    for (const x of [x0, x1 - SIDA]) { fyll(x, wy, SIDA, bot - wy, sf[1]); fyll(x + (x === x0 ? SIDA - 1 : 0), wy, 1, bot - wy, sf[2]); fyll(x + (x === x0 ? 0 : SIDA - 1), wy, 1, bot - wy, F.kant); }
    fyll(x0, wy - 1, x1 - x0, 1, F.kant); fyll(x0, wy, x1 - x0, 2, sf[1]);
  }
  // 3) byggställningen: stolpar, plankor och kryss utanför väggarna, sedan tak-plankan; den följer med väggen
  const tra = '#b08850', traM = '#7a5a34', ror = '#9aa0aa';
  const stallning = (x, dir) => {
    const ux = x + dir * 2, yx = x + dir * 7;
    for (let y = wy - 4; y < bot; y += 1) { fyll(ux, y, 1, 1, ror); fyll(yx, y, 1, 1, ror); }
    for (let y = wy + 2, n = 0; y < bot - 2; y += 11, n++) {
      fyll(Math.min(ux, yx) - 1, y, 8, 2, tra); fyll(Math.min(ux, yx) - 1, y + 2, 8, 1, traM);
      for (let s = 0; s < 9 && y + 3 + s < bot; s++) fyll((n % 2 ? ux + dir * Math.round(s * 5 / 9) : yx - dir * Math.round(s * 5 / 9)), y + 3 + s, 1, 1, '#6a7078');
    }
  };
  stallning(x0, -1); stallning(x1 - 1, 1);
  for (let x = x0 - 8; x < x1 + 8; x += 1) fyll(x, wy - 5, 1, 1, (x & 3) === 0 ? traM : tra);
  // 4) damm vid väggarnas fot och längs taket medan de rör sig
  if (e0 < 1) for (let j = 0; j < 14; j++) {
    const v = brus(j, Math.floor(a * 12)), fas = (a * 3 + j * 0.13) % 1, st = fas < 0.4 ? 2 : 1, fx = j % 2 ? x1 + 2 + v * 10 : x0 - 3 - v * 10;
    fyll(Math.round(j < 10 ? fx : x0 + (x1 - x0) * v), Math.round(j < 10 ? bot - 2 - fas * 10 : wy - 2 - fas * 6), st, st, j % 3 ? '#e4dfd2' : '#c4c8d0');
  }
}
// ---------- r2-a4: det som ställs ut faller ner en ruta, studsar och dammar (main.js startar dammet vid landningen) ----------
export const FALL_SEK = 0.2;
const STUDS_SEK = 0.16;
let fall = null;
export function startFall(id, t0) { fall = { id, t0 }; }
function fallDy(id, t) {
  if (!fall || fall.id !== id) return 0;
  const a = t - fall.t0;
  if (a < 0) return -RUTA;
  if (a < FALL_SEK) return -Math.round(RUTA * (1 - (a / FALL_SEK) ** 2));
  if (a < FALL_SEK + STUDS_SEK) return -Math.round(3 * Math.sin(Math.PI * (a - FALL_SEK) / STUDS_SEK));
  fall = null;
  return 0;
}
// s9: den streckade rutan på fasaden visar nästa utbyggnad och skylten öppnar den
function ritaUtbyggnad(t, H) {
  const n = nastaYta();
  if (!n) { namnSkylt(L.wy - 6, H); return; }
  const Rn = ytaRekt(ytaNr() + 1), x0 = rx(Rn.c0) - SIDA, x1 = rx(Rn.c1 + 1) + SIDA, y0 = ry(Rn.r0) - GLIPA - VAGG_H, y1 = L.dorrY;
  // byggplatsen är lite mörkare än fasaden runt om
  fyll(x0, y0, x1 - x0, L.wy - y0, 'rgba(20,10,8,0.28)');
  const p = Math.floor(t * 2) % 2 ? '#f8d838' : F.kant;
  for (let x = x0; x < x1; x += 4) { fyll(x, y0, 2, 1, p); fyll(x + 2, y0, 2, 1, p === F.kant ? '#f8d838' : F.kant); }
  for (let y = y0; y < y1; y += 4) for (const xx of [x0, x1 - 1]) { fyll(xx, y, 1, 2, p); fyll(xx, y + 2, 1, 2, p === F.kant ? '#f8d838' : F.kant); }
  // skylten i förrådet ovanför butiken (eller bredvid om det inte finns plats ovanför)
  const kan = B().niva >= n.niva, s1 = T(['Expand', 'Bygg ut']), s2 = kan ? tal(ytaKost()) : T(['Level {0}', 'Nivå {0}'], n.niva);
  const ik = R.ikon(kan ? 'mynt' : 'las'), w = Math.max(bredden(s1), bredden(s2) + ik.width + 3) + 10, hh = 24;
  let sx = Math.round(L.sx + L.sw / 2 - w / 2), sy = Math.round((Math.max(L.top, y0) + L.wy) / 2 - hh / 2);
  let iRutan = true;
  if (L.wy - Math.max(L.top, y0) < hh + 4) {
    // för trångt i rutan: skylten står ovanför den streckade rutan, annars bredvid butiken
    iRutan = false;
    if (y0 - 4 - hh >= L.top + 2) sy = y0 - 4 - hh;
    else { sy = L.wy + 4; sx = L.sx - w - 3 >= 2 ? L.sx - w - 3 : L.sx + L.sw + 3; if (sx + w > L.w - 2) return; }
  }
  // r2-u2: «Här kan butiken växa» i den streckade rutan, och namnskylten högst upp på fasaden
  const vaxa = T(['Room to grow', 'Här kan butiken växa']), tw = bredden(vaxa);
  const ty = iRutan ? Math.max(L.top, y0) + 3 : Math.round((y0 + L.wy) / 2) - 4;
  if (tw <= x1 - x0 - 8 && (iRutan ? sy - ty >= 11 : L.wy - y0 >= 12)) {
    skriv(vaxa, (x0 + x1) / 2 + 1, ty + 1, { mitt: true, f: F.kant }); skriv(vaxa, (x0 + x1) / 2, ty, { mitt: true, f: F.gul0 });
  }
  namnSkylt(Math.min(iRutan ? Math.max(L.top, y0) : sy, y0) - 6, H);
  genom(0.4, () => fyll(sx + 2, sy + 3, w, hh, '#1e1014')); fyll(sx + 1, sy, w - 2, hh, F.kant); fyll(sx, sy + 1, w, hh - 2, F.kant); fyll(sx + 1, sy + 1, w - 2, hh - 2, '#d8a868'); fyll(sx + 1, sy + 1, w - 2, 1, '#f4d09a'); fyll(sx + 1, sy + hh - 2, w - 2, 1, '#94643c'); fyll(sx + 1, sy + 11, w - 2, 1, '#bc8a50'); fyll(sx + 3, sy + 5, 1, 1, F.kant); fyll(sx + w - 4, sy + 5, 1, 1, F.kant);
  skriv(s1, sx + w / 2, sy + 3, { mitt: true, f: F.text });
  const bx = sx + Math.round((w - bredden(s2) - ik.width - 3) / 2); rita(ik, bx, sy + 12); skriv(s2, bx + ik.width + 3, sy + 14, { f: kan && S.mynt >= ytaKost() ? F.text : F.text2 });
  if (kanByggaUt()) lampa(sx + w - 2, sy);
  yta('utbygg', sx, sy, w, hh, () => H.utbygg?.());
}
// s3: bandet «Rusning!» hänger på väggens nederkant under klockan från 17:00 till 18:00, ovanför översta hyllraden
// (som börjar 6 bildpunkter under väggen) och till vänster om kampanjskylten. Det fälls ner när rusningen börjar och
// gungar en bildpunkt uppåt i takt med klockan. Rött band med ljus överkant, mörk underkant och kluvna ändar.
function ritaRusning(t) {
  if (!rusning()) { SIM.rusT = null; return; }
  if (SIM.rusT == null) SIM.rusT = t;
  const a = Math.min(1, (t - SIM.rusT) / 0.3), s = T(['Rush hour!', 'Rusning!']), w = bredden(s) + 14, h = 11;
  const cx = L.klocka.x + 7, x = Math.max(L.sx + 8, Math.min(Math.round(L.sx + L.sw / 2 - w / 2), cx + 10 - w));
  const y = Math.round(L.wy + VAGG_H - 6 - (1 - a) * 14) - (Math.floor(t * 2) % 2);
  // ändarna: lite lägre än bandet, med ett hack
  for (const ex of [x - 6, x + w - 2]) {
    fyll(ex, y + 3, 8, 8, F.kant); fyll(ex + 1, y + 4, 6, 6, F.rod2); fyll(ex + 1, y + 4, 6, 1, F.rod);
    fyll(ex < x ? ex : ex + 6, y + 6, 2, 3, F.kant);
  }
  fyll(x, y, w, h, F.kant); fyll(x + 1, y + 1, w - 2, h - 2, F.rod); fyll(x + 1, y + 1, w - 2, 1, F.rod0); fyll(x + 1, y + h - 2, w - 2, 1, F.rod2);
  skriv(s, x + 7, y + 2, { f: F.blek });
}
// hur stark kvällstonen är: 0 före 18:00, sedan i fyra platta steg upp till 0,22 vid 20:00
export function kvall() { const tim = 8 + (SIM.tid / DAG_SEK) * 12; return tim < 18 ? 0 : (Math.min(4, Math.floor((tim - 18) * 2) + 1) / 4) * 0.22; }

function ritaVagg(t, H) {
  const top = L.wy;
  const steg = stegVid(top + 15);
  if (L.fonster) rita(R.fonster(!dagOppen() ? 2 : kvall() > 0 ? 1 : 0, julPynt(), steg), L.fonster.x, L.fonster.y);
  // Hildas enda lysrör hänger mellan fönstret (eller anslagstavlan) och klockan och flimrar
  if (steg === 0) { const lx = L.fonster ? L.fonster.x + 28 : L.anslag.x + L.anslag.w + 3, lw = Math.max(8, Math.min(18, L.klocka.x - 3 - lx)); if (lw >= 8) rita(R.lysror(flimmer(t), lw), lx, top); }
  // s8: snöflingor som faller i fönstret
  if (julPynt() && L.fonster) for (let i = 0; i < 5; i++) { const fx = L.fonster.x + 3 + ((i * 7 + Math.floor(t * 0.7 + i) * 5) % 20), fy = L.fonster.y + 2 + Math.floor((t * 6 + i * 3.1) % 11); if (fx !== L.fonster.x + 12 && fx !== L.fonster.x + 13) prick1(fx, fy, F.blek); }
  // anslagstavlan: kompisar och topplistan
  rita(R.anslagstavla(steg), L.anslag.x, L.anslag.y);
  yta('anslag', L.anslag.x - 2, L.anslag.y - 2, L.anslag.w + 4, L.anslag.h + 6, () => H.vanner());
  // s7: veckans pokal bland kompisarna står på en liten hylla mellan anslagstavlan och fönstret hela veckan
  if (S.veckoPris?.plats && S.veckoPris.v === veckaForra()) {
    const px = L.anslag.x + L.anslag.w, py = L.wy + 9;
    rita(R.pokal(S.veckoPris.plats, true), px, py);
    yta('pokal', px - 1, py - 2, 10, 16, () => H.pokal?.());
  }
  // klockan med visare
  const k = L.klocka; rita(R.klocka(steg), k.x, k.y);
  const andel = SIM.tid / DAG_SEK, tim = (8 + andel * 12) % 12, mi = (andel * 12 * 60) % 60;
  const cx = k.x + 7, cy = k.y + 7;
  for (let i = 1; i <= 3; i++) prick1(cx + Math.round(Math.sin((tim / 12) * 6.283) * i), cy - Math.round(Math.cos((tim / 12) * 6.283) * i), F.kant);
  for (let i = 1; i <= 4; i++) prick1(cx + Math.round(Math.sin((mi / 60) * 6.283) * i), cy - Math.round(Math.cos((mi / 60) * 6.283) * i), F.rod2);
  yta('klocka', k.x - 4, k.y - 2, k.w + 8, k.h + 6, () => H.klocka());
  // dagens nummer på en egen mörk bricka under klockan (r2-u5: hyllornas lappar flyttar sig undan den)
  const vr = vaggRutor(), dg = vr.dag;
  fyll(dg.x - 3, dg.y - 2, dg.w + 6, dg.h + 2, F.kant); fyll(dg.x - 2, dg.y - 1, dg.w + 4, dg.h, F.mork2); fyll(dg.x - 2, dg.y - 1, dg.w + 4, 1, F.gra3);
  skriv(dg.s, cx, dg.y, { mitt: true, f: F.blek });
  // r2-u5: kampanjen är en röd affisch i skyltfönstret nere vid gatan (på bakväggen fanns bara plats för en liten
  // ikon i den lilla butiken, och på finska ingen skylt alls)
  ritaKampanjAffisch(H);
  // lagerdörren: lagret och påfyllningen
  const ld = L.lagerDorr; rita(R.lagerdorr(steg), ld.x, ld.y);
  skriv(vr.lager.s, vr.lager.x, vr.lager.y, { f: F.blek, ram: F.kant });
  yta('lager', ld.x - 2, ld.y, ld.w + 4, ld.h + 4, () => H.lager());
}
// r2-u5: kampanjaffischen i skyltfönstret till vänster om leveranslådan: varan och kampanjens namn, annars «Kampanj ×1,5»,
// annars «Kampanj». Minst 24 bildpunkter bred (48 punkter), grå när kampanjens avdelning inte finns i butiken.
function ritaKampanjAffisch(H) {
  const kamp = kampanj(), oppen = avdOppen(kamp.avd), st = R.SKYLT_STIL[utseNu('skylt')] || R.SKYLT_STIL.null;
  const x = L.affisch.x, y = L.dorrY + 4, max = L.affisch.max, ik = R.vara(kamp.avd, 0);
  const ggr = '×' + String(KAMPANJ_F).replace('.', ['en', 'id', 'ms'].includes(SPRAK) ? '.' : ',');
  const ord = T(['Sale', 'Kampanj']);
  let s = null;
  for (const f of [T(kamp.namn), `${ord} ${ggr}`, ord, ggr]) if (ik.width + bredden(f) + 10 <= max) { s = f; break; }
  const w = Math.max(24, ik.width + (s ? bredden(s) + 10 : 8)), h = 14;
  if (w > max + 6) return;
  const bas = oppen ? st.bas : F.gra2, ljus = oppen ? st.ljus : F.gra, txt = oppen ? st.text : F.blek;
  L.affisch.w = w;   // snön på fönsterbrädan (ritaFasad) hoppar över skylten
  fyll(x + 1, y + 1, w, h, 'rgba(20,10,8,0.4)'); fyll(x, y, w, h, F.kant);
  fyll(x + 1, y + 1, w - 2, h - 2, oppen && st.ram ? st.ram : bas);
  const r1 = oppen && st.ram ? 1 : 0;
  fyll(x + 1 + r1, y + 1 + r1, w - 2 - 2 * r1, h - 2 - 2 * r1, bas); fyll(x + 1 + r1, y + 1 + r1, w - 2 - 2 * r1, 1, ljus);
  fyll(x + 3, y - 1, 2, 2, '#c8ccd2'); fyll(x + w - 5, y - 1, 2, 2, '#c8ccd2');                  // tejpbitar
  const ix = s ? x + 4 : x + Math.round((w - ik.width) / 2);
  rita(ik, ix, y + Math.round((h - ik.height) / 2));
  if (s) skriv(s, ix + ik.width + 3, y + 4, { f: txt });
  yta('kampanj', x - 2, y - 3, w + 4, h + 6, () => H.kampanj());
}
// Väggens texter och kampanjskylt som rutor (x, y, w, h i bildpunkter), så att de kan ritas utan att överlappa och
// provas på alla språk (tools/vagg.mjs). Lagerdörrens text står mitt över dörren men skjuts in så att den inte går
// utanför skärmen. Kampanjskylten börjar till höger om dagens nummer och slutar 3 bildpunkter före lagertexten; namnet
// står på en eller två rader om det får plats, annars avdelningens vara och «×1,5» (hela namnet visas vid tryck), och
// ryms inte ens det hängs ingen skylt. Inget kapas med «…».
export function vaggRutor(kamp = kampanj(), dagN = B().dag.n) {
  const top = L.wy, k = L.klocka, cx = k.x + 7, ld = L.lagerDorr, vh = L.sx + L.sw - SIDA;
  const ds = T(['Day {0}', 'Dag {0}'], dagN), dw = bredden(ds);
  const dag = { s: ds, x: cx - Math.round(dw / 2), y: k.y + 15, w: dw, h: 9 };
  const ls = T(['STOCK', 'LAGER']), lw = bredden(ls), lx = Math.max(ld.x - 8, Math.min(vh - lw - 1, ld.x + 13 - Math.round(lw / 2)));
  const lager = { s: ls, x: lx, y: ld.y + 3, w: lw, h: 9 };
  // skylten får börja vid klockans högerkant om den är kort nog att hänga ovanför dagens nummer, annars till höger om det
  const ks = T(kamp.namn), slut = Math.min(ld.x, lager.x) - 3;
  const ggr = '×' + String(KAMPANJ_F).replace('.', ['en', 'id', 'ms'].includes(SPRAK) ? '.' : ',');
  const forslag = [];
  for (const kx of [Math.max(Math.round(cx + 18), dag.x + dag.w + 3), k.x + k.w + 2]) {
    const maxW = slut - kx, tmax = maxW - 10;
    let rader = radbryt(ks, tmax);
    if (rader.length > 2 || rader.some((r) => bredden(r) > tmax)) rader = null;
    const ik = rader ? null : R.vara(kamp.avd, 0);
    // utan namn: varan och «×1,5», och är det för brett bara varan
    let g = ggr, kw = rader ? Math.max(...rader.map((r) => bredden(r))) + 10 : ik.width + bredden(ggr) + 12;
    if (!rader && kw > maxW) { g = ''; kw = ik.width + 10; }
    const kh = rader ? 2 + rader.length * 9 : Math.max(11, ik.height + 4);
    forslag.push({ x: kx, y: top + 1, w: kw, h: kh + 4, kh, rader, ik, ggr: g, ryms: kw <= maxW });
  }
  // helst till höger om dagens nummer; annars närmare klockan, men bara om skylten då slutar ovanför dagens nummer
  const [hoger, nara] = forslag;
  let skylt = null;
  if (hoger.ryms) skylt = hoger;
  else if (nara.ryms && nara.y + nara.h <= dag.y - 1) skylt = nara;
  if (skylt) skylt.h = skylt.kh;
  return { dag, lager, skylt: skylt && { ...skylt, y: top + 5 } };
}

// o.antal = så många varor som visas (avtäckningen ställer fram dem en i taget), o.fall = hur högt den senaste faller
function ritaHylla(d, p, t, H, o = {}) {
  const a = AVD[d], h = B().avd[d], typ = a.typ, cap = kap(), antal = Math.min(h.lager, o.antal ?? h.lager);
  const steg = stegVid(p.y + 15);
  rita(R.hylla(typ, p.w, steg), p.x, p.y);
  const pl = R.platser(typ, p.w, cap), gml = gammal(d);
  for (let i = 0; i < antal && i < pl.length; i++) {
    const v = R.varaRa(d, i * 7 + (i >> 1)), vy = p.y + pl[i][1] + 1 - v.height - (i === antal - 1 ? o.fall || 0 : 0);
    rita(v, p.x + pl[i][0], vy); if (pl[i][2] === 2) rita(v, p.x + pl[i][0] + 5, vy);
  }
  const glas = R.glas(typ, p.w, steg); if (glas) rita(glas, p.x, p.y);
  if (julPynt()) rita(R.girland(p.w), p.x, p.y - 2);   // s8: girlanden längs hyllans överkant
  if (gml) {
    rita(R.gammalTon(p.w), p.x, p.y);
    for (let i = 0; i < 3; i++) { const fx = p.x + 8 + ((i * 17 + Math.floor(t * 9) * (i + 2)) % (p.w - 16)), fy = p.y + 2 + Math.round(Math.sin(t * 7 + i * 2) * 3) + i * 4; rita(R.fluga(), fx, fy); }
  }
  // lappen under hyllan: antal, «Tom!» eller «Gammalt»
  const tom = antal === 0, lagt = antal <= Math.floor(cap / 3);
  let s = `${antal}/${cap}`, farg = 'vit';
  if (gml) { s = T(['Old!', 'Gammalt!']); farg = 'rod'; } else if (tom) { s = T(['Empty!', 'Tom!']); farg = Math.floor(t * 3) % 2 ? 'rod' : 'gul'; } else if (lagt) farg = 'gul';
  // s9: lappen sitter över hyllans övre högra hörn och ritas efter figurerna, så att den syns även när kunder står framför
  let lw = bredden(s) + 7, lx = p.x + p.w - lw + 2, ly = p.y - 6;
  // r2-u5: lappen täcker aldrig dagens bricka under klockan; då sitter den i vänstra hörnet, eller nere på hyllan
  const dg = vaggRutor().dag, krock = (x) => x < dg.x + dg.w + 3 && x + lw > dg.x - 3 && ly < dg.y + dg.h + 1 && ly + 10 > dg.y - 2;
  if (krock(lx)) { lx = p.x - 2; if (krock(lx)) { lx = p.x + p.w - lw + 2; ly = p.y + 2; } }
  p.lapp = { x: lx, y: ly, w: lw, h: 10 };
  // under avtäckningen sitter lappen uppe först när varorna börjar ställas fram (annars blinkar «Tom!»)
  if (o.antal !== 0) lappar.push(() => { etikett(lx, ly, lw, farg); skriv(s, lx + 4, ly + 1, { f: farg === 'rod' ? '#ffffff' : farg === 'gul' ? '#a81a22' : '#2a2e36' }); });
  yta('hylla_' + d, p.x, p.y - 6, p.w, R.HYLLA_H + 8, () => H.hylla(d), { ljud: null });
}
// a5: avtäckningen när en avdelning blir klar (1,25 s, main.js visar rutan efteråt). Avspärrningen skakar, faller ner
// genom golvet och visar den nya hyllan; damm blåser ut åt sidorna, glitter blinkar och varorna ställs fram en i taget.
function ritaAvtack(d, p, t, H) {
  const a = t - SIM.avtack.t0, cx = p.x + p.w / 2, bot = p.y + R.HYLLA_H - 3;
  if (a >= 0.25) {
    const n = a < 0.6 ? 0 : Math.min(kap(), Math.ceil(((a - 0.6) / 0.45) * kap())), sedan = ((a - 0.6) / 0.45) * kap() - (n - 1);
    ritaHylla(d, p, t, H, { antal: n, fall: n > 0 && a < 1.05 ? Math.max(0, Math.round((1 - Math.min(1, sedan)) * 4)) : 0 });
  }
  // avspärrningen: skakar först, faller sedan ner och försvinner under hyllans fot
  if (a < 0.6) {
    const fall = a < 0.25 ? 0 : Math.round(((a - 0.25) / 0.35) ** 2 * R.HYLLA_H), dx = a < 0.25 ? (Math.floor(a * 20) % 2 ? 1 : -1) : 0;
    c.save(); c.beginPath(); c.rect(p.x - 2, p.y - 2, p.w + 4, R.HYLLA_H + 1); c.clip();
    rita(R.byggplats(p.w), p.x + dx, p.y + fall);
    c.restore();
  }
  // dammet: tolv tussar som blåser ut åt sidorna och uppåt och krymper
  if (a >= 0.25 && a < 0.95) {
    const e = (a - 0.25) / 0.7, st = e < 0.4 ? 3 : e < 0.75 ? 2 : 1;
    for (let i = 0; i < 12; i++) {
      const sida = i % 2 ? 1 : -1, v = 0.35 + ((i * 37) % 11) / 16;
      const x = cx + sida * (4 + (p.w / 2 + 4) * v * Math.sqrt(e)), y = bot - ((i * 53) % 9) - 10 * e * v;
      fyll(x - 1, y - 1, st, st, i % 3 ? '#e4dfd2' : '#c4c8d0');
    }
  }
  // glittret: åtta små stjärnor som blinkar över hyllan
  if (a >= 0.45) {
    for (let i = 0; i < 8; i++) {
      if (((a - 0.45) * 5 + i * 0.37) % 1 > 0.55) continue;
      const x = p.x + 4 + ((i * 29) % (p.w - 8)), y = p.y + 2 + ((i * 17) % (R.HYLLA_H - 8)), stor = (i + Math.floor(a * 10)) % 3 === 0;
      if (stor) { fyll(x - 2, y, 5, 1, F.gul0); fyll(x, y - 2, 1, 5, F.gul0); }
      else { fyll(x - 1, y, 3, 1, F.gul0); fyll(x, y - 1, 1, 3, F.gul0); }
      prick1(x, y, F.vit);
    }
  }
}
// s1: veckans stånd. Vagnen i kampanjens färg med tre av kampanjens varor på bordet; när en kund tar en vara står
// det två en stund (leverantören fyller på). Lappen ovanför visar hur många som sålts i dag mot dagens bock i Mål,
// och blir grön med en bock när dagens bock är tagen.
function ritaStand(p, t, H) {
  const ka = kampanj().avd, sv = R.standVara(ka), n = t - (SIM.standTaget ?? -9) < 1.2 ? 2 : 3;
  markskugga(p.x + p.w / 2, p.y + R.HYLLA_H - 1, Math.floor(p.w / 2) - 1);
  const sy = p.y + R.HYLLA_H - R.STAND_H - 1;
  rita(R.stand(ka), p.x - 1, sy - 1);
  for (let i = 0; i < n; i++) rita(sv, p.x + 4 + i * 7 + Math.round((7 - sv.width) / 2), sy + 18 - sv.height + 1);
  yta('stand', p.x - 2, sy - 2, p.w + 4, R.STAND_H + 4, () => H.stand());
}
function ritaStandLapp(p) {
  const s = standLage(), klar = s.dagar.includes(s.dag), txt = klar ? '' : `${Math.min(s.n, STAND.perDag)}/${STAND.perDag}`;
  const ik = klar ? R.ikon('bock') : null, w = klar ? ik.width + 8 : bredden(txt) + 12, x = Math.round(p.x + (p.w - w) / 2), y = p.y + R.HYLLA_H - R.STAND_H - 12;
  etikett(x + 2, y, w - 4, klar ? 'gron' : 'vit');
  if (klar) rita(ik, x + 5, y); else skriv(txt, x + 6, y + 1, { f: '#2a2e36' });
}
function ritaBygge(d, p, t, H) {
  rita(R.byggplats(p.w), p.x, p.y);
  const kvar = byggKvar(), s = langTid(kvar), w = bredden(s) + 10, lx = Math.round(p.x + (p.w - w) / 2);
  lappar.push(() => { etikett(lx, p.y - 6, w, 'gul'); skriv(s, lx + 5, p.y - 5, { f: '#2a2e36' }); rita(R.vara(d, 0), p.x + Math.round(p.w / 2) - 3, p.y + 6); });
  yta('bygget', p.x, p.y - 8, p.w, R.HYLLA_H + 8, () => H.bygget(d));
}
function ritaKassa(i, k, oppen, sjalv, vem, t, H) {
  markskugga(k.x + k.w / 2, k.y + k.h - 1, 8);
  rita(R.kassaBana(oppen, sjalv, utseNu('kassa'), stegVid(k.y + 17), S.butik), k.x, k.y);
  const kund = kundVidKassa(i), iKo = SIM.ko[i].length;
  // kassans nummer, utom när «Tryck!» eller antalet i kö sitter på samma plats
  if ((!kund || vem || sjalv) && iKo < 2) skriv(String(i + 1), k.x + 12, k.y - 9, { mitt: true, f: F.blek, ram: F.kant });
  if (!oppen) { rita(R.stangtSkylt(), k.x + 3, k.y + 4); }
  let lys = null;
  if (kund) {
    // varorna på bandet och en röd scannerblink
    const kvar = kund.korg.length - kund.skannade;
    for (let j = 0; j < Math.min(kvar, 4); j++) rita(R.vara(kund.korg[kund.skannade + j].d, j), k.x + 3, k.y + 3 + j * 5);
    if (SIM.blink?.[i] && t - SIM.blink[i] < 0.12) fyll(k.x + 2, k.y + 21, 8, 1, F.rod);
    // spelarens kassa utan kassörska: «Tryck!» ovanför kassan, inne i kassans tryckyta (och i guidens upplysta ruta)
    if (!vem && !sjalv) {
      const b = Math.floor(t * 3) % 2, s = T(['Tap!', 'Tryck!']), w = bredden(s) + 6, mx = k.x + 3;
      const lx = Math.max(2, Math.round(mx - w / 2)), ly = k.y - 19 - b;
      fyll(lx, ly, w, 11, F.kant); fyll(lx + 1, ly + 1, w - 2, 9, F.gul); fyll(lx + 1, ly + 1, w - 2, 1, F.gul0);
      fyll(mx - 2, ly + 11, 4, 1, F.kant); fyll(mx - 1, ly + 12, 2, 1, F.kant); fyll(mx - 1, ly + 10, 2, 1, F.gul);
      skriv(s, lx + 3, ly + 2, { f: F.text });
      lys = { x: lx, y: ly, w, h: 13 };
    }
  }
  // m8 + a1: antalet i kö (alla vid kassan, som mätaren säger) på en liten lapp över kassan; röd när kön är full och
  // nästa kund går direkt. Lappen sitter på kassans överkant, under «Tryck!» och vid sidan av kön, så den täcker ingen.
  if (iKo >= 2) {
    const s = String(iKo), ik = R.karta('kogubbe', ['.k.', 'kkk', 'k.k']), w = bredden(s) + ik.width + 6, full = iKo >= KO_MAX;
    const kx = k.x + 6, ky = k.y - 4;
    fyll(kx, ky, w, 11, F.kant); fyll(kx + 1, ky + 1, w - 2, 9, full ? F.rod : F.papp); fyll(kx + 1, ky + 1, w - 2, 1, full ? F.rod0 : F.blek);
    rita(ik, kx + 2, ky + 2);
    skriv(s, kx + ik.width + 3, ky + 2, { f: full ? F.blek : F.text });
    // r2-a3: står fler i kön än vägen har plats för syns «+N» bredvid, så att man vet att de finns
    const dolda = koDolda(i);
    if (dolda > 0) {
      const ds = '+' + dolda, dw = bredden(ds) + 5, dx = Math.min(L.sx + L.sw - dw - 1, kx + w + 1), dy = ky - 1 - (Math.floor(t * 3) % 2);
      fyll(dx, dy, dw, 11, F.kant); fyll(dx + 1, dy + 1, dw - 2, 9, F.gul); fyll(dx + 1, dy + 1, dw - 2, 1, F.gul0);
      skriv(ds, dx + 3, dy + 2, { f: F.text });
    }
  }
  // tryckytan täcker banan (där kunden står), disken och lappen ovanför; kassorna står 32 isär och ytorna är 30 + 2 i marginal
  yta('kassa_' + i, k.x - 12, k.y - 20, KASSA_YTA, k.h + 24, () => H.kassa(i), { ljud: null, marg: 1, lys });
}
const KASSA_YTA = 30, LAS_K = 22;
function ritaKund(k, t, H) {
  const st = k.fas === 'plocka' || (k.fas === 'ko' && !k.vag.length) ? 0 : Math.floor(k.t) % 4;
  markskugga(k.x, k.y, 4);
  // s9/r2-a2: den som smyger går hukad (benen två rader kortare, överkroppen lite framåt) och vickar, med korgen
  // tryckt under armen. Fångad rodnar hon tills hon är ute.
  const smyger = k.fas === 'smyger', huk = smyger ? 2 : 0, vick = smyger ? (Math.floor(k.t * 2) % 2 ? 1 : -1) : 0;
  const b = figur(k.u, k.rikt, st), x = Math.round(k.x - 8), y = Math.round(k.y - 23);
  const bt = k.u.barn ? 20 : 18, ht = (k.u.barn ? 6 : 2) + (st % 2);
  // kundvagnen (uppgraderingen Kundvagnar) körs framför kunden; annars bär hon en korg. Varorna syns i båda.
  // s9: utan korgstation bär kunden varan i handen
  const farger = k.korg.map((v) => R.AVD_FARG[v.d]), harKorg = korgar(), vagn = harKorg && forb('vagn') > 0 && !smyger, guld = ager('startkorg');
  const vr = k.fas === 'ko' && !k.vag.length ? 0 : k.rikt;   // i kön står vagnen framför kunden, mot kassan
  if (vagn && vr === 1) rita(R.vagn(false, farger, guld), x, y - 1);
  if (huk) {
    // överkroppen sänks och skjuts åt det håll hon går; benen ritas från rad bt + huk
    const fram = [0, 0, -1, 1][k.rikt] + vick;
    c.drawImage(b, 0, bt + huk, 16, 25 - bt - huk, x, y + bt + huk, 16, 25 - bt - huk);
    c.drawImage(b, 0, 0, 16, bt + 1, x + fram, y + huk, 16, bt + 1);
  } else rita(b, x, y);
  if (k.fangad && k.fas === 'ut' && k.rikt !== 1) {
    // r2-a2: röd i ansiktet (skammen), kinderna lyser
    const fx = k.rikt === 0 ? 5 : k.rikt === 2 ? 3 : 7;
    genom(0.4, () => fyll(x + fx, y + ht + 4, 6, 4, '#e8303c'));
    fyll(x + fx, y + ht + 7, 1, 1, '#d81e2a'); fyll(x + fx + 5, y + ht + 7, 1, 1, '#d81e2a');
  }
  const jul = ritaLuva(k.u, k.rikt, st, x, y + huk);
  if (smyger) {
    // korgen (eller varan) under armen, på den sida hon har mot oss
    const kx = x + [-3, 9, 1, 6][k.rikt] + [0, 0, -1, 1][k.rikt], ky = y + huk + bt - 9;
    if (harKorg) rita(R.korg(farger), kx, ky); else if (k.korg.length) rita(R.vara(k.korg[0].d, 0), kx + 2, ky + 1);
  } else if (vagn) {
    if (vr === 0) rita(R.vagn(false, farger, guld), x, y + 15);
    else if (vr >= 2) rita(R.vagn(true, farger, guld, vr === 3), x + (vr === 2 ? -9 : 7), y + 9);
  } else if (harKorg) rita(R.korg(farger), x + [-4, 9, 2, 3][k.rikt], y + (k.u.barn ? 16 : 14) + (st % 2));
  else if (k.korg.length) rita(R.vara(k.korg[0].d, 0), x + [-2, 10, 1, 9][k.rikt], y + (k.u.barn ? 14 : 12) + (st % 2));
  if (k.stam >= 0) rita(R.karta('stamstj', ['..y..', '.yYy.', 'yyyyy', '.y.y.']), x + 5, y + (k.u.barn ? 0 : -5) - (jul ? 4 : 0));
  if (k.bubbla) bubbla(k, x + 8, y, t);
  // m8: svettdroppar när tålamodet nästan är slut, så att man ser vem som är på väg att gå
  if (kundTrott(k)) {
    const dr = R.karta('svett', ['.U.', 'UUa', 'aaz']), hy = y + (k.u.barn ? 7 : 2), f = (t * 2.5 + (k.id % 3) * 0.3) % 1;
    rita(dr, x - 2, hy + Math.round(f * 4)); if (f < 0.6) rita(dr, x + 13, hy + 3 + Math.round(f * 4));
  }
}
// s8: tomteluva på kunderna och personalen 1–26 december (→ true om den ritades)
function ritaLuva(u, rikt, steg, x, y) {
  if (!julPynt()) return false;
  rita(luva(rikt === 3), x + (rikt === 3 ? 0 : 2), y + luvaY(u, steg));
  return true;
}
// s9: smitaren har ett blinkande utropstecken och går att trycka på (stor tryckyta, ritas ovanpå allt)
function ritaSmit(k, t, H) {
  const x = Math.round(k.x), y = Math.round(k.y - 23);
  // r2-a2: utropstecknet blinkar hela tiden i en egen röd ruta som guppar; tryckytan är bara figuren och tecknet, så
  // att hyllan bakom henne fortfarande går att trycka på
  const ik = R.karta('utrop', ['rr', 'rr', 'rr', 'rr', '..', 'rr']), gy = y - 12 - (Math.floor(t * 4) % 2), pa = Math.floor(t * 4) % 2 === 0;
  fyll(x - 3, gy - 1, 6, 9, F.kant); fyll(x - 2, gy, 4, 7, pa ? '#f8e8c0' : '#f8c838'); rita(ik, x - 1, gy + 1);
  yta('smit_' + k.id, x - 9, y - 13, 18, 39, () => H.fanga?.(k), { marg: 1, ljud: null });
}
const BUBBLA = { glad: ['.yyyyy.', 'yykykyy', 'yyyyyyy', 'ykyyyky', 'yykkkyy', '.yyyyy.'], sur: ['.ooooo.', 'okoooko', 'ooooooo', 'oookooo', 'ookokoo', '.ooooo.'],
  skams: ['.yyyyy.', 'ykyyyky', 'yyyyyyy', 'pPyyyPp', 'yykkkyy', '.yyyyy.'], tom: ['..rrr..', '..rrr..', '..rrr..', '...r...', '.......', '...r...'], fy: ['.g...g.', '..g.g..', '.......', '.ggggg.', 'g.....g'], arg: ['r.r.r.r', '.rrrrr.', 'rr.r.rr', '.rrrrr.', 'r.r.r.r'], hjarta: ['.rr.rr.', 'rRrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'] };
function bubbla(k, x, y, t) {
  if (k.bubbla.typ === 'prat') return;   // skvallret ritas av main (texten ovanpå allt)
  const ik = R.karta('bub_' + k.bubbla.typ, BUBBLA[k.bubbla.typ]), w = ik.width + 4, h = ik.height + 4, bx = Math.round(x - w / 2), by = Math.round(y - h - 3 - Math.min(3, k.bubbla.t * 10));
  fyll(bx, by, w, h, F.kant); fyll(bx + 1, by + 1, w - 2, h - 2, F.blek); fyll(x - 1, by + h, 2, 2, F.kant);
  rita(ik, bx + 2, by + 2);
}
function ritaFasad(t, H) {
  const y = L.dorrY, steg = stegVid(y + 10);
  // s8: snö utanför skyltfönstret: en driva längst ner i varje glasruta och flingor som faller
  if (julPynt()) for (let x = L.sx + (steg >= 2 ? 2 : 3), n = 0, sw = steg >= 2 ? 22 : 18; x < L.sx + L.sw - sw - 2; x += steg >= 2 ? 24 : 22, n++) {
    // det som skulle hamna på kampanjskylten ritas inte: annars skar drivan av skyltens text
    const a0 = L.affisch.x - 1, a1 = L.affisch.x + (L.affisch.w || 0) + 1, dold = (px) => px >= a0 && px < a1;
    for (let i = 0; i < sw; i++) if (!dold(x + i)) { const k = i - 3 - (n * 5) % 9; fyll(x + i, y + 15, 1, 1, '#ffffff'); if (k >= 0 && k < 6) fyll(x + i, y + 14, 1, 1, '#ffffff'); fyll(x + i, y + 16, 1, 1, '#d4d4e4'); }
    for (let i = 0; i < 3; i++) { const fx = x + 2 + ((n * 7 + i * 6 + Math.floor(t * 0.5 + i) * 3) % 16); if (!dold(fx)) prick1(fx, y + 5 + Math.floor((t * 5 + i * 3.7 + n) % 9), '#ffffff'); }
  }
  // skjutdörrarna (22 dec): ingången med grön överkant och en grön pil in på trottoaren, utgången med röd överkant
  // och en röd pil ut. Efter stängning är ingången låst: dörrarna öppnas bara för den som går ut.
  if (!SIM.dorrar) SIM.dorrar = { in: 0, ut: 0 };
  const dorrar = L.tva ? [['in', L.in.x], ['ut', L.ut.x]] : [['in', L.in.x]];
  for (const [v, mx] of dorrar) {
    const vill = (k) => (!L.tva ? dagOppen() || k.fas === 'ut' : v === 'in' ? dagOppen() && k.fas === 'in' : k.fas === 'ut' || k.fas === 'smyger');
    const nara = SIM.kunder.some((k) => Math.abs(k.y - L.in.y) < 22 && Math.abs(k.x - mx) < 16 && vill(k));
    SIM.dorrar[v] = Math.max(0, Math.min(1, SIM.dorrar[v] + (nara ? 0.12 : -0.08)));
    const ddx = Math.round(mx - 10), op = Math.round(SIM.dorrar[v] * 8);
    rita(R.oppning(20, steg), ddx, y + 2); rita(R.matta(20, steg, S.butik), ddx, y + 13);
    c.save(); c.beginPath(); c.rect(ddx - 8, y, 36, 22); c.clip();
    rita(R.dorrblad(steg), ddx - op, y + 3); rita(R.dorrblad(steg), ddx + 10 + op, y + 3);
    c.restore();
    if (L.tva) {
      const [m, l] = v === 'in' ? ['#3a9e52', '#8ae89a'] : ['#dc3c38', '#ff9a80'], py = y + DORR_H + 1, px = Math.round(mx);
      fyll(ddx, y + 1, 20, 2, m); fyll(ddx, y + 1, 20, 1, l);
      // pilen på trottoaren: uppåt in i butiken eller nedåt ut
      const rader = v === 'in' ? [[0, 1], [-1, 3], [-2, 5], [0, 1], [0, 1]] : [[0, 1], [0, 1], [-2, 5], [-1, 3], [0, 1]];
      rader.forEach(([o, w], i) => { fyll(px + o - 1, py + i - 1, w + 2, 3, F.kant); });
      rader.forEach(([o, w], i) => { fyll(px + o, py + i, w, 1, i === (v === 'in' ? 1 : 3) ? l : m); });
    }
  }
  // guiden (steget «dorrar») lyser upp dörrarna och rutorna innanför
  if (H.guideDorrar?.()) { const x0 = Math.min(L.in.x, L.ut.x) - 14, x1 = Math.max(L.in.x, L.ut.x) + 14; yta('guide_dorrar', x0, y - 16, x1 - x0, DORR_H + 24, () => {}, { ljud: null, marg: 0 }); }
  const dx = Math.round(L.ut.x - 10);
  // s9: larmbågen (uppgraderingen Larmbåge) står på var sin sida om utgången och blinkar rött när den stoppar någon
  if (forb('larm')) for (const lx of [dx - 3, dx + 21]) { const blink = t - (SIM.larmT ?? -9) < 1.2 && Math.floor(t * 8) % 2; fyll(lx, y - 8, 3, 12, F.kant); fyll(lx + 1, y - 7, 1, 10, blink ? '#ff5a4a' : forb('larm') > 1 ? '#5ad07a' : '#bcc4cc'); }
  // a2: skylten «Stängt» hänger på dörren från 20:00. Den faller ner i två snören och gungar en stund.
  if (!dagOppen()) {
    const s = T(['CLOSED', 'STÄNGT']), sw = bredden(s) + 8, a = Math.min(1, (t - (SIM.stangtVid || t)) / 0.3);
    const gung = a < 1 ? 0 : Math.round(Math.sin((t - SIM.stangtVid - 0.3) * 9) * Math.max(0, 1.4 - (t - SIM.stangtVid - 0.3) * 1.2));
    const sx = Math.max(2, Math.min(L.w - sw - 2, Math.round(L.in.x - sw / 2))) + gung, sy = y + 6 - Math.round((1 - a) * 8);
    fyll(sx + 3, y + 1, 1, sy - y - 1, F.gra3); fyll(sx + sw - 4, y + 1, 1, sy - y - 1, F.gra3);
    fyll(sx, sy, sw, 11, F.kant); fyll(sx + 1, sy + 1, sw - 2, 9, F.blek); fyll(sx + 1, sy + 1, sw - 2, 1, F.vit); fyll(sx + 1, sy + 9, sw - 2, 1, F.papp2);
    skriv(s, sx + 4, sy + 2, { f: F.rod2 });
  }
  // dagens leverans står vid entrén när den väntar
  if (gavaKlar()) {
    const g = L.gava, hopp = Math.abs(Math.round(Math.sin(t * 4) * 2));
    markskugga(g.x + 6, g.y + 12, 6);
    rita(R.gavolada(), g.x, g.y - hopp);
    lampa(g.x + 12, g.y - 2 - hopp);
    yta('gava', g.x - 4, g.y - 6, g.w + 8, g.h + 10, () => H.gava());
  }
}
// a4: skvallerbubblan över en stamkund (ritas sist, ovanpå allt). Den har ingen namnrad och är bara så bred att
// texten ryms på två rader, syns i 2,5 s (förut 4,5) och läggs där den inte täcker någon hyllas prislapp eller de
// översta hyllorna: ovanför huvudet så nära kunden som möjligt, annars under fötterna. Två rader (23 bildpunkter) ryms
// alltid mellan två hyllraders lappar. Kunden står still medan hon pratar (butik.js), så platsen räknas ut en gång.
function pratPlats(k, w, h) {
  // s9: lapparna på hyllorna, ståndet och kassorna får inte täckas
  const forbjudet = [];
  for (const p of Object.values(L.plats)) if (p.lapp) forbjudet.push(p.lapp);
  if (L.plats.stand) { const s = L.plats.stand; forbjudet.push({ x: s.x - 2, y: s.y - 12, w: s.w + 4, h: 11 }); }
  L.kassor.forEach((kk) => { if (kk) forbjudet.push({ x: kk.x - 12, y: kk.y - 20, w: 36, h: 28 }); });
  const tacker = (x, y) => forbjudet.reduce((s, r) => s + Math.max(0, Math.min(x + w, r.x + r.w) - Math.max(x, r.x)) * Math.max(0, Math.min(y + h, r.y + r.h) - Math.max(y, r.y)), 0);
  const kx = Math.round(k.x), x0 = Math.max(2, kx - w + 6), x1 = Math.max(x0, Math.min(L.w - w - 2, kx - 6));
  let bast = null;
  for (const [y, ovan] of [[Math.round(k.y - 24 - h), 1], [Math.round(k.y + 3), 0]]) {
    if (y < L.top + 2 || y + h > L.dorrY + 10) continue;
    for (let x = x0; x <= x1; x += 2) {
      const poang = tacker(x, y) * 1000 + Math.abs(x + w / 2 - kx) + (ovan ? 0 : 60);
      if (!bast || poang < bast.poang) bast = { x, y, ovan, poang };
    }
  }
  return bast || { x: Math.max(4, Math.min(L.w - w - 4, kx - w / 2)), y: Math.max(L.top + 2, Math.round(k.y - 24 - h)), ovan: 1, poang: -1 };
}
export function ritaPrat(t) {
  for (const k of SIM.kunder) {
    if (k.bubbla?.typ !== 'prat' || !k.prat) continue;
    // så smal som möjligt med högst två rader (tre bara om texten inte ryms på två över hela butiken)
    // s2: en önskan visar varan till vänster om texten
    const ik = k.pratIkon ? R.vara(k.pratIkon, 0) : null, iw = ik ? ik.width + 3 : 0;
    if (k.pratRader?.s !== k.prat) {
      let rader = null;
      for (let w = 64; w <= L.w - 12; w += 4) { rader = radbrytPrat(k.prat, w - 8 - iw); if (rader.length <= 2) break; }
      k.pratRader = { s: k.prat, rader };
    }
    const rader = k.pratRader.rader, w = Math.max(...rader.map((r) => bredden(r))) + 9 + iw, h = Math.max(rader.length * 10 + 3, ik ? ik.height + 4 : 0);
    // platsen räknas om bara när bubblan är ny eller kunden har flyttat sig (hon står still medan hon pratar)
    if (!k.pratPos || Math.abs(k.pratPos.kx - k.x) > 1 || Math.abs(k.pratPos.ky - k.y) > 1) k.pratPos = { ...pratPlats(k, w, h), kx: k.x, ky: k.y };
    const { x, y, ovan } = k.pratPos, sx = Math.max(x + 3, Math.min(x + w - 5, Math.round(k.x) - 1));
    fyll(x, y, w, h, F.kant); fyll(x + 1, y + 1, w - 2, h - 2, F.blek);
    if (ovan) { fyll(sx, y + h, 3, 1, F.kant); fyll(sx + 1, y + h + 1, 1, 1, F.kant); fyll(sx + 1, y + h - 1, 1, 1, F.blek); }
    else { fyll(sx, y - 1, 3, 1, F.kant); fyll(sx + 1, y - 2, 1, 1, F.kant); fyll(sx + 1, y, 1, 1, F.blek); }
    if (ik) rita(ik, x + 3, y + Math.round((h - ik.height) / 2));
    rader.forEach((r, i) => skriv(r, x + 5 + iw, y + Math.round((h - rader.length * 10 + 1) / 2) + i * 10, { f: F.text }));
  }
}
function radbrytPrat(s, max) {
  const ut = []; let r = '';
  for (const o of s.split(' ')) { const p = r ? r + ' ' + o : o; if (!r || bredden(p) <= max) r = p; else { ut.push(r); r = o; } }
  ut.push(r);
  return ut;
}
export { DORR_H, VAGG_H };

// ---------- s9: att ställa ut och flytta saker ----------
// G = { id, c, r, ok, lage: 'stall' | 'flytta', vald } (main.js). Rutnätet syns, saken visas där den skulle stå (grön
// ruta = går, röd = går inte) och rutorna där kunderna ska stå har små pilar. Ett tryck eller drag på golvet flyttar saken.
export function sakBild(id, steg = stegSett()) {
  const [typ, arg] = id.split(':');
  if (typ === 'avd') return R.hylla(AVD[arg].typ, 32, steg);
  if (typ === 'kassa') return R.kassaBana(true, arg === '3', utseNu('kassa'), steg, S.butik);
  if (typ === 'station') return R.station(forb('vagn') > 0, ager('startkorg'));
  if (typ === 'dekor') return R.dekor(arg);
  return R.stand(kampanj().avd);
}
export function ritaBygg(G, t, H) {
  if (!G) return;
  const Rr = L.R;
  // rutnätet (r2-u4: mörka linjer med en ljus kant, så att de syns på både ljust och mörkt golv)
  genom(0.34, () => {
    for (let c = Rr.c0; c <= Rr.c1 + 1; c++) fyll(rx(c), ry(Rr.r0), 1, Rr.r * 16, F.kant);
    for (let r = Rr.r0; r <= Rr.r1 + 1; r++) fyll(rx(Rr.c0), ry(r), Rr.k * 16, 1, F.kant);
  });
  genom(0.18, () => {
    for (let c = Rr.c0; c <= Rr.c1; c++) fyll(rx(c) + 1, ry(Rr.r0), 1, Rr.r * 16, '#ffffff');
    for (let r = Rr.r0; r <= Rr.r1; r++) fyll(rx(Rr.c0), ry(r) + 1, Rr.k * 16, 1, '#ffffff');
  });
  // r2-u4: kundernas väg från dörren som gula prickar, och ett rött kryss på det som skulle stängas av
  if (G.lage === 'stall') {
    const v = vagarFor(G.id, G.c, G.r), puls = Math.floor(t * 3) % 3;
    for (const p of v.vag) { const x = rx(p.c) + 7, y = ry(p.r) + 7, a = (p.c + p.r) % 3 === puls ? 1 : 0.7; genom(a, () => { fyll(x - 1, y - 1, 4, 4, F.kant); fyll(x, y, 2, 2, '#f8d838'); }); }
    for (const p of v.stangd) { const x = rx(p.c) + 4, y = ry(p.r) + 4; for (let i = 0; i < 8; i++) { fyll(x + i - 1, y + i - 1, 3, 3, F.kant); fyll(x + 7 - i - 1, y + i - 1, 3, 3, F.kant); } for (let i = 0; i < 8; i++) { fyll(x + i, y + i, 1, 1, '#f0504a'); fyll(x + 7 - i, y + i, 1, 1, '#f0504a'); } }
  }
  // dörren och lagret hålls fria
  genom(0.3, () => fyll(rx(L.lagerR.c) + 1, ry(L.lagerR.r) + 1, 15, 15, '#f8d838'));
  for (const [p, f] of [[L.dorr, '#5ad07a'], [L.utR, '#f0504a']]) genom(0.35, () => fyll(rx(p.c) + 1, ry(p.r) + 1, 15, 15, f));
  if (G.lage === 'flytta') {
    for (const o of L.saker) {
      const vald = G.vald === o.id, f = vald ? (Math.floor(t * 4) % 2 ? '#f8d838' : '#ffffff') : '#f8d838';
      ram(rx(o.c), ry(o.r), (o.w > 16 ? 2 : 1) * 16, o.rh, f, vald ? 1 : 0.6);
      yta('valj_' + o.id, rx(o.c), o.bot - Math.max(o.rh, 24), o.w > 16 ? 32 : 16, Math.max(o.rh, 24), () => H.valj?.(o.id), { marg: 0 });
    }
    // 22 dec: ingången och utgången går också att välja (rutan innanför dörren och själva dörren i framväggen)
    for (const [id, p] of [['dorr:in', L.dorr], ['dorr:ut', L.utR]]) {
      if (id === 'dorr:ut' && !L.tva) continue;
      const vald = G.vald === id, f = vald ? (Math.floor(t * 4) % 2 ? '#f8d838' : '#ffffff') : id === 'dorr:in' ? '#5ad07a' : '#f0504a';
      ram(rx(p.c), ry(p.r), 16, 16, f, vald ? 1 : 0.8);
      yta('valj_' + id, rx(p.c), ry(p.r), 16, 16 + DORR_H, () => H.valj?.(id), { marg: 0 });
    }
    return;
  }
  // golvet tar emot tryck och drag
  yta('bygg_golv', rx(Rr.c0), ry(Rr.r0) - 10, Rr.k * 16, Rr.r * 16 + 10, () => {}, { ljud: null, marg: 0, slapp: (x, y) => H.byggFlytta?.(x, y) });
  // r2-u4: saken följer fingret medan det dras över golvet (släppet räknas som ett tryck på golvet)
  if (finger.ner && finger.drog && finger.yta?.id === 'bygg_golv') H.byggFlytta?.(finger.x, finger.y, true);
  // r2-s2: inredningen verkar inom två rutor: rutorna lyser svagt grönt
  if (G.id.startsWith('dekor:')) genom(0.16, () => { for (let c = Math.max(Rr.c0, G.c - 2); c <= Math.min(Rr.c1, G.c + 2); c++) for (let r = Math.max(Rr.r0, G.r - 2); r <= Math.min(Rr.r1, G.r + 2); r++) fyll(rx(c) + 1, ry(r) + 1, 15, 15, '#5ad07a'); });
  const [typ] = G.id.split(':'), sk = { avd: [2, 1], kassa: [2, 2], station: [2, 1], stand: [2, 1], dekor: [1, 1], dorr: [1, 1] }[typ], x = rx(G.c), y = ry(G.r), w = sk[0] * 16, h = sk[1] * 16;
  const farg = G.ok === 'ok' ? '#5ad07a' : '#f0504a';
  // 22 dec: dörren som flyttas: rutan innanför och en pil (in eller ut) i framväggen
  if (typ === 'dorr') {
    genom(0.35, () => fyll(x, y, 16, 16 + DORR_H, farg)); ram(x, y, 16, 16 + DORR_H, farg, 1);
    const ik = R.ikon(G.id === 'dorr:in' ? 'in' : 'ut'), bob = Math.floor(t * 3) % 2;
    fyll(x + 2, L.dorrY + 4 + bob, 12, 12, F.kant); rita(ik, x + 4, L.dorrY + 6 + bob);
    return;
  }
  genom(0.35, () => fyll(x, y, w, h, farg));
  const b = sakBild(G.id), bx = typ === 'kassa' ? x + 16 : x + Math.round((w - b.width) / 2), by = y + h - b.height + (typ === 'station' ? 1 : typ === 'stand' ? -1 : 0);
  genom(G.ok === 'ok' ? 0.9 : 0.6, () => rita(b, bx, by));
  ram(x, y, w, h, farg, 1);
  // framsidan: pilar upp mot hyllan där kunderna ska stå, och kassans bana
  if (typ === 'avd' || typ === 'stand') for (let i = 0; i < 2; i++) { const px = x + i * 16 + 6, py = y + 16 + 4 + (Math.floor(t * 3) % 2); fyll(px + 1, py, 2, 1, farg); fyll(px, py + 1, 4, 1, farg); fyll(px + 1, py + 2, 2, 4, farg); }
  if (typ === 'kassa') genom(0.5, () => fyll(x + 2, y + 2, 12, 28, '#3a3e46'));
  // r2-s1: hyllan som hör ihop med den här lyser; står de nära varandra syns en grön länk med «+10%»
  const g = typ === 'avd' ? granne(G.id.split(':')[1]) : null, gs = g && staller('avd:' + g);
  if (gs && avdOppen(g)) {
    const nara = grannarNara(G.c, G.r, gs.c, gs.r), px = rx(gs.c), py = ry(gs.r), pa = Math.floor(t * 3) % 2;
    ram(px - 1, py - 1, 34, 18, nara ? '#5ad07a' : pa ? '#b8f0c0' : '#5ad07a', nara ? 1 : 0.7);
    if (nara) {
      const x1 = x + w / 2, y1 = y + h / 2, x2 = px + 16, y2 = py + 8, n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 4));
      for (let i = 1; i < n; i++) { if ((i + Math.floor(t * 6)) % 2) continue; const lx = Math.round(x1 + (x2 - x1) * i / n), ly = Math.round(y1 + (y2 - y1) * i / n); fyll(lx - 1, ly - 1, 4, 4, '#1e3a24'); fyll(lx, ly, 2, 2, '#5ad07a'); }
      const s = '+10%', sw = bredden(s) + 6, mx = Math.round((x1 + x2) / 2 - sw / 2), my = Math.round((y1 + y2) / 2 - 6);
      fyll(mx, my, sw, 11, F.kant); fyll(mx + 1, my + 1, sw - 2, 9, '#5ad07a'); skriv(s, mx + 3, my + 2, { f: '#1e3a24' });
    }
  }
}
// r2-s2: fontänens vatten: en stråle upp ur den lilla skålen och droppar som faller ner i den stora
function ritaFontan(x, y, t) {
  const b = R.DEKOR_H - 2, f = (t * 2) % 1;
  fyll(x + 7, y + b - 19, 2, 3, '#7cc0f0'); fyll(x + 7, y + b - 20 - Math.round(f * 2), 2, 1, '#e6f4ff');
  for (let i = 0; i < 4; i++) { const a = (f + i / 4) % 1, sida = i % 2 ? 1 : -1; fyll(x + 8 + sida * (2 + Math.round(a * 4)) - (sida < 0 ? 1 : 0), y + b - 16 + Math.round(a * a * 10), 1, 1, a < 0.5 ? '#e6f4ff' : '#7cc0f0'); }
}
// r2-s1: två gröna ringar i varandra, med mörk kant
function lankMarke(x, y) {
  fyll(x - 5, y - 3, 11, 7, F.kant);
  for (const ox of [-3, 1]) { fyll(x + ox, y - 2, 3, 1, '#5ad07a'); fyll(x + ox, y + 2, 3, 1, '#5ad07a'); fyll(x + ox - 1, y - 1, 1, 3, '#5ad07a'); fyll(x + ox + 3, y - 1, 1, 3, '#3a9a50'); }
}
function ram(x, y, w, h, f, a = 1) {
  genom(a, () => { fyll(x, y, w, 1, f); fyll(x, y + h - 1, w, 1, f); fyll(x, y, 1, h, f); fyll(x + w - 1, y, 1, h, f); });
}
