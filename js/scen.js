// Supermarket Tycoon – ritar butiken: golvet, väggen (fönster, klocka, anslagstavla, lagerdörr, kampanjskylt),
// hyllorna med sina varor, byggplatsen, kassabanorna med personalen, kunderna med korgar och pratbubblor, entrén.
// Allt som står på golvet ritas i ordning efter fötternas höjd, så att den som står längre ner hamnar framför.
import { F, c, fyll, prick1, rita, genom, skriv, bredden, kapa, radbryt, markskugga, prislapp, lampa, yta, tangent } from './yta.js';
import { T, mynt as tal, langTid, SPRAK } from './oversatt.js';
import { AVD, AVD_ORDNING, DAG_SEK, BUTIKER, FOLK, KAMPANJ_F, STAND } from './data.js';
import { S, B, avdOppen, nastaAvd, avdKost, byggKvar, gammal, kap, kassorna, kampanj, gavaKlar, harFolk, folkNiva, standOppen, standLage, julPynt, utseNu, veckaForra, stegSett, forb, ager } from './spar.js';
import { L, planera, VAGG_H, DORR_H } from './plan.js';
import { SIM, dagOppen, kundVidKassa, kundTrott, KO_MAX, rusning } from './butik.js';
import * as R from './ritverk.js';
import { figur, utseende, luva, luvaY } from './folk.js';
import { bakgrund } from './miljo.js';

export { L, planera };
// ---------- butikens steg och bakgrunden ----------
// Bakgrunden (golv, vägg, fasad) är en färdig bild per steg (miljo.js). Under lyftet (SIM.lyft, main.js startar det när
// butiken når nästa steg) sveper en rand uppifrån och ner: ovanför randen syns den nya butiken, under den gamla.
export const LYFT_SEK = 1.7;
const bgMinne = new Map();
function bg(steg) {
  const n = Math.min(4, kassorna().length), nyckel = [steg, S.butik, L.w, L.h, L.top, utseNu('golv'), utseNu('vagg'), n].join();
  let b = bgMinne.get(nyckel);
  if (b) return b;
  if (bgMinne.size > 5) bgMinne.clear();
  const top = L.top, gangar = [];
  for (let r = 0; r < 4; r++) gangar.push([4, L.radY0 + r * L.rad + R.HYLLA_H + 8 - top, L.w - 4, L.radY0 + r * L.rad + R.HYLLA_H + 8 - top, 8]);
  for (const x of L.korr) gangar.push([x, VAGG_H + 4, x, L.dorrY - top, 7]);
  gangar.push([L.in.x, L.dorrY - top, L.in.x, L.kassaY - top, 10]);
  for (let i = 0; i < n; i++) gangar.push([L.kassor[i].banaX, L.kassaY - 30 - top, L.kassor[i].banaX, L.dorrY - top, 6]);
  b = bakgrund({ w: L.w, h: L.h, steg, butik: S.butik, golv: utseNu('golv'), vagg: utseNu('vagg'), gangar, ekTill: L.radY0 - top + R.HYLLA_H + 11,
    kassor: L.kassor.slice(0, n).map((k) => ({ banaX: k.banaX, betalY: k.betalY - top, koY: k.koY - top })), inX: L.in.x, dorrY: L.dorrY - top });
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
  const [bas, ljus] = { vit: 'f4f4f0 ffffff', gul: 'f8d838 fff2a0', rod: 'e0303a f47a6e', gron: '229a4a 5ad07a' }[farg].split(' ').map((s) => '#' + s);
  fyll(x, y, w, 10, '#221a26'); fyll(x + 1, y + 1, w - 2, 8, bas); fyll(x + 1, y + 1, w - 2, 1, ljus);
}
const kassorFigurer = {};
function kassorska(namn) { return kassorFigurer[namn] || (kassorFigurer[namn] = utseende(FOLK[namn].farg * 13 + 5, { personal: true, lang: namn !== 'sixten', keps: false, barn: false, gammal: false })); }

// klockan på väggen: 08:00 → 20:00 under dagen
export function klockslag() { const m = Math.floor(8 * 60 + (SIM.tid / DAG_SEK) * 12 * 60); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }

export function ritaButik(t, H) {
  const b = B();
  // bakgrunden: en färdig bild, eller två under lyftet med randen emellan
  if (SIM.lyft) {
    const e = Math.min(1, (t - SIM.lyft.t0) / LYFT_SEK);
    lyftY = Math.round(L.top + e * e * (3 - 2 * e) * (L.h + 4));
    const ny = bg(SIM.lyft.till), gml = bg(SIM.lyft.fran), hy = Math.max(0, Math.min(L.h, lyftY - L.top));
    if (hy > 0) c.drawImage(ny, 0, 0, L.w, hy, 0, L.top, L.w, hy);
    if (hy < L.h) c.drawImage(gml, 0, hy, L.w, L.h - hy, 0, L.top + hy, L.w, L.h - hy);
  } else { lyftY = null; c.drawImage(bg(stegSett()), 0, L.top); }
  ritaVagg(t, H);
  const lista = [];
  // hyllorna och platserna
  const nasta = nastaAvd();
  for (const d of AVD_ORDNING) {
    const p = L.plats[d];
    if (SIM.avtack?.d === d) lista.push({ y: p.y + R.HYLLA_H - 2, f: () => ritaAvtack(d, p, t, H) });
    else if (avdOppen(d)) lista.push({ y: p.y + R.HYLLA_H - 2, f: () => ritaHylla(d, p, t, H) });
    else if (b.bygge?.avd === d) lista.push({ y: p.y + R.HYLLA_H - 2, f: () => ritaBygge(d, p, t, H) });
    else if (d === nasta) lista.push({ y: p.y, f: () => ritaLast(d, p, t, H) });
    else lista.push({ y: p.y + R.HYLLA_H - 4, f: () => rita(R.dammigt(p.w, AVD_ORDNING.indexOf(d), stegVid(p.y + 20)), p.x, p.y + 8) });
  }
  // s1: veckans stånd
  if (standOppen()) { const p = L.plats.stand; lista.push({ y: p.y + R.HYLLA_H - 2, f: () => ritaStand(p, t, H) }); lista.push({ y: p.y - 7, f: () => ritaStandLapp(p) }); }
  // kassorna
  const vem = kassorna();
  L.kassor.forEach((k, i) => {
    if (i < vem.length) {
      const sjalv = vem[i] === 'själv', oppen = i === 0 || !!vem[i];
      lista.push({ y: k.y + k.h - 2, f: () => ritaKassa(i, k, oppen, sjalv, vem[i], t, H) });
      if (vem[i] && !sjalv) lista.push({ y: k.betalY + 1, f: () => { const u = kassorska(vem[i]), st = Math.floor(t * 2) % 2 && SIM.ko[i][0]?.framme ? 2 : 0; markskugga(k.x + k.w + 6, k.betalY + 1, 4); rita(figur(u, 2, st), k.x + k.w - 2, k.betalY - 23); ritaLuva(u, 2, st, k.x + k.w - 2, k.betalY - 23); } });
    } else if (i === vem.length && i < 3) {
      // nästa kassa: en egen låsknapp på 22 × 22 bildpunkter (44 pt) mitt i den tomma banan, som inte når in i kassan bredvid
      lista.push({ y: k.y, f: () => {
        rita(R.tomBana(), k.x, k.y);
        const bx = k.x - 9, by = k.y + Math.round((k.h - LAS_K) / 2);
        skriv('+' + (B().kassor + 1), bx + LAS_K / 2, k.y - 8, { mitt: true, f: F.blek, ram: F.kant });
        tangent('ny_kassa', bx, by, LAS_K, LAS_K, '', () => H.nyKassa(), { farg: 'gradde', ikon: R.ikon('las') });
      } });
    }
  });
  // folk
  for (const k of SIM.kunder) lista.push({ y: k.y, f: () => ritaKund(k, t) });
  // korg- och vagnstationen vid entrén (till vänster om dörren, mellan kassorna och leveranslådan)
  {
    const sv = forb('vagn') > 0, sw = R.stationW(sv), sx = L.w - 31 - sw, sy = L.dorrY - R.STATION_H + 1;
    lista.push({ y: L.dorrY - 3, f: () => { rita(R.station(sv, ager('startkorg')), sx, sy); yta('station', sx, sy, sw, R.STATION_H, () => H.station?.(), { marg: 1 }); } });
  }
  for (const f of SIM.folk) lista.push({ y: f.y, f: () => { const st = f.fas === 'vila' ? 0 : Math.floor(f.t) % 4, x = Math.round(f.x - 8), y = Math.round(f.y - 23); markskugga(f.x, f.y, 5); rita(figur(f.u, f.rikt, st), x, y); ritaLuva(f.u, f.rikt, st, x, y); } });
  lista.sort((a, b2) => a.y - b2.y);
  for (const o of lista) o.f();
  // lådorna som flyger från lagret
  for (const o of SIM.flyg) {
    const a = o.t / o.dur, x = o.x0 + (o.x1 - o.x0) * a, y = o.y0 + (o.y1 - o.y0) * a - Math.sin(a * Math.PI) * 18;
    rita(R.lada(), Math.round(x - 5), Math.round(y - 4));
  }
  ritaFasad(t, H);
  // Hildas lysrör: när det blinkar till blir hela butiken lite mörkare
  if (stegVid(L.top + 2) === 0 && !flimmer(t)) genom(0.13, () => fyll(0, L.top, L.w, L.h, '#140c1e'));
  // lyftet: en glittrande rand där den nya butiken rullas fram, med damm som virvlar under
  if (SIM.lyft && lyftY != null && lyftY < L.bot) {
    fyll(0, lyftY - 1, L.w, 1, '#ffffff'); fyll(0, lyftY, L.w, 1, '#fff2a0'); genom(0.5, () => fyll(0, lyftY + 1, L.w, 2, '#f8d838'));
    for (let i = 0; i < 16; i++) {
      const x = (i * 37 + Math.floor(t * 30) * 13) % L.w, dy = (i * 7 + Math.floor(t * 20)) % 9;
      if (i % 2) { fyll(x - 1, lyftY - 3 - dy, 3, 1, '#ffffff'); fyll(x, lyftY - 4 - dy, 1, 3, '#ffffff'); } else fyll(x, lyftY + 3 + dy, 2, 2, i % 4 ? '#e4dfd2' : '#c4c8d0');
    }
  }
  // a2: kvällsljuset. Från 18:00 lägger sig en svag varm ton över butiken som ökar i fyra steg fram till stängning.
  const kv = kvall();
  if (kv > 0) genom(kv, () => fyll(0, L.top, L.w, L.h, F.kvall));
  ritaRusning(t);
}
// s3: bandet «Rusning!» hänger på väggens nederkant under klockan från 17:00 till 18:00, ovanför översta hyllraden
// (som börjar 6 bildpunkter under väggen) och till vänster om kampanjskylten. Det fälls ner när rusningen börjar och
// gungar en bildpunkt uppåt i takt med klockan. Rött band med ljus överkant, mörk underkant och kluvna ändar.
function ritaRusning(t) {
  if (!rusning()) { SIM.rusT = null; return; }
  if (SIM.rusT == null) SIM.rusT = t;
  const a = Math.min(1, (t - SIM.rusT) / 0.3), s = T(['Rush hour!', 'Rusning!']), w = bredden(s) + 14, h = 11;
  const cx = L.klocka.x + 7, x = Math.max(8, Math.min(Math.round(L.w / 2 - w / 2), cx + 10 - w));
  const y = Math.round(L.top + VAGG_H - 6 - (1 - a) * 14) - (Math.floor(t * 2) % 2);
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
  const w = L.w, top = L.top;
  const steg = stegVid(top + 15);
  rita(R.fonster(!dagOppen() ? 2 : kvall() > 0 ? 1 : 0, julPynt(), steg), L.fonster.x, L.fonster.y);
  // Hildas enda lysrör hänger mellan fönstret och klockan och flimrar
  if (steg === 0) { const lx = L.fonster.x + 28, lw = Math.max(10, Math.min(18, L.klocka.x - 3 - lx)); rita(R.lysror(flimmer(t), lw), lx, top); }
  // s8: snöflingor som faller i fönstret
  if (julPynt()) for (let i = 0; i < 5; i++) { const fx = L.fonster.x + 3 + ((i * 7 + Math.floor(t * 0.7 + i) * 5) % 20), fy = L.fonster.y + 2 + Math.floor((t * 6 + i * 3.1) % 11); if (fx !== L.fonster.x + 12 && fx !== L.fonster.x + 13) prick1(fx, fy, F.blek); }
  // anslagstavlan: kompisar och topplistan
  rita(R.anslagstavla(steg), L.anslag.x, L.anslag.y);
  yta('anslag', L.anslag.x - 2, L.anslag.y - 2, L.anslag.w + 4, L.anslag.h + 6, () => H.vanner());
  // s7: veckans pokal bland kompisarna står på en liten hylla mellan anslagstavlan och fönstret hela veckan
  if (S.veckoPris?.plats && S.veckoPris.v === veckaForra()) {
    const px = L.anslag.x + L.anslag.w, py = L.top + 9;
    rita(R.pokal(S.veckoPris.plats, true), px, py);
    yta('pokal', px - 1, py - 2, 10, 16, () => H.pokal?.());
  }
  // klockan med visare
  const k = L.klocka; rita(R.klocka(steg), k.x, k.y);
  const andel = SIM.tid / DAG_SEK, tim = (8 + andel * 12) % 12, mi = (andel * 12 * 60) % 60;
  const cx = k.x + 7, cy = k.y + 7;
  for (let i = 1; i <= 3; i++) prick1(cx + Math.round(Math.sin((tim / 12) * 6.283) * i), cy - Math.round(Math.cos((tim / 12) * 6.283) * i), '#221a26');
  for (let i = 1; i <= 4; i++) prick1(cx + Math.round(Math.sin((mi / 60) * 6.283) * i), cy - Math.round(Math.cos((mi / 60) * 6.283) * i), F.rod2);
  yta('klocka', k.x - 4, k.y - 2, k.w + 8, k.h + 6, () => H.klocka());
  // dagens nummer under klockan
  const vr = vaggRutor();
  skriv(vr.dag.s, cx, vr.dag.y, { mitt: true, f: F.blek, ram: F.kant });
  // kampanjskylten hänger i taket mellan klockan och lagret (vaggRutor räknar ut den så att den aldrig täcker
  // dagens nummer eller lagerdörrens text)
  const ks = vr.skylt, kamp = kampanj(), kOppen = avdOppen(kamp.avd);
  if (ks) {
    const { x: kx, w: kw, h: kh, rader, ik, ggr } = ks;
    // s4: skyltens stil (röd, trä eller grönt och guld); grå när kampanjens avdelning inte finns
    const st = R.SKYLT_STIL[utseNu('skylt')] || R.SKYLT_STIL.null, bas = kOppen ? st.bas : F.gra2, txt = kOppen ? st.text : F.blek;
    fyll(kx + 4, top + 1, 1, 4, F.gra2); fyll(kx + kw - 5, top + 1, 1, 4, F.gra2);
    fyll(kx, top + 5, kw, kh, F.kant); fyll(kx + 1, top + 6, kw - 2, kh - 2, kOppen && st.ram ? st.ram : bas);
    const r1 = kOppen && st.ram ? 1 : 0;
    fyll(kx + 1 + r1, top + 6 + r1, kw - 2 - 2 * r1, kh - 2 - 2 * r1, bas); fyll(kx + 1 + r1, top + 6 + r1, kw - 2 - 2 * r1, 1, kOppen ? st.ljus : F.gra);
    if (rader) rader.forEach((r, i) => skriv(r, kx + kw / 2, top + 7 + i * 9, { mitt: true, f: txt }));
    else { rita(ik, kx + 5, top + 5 + Math.round((kh - ik.height) / 2)); if (ggr) skriv(ggr, kx + 7 + ik.width, top + 5 + Math.round((kh - 7) / 2), { f: txt }); }
    yta('kampanj', kx, top + 3, kw, kh + 3, () => H.kampanj());
  }
  // lagerdörren: lagret och påfyllningen
  const ld = L.lagerDorr; rita(R.lagerdorr(steg), ld.x, ld.y);
  skriv(vr.lager.s, vr.lager.x, vr.lager.y, { f: F.blek, ram: F.kant });
  yta('lager', ld.x - 2, ld.y, ld.w + 4, ld.h + 4, () => H.lager());
}
// Väggens texter och kampanjskylt som rutor (x, y, w, h i bildpunkter), så att de kan ritas utan att överlappa och
// provas på alla språk (tools/vagg.mjs). Lagerdörrens text står mitt över dörren men skjuts in så att den inte går
// utanför skärmen. Kampanjskylten börjar till höger om dagens nummer och slutar 3 bildpunkter före lagertexten; namnet
// står på en eller två rader om det får plats, annars avdelningens vara och «×1,5» (hela namnet visas vid tryck), och
// ryms inte ens det hängs ingen skylt. Inget kapas med «…».
export function vaggRutor(kamp = kampanj(), dagN = B().dag.n) {
  const top = L.top, k = L.klocka, cx = k.x + 7, ld = L.lagerDorr;
  const ds = T(['Day {0}', 'Dag {0}'], dagN), dw = bredden(ds);
  const dag = { s: ds, x: cx - Math.round(dw / 2), y: k.y + 15, w: dw, h: 9 };
  const ls = T(['STOCK', 'LAGER']), lw = bredden(ls), lx = Math.max(ld.x - 8, Math.min(L.w - lw - 2, ld.x + 13 - Math.round(lw / 2)));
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
  const lw = bredden(s) + 7, lx = p.x + p.w - lw - 1, ly = p.y + R.HYLLA_H - 8;
  p.lappX = lx;   // kunderna ställer sig till vänster om lappen (plan.js vidHyllan)
  // under avtäckningen sitter lappen uppe först när varorna börjar ställas fram (annars blinkar «Tom!»)
  if (o.antal !== 0) { etikett(lx, ly, lw, farg); skriv(s, lx + 4, ly + 1, { f: farg === 'rod' ? '#ffffff' : farg === 'gul' ? '#a81a22' : '#2a2e36' }); }
  yta('hylla_' + d, p.x, p.y, p.w, R.HYLLA_H + 2, () => H.hylla(d), { ljud: null });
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
  const kvar = byggKvar(), s = langTid(kvar), w = bredden(s) + 14;
  etikett(Math.round(p.x + (p.w - w) / 2) + 2, p.y + 6, w - 4, 'gul');
  skriv(s, Math.round(p.x + (p.w - w) / 2) + 7, p.y + 7, { f: '#2a2e36' });
  skriv(kapa(T(AVD[d].namn), p.w - 4), p.x + p.w / 2, p.y - 9, { mitt: true, f: F.blek, ram: F.kant });
  yta('bygget', p.x, p.y - 8, p.w, R.HYLLA_H + 8, () => H.bygget(d));
}
function ritaLast(d, p, t, H) {
  // streckad ruta där nästa avdelning ska stå
  const puls = Math.floor(t * 2) % 2;
  genom(0.22, () => fyll(p.x + 1, p.y + 3, p.w - 2, R.HYLLA_H - 5, '#140c1e'));
  const sf = puls ? '#f8d838' : '#ffffff';
  for (let x = 0; x < p.w; x += 4) { for (const yy of [p.y + 2, p.y + R.HYLLA_H - 2]) { fyll(p.x + x, yy, 2, 1, sf); fyll(p.x + x + 2, yy, 2, 1, '#221a26'); } }
  for (let y = 3; y < R.HYLLA_H - 2; y += 4) { for (const xx of [p.x, p.x + p.w - 1]) { fyll(xx, p.y + y, 1, 2, sf); fyll(xx, p.y + y + 2, 1, 2, '#221a26'); } }
  const nv = B().niva >= AVD[d].niva;
  const s1 = T(AVD[d].namn), s2 = nv ? tal(avdKost(d)) : T(['Level {0}', 'Nivå {0}'], AVD[d].niva);
  skriv(kapa(s1, p.w - 6), p.x + p.w / 2, p.y + 6, { mitt: true, f: F.blek, ram: F.kant });
  const ik = R.ikon(nv ? 'mynt' : 'las'), w = bredden(s2) + ik.width + 3;
  rita(ik, p.x + (p.w - w) / 2, p.y + 15);
  skriv(s2, p.x + (p.w - w) / 2 + ik.width + 3, p.y + 17, { f: nv && S.mynt >= avdKost(d) ? F.gul0 : F.blek, ram: F.kant });
  if (nv && S.mynt >= avdKost(d) && !B().bygge) lampa(p.x + p.w - 3, p.y + 3);
  yta('tomt_' + d, p.x, p.y, p.w, R.HYLLA_H, () => H.byggPlats(d));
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
  }
  // tryckytan täcker banan (där kunden står), disken och lappen ovanför; kassorna står 32 isär och ytorna är 30 + 2 i marginal
  yta('kassa_' + i, k.x - 12, k.y - 20, KASSA_YTA, k.h + 24, () => H.kassa(i), { ljud: null, marg: 1, lys });
}
const KASSA_YTA = 30, LAS_K = 22;
function ritaKund(k, t) {
  const st = k.fas === 'plocka' || (k.fas === 'ko' && !k.vag.length) ? 0 : Math.floor(k.t) % 4;
  markskugga(k.x, k.y, 4);
  const b = figur(k.u, k.rikt, st), x = Math.round(k.x - 8), y = Math.round(k.y - 23);
  // kundvagnen (uppgraderingen Kundvagnar) körs framför kunden; annars bär hon en korg. Varorna syns i båda.
  const farger = k.korg.map((v) => R.AVD_FARG[v.d]), vagn = forb('vagn') > 0, guld = ager('startkorg');
  const vr = k.fas === 'ko' && !k.vag.length ? 0 : k.rikt;   // i kön står vagnen framför kunden, mot kassan
  if (vagn && vr === 1) rita(R.vagn(false, farger, guld), x, y - 1);
  rita(b, x, y);
  const jul = ritaLuva(k.u, k.rikt, st, x, y);
  if (vagn) {
    if (vr === 0) rita(R.vagn(false, farger, guld), x, y + 15);
    else if (vr >= 2) rita(R.vagn(true, farger, guld, vr === 3), x + (vr === 2 ? -9 : 7), y + 9);
  } else rita(R.korg(farger), x + [-4, 9, 2, 3][k.rikt], y + (k.u.barn ? 16 : 14) + (st % 2));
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
const BUBBLA = { tom: ['..rrr..', '..rrr..', '..rrr..', '...r...', '.......', '...r...'], fy: ['.g...g.', '..g.g..', '.......', '.ggggg.', 'g.....g'], arg: ['r.r.r.r', '.rrrrr.', 'rr.r.rr', '.rrrrr.', 'r.r.r.r'], hjarta: ['.rr.rr.', 'rRrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'] };
function bubbla(k, x, y, t) {
  if (k.bubbla.typ === 'prat') return;   // skvallret ritas av main (texten ovanpå allt)
  const ik = R.karta('bub_' + k.bubbla.typ, BUBBLA[k.bubbla.typ]), w = ik.width + 4, h = ik.height + 4, bx = Math.round(x - w / 2), by = Math.round(y - h - 3 - Math.min(3, k.bubbla.t * 10));
  fyll(bx, by, w, h, F.kant); fyll(bx + 1, by + 1, w - 2, h - 2, F.blek); fyll(x - 1, by + h, 2, 2, F.kant);
  rita(ik, bx + 2, by + 2);
}
function ritaFasad(t, H) {
  const y = L.dorrY, steg = stegVid(y + 10);
  // s8: snö utanför skyltfönstret: en driva längst ner i varje glasruta och flingor som faller
  if (julPynt()) for (let x = steg >= 2 ? 2 : 3, n = 0, sw = steg >= 2 ? 22 : 18; x < L.w - 2; x += steg >= 2 ? 24 : 22, n++) {
    fyll(x, y + 15, sw, 2, '#ffffff'); fyll(x + 3 + (n * 5) % 9, y + 14, 6, 1, '#ffffff'); fyll(x, y + 16, sw, 1, '#c4c8d0');
    for (let i = 0; i < 3; i++) prick1(x + 2 + ((n * 7 + i * 6 + Math.floor(t * 0.5 + i) * 3) % 16), y + 5 + Math.floor((t * 5 + i * 3.7 + n) % 9), '#ffffff');
  }
  // dörröppningar vid kassabanorna (ut) och skjutdörren till höger (in)
  for (let i = 0; i < Math.min(L.kassor.length, Math.max(1, B().kassor + 1)); i++) { const k = L.kassor[i]; rita(R.oppning(12, steg), k.banaX - 6, y + 2); rita(R.matta(12, steg, S.butik), k.banaX - 6, y + 13); }
  // efter stängning är dörren låst: den öppnas bara för den som går ut
  const nara = SIM.kunder.some((k) => Math.abs(k.y - L.in.y) < 22 && Math.abs(k.x - L.in.x) < 16 && (dagOppen() || k.fas === 'ut'));
  SIM.dorr = Math.max(0, Math.min(1, (SIM.dorr || 0) + (nara ? 0.12 : -0.08)));
  const dx = Math.round(L.in.x - 10), op = Math.round(SIM.dorr * 8);
  rita(R.oppning(20, steg), dx, y + 2); rita(R.matta(20, steg, S.butik), dx, y + 13);
  c.save(); c.beginPath(); c.rect(dx - 8, y, 36, 22); c.clip();
  rita(R.dorrblad(steg), dx - op, y + 3); rita(R.dorrblad(steg), dx + 10 + op, y + 3);
  c.restore();
  skriv(T(['IN', 'IN']), dx + 10, y - 9, { mitt: true, f: F.blek, ram: F.kant });
  // a2: skylten «Stängt» hänger på dörren från 20:00. Den faller ner i två snören och gungar en stund.
  if (!dagOppen()) {
    const s = T(['CLOSED', 'STÄNGT']), sw = bredden(s) + 8, a = Math.min(1, (t - (SIM.stangtVid || t)) / 0.3);
    const gung = a < 1 ? 0 : Math.round(Math.sin((t - SIM.stangtVid - 0.3) * 9) * Math.max(0, 1.4 - (t - SIM.stangtVid - 0.3) * 1.2));
    const sx = Math.max(2, Math.min(L.w - sw - 2, Math.round(dx + 10 - sw / 2))) + gung, sy = y + 6 - Math.round((1 - a) * 8);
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
  const forbjudet = [];
  for (const d of AVD_ORDNING) {
    const p = L.plats[d];
    if (avdOppen(d) && p.lappX != null) forbjudet.push({ x: p.lappX - 1, y: p.y + R.HYLLA_H - 7, w: p.x + p.w - p.lappX, h: 10 });
    if (p.y === L.radY0) forbjudet.push({ x: p.x, y: p.y, w: p.w, h: R.HYLLA_H });
  }
  // s2: ståndets lapp och kassornas lappar («Tryck!» och antalet i kö) får inte heller täckas
  if (standOppen()) { const s = L.plats.stand; forbjudet.push({ x: s.x - 2, y: s.y - 12, w: s.w + 4, h: 11 }); }
  kassorna().forEach((v, i) => { const kk = L.kassor[i]; forbjudet.push({ x: kk.x - 12, y: kk.y - 20, w: 36, h: 28 }); });
  const tacker = (x, y) => forbjudet.reduce((s, r) => s + Math.max(0, Math.min(x + w, r.x + r.w) - Math.max(x, r.x)) * Math.max(0, Math.min(y + h, r.y + r.h) - Math.max(y, r.y)), 0);
  const kx = Math.round(k.x), x0 = Math.max(4, kx - w + 6), x1 = Math.max(x0, Math.min(L.w - w - 4, kx - 6));
  let bast = null;
  for (const [y, ovan] of [[Math.round(k.y - 24 - h), 1], [Math.round(k.y + 3), 0]]) {
    if (y < L.top + 2 || y + h > L.dorrY) continue;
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
