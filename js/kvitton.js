// Supermarket Tycoon – alla rutor. Varje ruta är ett kvitto som matas ut ur kassaapparaten uppifrån (pappret växer
// nedåt på en femtedels sekund), med rubriken på en gul prislapp och knapparna som kassatangenter.
// Innehållet rullar med fingret när det inte får plats.
import { F, Y, c, fyll, rita, genom, skriv, bredden, kapa, textblock, radbryt, kvitto, streck, prislapp, tangent, matare, lampa, yta, klipp, antalYtor, finger, stjarnor, STJ_W } from './yta.js';
import { T, mynt as tal, langTid, SPRAK, SPRAK_VAL, sprakets } from './oversatt.js';
import { AVD, AVD_ORDNING, FORB, FORB_ORDNING, FOLK, FOLK_ORDNING, KASSOR, BUTIKER, KOP, KOP_ORDNING, STAM, ONSKAN, LEVERANS,
  GEM_SNABB, GEM_SKYLT, BORTA_MAX_H, STAND, UTSEENDE, UTSEENDE_DELAR, HANDELSER, YTOR, DEKOR, DEKOR_ORDNING, SNATT, BUTIK_DELAR } from './data.js';
import { S, B, speldagar, avdOppen, avdKost, nastaAvd, byggKvar, hoppKost, dekorKost, kap, gammal, fyllKost, forb, forbKost, kassaKost, harFolk, folkNiva, folkKost,
  kanAnstalla, tranaKost, ager, uppdragIdag, levNr, gavaKlar, xpNasta, nastaButik, nastaDel, kanNyButik, kampanj, pris, inkop, farskTid, kedjaPerMin, standOppen, standLage, standAttHamta, snattAktiv, snattLage, snattAttHamta,
  utseNu, utseAger, utseKost, stegSett, iForradet, agerSak, staller, lay, sakTyp, sakArg, stationKost, nastaYta, ytaKost, ytaRekt, kanKopaKassa, betyg, kopSynliga, vinterNu } from './spar.js';
import { utsePrev } from './miljo.js';
import * as R from './ritverk.js';
import { upplagg as upplaggLista } from './rutnat.js';
import { besokBild } from './besok.js';
import { portratt, utseende } from './folk.js';

export const D = { namn: null, data: {}, t0: 0, rull: 0, hojd: 0, ko: [], flik: 0 };
let H = {};
export const kvittoHandelser = (h) => { H = h; };
export const oppen = () => !!D.namn;
export function visa(namn, data = {}) {
  if (D.namn && D.namn !== namn && !data.ersatt) { D.ko.push([namn, data]); return; }
  Object.assign(D, { namn, data, t0: performance.now() / 1000, rull: 0, flik: data.flik ?? 0, kod: '' });
  H.ljud?.('papper'); H.visad?.(namn);
}
export function stang() {
  const gammalt = D.namn, sedan = D.data.sedan;
  D.namn = null;
  H.ljud?.('stang');
  H.stangd?.(gammalt);
  if (sedan) sedan();
  const n = D.ko.shift();
  if (n) setTimeout(() => visa(n[0], n[1]), 120);
}

// ---------- ramen ----------
const BRED = () => Math.min(Y.b - 10, 240);
function ram(titel, t, o = {}) {
  const w = o.w || BRED(), maxH = Y.h - Y.ovan - Y.nedan - 24;
  const innerH = Math.min(maxH - 34, D.hojd || 120), h = innerH + 34;
  const x = Math.round((Y.b - w) / 2), y = Math.round(Y.ovan + 10 + Math.max(0, (maxH - h) / 2.6));
  genom(0.55, () => fyll(0, 0, Y.b, Y.h, '#1a1010'));
  yta('_dimma', 0, 0, Y.b, Y.h, o.dimma === false ? null : () => stang(), { ljud: null });
  // utskriften: pappret växer nedåt
  const a = Math.min(1, (t - D.t0) / 0.2), synlig = Math.round(h * (0.25 + 0.75 * a));
  c.save(); c.beginPath(); c.rect(0, 0, Y.b, y + synlig); c.clip();
  kvitto(x, y, w, h, { mork: o.mork });
  yta('_papper', x, y, w, h, null, { ljud: null });
  // rubriken på en prislapp
  const tw = Math.min(w - 40, bredden(titel) + 22);
  prislapp(x + 6, y + 5, tw, 15, { farg: o.farg || 'gul' });
  skriv(kapa(titel, tw - 16), x + 18, y + 9, { f: F.text });
  if (o.stang !== false) tangent('stang', x + w - 24, y + 4, 19, 17, '', () => stang(), { farg: 'rod', ikon: R.ikon('kryss'), ljud: 'stang' });
  const ix = x + 8, iy = y + 26, iw = w - 16;
  c.restore();
  return { x, y, w, h, ix, iy, iw, ih: innerH, a };
}
// innehåll som kan rulla: rita(f) får en markör y och returnerar höjden
function rullande(r, t, f) {
  const y0 = r.iy, y1 = r.iy + r.ih, fran = antalYtor();
  const max = Math.max(0, D.hojd - r.ih);
  if (finger.ner && finger.yta?.id !== 'stang' && finger.y > y0 && finger.y < y1) {
    if (finger.drog) { finger.rull = true; D.rull = Math.max(0, Math.min(max, (D.rullStart ?? D.rull) - (finger.y - finger.y0))); }
    else D.rullStart = D.rull;
  } else D.rullStart = null;
  D.rull = Math.max(0, Math.min(max, D.rull));
  c.save(); c.beginPath(); c.rect(r.x, y0, r.w, r.ih); c.clip();
  if (r.a < 1) { c.beginPath(); c.rect(r.x, 0, r.w, r.y + Math.round(r.h * (0.25 + 0.75 * r.a))); c.clip(); }
  const hojd = f(y0 - Math.round(D.rull));
  c.restore();
  klipp(fran, y0, y1);
  D.hojd = Math.max(40, Math.round(hojd));
  if (max > 0) { const sh = Math.max(12, Math.round((r.ih * r.ih) / D.hojd)), sy = y0 + Math.round(((r.ih - sh) * D.rull) / max); fyll(r.x + r.w - 4, sy, 2, sh, F.papp3); }
}
const tm = (k) => KOP[k] ? `${T(KOP[k].namn)} · ${H.pris?.(k) || KOP[k].usd}` : '';
// 24 dec: vad gemen motsvarar i pengar («≈ 3,80 kr»). En egen rad under en gemknapp (→ höjden), eller sist i en text
function krRad(r, y, gem) { const s = H.kr?.(gem); if (!s) return 0; skriv(s, r.ix + r.iw / 2, y, { mitt: true, f: F.text2 }); return 11; }
const medKr = (text, gem) => { const s = H.kr?.(gem); return s ? `${text} ${s}` : text; };
// en rad med ikon, rubrik, undertext och en knapp till höger
function rad(r, y, o) {
  const kw = o.knapp ? Math.min(86, Math.max(44, bredden(o.knapp) + (o.kikon ? o.kikon.width + 11 : 10))) : 0;
  if (o.ikon) rita(o.ikon, r.ix, y + (o.ikonY ?? 2));
  const tx = r.ix + (o.ikon ? o.ikon.width + 4 : 0), tw = r.iw - (tx - r.ix) - kw - 4;
  let h = 13, ky = y + 1;
  if (o.titelBred) {
    // titeln radbryts över hela bredden (inget «…»), och knappen flyttar ner bredvid texten
    const rader = radbryt(o.titel, r.iw - (tx - r.ix));
    rader.forEach((s, i) => skriv(s, tx, y + 2 + i * 10, { f: o.tf || F.text }));
    h = 3 + rader.length * 10;
    // ett märke («Bäst värde», «En gång · 50 h kvar») på en egen liten prislapp under titeln
    if (o.lapp) { const lw = bredden(o.lapp) + 12; prislapp(tx, y + h, lw, 13, { farg: o.lappFarg || 'gul' }); skriv(o.lapp, tx + 8, y + h + 3, { f: o.lappFarg === 'rod' ? F.blek : F.text }); h += 16; }
    ky = y + h - 2;
  } else skriv(kapa(o.titel, tw), tx, y + 2, { f: o.tf || F.text });
  if (o.text) h += textblock(o.text, tx, y + h, tw, { f: F.text2, lh: 10 }) - 1;
  if (o.matare != null) { matare(tx, y + h, tw, 5, o.matare, o.mfarg || F.gron, F.papp2); h += 8; }
  if (o.knapp) tangent(o.id, r.ix + r.iw - kw, ky, kw, 18, o.knapp, o.gor, { farg: o.farg || 'gron', av: o.av, ocksaAv: o.ocksaAv, ikon: o.kikon });
  if (o.lampa) lampa(r.ix + r.iw - 2, ky);
  h = Math.max(h, o.knapp ? ky - y + 21 : 14, o.ikon ? o.ikon.height + 4 : 0);
  streck(r.ix, y + h + 1, r.iw);
  return h + 5;
}
// p4: en blå rad som visar vad Dubbla intäkter hade gett (dagens kvitto och Medan du var borta). Ett tryck öppnar köpet
// direkt; ingen ruta stoppar spelaren. Raden bryts på två rader när texten inte ryms. → höjden
// r2-u6: raden visas först när den är värd något: minst 500 mynt, eller från dag 3 (förut «+89 mynt» redan första
// dagen, spelets svagaste läge att visa köpet). Dag 1 och 2 slutar med dagens egen rad och nästa mål.
export const DUBBLA_MIN = 500, DUBBLA_DAG = 3;
function dubblaRad(r, y, extra, plats, dag) {
  if (ager('dubbla') || !(extra > 0)) return 0;
  if (extra < DUBBLA_MIN && dag < DUBBLA_DAG) return 0;
  const id = 'dubbla_' + plats, s = T(['With Double Takings: +{0} coins', 'Med Dubbla: +{0} mynt'], tal(extra)), rader = radbryt(s, r.iw - 10), h = rader.length > 1 ? 28 : 18;
  tangent(id, r.ix, y, r.iw, h, '', () => H.kop('dubbla', plats), { farg: 'bla' });
  const nere = finger.ner && finger.yta?.id === id ? 2 : 0, ty = y + nere + Math.round((h - 3 - (rader.length * 10 - 3)) / 2) - 1;
  rader.forEach((rr, i) => skriv(rr, r.ix + r.iw / 2, ty + i * 10, { mitt: true, f: F.blek }));
  return h + 4;
}
// nästa mål på dagens kvitto: bygget som pågår, nästa avdelning (nivå eller mynt kvar) eller nästa butik
function nastaMal() {
  const b = B(), d = nastaAvd();
  if (b.bygge) return T(['Building {0}: {1}', 'Bygger {0}: {1}'], T(AVD[b.bygge.avd].namn), langTid(byggKvar()));
  if (d) {
    if (b.niva < AVD[d].niva) return T(['Next goal: {0} at level {1}. You are level {2}.', 'Nästa mål: {0} på nivå {1}. Du är på nivå {2}.'], T(AVD[d].namn), AVD[d].niva, b.niva);
    if (S.mynt >= avdKost(d)) return T(['{0} can now be built!', '{0} kan byggas nu!'], T(AVD[d].namn));
    return T(['Next goal: {0} for {1} coins. You have {2}.', 'Nästa mål: {0} för {1} mynt. Du har {2}.'], T(AVD[d].namn), tal(avdKost(d)), tal(S.mynt));
  }
  const n = nastaButik();
  if (!n) return null;
  const nd = nastaDel(), namn = `${T(n.namn)}, ${T(nd.namn)}`;
  if (kanNyButik()) return T(['{0} can now be built!', '{0} kan byggas nu!'], namn);
  return T(['Next goal: {0} for {1} coins. You have {2}.', 'Nästa mål: {0} för {1} mynt. Du har {2}.'], namn, tal(nd.kost), tal(S.mynt));
}
// innehållet i ett paket som brickor bredvid varandra: [ikon, värde, etikett], och en rad under → höjden
function brickor(r, y, lista, under) {
  const n = lista.length, bw = Math.floor((r.iw - 4 * (n - 1)) / n);
  const rader = lista.map(([, , s]) => radbryt(s, bw - 4)), bh = 28 + Math.max(...rader.map((l) => l.length)) * 10;
  lista.forEach(([ik, v, s], i) => {
    const x = r.ix + i * (bw + 4), ic = R.ikon(ik);
    fyll(x, y, bw, bh, F.papp3); fyll(x + 1, y + 1, bw - 2, bh - 2, F.blek); fyll(x + 1, y + bh - 2, bw - 2, 1, F.papp2);
    rita(ic, x + Math.round((bw - ic.width) / 2), y + 3);
    skriv(v, x + bw / 2, y + 17, { mitt: true, f: F.rod2 });
    rader[i].forEach((rr, j) => skriv(rr, x + bw / 2, y + 27 + j * 10, { mitt: true, f: F.text2 }));
  });
  let h = bh + 4;
  if (under) h += textblock(under, r.ix, y + h, r.iw, { f: F.text, lh: 10 }) + 4;
  return h;
}
// s1: samlarkortet för veckans stånd i Mål: dagens försäljning från vagnen, fem rutor som bockas en per dag och
// gemen när kortet är fullt. → höjden
function standKort(r, y) {
  const s = standLage(), kamp = kampanj(), y0 = y, ik = R.ikon('stand'), tx = r.ix + ik.width + 4, tw = r.iw - (tx - r.ix);
  rita(ik, r.ix, y + 2);
  const rader = radbryt(T(['This week\'s stall: {0}', 'Veckans stånd: {0}'], T(kamp.namn)), tw);
  rader.forEach((rr, i) => skriv(rr, tx, y + 2 + i * 10, { f: F.text }));
  y += 3 + rader.length * 10;
  const n = Math.min(s.n, STAND.perDag), idag = s.dagar.includes(s.dag);
  y += textblock(T(['Sold from the stall today: {0}/{1}', 'Sålt från ståndet i dag: {0}/{1}'], n, STAND.perDag), tx, y, tw, { f: F.text2, lh: 10 }) - 1;
  matare(tx, y, tw, 5, idag ? 1 : n / STAND.perDag, idag ? F.gron : F.gul2, F.papp2); y += 9;
  // rutorna: en bock per dag då ståndet sålde dagens antal
  for (let i = 0; i < STAND.bockar; i++) {
    const bx = tx + i * 15, har = i < s.dagar.length;
    fyll(bx, y, 13, 13, F.papp3); fyll(bx + 1, y + 1, 11, 11, har ? F.gron0 : F.blek); fyll(bx + 1, y + 11, 11, 1, har ? F.gron : F.papp2);
    if (har) rita(R.ikon('bock'), bx + 1, y + 3);
  }
  // belöningen bredvid rutorna och Hämta till höger
  const gx = tx + STAND.bockar * 15 + 2, gi = R.ikon('gem');
  rita(gi, gx, y + 1); skriv(String(STAND.gem), gx + gi.width + 2, y + 3, { f: F.rod2 });
  // knappen står på samma rad om den ryms bredvid belöningen, annars på raden under (långa ord på t.ex. franska)
  const full = s.dagar.length >= STAND.bockar, kw = Math.min(86, Math.max(44, bredden(T(['Collect', 'Hämta'])) + 10)), kx = r.ix + r.iw - kw;
  const under = gx + gi.width + 2 + bredden(String(STAND.gem)) + 4 > kx, ky = under ? y + 16 : y - 2;
  tangent('stand_hamta', kx, ky, kw, 18, s.hamtad ? '✓' : T(['Collect', 'Hämta']), () => H.hamtaStand(), { farg: 'gul', av: !full || s.hamtad, ocksaAv: true });
  if (standAttHamta()) lampa(r.ix + r.iw - 2, ky);
  y += under ? 38 : 18;
  y += textblock(T(['A tick for each day you sell {0}. {1} ticks give {2} gems.', 'En bock för varje dag du säljer {0}. {1} bockar ger {2} gem.'], STAND.perDag, STAND.bockar, STAND.gem), r.ix, y, r.iw, { f: F.text2, lh: 10 });
  if (S.standKort) y += textblock(T(['Full cards: {0}', 'Fyllda kort: {0}'], S.standKort), r.ix, y, r.iw, { f: F.text2, lh: 10 });
  streck(r.ix, y + 2, r.iw);
  return y - y0 + 7;
}
// r2-s6: Snattarveckans kort i Mål: en bock per fångad smitare, gem när kortet är fullt. → höjden
function snattKort(r, y) {
  const s = snattLage(), y0 = y, ik = R.ikon('larm'), tx = r.ix + ik.width + 4, tw = r.iw - (tx - r.ix);
  rita(ik, r.ix, y + 2);
  skriv(kapa(T(['Shoplifter Week', 'Snattarveckan']), tw), tx, y + 2, { f: F.rod2 }); y += 13;
  y += textblock(T(['Caught this week: {0}/{1}', 'Fångade i veckan: {0}/{1}'], Math.min(s.n, SNATT.bockar), SNATT.bockar), tx, y, tw, { f: F.text2, lh: 10 }) + 1;
  for (let i = 0; i < SNATT.bockar; i++) {
    const bx = tx + i * 15, har = i < s.n;
    fyll(bx, y, 13, 13, F.papp3); fyll(bx + 1, y + 1, 11, 11, har ? F.gron0 : F.blek); fyll(bx + 1, y + 11, 11, 1, har ? F.gron : F.papp2);
    if (har) rita(R.ikon('bock'), bx + 1, y + 3);
  }
  const gx = tx + SNATT.bockar * 15 + 2, gi = R.ikon('gem');
  rita(gi, gx, y + 1); skriv(String(SNATT.gem), gx + gi.width + 2, y + 3, { f: F.rod2 });
  const full = s.n >= SNATT.bockar, kw = Math.min(86, Math.max(44, bredden(T(['Collect', 'Hämta'])) + 10)), kx = r.ix + r.iw - kw;
  const under = gx + gi.width + 2 + bredden(String(SNATT.gem)) + 4 > kx, ky = under ? y + 16 : y - 2;
  tangent('snatt_hamta', kx, ky, kw, 18, s.hamtad ? '✓' : T(['Collect', 'Hämta']), () => H.hamtaSnatt(), { farg: 'gul', av: !full || s.hamtad, ocksaAv: true });
  if (snattAttHamta()) lampa(r.ix + r.iw - 2, ky);
  y += under ? 38 : 18;
  y += textblock(T(['Tap customers who sneak out, or let the alarm stop them. The Shop Alarm is half price this week.', 'Tryck på kunder som smiter, eller låt larmet stoppa dem. Larmbågen kostar halva priset i veckan.']), r.ix, y, r.iw, { f: F.text2, lh: 10 });
  streck(r.ix, y + 2, r.iw);
  return y - y0 + 7;
}
// flikarna på en rad, eller två och två när något namn inte ryms (s4: Bygg fick fyra flikar). Inget kapas med «…».
function flikar(r, y, namn) {
  const enRad = namn.every((s) => bredden(s) <= Math.floor(r.iw / namn.length) - 8), per = enRad ? namn.length : 2, w = Math.floor(r.iw / per);
  namn.forEach((s, i) => tangent('flik_' + i, r.ix + (i % per) * w, y + Math.floor(i / per) * 21, w - 2, 18, kapa(s, w - 8), () => { D.flik = i; D.rull = 0; }, { farg: D.flik === i ? 'gul' : 'gradde', ljud: 'tap' }));
  return 22 + (Math.ceil(namn.length / per) - 1) * 21;
}
// s4: Bygg → Utseende. Golv, väggar, kassor och kampanjskylten, var och en med butikens eget utseende först. Det valda
// syns direkt i butiken bakom kvittot. → höjden
function utseLista(r, y) {
  const y0 = y, steg = stegSett();
  y += textblock(T(['Give the shop your own style. What you buy is yours in every shop.', 'Ge butiken din egen stil. Det du köper har du i alla butiker.']), r.ix, y, r.iw, { f: F.text2, lh: 10 }) + 4;
  for (const [del, rubrik] of UTSEENDE_DELAR) {
    skriv(T(rubrik), r.ix, y + 2, { f: F.rod2 }); y += 14;
    const nu = utseNu(del);
    for (const s of [{ id: null, namn: ['Standard', 'Standard'] }, ...UTSEENDE[del].filter((s) => !s.kop || vinterNu() || utseAger(del, s.id))]) {
      const har = utseAger(del, s.id), vald = nu === s.id, k = s.id ? utseKost(s) : null;
      // p5: en stil som bara finns i ett köp (Vinterpaketet) visar köpets pris och öppnar köpet
      if (k?.kop && !har) {
        y += rad(r, y, { ikon: utsePrev(del, s.id, steg, S.butik), titel: T(s.namn), titelBred: true, text: T(['In the {0}', 'I {0}'], T(KOP[k.kop].namn)), id: `utse_${del}_${s.id}`,
          knapp: H.pris?.(k.kop) || KOP[k.kop].usd, farg: 'bla', gor: () => H.utse(del, s.id) });
        continue;
      }
      const text = vald ? T(['In use', 'Används nu']) : !s.id ? T(['The shop\'s own', 'Butikens eget']) : har ? T(['Yours', 'Ditt']) : k.mynt != null ? T(['{0} coins', '{0} mynt'], tal(k.mynt)) : medKr(T(['{0} gems', '{0} gem'], k.gem), k.gem);
      y += rad(r, y, { ikon: utsePrev(del, s.id, steg, S.butik), titel: T(s.namn), titelBred: true, text, id: `utse_${del}_${s.id || 'standard'}`,
        knapp: vald ? '✓' : har ? T(['Use', 'Välj']) : k.mynt != null ? tal(k.mynt) : String(k.gem), kikon: vald || har ? null : R.ikon(k.mynt != null ? 'mynt' : 'gem'),
        av: vald, farg: har ? 'gul' : k?.mynt != null ? 'gron' : 'bla', gor: () => H.utse(del, s.id) });
    }
  }
  return y - y0;
}

// s9: Bygg → Ställ ut. Det som står i förrådet först (gratis), sedan nästa avdelning, kassor, korgstationen och
// utbyggnaden. Ett tryck stänger kvittot och spelaren väljer rutan i butiken. → höjden
const SAK_IKON = (id) => sakTyp(id) === 'avd' ? R.vara(sakArg(id), 1) : sakTyp(id) === 'dekor' ? R.dekor(sakArg(id)) : R.ikon({ kassa: 'kassa', station: 'korg', stand: 'stand' }[sakTyp(id)]);
const SAK_NAMN = (id) => {
  const t = sakTyp(id), a = sakArg(id);
  if (t === 'avd') return T(AVD[a].namn);
  if (t === 'kassa') return a === '3' ? T(KOP.extrakassa.namn) : T(['Till {0}', 'Kassa {0}'], +a + 1);
  if (t === 'station') return T(['Basket stand', 'Korgstation']);
  if (t === 'dekor') return T(DEKOR[a].namn);
  return T(['This week\'s stall', 'Veckans stånd']);
};
function stallLista(r, y) {
  const y0 = y, b = B(), forrad = iForradet();
  if (lay().length) { tangent('bygg_flytta', r.ix, y, r.iw, 20, T(['Move or remove', 'Flytta eller ta bort']), () => H.flytta(), { farg: 'gul', ikon: R.ikon('flytta') }); y += 25; }
  // 22 dec: ingången, utgången och kassorna flyttas direkt härifrån (Carl: «måste kunna flytta kassa»)
  if (lay().length && S.guide < 0) {
    skriv(T(['Doors and tills', 'Dörrar och kassor']), r.ix, y + 2, { f: F.rod2 }); y += 14;
    y += rad(r, y, { ikon: R.ikon('in'), titel: T(['Entrance', 'Ingång']), text: T(['Customers come in here.', 'Här kommer kunderna in.']), id: 'flytta_dorr:in', knapp: T(['Move', 'Flytta']), farg: 'gradde', gor: () => H.flyttaSak('dorr:in') });
    y += rad(r, y, { ikon: R.ikon('ut'), titel: T(['Exit', 'Utgång']), text: T(['Customers leave here. Put the tills next to it.', 'Här går kunderna ut. Ställ kassorna bredvid.']), id: 'flytta_dorr:ut', knapp: T(['Move', 'Flytta']), farg: 'gradde', gor: () => H.flyttaSak('dorr:ut') });
    for (const s of lay().filter((x) => sakTyp(x.id) === 'kassa').sort((a, b) => (a.id < b.id ? -1 : 1))) {
      y += rad(r, y, { ikon: R.ikon('kassa'), titel: SAK_NAMN(s.id), text: T(['The queue moves with it.', 'Kön följer med.']), id: 'flytta_' + s.id, knapp: T(['Move', 'Flytta']), farg: 'gradde', gor: () => H.flyttaSak(s.id) });
    }
  }
  if (forrad.length) {
    skriv(T(['In the store room', 'I förrådet']), r.ix, y + 2, { f: F.rod2 }); y += 14;
    for (const id of forrad) {
      y += rad(r, y, { ikon: SAK_IKON(id), ikonY: 4, titel: SAK_NAMN(id), text: T(['Ready to place. Free.', 'Redo att ställa ut. Gratis.']), id: 'stall_' + id, knapp: T(['Place', 'Ställ ut']), farg: 'gul', gor: () => H.stall(id), lampa: true });
    }
  }
  skriv(T(['Buy', 'Köp']), r.ix, y + 2, { f: F.rod2 }); y += 14;
  // nästa avdelning (de byggs i ordning, en i taget)
  const d = nastaAvd();
  if (b.bygge) y += rad(r, y, { ikon: R.vara(b.bygge.avd, 1), ikonY: 4, titel: T(AVD[b.bygge.avd].namn), text: T(['Being built…', 'Byggs …']), id: 'bygg_' + b.bygge.avd, knapp: langTid(byggKvar()), farg: 'gul', gor: () => visa('bygget', { avd: b.bygge.avd, ersatt: true }) });
  else if (d) {
    const a = AVD[d], kan = b.niva >= a.niva;
    y += rad(r, y, { ikon: R.vara(d, 1), ikonY: 4, titel: T(a.namn), text: kan ? T(['{0} per item', '{0} per vara'], tal(pris(d))) + (a.farsk ? ` · ${T(['fresh goods', 'färskvaror'])}` : '') : T(['Opens at level {0}', 'Öppnar på nivå {0}'], a.niva),
      id: 'stall_avd:' + d, knapp: kan ? tal(avdKost(d)) : T(['Lv {0}', 'Nv {0}'], a.niva), kikon: kan ? R.ikon('mynt') : null, av: !kan, ocksaAv: true, gor: () => H.bygg(d), lampa: kan && S.mynt >= avdKost(d) });
  }
  // nästa kassa
  if (b.kassor < 3) {
    const i = b.kassor, kan = b.niva >= KASSOR[i].niva;
    y += rad(r, y, { ikon: R.ikon('kassa'), titel: T(['Till {0}', 'Kassa {0}'], i + 1), text: kan ? T(['More tills, shorter queues.', 'Fler kassor, kortare köer.']) : T(['Opens at level {0}', 'Öppnar på nivå {0}'], KASSOR[i].niva),
      id: 'stall_kassa:' + i, knapp: kan ? tal(kassaKost(i)) : T(['Lv {0}', 'Nv {0}'], KASSOR[i].niva), kikon: kan ? R.ikon('mynt') : null, av: !kan || !kanKopaKassa(), ocksaAv: true, gor: () => H.stall('kassa:' + i) });
  }
  // korgstationen
  if (!b.station) y += rad(r, y, { ikon: R.ikon('korg'), titel: T(['Basket stand', 'Korgstation']), text: T(['Customers take a basket and buy more.', 'Kunderna tar en korg och köper mer.']), id: 'stall_station', knapp: tal(stationKost()), kikon: R.ikon('mynt'), ocksaAv: true, gor: () => H.stall('station'), lampa: S.mynt >= stationKost() && b.niva >= 2 });
  // r2-s2: inredningen, en av varje, för mynt eller gem
  const dekor = DEKOR_ORDNING.filter((x) => !agerSak('dekor:' + x));
  if (dekor.length) {
    skriv(T(['Decor', 'Inredning']), r.ix, y + 2, { f: F.rod2 }); y += 14;
    for (const x of dekor) {
      const d = DEKOR[x], kan = b.niva >= d.niva, gem = !!d.gem, mynt = dekorKost(x).mynt;
      y += rad(r, y, { ikon: R.dekor(x), ikonY: -4, titel: T(d.namn), text: kan ? (gem ? medKr(T(d.text), d.gem) : T(d.text)) : T(['Opens at level {0}', 'Öppnar på nivå {0}'], d.niva),
        id: 'stall_dekor:' + x, knapp: kan ? (gem ? String(d.gem) : tal(mynt)) : T(['Lv {0}', 'Nv {0}'], d.niva), kikon: kan ? R.ikon(gem ? 'gem' : 'mynt') : null, farg: gem ? 'bla' : undefined, av: !kan, ocksaAv: true, gor: () => H.stall('dekor:' + x),
        lampa: kan && !gem && S.mynt >= mynt * 2 });
    }
  }
  // utbyggnaden
  const n = nastaYta();
  if (n) {
    const kan = b.niva >= n.niva;
    y += rad(r, y, { ikon: R.ikon('utbygg'), titel: T(['Expand the shop', 'Bygg ut butiken']), text: kan ? T(['Bigger shop: {0} × {1} squares.', 'Större butik: {0} × {1} rutor.'], n.k, n.r) : T(['Opens at level {0}', 'Öppnar på nivå {0}'], n.niva),
      id: 'bygg_utbygg', knapp: kan ? tal(ytaKost()) : T(['Lv {0}', 'Nv {0}'], n.niva), kikon: kan ? R.ikon('mynt') : null, av: !kan, ocksaAv: true, gor: () => H.byggUt(), lampa: kan && S.mynt >= ytaKost() });
  }
  return y - y0;
}

// ---------- rutorna ----------
const RUTOR = {
  lager(t) {
    const r = ram(T(['Stockroom', 'Lagret']), t);
    rullande(r, t, (y) => {
      const y0 = y;
      // två korta rader och «?» som visar hela förklaringen (och går tillbaka till lagret)
      const fw = r.iw - 22;
      let th = textblock(T(['Tap a shelf, or fill it here.', 'Tryck på en hylla, eller fyll på här.']), r.ix, y, fw, { f: F.text2, lh: 10 });
      th += textblock(T(['Old goods sell for half price.', 'Gamla varor säljs för halva priset.']), r.ix, y + th, fw, { f: F.text2, lh: 10 });
      tangent('lager_hjalp', r.ix + r.iw - 18, y - 1, 18, 18, '?', () => visa('info', { titel: T(['Stockroom', 'Lagret']), ersatt: true, sedan: () => visa('lager'),
        text: T(['Customers take goods from the shelves. Tap a shelf in the shop, or fill it here. Fresh goods go old after a while: old goods sell for half price and annoy customers.', 'Kunderna tar varor ur hyllorna. Tryck på en hylla i butiken, eller fyll på här. Färskvaror blir gamla efter en stund: gamla varor säljs för halva priset och kunderna blir sura.']) }), { farg: 'gradde' });
      y += Math.max(th, 18) + 4;
      // reaskylten överst, där den syns utan att rulla
      const aktiv = S.skylt > Date.now();
      tangent('skylt', r.ix, y, r.iw, 20, aktiv ? T(['Sale sign up: {0}', 'Reaskylten sitter uppe: {0}'], langTid((S.skylt - Date.now()) / 1000)) : T(['Sale sign: 2× customers 5 min · {0}', 'Reaskylt: 2× kunder i 5 min · {0}'], GEM_SKYLT), () => H.skylt(), { farg: 'gul', ikon: R.ikon('gem'), av: aktiv, ocksaAv: true }); y += 22 + (aktiv ? 0 : krRad(r, y + 22, GEM_SKYLT)) + 4;
      let alla = 0;
      for (const d of AVD_ORDNING) {
        if (!avdOppen(d)) continue;
        const h = B().avd[d], k = fyllKost(d), gml = gammal(d); alla += k;
        const fr = farskTid(d) ? (gml ? T(['Old! Swap them', 'Gammalt! Byt ut']) : T(['Fresh {0}', 'Färskt {0}'], langTid(farskTid(d) - h.alder))) : T(['Keeps', 'Håller']);
        y += rad(r, y, { ikon: R.vara(d, 0), ikonY: 4, titel: `${T(AVD[d].namn)} ${h.lager}/${kap()}`, text: `${fr} · ${T(['{0} coins each', '{0} mynt/st'], tal(pris(d)))}`, matare: h.lager / kap(), mfarg: gml ? F.brun : h.lager <= kap() / 3 ? F.gul2 : F.gron,
          id: 'fyll_' + d, knapp: k ? tal(k) : T(['Full', 'Full']), kikon: k ? R.ikon('mynt') : null, av: !k, ocksaAv: true, farg: gml ? 'rod' : 'gron', gor: () => H.fyll(d) });
      }
      y += 2;
      tangent('fyll_alla', r.ix, y, r.iw, 20, T(['Fill all shelves · {0}', 'Fyll alla hyllor · {0}'], tal(alla)), () => H.fyllAlla(), { farg: 'gron', av: !alla, ocksaAv: true }); y += 24;
      // expressleveransen kostar gem, så den säger inte «gratis»
      tangent('snabb', r.ix, y, r.iw, 20, T(['Fill all now · {0}', 'Fyll alla direkt · {0}'], GEM_SNABB), () => H.snabb(), { farg: 'bla', ikon: R.ikon('gem') }); y += 22 + krRad(r, y + 22, GEM_SNABB) + 2;
      return y - y0;
    });
  },
  folk(t) {
    const r = ram(T(['Staff & tills', 'Personal och kassor']), t);
    rullande(r, t, (y) => {
      const y0 = y, b = B();
      // kassorna
      for (let i = 1; i < KASSOR.length; i++) {
        const har = b.kassor > i, kan = b.niva >= KASSOR[i].niva;
        // vem som jobbar i kassan (Tove i kassa 2, Sixten i kassa 3), annars att den väntar på en kassör
        const kassor = FOLK_ORDNING.find((n) => FOLK[n].kassa === i && harFolk(n));
        y += rad(r, y, { ikon: R.ikon('kassa'), titel: T(['Till {0}', 'Kassa {0}'], i + 1), text: har ? (kassor ? T(['Open · {0} works here', 'Öppen · {0} jobbar här'], FOLK[kassor].namn) : T(['Built. Hire a cashier to open it.', 'Byggd. Anställ en kassör så öppnar den.'])) : kan ? T(['More tills, shorter queues.', 'Fler kassor, kortare köer.']) : T(['Opens at level {0}', 'Öppnar på nivå {0}'], KASSOR[i].niva),
          id: 'kassa_bygg_' + i, knapp: har ? '✓' : tal(kassaKost(i)), kikon: har ? null : R.ikon('mynt'), av: har || !kan || b.kassor !== i, ocksaAv: !har, gor: () => H.byggKassa() });
      }
      y += rad(r, y, { ikon: R.ikon('kassa'), titel: T(KOP.extrakassa.namn), text: T(['Scans on its own, in every shop.', 'Scannar själv, i alla butiker.']), id: 'kop_extrakassa', knapp: ager('extrakassa') ? '✓' : H.pris?.('extrakassa') || KOP.extrakassa.usd, av: ager('extrakassa'), farg: 'bla', gor: () => H.kop('extrakassa', 'folk') });
      for (const n of FOLK_ORDNING) {
        const f = FOLK[n], har = harFolk(n), nv = folkNiva(n), tk = tranaKost(n);
        const las = b.niva < f.niva ? T(['Level {0}', 'Nivå {0}'], f.niva) : f.kassa != null && f.kassa >= b.kassor ? T(['Needs till {0}', 'Behöver kassa {0}'], f.kassa + 1) : null;
        y += rad(r, y, { ikon: portratt(utseende(f.farg * 13 + 5, { personal: true, lang: n !== 'sixten' && n !== 'olle', keps: false, barn: false, gammal: false })), titel: har ? `${f.namn} · ${T(['level {0}', 'nivå {0}'], nv)}` : f.namn, text: T(f.jobb) + (las && !har ? ` · ${las}` : ''),
          id: 'folk_' + n, knapp: har ? (tk == null ? 'Max' : `${T(['Train', 'Träna'])} ${tal(tk)}`) : T(['Hire {0}', 'Anställ {0}'], tal(folkKost(n))),
          av: har ? tk == null : !!las, ocksaAv: true, farg: har ? 'gul' : 'gron', gor: () => (har ? H.trana(n) : H.anstall(n)), lampa: !har && kanAnstalla(n) });
      }
      return y - y0;
    });
  },
  bygg(t) {
    const r = ram(T(['Build', 'Bygg']), t);
    rullande(r, t, (y) => {
      const y0 = y, b = B();
      y += flikar(r, y, [T(['Place', 'Ställ ut']), T(['Upgrades', 'Förbättra']), T(['Town', 'Stan']), T(['Decor', 'Utseende'])]);
      if (D.flik === 3) y += utseLista(r, y);
      else if (D.flik === 0) y += stallLista(r, y);
      else if (D.flik === 1) {
        for (const k of FORB_ORDNING) {
          const f = FORB[k], kost = forbKost(k), nv = forb(k);
          y += rad(r, y, { ikon: R.ikon(f.ikon), titel: `${T(f.namn)} ${'●'.repeat(nv)}${'·'.repeat(f.kost.length - nv)}`, text: k === 'larm' && kost != null && snattAktiv() ? T(f.text) + '. ' + T(['Half price this week!', 'Halva priset i veckan!']) : T(f.text), id: 'forb_' + k, knapp: kost == null ? 'Max' : tal(kost), kikon: kost == null ? null : R.ikon('mynt'), av: kost == null, ocksaAv: true, gor: () => H.forb(k), lampa: kost != null && S.mynt >= kost });
        }
      } else {
        BUTIKER.forEach((bu, i) => {
          const har = i < S.b.length, nu = i === S.butik, nasta = i === S.b.length, nd = nasta ? nastaDel() : null, antal = AVD_ORDNING.filter((d) => S.b[S.b.length - 1].avd[d]).length;
          const txt = har ? (nu ? T(['You are here.', 'Du är här.']) : T(['Earns money for you all the time.', 'Tjänar pengar åt dig hela tiden.'])) : nasta ? (antal < nd.avd ? T(['Prices ×{0}. The {1} needs {2} departments here.', 'Priser ×{0}. {1} kräver {2} avdelningar här.'], bu.f, T(nd.namn), nd.avd) : T(['Prices ×{0}. Part {1} of {2}: {3}. Each part brings 10% more customers until it opens.', 'Priser ×{0}. Del {1} av {2}: {3}. Varje del ger 10 % fler kunder tills butiken öppnar.'], bu.f, nd.i + 1, BUTIK_DELAR.length, T(nd.namn))) : T(['Later', 'Senare']);
          y += rad(r, y, { ikon: R.ikon(har ? 'hem' : 'las'), titel: T(bu.namn), titelBred: bredden(T(bu.namn)) > r.iw - 80, text: `${T(bu.del)} · ${txt}`,   // r2-u7: stadsdelen på raden under namnet, så att namnet inte klipps
           id: 'butik_' + i, knapp: nu ? '✓' : har ? T(['Go', 'Åk dit']) : tal(nd ? nd.kost : bu.kost), kikon: !har ? R.ikon('mynt') : null, av: nu || (!har && !kanNyButik()) || (!har && !nasta), ocksaAv: true, farg: har ? 'gul' : 'gron', gor: () => (har ? H.bytButik(i) : H.nyButik()), lampa: nasta && kanNyButik() });
        });
        const k = kedjaPerMin();
        if (k) y += textblock(T(['Your other shops earn {0} coins a minute.', 'Dina andra butiker tjänar {0} mynt i minuten.'], tal(k)), r.ix, y + 2, r.iw, { f: F.gron3, lh: 10 }) + 4;
      }
      return y - y0;
    });
  },
  // s9: utbyggnaden (skylten «Bygg ut» vid butiken)
  utbygg(t) {
    const r = ram(T(['Expand the shop', 'Bygg ut butiken']), t);
    rullande(r, t, (y) => {
      const y0 = y, b = B(), n = nastaYta(), nu = YTOR[b.yta || 0];
      y += textblock(T(['Your shop is {0} × {1} squares.', 'Butiken är {0} × {1} rutor.'], nu.k, nu.r), r.ix, y, r.iw, { f: F.text, lh: 10 }) + 4;
      if (!n) { y += textblock(T(['The shop is as big as it gets!', 'Större än så här blir butiken inte!']), r.ix, y, r.iw, { f: F.text2, lh: 10 }) + 4; return y - y0; }
      const kan = b.niva >= n.niva;
      y += rad(r, y, { ikon: R.ikon('utbygg'), titel: T(['Expand to {0} × {1}', 'Bygg ut till {0} × {1}'], n.k, n.r), titelBred: true, text: kan ? T(['More room for shelves and tills. Everything stays where it is.', 'Mer plats för hyllor och kassor. Allt står kvar där det står.']) : T(['Opens at level {0}', 'Öppnar på nivå {0}'], n.niva),
        id: 'utbygg_kop', knapp: kan ? tal(ytaKost()) : T(['Lv {0}', 'Nv {0}'], n.niva), kikon: kan ? R.ikon('mynt') : null, av: !kan, ocksaAv: true, gor: () => H.byggUt() });
      // r2-p2: räcker inte mynten visar rutan Startkorgen (5 000 mynt) så länge erbjudandet gäller
      if (kan && S.mynt < ytaKost() && (H.startKvar?.() || 0) > 0 && !ager('startkorg')) {
        y += textblock(T(['You need {0} more coins.', 'Du behöver {0} mynt till.'], tal(ytaKost() - S.mynt)), r.ix, y, r.iw, { f: F.rod2, lh: 10 }) + 3;
        const s = T(['Starter Basket: +5,000 coins · {0}', 'Startkorgen: +5 000 mynt · {0}'], H.pris?.('startkorg') || KOP.startkorg.usd), rader = radbryt(s, r.iw - 10), h = rader.length > 1 ? 28 : 18;
        tangent('utbygg_startkorg', r.ix, y, r.iw, h, '', () => H.kop('startkorg', 'utbygg'), { farg: 'bla' });
        const nere = finger.ner && finger.yta?.id === 'utbygg_startkorg' ? 2 : 0, ty = y + nere + Math.round((h - 3 - (rader.length * 10 - 3)) / 2) - 1;
        rader.forEach((rr, i) => skriv(rr, r.ix + r.iw / 2, ty + i * 10, { mitt: true, f: F.blek }));
        y += h + 4;
      }
      return y - y0;
    });
  },
  mal(t) {
    const r = ram(T(['Goals', 'Mål']), t);
    rullande(r, t, (y) => {
      const y0 = y, b = B(), d = nastaAvd();
      // nivån
      y += rad(r, y, { ikon: R.ikon('stjarna'), titel: T(['Shop level {0}', 'Butikens nivå {0}'], b.niva), text: T(['Every happy customer gives experience.', 'Varje nöjd kund ger erfarenhet.']), matare: b.xp / xpNasta(), mfarg: F.gul2 });
      // nästa avdelning och stamkunden som vill ha den
      if (d) {
        const st = STAM[AVD[d].stam], u = utseende(st.seed, { gammal: !!st.gammal, barn: !!st.barn, lang: !!st.lang, keps: !!st.keps });
        // önskan på hela bredden; knappen är grå och visar nivån när nivån inte räcker, och visar tiden medan det byggs
        const kan = b.niva >= AVD[d].niva, bygger = b.bygge?.avd === d;
        y += rad(r, y, { ikon: portratt(u), titel: `${st.namn}: «${T(ONSKAN[d] || ['', ''])}»`, titelBred: true, text: T(['{0} · {1} coins', '{0} · {1} mynt'], T(AVD[d].namn), tal(avdKost(d))), id: 'mal_bygg',
          knapp: bygger ? langTid(byggKvar()) : kan ? T(['Build', 'Bygg']) : T(['Level {0}', 'Nivå {0}'], AVD[d].niva), av: !kan && !bygger, farg: bygger ? 'gul' : 'gron',
          gor: bygger ? () => visa('bygget', { avd: d, ersatt: true }) : () => { stang(); H.oppnaBygg(); } });
      }
      if (snattAktiv()) y += snattKort(r, y);
      if (standOppen()) y += standKort(r, y);
      skriv(T(['Today\'s jobs from the regulars', 'Dagens uppdrag från stamkunderna']), r.ix, y + 2, { f: F.rod2 }); y += 14;
      uppdragIdag().forEach((u, i) => {
        const st = STAM[u.stam], pu = portratt(utseende(st.seed, { gammal: !!st.gammal, barn: !!st.barn, lang: !!st.lang, keps: !!st.keps }));
        const vad = u.typ === 'salj' ? T(['Sell {0} × {1}', 'Sälj {0} × {1}'], u.n, T(AVD[u.avd].namn)) : u.typ === 'kunder' ? T(['Serve {0} customers', 'Ta betalt av {0} kunder'], u.n) : u.typ === 'fyll' ? T(['Fill {0} shelves', 'Fyll på {0} hyllor'], u.n) : T(['Earn {0} coins', 'Tjäna {0} mynt'], tal(u.n));
        const klar = u.har >= u.n;
        // bilden visar vem som ger uppdraget, så raden har bara uppdraget och belöningen
        y += rad(r, y, { ikon: pu, titel: vad, titelBred: true, text: `${tal(u.har)}/${tal(u.n)} · ${T(['reward {0} gems + {1} coins', 'belöning {0} gem + {1} mynt'], u.gem, tal(u.mynt))}`, matare: u.har / u.n,
          id: 'uppdrag_' + i, knapp: u.hamtad ? '✓' : T(['Collect', 'Hämta']), av: !klar || u.hamtad, ocksaAv: true, farg: 'gul', gor: () => H.hamtaUppdrag(i), lampa: klar && !u.hamtad });
      });
      y += textblock(T(['Deliveries collected: {0}. A missed day costs nothing.', 'Hämtade leveranser: {0}. En missad dag kostar ingenting.'], levNr()), r.ix, y + 2, r.iw, { f: F.text2, lh: 10 }) + 4;
      return y - y0;
    });
  },
  kop(t) {
    const r = ram(T(['Shop', 'Köp']), t, { farg: 'bla' });
    rullande(r, t, (y) => {
      const y0 = y;
      for (const k of kopSynliga()) {
        // hela namnet som titel, märket på en egen lapp; Startkorgen får röd knapp de första dagarna
        const p = KOP[k], har = ager(k), start = k === 'startkorg' && !har && H.startKvar?.() > 0;
        const lapp = p.markning && !har ? T(p.markning) : null;
        y += rad(r, y, { ikon: R.ikon(k === 'vinter' ? 'kyl' : p.gem ? 'gem' : k === 'extrakassa' ? 'kassa' : k === 'dubbla' ? 'mynt' : k === 'startkorg' ? 'guldvagn' : 'stjarna'), titel: T(p.namn), titelBred: true, lapp, lappFarg: 'gul', text: T(p.text), id: 'kop_' + k,
          knapp: har ? '✓' : H.pris?.(k) || p.usd, av: har, farg: start ? 'rod' : 'bla', gor: () => H.kop(k) });
      }
      tangent('aterstall', r.ix, y + 2, r.iw, 18, T(['Restore purchases', 'Återställ köp']), () => H.aterstall(), { farg: 'gradde' }); y += 24;
      y += textblock(T(['Everything in the game can be reached with coins you earn. Purchases only make it faster.', 'Allt i spelet går att nå med mynt du tjänar själv. Köpen gör det bara snabbare.']), r.ix, y, r.iw, { f: F.text2, lh: 10 }) + 4;
      return y - y0;
    });
  },
  meny(t) {
    const r = ram(T(['Menu', 'Meny']), t);
    rullande(r, t, (y) => {
      const y0 = y, half = Math.floor((r.iw - 4) / 2);
      const k = (id, x, s, ik, gor, farg = 'gradde', bred = half) => tangent(id, x, y, bred, 20, s, gor, { ikon: ik ? R.ikon(ik) : null, farg });
      // lägena skrivs som «Musik: På», så att knappen inte kan läsas som «stäng av musiken»
      const lage = (pa) => (pa ? T(['On', 'På']) : T(['Off', 'Av']));
      k('musik', r.ix, T(['Music: {0}', 'Musik: {0}'], lage(S.ljud.musik > 0)), 'musik', () => H.musik(), 'gradde', r.iw); y += 24;
      k('ljud', r.ix, T(['Sound: {0}', 'Ljud: {0}'], lage(S.ljud.ljud > 0)), 'ljud', () => H.ljudAv(), 'gradde', r.iw); y += 24;
      k('notiser', r.ix, T(['Alerts: {0}', 'Notiser: {0}'], lage(H.notisPa?.())), 'notis', () => H.notiser(), 'gradde', r.iw); y += 24;
      k('sprak', r.ix, sprakets(), bredden(sprakets()) > half - 18 ? null : 'sprak', () => visa('sprak', { ersatt: true })); k('guide', r.ix + half + 4, T(['Tutorial', 'Guiden']), 'bok', () => { stang(); H.guide(); }); y += 24;
      k('vanner_m', r.ix, T(['Friends', 'Kompisar']), 'vanner', () => visa('vanner', { ersatt: true })); k('fler', r.ix + half + 4, T(['More games', 'Fler spel']), 'spel', () => visa('fler', { ersatt: true })); y += 24;
      k('betyg', r.ix, T(['Rate the game', 'Betygsätt']), 'stjarna', () => H.betyg()); k('support', r.ix + half + 4, T(['Support', 'Hjälp']), 'hjalp', () => H.lank('support')); y += 24;
      k('privacy', r.ix, T(['Privacy', 'Integritet']), null, () => H.lank('privacy')); k('kop_m', r.ix + half + 4, T(['Shop', 'Köp']), 'gem', () => visa('kop', { ersatt: true, plats: 'meny' }), 'bla'); y += 24;
      // hela namnet: ett ensamt «Återställ» kan läsas som att spelet nollställs
      k('aterstall_m', r.ix, T(['Restore purchases', 'Återställ köp']), null, () => H.aterstall(), 'gradde', r.iw); y += 24;
      tangent('nollstall', r.ix, y, r.iw, 18, T(['Erase my friend code', 'Radera min kompiskod']), () => H.nollstall(), { farg: 'gradde' }); y += 22;
      skriv(H.versionsrad?.() || '', r.ix + r.iw / 2, y + 2, { mitt: true, f: F.text2 }); y += 14;
      return y - y0;
    });
  },
  sprak(t) {
    const r = ram(T(['Language', 'Språk']), t);
    rullande(r, t, (y) => {
      const y0 = y, half = Math.floor((r.iw - 4) / 2);
      SPRAK_VAL.forEach(([k, namn], i) => tangent('sprak_' + k, r.ix + (i % 2) * (half + 4), y + Math.floor(i / 2) * 22, half, 20, namn, () => H.sprak(k), { farg: k === SPRAK ? 'gul' : 'gradde' }));
      return Math.ceil(SPRAK_VAL.length / 2) * 22 + 2;
    });
  },
  // dagens kvitto: kassan skriver ut dagen
  kvitto(t) {
    const r = ram(T(['Closing time!', 'Stängningsdags!']), t, { dimma: false, stang: false });
    rullande(r, t, (y) => {
      const y0 = y, d = D.data;
      skriv(T(BUTIKER[S.butik].namn).toUpperCase(), r.ix + r.iw / 2, y, { mitt: true, f: F.text }); y += 11;
      skriv(T(['Day {0}', 'Dag {0}'], d.n) + ' · 08:00–20:00', r.ix + r.iw / 2, y, { mitt: true, f: F.text2 }); y += 13;
      streck(r.ix, y, r.iw); y += 5;
      const post = (a, b, f = F.text) => { skriv(a, r.ix, y, { f }); skriv(b, r.ix + r.iw, y, { hoger: true, f }); y += 11; };
      post(T(['Customers', 'Kunder']), tal(d.kunder));
      post(T(['Items sold', 'Sålda varor']), tal(d.varor));
      if (d.tappade) post(T(['Customers who left', 'Kunder som gick']), tal(d.tappade), F.rod2);
      post(T(['Sales', 'Försäljning']), tal(d.salt));
      post(T(['Closing bonus', 'Bonus vid stängning']), '+' + tal(d.bonus), F.gron3);
      // r2-s3: butikens betyg efter dagen
      skriv(T(['Shop rating', 'Butikens betyg']), r.ix, y, { f: F.text }); stjarnor(r.ix + r.iw - STJ_W, y + 1, betyg()); y += 11;
      streck(r.ix, y, r.iw); y += 5;
      skriv(T(['TOTAL', 'SUMMA']), r.ix, y, { f: F.text }); skriv(tal(d.salt + d.bonus), r.ix + r.iw, y, { hoger: true, f: F.text }); y += 14;
      y += dubblaRad(r, y, d.salt + d.bonus, 'kvitto', d.n);
      // streckkoden
      for (let i = 0; i < r.iw - 20; i++) if ((i * 7 + d.n * 13) % 5 < 2 || i % 9 === 0) fyll(r.ix + 10 + i, y, 1, 12, F.text);
      y += 16;
      skriv(d.rad || T(['Thank you, see you tomorrow!', 'Tack och välkommen åter!']), r.ix + r.iw / 2, y, { mitt: true, f: F.text2 }); y += 14;
      // nästa mål och hur långt kvar, så att det finns ett skäl att öppna nästa dag
      const mal = nastaMal();
      if (mal) { streck(r.ix, y - 2, r.iw); y += 3; y += textblock(mal, r.ix, y, r.iw, { f: F.rod2, lh: 10, mitt: true }) + 4; }
      tangent('ny_dag', r.ix, y, r.iw, 22, T(['Open day {0}', 'Öppna dag {0}'], d.n + 1), () => stang(), { farg: 'gron' }); y += 26;
      return y - y0;
    });
  },
  // s6: en händelse i butiken med två val. Inget kryss och ingen dimma som stänger: spelaren väljer ett av valen,
  // och minst ett av dem är alltid gratis. Varje val har en rad under knappen som säger vad det ger.
  handelse(t) {
    const d = D.data, h = HANDELSER[d.id];
    const r = ram(T(h.titel), t, { dimma: false, stang: false });
    rullande(r, t, (y) => {
      const y0 = y;
      let bild, namn;
      if (d.stam >= 0) { const st = STAM[d.stam]; bild = portratt(utseende(st.seed, { gammal: !!st.gammal, barn: !!st.barn, lang: !!st.lang, keps: !!st.keps })); namn = st.namn; }
      else { bild = R.ikon(h.ikon); namn = d.avd ? (SPRAK === 'de' ? T(AVD[d.avd].namn) : T(AVD[d.avd].namn).toLowerCase()) : ''; } // tyska substantiv behåller stor bokstav
      rita(bild, r.ix + 1, y + 1);
      const tx = r.ix + bild.width + 7, th = textblock(T(h.text, namn), tx, y + 1, r.iw - (tx - r.ix), { f: F.text, lh: 10 });
      y += Math.max(bild.height + 2, th) + 5;
      streck(r.ix, y, r.iw); y += 6;
      h.val.forEach((v, i) => {
        const kost = d.kost[i] || 0, s = T(v.knapp, namn), text = kost ? `${s} · ${tal(kost)}` : s;
        tangent('handelse_' + i, r.ix, y, r.iw, 20, kapa(text, r.iw - (kost ? 26 : 10)), () => H.handelse(i), { farg: i ? 'gul' : 'gron', ikon: kost ? R.ikon('mynt') : null, av: kost > S.mynt });
        y += 22;
        y += textblock(T(v.foljd, namn, tal(d.mynt)), r.ix + 2, y, r.iw - 4, { f: kost > S.mynt ? F.rod2 : F.text2, lh: 10 }) + 7;
      });
      return y - y0;
    });
  },
  borta(t) {
    const r = ram(T(['While you were away', 'Medan du var borta']), t);
    rullande(r, t, (y) => {
      const y0 = y, d = D.data.res;
      const tim = langTid(d.sek);
      if (d.summa) y += textblock(T(['The shop was open for {0}. {1} items were sold and the till holds {2} coins.', 'Butiken var öppen i {0}. {1} varor såldes och kassan rymmer {2} mynt.'], tim, tal(d.varor), tal(d.summa)), r.ix, y, r.iw, { f: F.text, lh: 10 }) + 4;
      else if (!d.kassor) y += textblock(T(['Nobody was at the till, so nothing was sold. Hire Mira and the shop sells while you are away.', 'Ingen stod i kassan, så inget såldes. Anställ Mira så säljer butiken medan du är borta.']), r.ix, y, r.iw, { f: F.text, lh: 10 }) + 4;
      else y += textblock(T(['The shelves were empty. Hire Olle to restock while you are away.', 'Hyllorna var tomma. Anställ Olle så fyller han på medan du är borta.']), r.ix, y, r.iw, { f: F.text, lh: 10 }) + 4;
      if (d.kedja) y += textblock(T(['Your other shops earned {0} coins.', 'Dina andra butiker tjänade {0} mynt.'], tal(d.kedja)), r.ix, y, r.iw, { f: F.gron3, lh: 10 }) + 4;
      if (d.summa && !d.olle) y += textblock(T(['Only what stood on the shelves was sold. Olle refills them while you are away.', 'Bara det som stod på hyllorna såldes. Olle fyller på medan du är borta.']), r.ix, y, r.iw, { f: F.text2, lh: 10 }) + 4;
      y += textblock(T(['The shop sells for at most {0} hours.', 'Butiken säljer i högst {0} timmar.'], BORTA_MAX_H), r.ix, y, r.iw, { f: F.text2, lh: 10 }) + 4;
      y += dubblaRad(r, y, d.summa + d.kedja, 'borta', speldagar());
      // m15: det som såldes togs från hyllorna, så en knapp hämtar mynten och fyller alla hyllor direkt (samma pris och
      // logik som «Fyll alla hyllor» i Lagret). Den vanliga «Hämta» står kvar under, som grå knapp.
      const fyll = AVD_ORDNING.filter((a) => avdOppen(a)).reduce((s, a) => s + fyllKost(a), 0);
      if (fyll > 0) { tangent('borta_fyll', r.ix, y + 2, r.iw, 20, T(['Collect and fill all shelves · {0}', 'Hämta och fyll alla hyllor · {0}'], tal(fyll)), () => H.bortaFyll(), { farg: 'gron', ikon: R.ikon('hylla') }); y += 24; }
      tangent('borta_ok', r.ix, y + 2, r.iw, 20, T(['Collect {0}', 'Hämta {0}'], tal(d.summa + d.kedja)), () => stang(), { farg: fyll > 0 ? 'gradde' : 'gron', ikon: R.ikon('mynt') }); y += 26;
      return y - y0;
    });
  },
  gava(t) {
    const r = ram(T(['Today\'s delivery', 'Dagens leverans']), t);
    rullande(r, t, (y) => {
      const y0 = y, sv = levNr(), w = Math.floor((r.iw - 12) / 7);
      y += textblock(T(['The truck brings a crate every day, bigger and bigger up to the seventh. If you miss a day, the same crate waits for you.', 'Lastbilen kommer med en låda varje dag, större och större till den sjunde. Missar du en dag väntar samma låda på dig.']), r.ix, y, r.iw, { f: F.text2, lh: 10 }) + 6;
      const idagNr = gavaKlar() ? sv % 7 : (sv + 6) % 7;
      LEVERANS.forEach((l, i) => {
        const x = r.ix + i * (w + 2), klar = i < idagNr || (!gavaKlar() && i === idagNr), nu = gavaKlar() && i === idagNr;
        fyll(x, y, w, 34, F.kant); fyll(x + 1, y + 1, w - 2, 32, nu ? F.gul : klar ? F.gron0 : F.papp1);
        skriv(String(i + 1), x + w / 2, y + 3, { mitt: true, f: F.text });
        rita(R.ikon(i === 6 ? 'gem' : 'mynt'), x + Math.round((w - 12) / 2), y + 12);
        if (klar) rita(R.ikon('bock'), x + Math.round((w - 10) / 2), y + 24);
      });
      y += 40;
      rita(R.lastbil(), r.ix + Math.round((r.iw - 34) / 2) + (gavaKlar() ? Math.round(Math.sin(t * 5)) : 0), y); y += 24;
      tangent('gava_ok', r.ix, y, r.iw, 22, gavaKlar() ? T(['Unpack the crate', 'Packa upp lådan']) : T(['Come back tomorrow', 'Kom tillbaka i morgon']), () => H.taGava(), { farg: 'gron', av: !gavaKlar() }); y += 26;
      return y - y0;
    });
  },
  bygget(t) {
    const d = D.data.avd, r = ram(T(AVD[d].namn), t);
    rullande(r, t, (y) => {
      const y0 = y, kvar = byggKvar(), gem = hoppKost();
      if (!B().bygge) { stang(); return 10; }
      y += textblock(T(['The builders are working. Ready in {0}.', 'Byggarna jobbar. Klart om {0}.'], langTid(kvar)), r.ix, y, r.iw, { f: F.text, lh: 10 }) + 4;
      matare(r.ix, y, r.iw, 8, 1 - kvar / B().bygge.tid, F.gul2, F.papp2); y += 14;
      tangent('bygg_nu', r.ix, y, r.iw, 22, T(['Finish now · {0}', 'Bli klar nu · {0}'], gem || T(['Free', 'Gratis'])), () => H.byggNu(gem), { farg: 'bla', ikon: R.ikon('gem') }); y += 24 + krRad(r, y + 24, gem) + 2;
      if (S.gem < gem) { tangent('bygg_gem', r.ix, y, r.iw, 20, tm('gemsack'), () => H.kop('gemsack', 'bygget'), { farg: 'rod' }); y += 24; }
      return y - y0;
    });
  },
  vanner(t) {
    const r = ram(T(['Notice board', 'Anslagstavlan']), t);
    rullande(r, t, (y) => {
      const y0 = y;
      y += flikar(r, y, [T(['Friends', 'Kompisar']), T(['This week', 'Veckans topp'])]);
      if (D.flik === 0) {
        const kod = H.minKod?.();
        skriv(T(['Your code', 'Din kod']), r.ix, y + 2, { f: F.text2 }); skriv(kod ? kod.replace(/(\d{3})(\d{3})/, '$1 $2') : '— — —', r.ix + r.iw, y + 2, { hoger: true, f: F.rod2 }); y += 14;
        const half = Math.floor((r.iw - 4) / 2);
        tangent('bjud', r.ix, y, half, 20, T(['Invite', 'Bjud in']), () => H.bjudIn(), { farg: 'gron' });
        tangent('lagg_till', r.ix + half + 4, y, half, 20, T(['Add code', 'Lägg till kod']), () => visa('kod', { ersatt: true }), { farg: 'gul' }); y += 26;
        const l = H.vanLista?.() || [];
        if (!l.length) y += textblock(T(['Swap codes with a friend and see whose shop serves the most customers this week. No accounts, no chat.', 'Byt kod med en kompis och se vems butik tar emot flest kunder den här veckan. Inga konton, ingen chatt.']), r.ix, y, r.iw, { f: F.text2, lh: 10 }) + 4;
        for (const v of l) y += rad(r, y, { ikon: R.ikon('folk'), knapp: T(['Visit', 'Besök']), id: 'besok_' + v.kod, gor: () => H.besok(v), farg: 'gul', titel: kapa(v.namn || '?', r.iw - 40), text: T(['Level {0} · {1} days in a row', 'Nivå {0} · {1} dagar i rad'], v.rang || 1, v.streak || 0) + (v.inne ? ` · ${T(['playing now', 'spelar nu'])}` : '') });
      } else {
        // s7: först jag och kompisarna den här veckan; de tre bästa får en pokal och gem på måndag
        const vt = H.veckoTopp?.();
        if (vt) {
          skriv(T(['Friends this week', 'Kompisarna i veckan']), r.ix, y + 2, { f: F.rod2 }); y += 13;
          y += textblock(T(['On Monday the top 3 get a trophy for the shop and gems: {0}, {1} and {2}.', 'På måndag får de tre bästa en pokal i butiken och gem: {0}, {1} och {2}.'], ...vt.gem), r.ix, y, r.iw, { f: F.text2, lh: 10 }) + 5;
          for (const p of vt.rader) y += rad(r, y, { ikon: p.plats <= 3 && p.n > 0 ? R.pokal(p.plats) : R.ikon('folk'), titel: `${p.plats}. ${kapa(p.namn, r.iw - 60)}`, text: T(['{0} customers', '{0} kunder'], tal(p.n)), tf: p.jag ? F.rod2 : F.text });
          skriv(T(['All players', 'Alla spelare']), r.ix, y + 4, { f: F.rod2 }); y += 16;
        }
        const tp = H.topp?.();
        if (!tp) { skriv(T(['Loading…', 'Hämtar …']), r.ix, y + 4, { f: F.text2 }); y += 16; }
        else if (!tp.topp?.length) { y += textblock(T(['No one on the board yet. Add friends to compete!', 'Ingen på tavlan än. Lägg till kompisar och tävla!']), r.ix, y, r.iw, { f: F.text2, lh: 10 }) + 4; }
        // servern kallar veckans kunder «lager» i topplistan (förut visades p.stjarnor, som inte finns där, och blev 0)
        else tp.topp.slice(0, 20).forEach((p, i) => { y += rad(r, y, { ikon: R.ikon(i < 3 ? 'topp' : 'folk'), titel: `${i + 1}. ${kapa(p.namn || '?', r.iw - 80)}`, text: T(['{0} customers', '{0} kunder'], tal(p.lager ?? p.stjarnor ?? 0)), tf: p.jag ? F.rod2 : F.text }); });
      }
      return y - y0;
    });
  },
  // r2-s5: en kompis butik som den är ställd, och dagens hjärta (+1 gem till båda)
  besok(t) {
    const d = D.data, r = ram(T(['{0}\'s shop', '{0}s butik'], d.namn || '?'), t, { w: Math.min(Y.b - 4, 240) });
    rullande(r, t, (y) => {
      const y0 = y;
      if (d.laddar) { skriv(T(['Loading…', 'Hämtar …']), r.ix, y + 4, { f: F.text2 }); return 24; }
      if (d.fel || !d.butik?.lay) {
        y += textblock(d.fel ? T(['No connection right now.', 'Inget nät just nu.']) : T(['{0} has not opened the shop since the update. Come back later!', '{0} har inte öppnat butiken sedan uppdateringen. Kom tillbaka senare!'], d.namn || '?'), r.ix, y, r.iw, { f: F.text2, lh: 10 }) + 6;
        return y - y0;
      }
      const b = besokBild(d.butik), s = Math.min(1, r.iw / b.width), bw = Math.round(b.width * s), bh = Math.round(b.height * s);
      fyll(r.ix + Math.round((r.iw - bw) / 2) - 1, y - 1, bw + 2, bh + 2, F.mork);
      c.drawImage(b, r.ix + Math.round((r.iw - bw) / 2), y, bw, bh); y += bh + 6;
      y += textblock(T(['Give a heart once a day. You both get 1 gem.', 'Ge ett hjärta en gång om dagen. Ni får 1 gem var.']), r.ix, y, r.iw, { f: F.text2, lh: 10, mitt: true }) + 4;
      const text = d.hjarta ? T(['Heart given today', 'Hjärta givet i dag']) : d.kvar === false ? T(['Today\'s heart is given', 'Dagens hjärta är givet']) : T(['Give a heart', 'Ge ett hjärta']);
      tangent('besok_hjarta', r.ix, y, r.iw, 22, text, () => H.hjarta(d.kod), { farg: d.kvar === false ? 'gradde' : 'rod', av: d.kvar === false || d.skickar, ikon: R.ikon('hjarta') });
      y += 26;
      return y - y0;
    });
  },
  // sex siffror med kassaapparatens sifferknappar
  kod(t) {
    const r = ram(T(['Friend code', 'Kompiskod']), t);
    rullande(r, t, (y) => {
      const y0 = y, kod = D.kod || '';
      fyll(r.ix, y, r.iw, 18, F.mork); fyll(r.ix + 1, y + 1, r.iw - 2, 16, F.gron3);
      skriv((kod + '______').slice(0, 6).split('').join(' '), r.ix + r.iw / 2, y + 5, { mitt: true, f: F.gron0 }); y += 24;
      const bw = Math.floor((r.iw - 8) / 3);
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'].forEach((s, i) => {
        const x = r.ix + (i % 3) * (bw + 4), yy = y + Math.floor(i / 3) * 22;
        tangent('siffra_' + i, x, yy, bw, 20, s === '⌫' ? '<' : s, () => {
          if (s === '⌫') D.kod = kod.slice(0, -1);
          else if (s === '✓') { if (kod.length === 6) { H.laggTill(kod); visa('vanner', { ersatt: true }); } }
          else if (kod.length < 6) D.kod = kod + s;
        }, { farg: s === '✓' ? 'gron' : s === '⌫' ? 'rod' : 'gradde', av: s === '✓' && kod.length !== 6 });
      });
      return y - y0 + 90;
    });
  },
  fler(t) {
    const r = ram(T(['More games from 8bitcat', 'Fler spel från 8bitcat']), t);
    rullande(r, t, (y) => {
      const y0 = y, l = H.flerLista?.() || [];
      if (!l.length) { skriv(T(['Loading…', 'Hämtar …']), r.ix, y + 4, { f: F.text2 }); return 20; }
      for (const a of l) {
        if (a.bild?.complete && a.bild.naturalWidth) { c.save(); c.imageSmoothingEnabled = true; c.drawImage(a.bild, r.ix, y + 1, 22, 22); c.restore(); }
        skriv(kapa(a.namn, r.iw - 70), r.ix + 27, y + 7, { f: F.text });
        tangent('app_' + a.id, r.ix + r.iw - 40, y + 2, 40, 18, T(['Get', 'Hämta']), () => H.oppnaApp(a), { farg: 'bla' });
        y += 26; streck(r.ix, y - 2, r.iw);
      }
      return y - y0;
    });
  },
  notis(t) {
    const r = ram(T(['Shall I tell you?', 'Ska jag säga till?']), t);
    rullande(r, t, (y) => {
      const y0 = y;
      rita(R.ikon('notis'), r.ix + r.iw / 2 - 6, y); y += 16;
      y += textblock(T(['May I tell you when the shelves are empty, when the delivery truck arrives and when a friend opens a new department? Never more than twice a day.', 'Får jag säga till när hyllorna är tomma, när leveransen kommer och när en kompis öppnar en ny avdelning? Aldrig mer än två gånger om dagen.']), r.ix, y, r.iw, { f: F.text, lh: 10 }) + 6;
      tangent('notis_ja', r.ix, y, r.iw, 22, T(['Yes, tell me', 'Ja, säg till']), () => { H.notisJa(); stang(); }, { farg: 'gron' }); y += 26;
      tangent('notis_nej', r.ix, y, r.iw, 18, T(['Not now', 'Inte nu']), () => { H.notisNej(); stang(); }, { farg: 'gradde' }); y += 22;
      return y - y0;
    });
  },
  erbj(t) {
    const k = D.data.k, p = KOP[k], r = ram(T(p.namn), t, { farg: 'rod' });
    rullande(r, t, (y) => {
      const y0 = y;
      if (D.data.skal) y += textblock(D.data.skal, r.ix, y, r.iw, { f: F.rod2, lh: 10 }) + 4;
      if (k === 'startkorg') y += brickor(r, y, [
        ['mynt', tal(Math.round(5000 * BUTIKER[S.butik].f)), T(['coins', 'mynt'])], ['gem', '30', T(['gems', 'gem'])], ['guldvagn', '+1', T(['item per customer', 'vara per kund'])],
      ], T(['Golden Cart: forever, in every shop.', 'Guldkundvagnen: för alltid, i alla butiker.']));
      else y += textblock(T(p.text), r.ix, y, r.iw, { f: F.text, lh: 10 }) + 4;
      tangent('erbj_kop', r.ix, y + 2, r.iw, 22, H.pris?.(k) || p.usd, () => H.kop(k), { farg: 'rod' }); y += 28;
      tangent('erbj_nej', r.ix, y, r.iw, 18, T(['No thanks', 'Nej tack']), () => stang(), { farg: 'gradde' }); y += 22;
      return y - y0;
    });
  },
  belon(t) {
    const d = D.data, r = ram(d.titel, t, { farg: 'gron' });
    rullande(r, t, (y) => {
      const y0 = y;
      if (d.ikon) { const ik = typeof d.ikon === 'string' ? R.ikon(d.ikon) : d.ikon; rita(ik, r.ix + Math.round((r.iw - ik.width) / 2), y + Math.round(Math.sin(t * 4))); y += ik.height + 6; }
      y += textblock(d.text, r.ix, y, r.iw, { f: F.text, lh: 10, mitt: true }) + 6;
      tangent('belon_ok', r.ix, y, r.iw, 22, d.knapp || T(['Great!', 'Toppen!']), () => stang(), { farg: 'gron' }); y += 26;
      return y - y0;
    });
  },
  // r2-s4: tre platser att spara butikens upplägg i (till exempel ett för rusningen)
  upplagg(t) {
    const r = ram(T(['Layouts', 'Upplägg']), t);
    rullande(r, t, (y) => {
      const y0 = y, u = upplaggLista(), bw = Math.floor((r.iw - 6) / 3);
      y += textblock(T(['Save how the shop is set up, and set it up the same way again with one tap.', 'Spara hur butiken är uppställd, och ställ upp den likadant igen med ett tryck.']), r.ix, y, r.iw, { f: F.text2, lh: 10 }) + 6;
      for (let i = 0; i < 3; i++) {
        streck(r.ix, y, r.iw); y += 5;
        skriv(T(['Layout {0}', 'Upplägg {0}'], i + 1), r.ix, y + 6, { f: F.text });
        skriv(u[i] ? T(['{0} things', '{0} saker'], u[i].n) : T(['Empty', 'Tomt']), r.ix, y + 16, { f: F.text2 });
        tangent('upplagg_spara_' + i, r.ix + r.iw - 2 * bw - 4, y + 2, bw, 22, u[i] ? T(['Replace', 'Ersätt']) : T(['Save', 'Spara']), () => H.upplaggSpara(i), { farg: 'gradde' });
        if (u[i]) tangent('upplagg_anvand_' + i, r.ix + r.iw - bw, y + 2, bw, 22, T(['Use', 'Använd']), () => H.upplaggAnvand(i), { farg: 'gron' });
        y += 28;
      }
      return y - y0;
    });
  },
  info(t) {
    const d = D.data, r = ram(d.titel, t);
    rullande(r, t, (y) => {
      const y0 = y;
      y += textblock(d.text, r.ix, y, r.iw, { f: F.text, lh: 10 }) + 6;
      if (d.knapp) { tangent('info_knapp', r.ix, y, r.iw, 20, d.knapp, () => { stang(); d.gor?.(); }, { farg: 'gron' }); y += 24; }
      return y - y0;
    });
  },
};
export function ritaKvitto(t) {
  if (!D.namn) return;
  const f = RUTOR[D.namn];
  if (!f) { D.namn = null; return; }
  // r2-u1: ett fel i en ruta får aldrig låsa spelet (rutan ritades om varje bild och kastade samma fel, så inget gick
  // att trycka på). Rutan stängs och felet loggas en gång.
  try { f(t); }
  catch (e) { const n = D.namn; D.namn = null; console.error('ruta ' + n + ': ' + (e?.message || e) + ' ' + ((e?.stack || '').split('\n')[1] || '').trim()); H.rutaFel?.(n, e); }
}
