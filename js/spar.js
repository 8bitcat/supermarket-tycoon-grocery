// Supermarket Tycoon – sparfilen och reglerna runt den: mynt, gem, butikerna, avdelningarna, personalen och uppdragen.
// Allt ligger i localStorage under «grocery.spar». Ritar ingenting.
import { AVD, AVD_ORDNING, BUTIKER, FORB, KASSOR, FOLK, TRANA, HYLLA_BAS, KAMPANJER, JUL, KAMPANJ_F, KEDJA_PER_MIN, xpTill,
  KOP, LEVERANS, UPPDRAG_TYPER, UPPDRAG_GEM, STAM, BORTA_MAX_H, INKOP, STAND, UTSEENDE } from './data.js';

const NYCKEL = 'grocery.spar';
const nyButik = () => ({
  avd: { frukt: { lager: HYLLA_BAS, alder: 0 } }, bygge: null, xp: 0, niva: 1, forb: {}, kassor: 1, folk: {},
  dag: { n: 1, salt: 0, kunder: 0, tappade: 0, tid: 0, varor: 0 }, intjant: 0, takt: 0,
});
function ny() {
  return {
    v: 1, skapad: Date.now(), sessioner: 0, dagar: [], mynt: 60, gem: 10, butik: 0, b: [nyButik()],
    kop: { own: {}, tx: [] }, svit: { n: 0, sista: '' }, gava: { sista: '' }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 0, saltTot: 0, ljud: { musik: 0.7, ljud: 1 }, sett: {}, erbj: {},
    ab: Math.random() < 0.5 ? 'a' : 'b', nick: '', borta: 0, skylt: 0, guide: 0, stamSett: {},
    stand: { v: '', dagar: [], dag: '', n: 0, hamtad: false }, standKort: 0,
    utse: { val: {}, ager: [] }, handelse: { dag: '', vid: -1, senast: '' }, veckoPris: { v: '', plats: 0 },
  };
}
let last = null;
try { last = JSON.parse(localStorage.getItem(NYCKEL) || 'null'); } catch { last = null; }
if (/[?&]ny\b/.test(location.search)) last = null;
export const nySpelare = !last;
export const S = Object.assign(ny(), last || {});
S.sessioner++;
if (!S.b.length) S.b.push(nyButik());

let tidSpar = 0;
export function spara(direkt) {
  const gor = () => { try { localStorage.setItem(NYCKEL, JSON.stringify(S)); } catch { /* fullt */ } };
  if (direkt) { clearTimeout(tidSpar); tidSpar = 0; gor(); return; }
  if (!tidSpar) tidSpar = setTimeout(() => { tidSpar = 0; gor(); }, 700);
}

// ---------- datum, svit och dagens leverans ----------
export const idag = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dagNr = (s) => Math.round(new Date(`${s}T12:00:00`).getTime() / 864e5);
export function markeraDag() {
  const d = idag();
  if (!S.dagar.includes(d)) { S.dagar.push(d); if (S.dagar.length > 400) S.dagar.shift(); }
  spara();
}
export const speldagar = () => S.dagar.length;
// s8: julpynt från 1 till och med 26 december (enhetens datum). ?jul=1 / ?jul=0 tvingar på eller av i proven.
const JUL_TVING = /[?&]jul=([01])/.exec(location.search)?.[1];
export const julPynt = (t = Date.now()) => (JUL_TVING ? JUL_TVING === '1' : new Date(t).getMonth() === 11 && new Date(t).getDate() <= 26);
// s7: måndagen veckan innan (veckan som kompisarnas pokaler gäller)
export function veckaForra() { const d = new Date(veckaNu() + 'T12:00'); d.setDate(d.getDate() - 7); return idag(d.getTime()); }
export function veckaNu(t = Date.now()) { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return idag(d.getTime()); }
// svit: en missad dag förlåts (förlåtande streak)
export function svitNu() { if (!S.svit.sista) return 0; return dagNr(idag()) - dagNr(S.svit.sista) <= 2 ? S.svit.n : 0; }
export const gavaKlar = () => S.gava.sista !== idag();
export function hamtaGava() {
  if (!gavaKlar()) return null;
  const glapp = S.svit.sista ? dagNr(idag()) - dagNr(S.svit.sista) : 99;
  S.svit.n = glapp <= 2 ? S.svit.n + 1 : 1; S.svit.sista = idag(); S.gava.sista = idag();
  const l = LEVERANS[(S.svit.n - 1) % LEVERANS.length], m = Math.round(l.mynt * butikF() * (1 + (B().niva - 1) * 0.25));
  S.mynt += m; S.gem += l.gem; spara(true);
  return { mynt: m, gem: l.gem, dag: S.svit.n };
}

// ---------- köpen ----------
export const ager = (k) => !KOP[k]?.forbruk && (!!S.kop.own[k] || (['dubbla', 'extrakassa'].includes(k) && !!S.kop.own.chef));
export const intaktF = () => (ager('dubbla') ? 2 : 1);
export function geMynt(n) { n = Math.round(n); S.mynt += n; if (n > 0) { B().intjant += n; B().dag.salt += n; S.saltTot += n; } spara(); }
export function geProdukt(k) {
  const p = KOP[k];
  if (!p) return;
  if (!p.forbruk) S.kop.own[k] = true;
  if (p.gem) S.gem += p.gem;
  if (k === 'startkorg') { S.mynt += Math.round(5000 * butikF()); S.gem += 30; }
  if (k === 'chef') { S.gem += 300; for (const b of S.b) if (!b.avd.kaffe) b.avd.kaffe = { lager: 0, alder: 0 }; }
  spara(true);
}

// ---------- butiken som spelas just nu ----------
export const B = () => S.b[S.butik];
export const butikF = () => BUTIKER[S.butik].f;
export const avdOppen = (d) => !!B().avd[d];
export const oppnaAvd = () => AVD_ORDNING.filter((d) => B().avd[d]);
export const avdKost = (d) => Math.round(AVD[d].kost * butikF());
// nästa avdelning i ordning som inte är byggd (eller håller på att byggas)
export const nastaAvd = () => AVD_ORDNING.find((d) => !B().avd[d]) || null;
export function kanBygga(d) {
  if (!d || B().avd[d] || B().bygge) return false;
  return B().niva >= AVD[d].niva && S.mynt >= avdKost(d);
}
export function byggAvd(d) {
  if (!kanBygga(d)) return false;
  S.mynt -= avdKost(d);
  const tid = AVD[d].tid * (S.butik ? 1.5 : 1);
  if (tid <= 0) B().avd[d] = { lager: kap(), alder: 0 }; else B().bygge = { avd: d, klart: Date.now() + tid * 1000, tid };
  spara(true);
  return true;
}
export const byggKvar = () => (B().bygge ? Math.max(0, (B().bygge.klart - Date.now()) / 1000) : 0);
// → avdelningen som just blev klar, eller null
export function byggKoll() {
  const g = B().bygge;
  if (!g || Date.now() < g.klart) return null;
  B().avd[g.avd] = { lager: kap(), alder: 0 }; B().bygge = null; spara(true);
  return g.avd;
}
export function byggNu(gem) { if (!B().bygge || S.gem < gem) return false; S.gem -= gem; B().bygge.klart = Date.now(); spara(true); return true; }

// ---------- priser, hyllor, färskvaror ----------
// veckans kampanj gäller en avdelning som butiken har (Frukt & grönt finns alltid). Julbordet kommer i december
// först när delikatessen finns; annars blir det en vanlig kampanj.
export function kampanj(t = Date.now()) {
  const d = new Date(t);
  if (d.getMonth() === 11 && d.getDate() >= 10 && avdOppen(JUL.avd)) return JUL;
  const v = Math.floor(dagNr(veckaNu(t)) / 7), har = KAMPANJER.filter((k) => avdOppen(k.avd));
  const lista = har.length ? har : KAMPANJER;
  return lista[((v % lista.length) + lista.length) % lista.length];
}
// ---------- s1: veckans stånd och samlarkortet i Mål ----------
// ståndet står i butiken när bageriet finns (guiden är klar) och kampanjens avdelning är byggd
export const standOppen = () => avdOppen('brod') && avdOppen(kampanj().avd);
// kortet gäller en vecka (måndag–söndag) och börjar om när veckan byter
export function standLage() {
  const v = veckaNu();
  if (!S.stand || S.stand.v !== v) S.stand = { v, dagar: [], dag: '', n: 0, hamtad: false };
  if (S.stand.dag !== idag()) { S.stand.dag = idag(); S.stand.n = 0; }
  return S.stand;
}
// n varor från ståndet är betalda → { n, bock (en ny bock i dag), bockar }
export function standSalt(n) {
  const s = standLage();
  s.n += n;
  let bock = false;
  if (s.n >= STAND.perDag && !s.dagar.includes(s.dag) && s.dagar.length < STAND.bockar) { s.dagar.push(s.dag); bock = true; }
  spara();
  return { n: s.n, bock, bockar: s.dagar.length };
}
export const standAttHamta = () => { const s = standLage(); return s.dagar.length >= STAND.bockar && !s.hamtad; };
export function hamtaStand() {
  if (!standAttHamta()) return 0;
  S.stand.hamtad = true; S.gem += STAND.gem; S.standKort = (S.standKort || 0) + 1; spara(true);
  return STAND.gem;
}
// ---------- s4: butikens utseende ----------
// S.utse.val[del] = vald stil (null = butikens eget), S.utse.ager = ['golv:schack', …]. Gäller i alla butiker.
const utse = () => { if (!S.utse || typeof S.utse !== 'object') S.utse = { val: {}, ager: [] }; S.utse.val ||= {}; S.utse.ager ||= []; return S.utse; };
export const utseStil = (del, id) => UTSEENDE[del]?.find((s) => s.id === id) || null;
export const utseNu = (del) => { const id = utse().val[del]; return id && utseAger(del, id) ? id : null; };
export const utseAger = (del, id) => !id || utse().ager.includes(`${del}:${id}`);
export const utseKost = (s) => (s.mynt ? { mynt: Math.round(s.mynt * butikF()) } : { gem: s.gem });
// → 'ok', 'mynt' (för lite mynt) eller 'gem' (för lite gem)
export function utseKop(del, id) {
  const s = utseStil(del, id);
  if (!s) return 'fel';
  if (!utseAger(del, id)) {
    const k = utseKost(s);
    if (k.mynt != null) { if (S.mynt < k.mynt) return 'mynt'; S.mynt -= k.mynt; } else { if (S.gem < k.gem) return 'gem'; S.gem -= k.gem; }
    utse().ager.push(`${del}:${id}`);
  }
  utse().val[del] = id; spara(true);
  return 'ok';
}
export function utseVal(del, id) { if (!utseAger(del, id)) return false; utse().val[del] = id || null; spara(true); return true; }

// ---------- butikens steg (grafiken): 0 Hildas slitna hörnbutik, 1 uppfräschad, 2 riktig butik, 3 stormarknaden ----------
// Steget följer antalet avdelningar i butiken: 3 (mejeriet) → 1, 5 (charkdisken) → 2, 8 (kaffebaren) → 3. De nya
// butikerna i andra stadsdelar börjar uppfräschade. B().steg = det steg spelaren har sett avtäckas (main.js firar
// när stegNu() går förbi det); en gammal sparfil utan fältet hamnar direkt på steget som motsvarar framstegen.
export const STEG_AVD = [0, 3, 5, 8];
export function stegFor(b, i) { const n = AVD_ORDNING.filter((d) => b.avd[d]).length; return Math.max(i > 0 ? 1 : 0, n >= STEG_AVD[3] ? 3 : n >= STEG_AVD[2] ? 2 : n >= STEG_AVD[1] ? 1 : 0); }
export const stegNu = () => stegFor(B(), S.butik);
const STEG_TVING = /[?&]steg=([0-3])/.exec(location.search)?.[1];
export function stegSett() { const b = B(); if (b.steg == null || b.steg > stegNu()) b.steg = stegNu(); return STEG_TVING != null ? +STEG_TVING : b.steg; }
// ett steg som inte är firat än: { fran, till } (null när butiken redan visar rätt steg eller steget är tvingat i ett prov)
export function stegNytt() { const b = B(); if (STEG_TVING != null) return null; const fran = stegSett(); return stegNu() > fran ? { fran, till: stegNu() } : null; }
export function stegKlart() { B().steg = stegNu(); spara(true); }
// så många avdelningar som krävs för nästa steg (null = stormarknaden är nådd)
export const stegNasta = () => (stegNu() >= 3 ? null : STEG_AVD[stegNu() + 1]);

export const forb = (k) => B().forb[k] || 0;
export const pris = (d) => Math.round(AVD[d].pris * butikF() * (1 + forb('pris') * 0.1) * (kampanj().avd === d ? KAMPANJ_F : 1));
export const inkop = (d) => Math.max(1, Math.round(AVD[d].pris * butikF() * INKOP));
export const kap = () => HYLLA_BAS + forb('hylla') * 2;
export const farskTid = (d) => (AVD[d].farsk ? AVD[d].farsk * (1 + forb('kyl') * 0.4) : 0);
export const gammal = (d) => { const h = B().avd[d]; return !!h && h.lager > 0 && farskTid(d) > 0 && h.alder >= farskTid(d); };
// fyll en hylla: betalar för de varor som saknas (gamla slängs). → antal varor, 0 = inget att göra, -1 = för lite mynt
export function fyllHylla(d, gratis = false) {
  const h = B().avd[d];
  if (!h) return 0;
  const gml = gammal(d), behov = gml ? kap() : kap() - h.lager;
  if (behov <= 0) return 0;
  const styck = inkop(d);
  let n = behov;
  if (!gratis) { n = Math.min(behov, Math.floor(S.mynt / styck)); if (n <= 0) return -1; S.mynt -= n * styck; }
  if (gml) { h.lager = 0; }
  h.lager += n; if (gml || h.lager === n) h.alder = 0;
  spara();
  return n;
}
export const fyllKost = (d) => { const h = B().avd[d]; if (!h) return 0; return (gammal(d) ? kap() : kap() - h.lager) * inkop(d); };

// ---------- förbättringar ----------
export const forbKost = (k) => { const v = FORB[k].kost[forb(k)]; return v == null ? null : Math.round(v * butikF()); };
export function kopForb(k) { const kk = forbKost(k); if (kk == null || S.mynt < kk) return false; S.mynt -= kk; B().forb[k] = forb(k) + 1; spara(true); return true; }

// ---------- kassor och personal ----------
export const kassaKost = (i) => Math.round(KASSOR[i].kost * butikF());
export function byggKassa() { const i = B().kassor; if (i >= KASSOR.length || S.mynt < kassaKost(i) || B().niva < KASSOR[i].niva) return false; S.mynt -= kassaKost(i); B().kassor++; spara(true); return true; }
export const harFolk = (n) => (B().folk[n] || 0) > 0;
export const folkNiva = (n) => B().folk[n] || 0;
export const folkKost = (n) => Math.round(FOLK[n].kost * butikF());
export function kanAnstalla(n) { const f = FOLK[n]; if (harFolk(n) || B().niva < f.niva || S.mynt < folkKost(n)) return false; return f.kassa == null || f.kassa < B().kassor; }
export function anstall(n) { if (!kanAnstalla(n)) return false; S.mynt -= folkKost(n); B().folk[n] = 1; spara(true); return true; }
export const tranaKost = (n) => { const v = TRANA[folkNiva(n) - 1]; return v == null ? null : Math.round(v * butikF()); };
export function trana(n) { const k = tranaKost(n); if (k == null || S.mynt < k) return false; S.mynt -= k; B().folk[n]++; spara(true); return true; }
// vem sköter kassa i: namnet, 'själv' (självscanningen) eller null
export function kassorna() {
  const ut = [];
  for (let i = 0; i < B().kassor; i++) ut.push(Object.keys(FOLK).find((n) => FOLK[n].kassa === i && harFolk(n)) || null);
  if (ager('extrakassa')) ut.push('själv');
  return ut;
}

// ---------- erfarenhet och nivå ----------
export const xpNasta = () => xpTill(B().niva);
// → antal nya nivåer
export function geXp(n) {
  const b = B(); b.xp += n;
  let upp = 0;
  while (b.xp >= xpTill(b.niva)) { b.xp -= xpTill(b.niva); b.niva++; upp++; }
  spara();
  return upp;
}

// ---------- flera butiker ----------
export const nastaButik = () => BUTIKER[S.b.length] || null;
export const kanNyButik = () => { const n = nastaButik(); return !!n && AVD_ORDNING.every((d) => B().avd[d]) && S.butik === S.b.length - 1 && S.mynt >= n.kost; };
export function oppnaButik() { const n = nastaButik(); if (!kanNyButik()) return false; S.mynt -= n.kost; S.b.push(nyButik()); S.butik = S.b.length - 1; spara(true); return true; }
export function bytButik(i) { if (i < 0 || i >= S.b.length || i === S.butik) return false; S.butik = i; spara(true); return true; }
// de andra butikerna tjänar pengar hela tiden (kedjan)
export function kedjaPerMin() {
  let s = 0;
  S.b.forEach((b, i) => { if (i === S.butik) return; s += AVD_ORDNING.filter((d) => b.avd[d]).reduce((a, d) => a + AVD[d].pris, 0) * BUTIKER[i].f * KEDJA_PER_MIN; });
  return s * intaktF();
}

// ---------- veckans kunder (topplistan) ----------
export function raknaKund(varor) {
  const v = veckaNu();
  if (S.vecka.v !== v) S.vecka = { v, kunder: 0 };
  S.vecka.kunder++; S.kunderTot++; B().dag.kunder++; B().dag.varor += varor;
}

// ---------- dagens uppdrag från stamkunderna ----------
function slump(seed) { let s = seed | 0; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }
export function uppdragIdag() {
  const d = idag();
  if (S.mal.dag === d && S.mal.butik === S.butik && S.mal.lista.length) return S.mal.lista;
  const r = slump(dagNr(d) * 31 + S.butik * 7), oppna = oppnaAvd(), lista = [];
  const typer = UPPDRAG_TYPER.slice().sort(() => r() - 0.5).slice(0, 3);
  const nv = B().niva, f = butikF();
  typer.forEach((typ, i) => {
    const stam = Math.floor(r() * STAM.length), gem = UPPDRAG_GEM[i];
    let u;
    if (typ === 'salj') { const avd = oppna[Math.floor(r() * oppna.length)]; u = { typ, avd, n: 12 + nv * 3 }; }
    else if (typ === 'kunder') u = { typ, n: 20 + nv * 4 };
    else if (typ === 'fyll') u = { typ, n: 6 + Math.floor(nv / 2) * 2 };
    else u = { typ, n: Math.round((300 + nv * nv * 90) * f / 50) * 50 };
    lista.push({ ...u, stam, gem, mynt: Math.round((80 + nv * 40) * f), har: 0, hamtad: false });
  });
  S.mal = { dag: d, butik: S.butik, lista }; spara();
  return lista;
}
// → uppdrag som just blev klara
export function uppdragSteg(typ, n = 1, avd = null) {
  const klara = [];
  for (const u of uppdragIdag()) {
    if (u.typ !== typ || u.har >= u.n || (u.avd && u.avd !== avd)) continue;
    u.har = Math.min(u.n, u.har + n);
    if (u.har >= u.n) klara.push(u);
  }
  spara();
  return klara;
}
export function hamtaUppdrag(i) { const u = uppdragIdag()[i]; if (!u || u.har < u.n || u.hamtad) return null; u.hamtad = true; S.gem += u.gem; S.mynt += u.mynt; spara(true); return u; }
export const uppdragAttHamta = () => uppdragIdag().filter((u) => u.har >= u.n && !u.hamtad).length;

// ---------- medan spelaren var borta ----------
// butiken säljer bara om någon sköter kassan; utan Olle säljs bara det som stod på hyllorna
export function bortaRakna(nu = Date.now()) {
  if (!S.borta) return null;
  const sek = Math.min(BORTA_MAX_H * 3600, Math.max(0, (nu - S.borta) / 1000));
  S.borta = 0;
  if (sek < 30) return null;
  const b = B(), oppna = oppnaAvd(), kassor = kassorna().filter(Boolean).length;
  let summa = 0, varor = 0;
  const snitt = oppna.reduce((a, d) => a + pris(d), 0) / Math.max(1, oppna.length);
  if (kassor) {
    const takt = Math.max(b.takt || 0, snitt * 0.25);   // mynt per sekund, från hur butiken gick senast
    if (harFolk('olle')) { summa = takt * sek * 0.5 * Math.min(1, kassor / 2 + 0.5); varor = Math.round(summa / snitt); }
    else {
      for (const d of oppna) { const h = b.avd[d]; varor += h.lager; summa += h.lager * pris(d); h.lager = 0; }
      summa = Math.min(summa, takt * sek);
    }
  }
  summa = Math.round(summa * intaktF());
  const kedja = Math.round(kedjaPerMin() * sek / 60);
  if (summa + kedja > 0) { S.mynt += summa + kedja; b.intjant += summa; }
  spara(true);
  return { sek, summa, kedja, varor, kassor, olle: harFolk('olle') };
}
