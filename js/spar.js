// Supermarket Tycoon – sparfilen och reglerna runt den: mynt, gem, butikerna, avdelningarna, personalen och uppdragen.
// Allt ligger i localStorage under «grocery.spar». Ritar ingenting.
import { AVD, AVD_ORDNING, BUTIKER, FORB, KASSOR, FOLK, TRANA, HYLLA_BAS, KAMPANJER, JUL, KAMPANJ_F, KEDJA_PER_MIN, xpTill,
  KOP, KOP_ORDNING, LEVERANS, UPPDRAG_TYPER, UPPDRAG_GEM, UPPDRAG_GEM_NY, gemForTid, STAM, BORTA_MAX_H, INKOP, STAND, UTSEENDE, YTOR, MAX_K, MAX_R, STATION_KOST, GRANNAR, GRANN_F,
  DEKOR, DEKOR_ORDNING, DEKOR_NARA, DEKOR_KUNDER, SNATT, BYGGUT, BUTIK_DELAR, DEL_KUNDER, bortaTid } from './data.js';

const NYCKEL = 'grocery.spar';
// s9: en ny butik är tom. Frukt-och-grönt-disken och första kassan finns i förrådet och ställs ut av spelaren
// (lay = det som står ute: { id, c, r } i rutnätet, yta = butikens storlek i YTOR, station = korgstationen är köpt)
const nyButik = () => ({
  avd: { frukt: { lager: HYLLA_BAS, alder: 0 } }, bygge: null, xp: 0, niva: 1, forb: {}, kassor: 1, folk: {}, lay: [], yta: 0, station: false,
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
// 24 dec: nya sparfiler får de nya gemsiffrorna (hoppkostnaden och uppdragen). Den som redan spelar behåller sina.
S.gemNy = last ? !!last.gemNy : true;
// 24 dec: nästa butik har fem delar. Den som redan betalat Byggnad (30 % då, 20 % nu) betalar aldrig mer än de 50 % som var kvar.
if (last && last.delV !== 2 && S.nyDel === 3) S.delGammal = true;
S.delV = 2;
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
// 23 dec: så många leveranser spelaren har hämtat. En missad dag kostar ingenting: nästa låda är den som stod på tur.
// S.svit.n är fortfarande dagarna i rad (kompislistan). En sparfil från förr börjar där sviten var, även om den var bruten.
export const levNr = () => S.svit.lev ?? S.svit.n;
export const gavaKlar = () => S.gava.sista !== idag();
export function hamtaGava() {
  if (!gavaKlar()) return null;
  const glapp = S.svit.sista ? dagNr(idag()) - dagNr(S.svit.sista) : 99;
  S.svit.n = glapp <= 2 ? S.svit.n + 1 : 1; S.svit.sista = idag(); S.gava.sista = idag();
  S.svit.lev = levNr() + 1;
  const l = LEVERANS[(S.svit.lev - 1) % LEVERANS.length], m = Math.round(l.mynt * butikF() * (1 + (B().niva - 1) * 0.25));
  S.mynt += m; S.gem += l.gem; spara(true);
  return { mynt: m, gem: l.gem, dag: S.svit.lev };
}

// ---------- köpen ----------
// p5: vintern = 20 december till och med februari. ?vinter=1/0 i adressen tvingar fram eller bort den (test).
export function vinterNu() {
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('vinter') : null;
  if (q != null) return q === '1';
  const d = new Date(), m = d.getMonth();
  return m <= 1 || (m === 11 && d.getDate() >= 20);
}
// köpen som visas i Köp-rutan just nu
export const kopSynliga = () => KOP_ORDNING.filter((k) => !KOP[k].sasong || vinterNu() || !!S.kop.own[k]);
export const ager = (k) => !KOP[k]?.forbruk && (!!S.kop.own[k] || (['dubbla', 'extrakassa'].includes(k) && !!S.kop.own.chef));
export const intaktF = () => (ager('dubbla') ? 2 : 1);
export function geMynt(n) { n = Math.round(n); S.mynt += n; if (n > 0) { B().intjant += n; B().dag.salt += n; S.saltTot += n; } spara(); }
export function geProdukt(k) {
  const p = KOP[k];
  if (!p) return;
  if (!p.forbruk) S.kop.own[k] = true;
  if (p.gem) S.gem += p.gem;
  if (k === 'startkorg') { S.mynt += Math.round(5000 * butikF()); S.gem += 30; }
  // p5: Vinterpaketet ger mynten och båda vinterstilarna, och sätter dem på direkt så att köpet syns i butiken
  if (k === 'vinter') { S.mynt += Math.round(2000 * butikF()); for (const nyckel of ['golv:sno', 'vagg:frost']) { const [del, id] = nyckel.split(':'); if (!utse().ager.includes(nyckel)) utse().ager.push(nyckel); utse().val[del] = id; } }
  if (k === 'chef') { S.gem += 300; for (const b of S.b) if (!b.avd.kaffe) b.avd.kaffe = { lager: 0, alder: 0 }; }
  spara(true);
}

// ---------- butiken som spelas just nu ----------
export const B = () => S.b[S.butik];
export const butikF = () => BUTIKER[S.butik].f;
// en avdelning är öppen när den är byggd och står ute i butiken (s9); B().avd[d] betyder att spelaren äger den
export const avdOppen = (d) => !!B().avd[d] && !!staller('avd:' + d);
export const oppnaAvd = () => AVD_ORDNING.filter((d) => avdOppen(d));
export const agerAvd = (d) => !!B().avd[d];
export const avdKost = (d) => Math.round(AVD[d].kost * butikF());
// nästa avdelning i ordning som inte är byggd (eller håller på att byggas)
export const nastaAvd = () => AVD_ORDNING.find((d) => !B().avd[d]) || null;
export function kanBygga(d) {
  if (!d || B().avd[d] || B().bygge || d !== nastaAvd()) return false;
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
// 24 dec: vad det kostar att bli klar nu. Det första hoppet är gratis (byggen på minst en minut), så att spelaren ser vad gemen gör.
export const hoppKost = () => (!S.hoppat && B().bygge?.tid >= 60 ? 0 : gemForTid(byggKvar(), S.gemNy));
export function byggNu(gem) { if (!B().bygge || S.gem < gem) return false; S.gem -= gem; if (!gem) S.hoppat = true; B().bygge.klart = Date.now(); spara(true); return true; }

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
export const standOppen = () => avdOppen('brod') && avdOppen(kampanj().avd) && !!staller('stand');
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
export const utseKost = (s) => (s.kop ? { kop: s.kop } : s.mynt ? { mynt: Math.round(s.mynt * butikF()) } : { gem: s.gem });
// → 'ok', 'mynt' (för lite mynt), 'gem' (för lite gem) eller 'kop' (finns bara i ett köp)
export function utseKop(del, id) {
  const s = utseStil(del, id);
  if (!s) return 'fel';
  if (!utseAger(del, id)) {
    const k = utseKost(s);
    if (k.kop) return 'kop';
    if (k.mynt != null) { if (S.mynt < k.mynt) return 'mynt'; S.mynt -= k.mynt; } else { if (S.gem < k.gem) return 'gem'; S.gem -= k.gem; }
    utse().ager.push(`${del}:${id}`);
  }
  utse().val[del] = id; spara(true);
  return 'ok';
}
export function utseVal(del, id) { if (!utseAger(del, id)) return false; utse().val[del] = id || null; spara(true); return true; }

// ---------- butikens steg (grafiken): 0 Hildas slitna hörnbutik, 1 uppfräschad, 2 riktig butik, 3 stormarknaden ----------
// Steget följer butikens storlek (s9, YTOR). De nya butikerna i andra stadsdelar börjar uppfräschade. B().steg = det steg
// spelaren har sett avtäckas (main.js firar när stegNu() går förbi det); en gammal sparfil utan fältet hamnar direkt på
// steget som motsvarar framstegen.
// s9: steget följer butikens storlek (YTOR[].steg): varje utbyggnad gör butiken finare
export function stegFor(b, i) { return Math.max(i > 0 ? 1 : 0, YTOR[b.yta || 0].steg); }
export const stegNu = () => stegFor(B(), S.butik);
const STEG_TVING = /[?&]steg=([0-3])/.exec(location.search)?.[1];
export function stegSett() { const b = B(); if (b.steg == null || b.steg > stegNu()) b.steg = stegNu(); return STEG_TVING != null ? +STEG_TVING : b.steg; }
// ett steg som inte är firat än: { fran, till } (null när butiken redan visar rätt steg eller steget är tvingat i ett prov)
export function stegNytt() { const b = B(); if (STEG_TVING != null) return null; const fran = stegSett(); return stegNu() > fran ? { fran, till: stegNu() } : null; }
export function stegKlart() { B().steg = stegNu(); spara(true); }

export const forb = (k) => B().forb[k] || 0;
export const pris = (d) => Math.round(AVD[d].pris * butikF() * (1 + forb('pris') * 0.1) * (kampanj().avd === d ? KAMPANJ_F : 1) * (grannAktiv(d) ? GRANN_F : 1));
// ---------- r2-s1: grannbonus ----------
export const granne = (d) => { for (const { a, b } of GRANNAR) { if (d === a) return b; if (d === b) return a; } return null; };
// två hyllor (2×1) är grannar när det är högst en ruta mellan dem, åt sidan och uppåt eller nedåt
export const grannarNara = (ca, ra, cb, rb) => Math.max(0, Math.abs(ca - cb) - 2) <= 1 && Math.max(0, Math.abs(ra - rb) - 1) <= 1;
export function grannAktiv(d) {
  const g = granne(d); if (!g || !avdOppen(d) || !avdOppen(g)) return false;
  const a = staller('avd:' + d), b = staller('avd:' + g);
  return !!a && !!b && grannarNara(a.c, a.r, b.c, b.r);
}
// paren som ger bonus just nu
export const grannPar = () => GRANNAR.filter((p) => grannAktiv(p.a)).map((p) => [p.a, p.b]);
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
export const forbKost = (k) => { const v = FORB[k].kost[forb(k)]; return v == null ? null : Math.round(v * butikF() * (k === 'larm' && snattAktiv() ? SNATT.larm : 1)); };
export function kopForb(k) { const kk = forbKost(k); if (kk == null || S.mynt < kk) return false; S.mynt -= kk; B().forb[k] = forb(k) + 1; spara(true); return true; }

// ---------- kassor och personal ----------
export const kassaKost = (i) => Math.round(KASSOR[i].kost * butikF());
export const kanKopaKassa = () => { const i = B().kassor; return i < KASSOR.length && B().niva >= KASSOR[i].niva; };
export function byggKassa() { const i = B().kassor; if (i >= KASSOR.length || S.mynt < kassaKost(i) || B().niva < KASSOR[i].niva) return false; S.mynt -= kassaKost(i); B().kassor++; spara(true); return true; }
export const harFolk = (n) => (B().folk[n] || 0) > 0;
export const folkNiva = (n) => B().folk[n] || 0;
export const folkKost = (n) => Math.round(FOLK[n].kost * butikF());
export function kanAnstalla(n) { const f = FOLK[n]; if (harFolk(n) || B().niva < f.niva || S.mynt < folkKost(n)) return false; return f.kassa == null || f.kassa < B().kassor; }
export function anstall(n) { if (!kanAnstalla(n)) return false; S.mynt -= folkKost(n); B().folk[n] = 1; spara(true); return true; }
export const tranaKost = (n) => { const v = TRANA[folkNiva(n) - 1]; return v == null ? null : Math.round(v * butikF()); };
export function trana(n) { const k = tranaKost(n); if (k == null || S.mynt < k) return false; S.mynt -= k; B().folk[n]++; spara(true); return true; }
// vem sköter kassa i (0–2 vanliga, 3 självscanningen): namnet, 'själv', null (ingen kassör) eller false (kassan finns inte
// eller står inte ute i butiken, s9). Listan har alltid fyra platser, så att varje kassa behåller sin kö och sin plats.
export function kassorna() {
  const ut = [];
  for (let i = 0; i < 4; i++) {
    const har = i < 3 ? i < B().kassor : ager('extrakassa');
    if (!har || !staller('kassa:' + i)) { ut.push(false); continue; }
    ut.push(i === 3 ? 'själv' : Object.keys(FOLK).find((n) => FOLK[n].kassa === i && harFolk(n)) || null);
  }
  return ut;
}

// ---------- erfarenhet och nivå ----------
// r2-p5: Bygg ut-veckan (BYGGUT, lokal tid). ?byggut=1/0 i adressen tvingar fram eller bort den (test).
export function byggutVecka() {
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('byggut') : null;
  if (q != null) return q === '1';
  return idag() >= BYGGUT.fran && idag() <= BYGGUT.till;
}
export const xpF = () => (byggutVecka() && S.guide < 0 ? BYGGUT.xp : 1);
export const xpNasta = () => xpTill(B().niva);
// → antal nya nivåer
export function geXp(n) {
  const b = B(); b.xp += n * xpF();
  let upp = 0;
  while (b.xp >= xpTill(b.niva)) { b.xp -= xpTill(b.niva); b.niva++; upp++; }
  spara();
  return upp;
}

// ---------- flera butiker ----------
export const nastaButik = () => BUTIKER[S.b.length] || null;
// 23 dec: butiken köps i delar (BUTIK_DELAR). S.nyDel = antalet betalda delar av nästa butik. → { i, namn, kost, avd } eller null
export function nastaDel() { const n = nastaButik(), i = S.nyDel || 0, d = BUTIK_DELAR[i]; return n && d ? { i, namn: d.namn, kost: Math.round(n.kost * (S.delGammal && d.gammal || d.andel)), avd: d.avd } : null; }
export const kanNyButik = () => { const n = nastaDel(); return !!n && AVD_ORDNING.filter((d) => B().avd[d]).length >= n.avd && S.butik === S.b.length - 1 && S.mynt >= n.kost; };
// betalar nästa del → 'del' (en del är betald), 'butik' (sista delen: butiken öppnar) eller false
export function oppnaButik() {
  if (!kanNyButik()) return false;
  S.mynt -= nastaDel().kost; S.nyDel = (S.nyDel || 0) + 1;
  if (S.nyDel < BUTIK_DELAR.length) { spara(true); return 'del'; }
  S.nyDel = 0; S.delGammal = false; S.b.push(nyButik()); S.butik = S.b.length - 1; layAndrad(); return 'butik';
}
export const delKunder = () => (S.butik === S.b.length - 1 ? (S.nyDel || 0) * DEL_KUNDER : 0);
export function bytButik(i) { if (i < 0 || i >= S.b.length || i === S.butik) return false; S.butik = i; layAndrad(); return true; }
// de andra butikerna tjänar pengar hela tiden (kedjan)
export function kedjaPerMin() {
  let s = 0;
  S.b.forEach((b, i) => { if (i === S.butik) return; s += AVD_ORDNING.filter((d) => b.avd[d]).reduce((a, d) => a + AVD[d].pris, 0) * BUTIKER[i].f * KEDJA_PER_MIN; });
  return s * intaktF();
}

// 23 dec: kedjan tjänar också medan spelaren är här (förut bara när spelet var stängt, fast Stan säger «hela tiden»)
export function kedjaSteg(sek) { const n = Math.round(kedjaPerMin() * sek / 60); if (n > 0) { S.mynt += n; spara(); } return n; }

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
  const oppna = oppnaAvd();
  if (S.mal.dag === d && S.mal.butik === S.butik && S.mal.lista.length) {
    // r2-u1: ett säljuppdrag som lottades när butiken var tom (eller vars avdelning är borta) får en öppen avdelning,
    // eller blir ett kunduppdrag. Annars kraschade Mål och låste spelet.
    for (const u of S.mal.lista) if (u.typ === 'salj' && !oppna.includes(u.avd)) {
      if (oppna.length && !u.har) u.avd = oppna[0];
      else if (!oppna.length && !u.har) {
        // den typ som inte redan finns i listan (det finns alltid en, eftersom listan har tre av fyra typer)
        const typ = UPPDRAG_TYPER.find((t) => t !== 'salj' && !S.mal.lista.some((x) => x.typ === t)) || 'kunder', nv = B().niva;
        u.typ = typ; delete u.avd;
        u.n = typ === 'kunder' ? 20 + nv * 4 : typ === 'fyll' ? 6 + Math.floor(nv / 2) * 2 : Math.round((300 + nv * nv * 90) * butikF() / 50) * 50;
      }
    }
    return S.mal.lista;
  }
  const r = slump(dagNr(d) * 31 + S.butik * 7), lista = [];
  // säljuppdraget lottas bara när det finns en öppen avdelning att sälja från
  const typer = UPPDRAG_TYPER.filter((t) => t !== 'salj' || oppna.length).sort(() => r() - 0.5).slice(0, 3);
  const nv = B().niva, f = butikF();
  typer.forEach((typ, i) => {
    const stam = Math.floor(r() * STAM.length), gem = (S.gemNy ? UPPDRAG_GEM_NY : UPPDRAG_GEM)[i];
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
// spelaren går: bortaV 2 = räknas med bortaTid. En sparfil som lämnades i en äldre version räknas en sista gång som förut.
export function gaBort(nu = Date.now()) { S.borta = nu; S.bortaV = 2; }
export function bortaRakna(nu = Date.now()) {
  if (!S.borta) return null;
  const sek = Math.min(BORTA_MAX_H * 3600, Math.max(0, (nu - S.borta) / 1000));
  const ny = S.bortaV === 2, raknad = ny ? bortaTid(sek) : sek;
  S.borta = 0;
  if (sek < 30) return null;
  const b = B(), oppna = oppnaAvd(), kassor = kassorna().filter(Boolean).length;
  let summa = 0, varor = 0;
  const snitt = oppna.reduce((a, d) => a + pris(d), 0) / Math.max(1, oppna.length);
  if (kassor) {
    const takt = Math.max(b.takt || 0, snitt * 0.25);   // mynt per sekund, från hur butiken gick senast
    if (harFolk('olle')) { summa = takt * raknad * (ny ? 1 : 0.5); varor = Math.round(summa / snitt); }
    else {
      for (const d of oppna) { const h = b.avd[d]; varor += h.lager; summa += h.lager * pris(d); h.lager = 0; }
      summa = Math.min(summa, takt * raknad);
    }
  }
  summa = Math.round(summa * intaktF());
  const kedja = Math.round(kedjaPerMin() * raknad / 60);
  if (summa + kedja > 0) { S.mynt += summa + kedja; b.intjant += summa; }
  spara(true);
  return { sek, summa, kedja, varor, kassor, olle: harFolk('olle') };
}

// ---------- s9: det som står ute i butiken (rutnätet räknas i rutnat.js, bildpunkterna i plan.js) ----------
// B().lay = [{ id, c, r }]: 'avd:<avdelning>', 'kassa:<0–3>' (3 = självscanningen), 'station' (korgarna) och 'stand'
// (veckans stånd). c, r = övre vänstra rutan i det största rutnätet (MAX_K × MAX_R).
export let layVer = 1;                                     // ökar när något ställs ut, flyttas eller tas bort
export const layAndrad = () => { layVer++; spara(true); };
export const lay = () => { const b = B(); if (!Array.isArray(b.lay)) b.lay = []; return b.lay; };
export const staller = (id) => lay().find((s) => s.id === id) || null;
export const sakTyp = (id) => id.split(':')[0];
export const sakArg = (id) => id.split(':')[1];
// äger spelaren saken (köpt, byggd eller under bygge)
export function agerSak(id) {
  const t = sakTyp(id), a = sakArg(id);
  if (t === 'avd') return !!B().avd[a] || B().bygge?.avd === a;
  if (t === 'kassa') return +a < 3 ? +a < B().kassor : ager('extrakassa');
  if (t === 'station') return !!B().station;
  if (t === 'stand') return !!B().avd.brod;
  if (t === 'dekor') return !!B().dekor?.includes(a);
  return false;
}
// det som spelaren äger men som inte står ute (förrådet): ställs ut gratis från Bygg
export function iForradet() {
  const ut = [];
  for (const d of AVD_ORDNING) if (B().avd[d] && !staller('avd:' + d)) ut.push('avd:' + d);
  for (let i = 0; i < 4; i++) if (agerSak('kassa:' + i) && !staller('kassa:' + i)) ut.push('kassa:' + i);
  if (agerSak('station') && !staller('station')) ut.push('station');
  if (agerSak('stand') && !staller('stand')) ut.push('stand');
  for (const x of DEKOR_ORDNING) if (agerSak('dekor:' + x) && !staller('dekor:' + x)) ut.push('dekor:' + x);
  return ut;
}
export function stallUt(id, c, r) { const s = staller(id); if (s) { s.c = c; s.r = r; } else lay().push({ id, c, r }); layAndrad(); }
export function taBort(id) { const b = B(); b.lay = lay().filter((s) => s.id !== id); layAndrad(); }
export const stationKost = () => Math.round(STATION_KOST * butikF());
// ---------- r2-s2: inredningen ----------
export const dekorKost = (x) => ({ mynt: Math.round((DEKOR[x].mynt || 0) * (DEKOR[x].skala ? butikF() : 1)), gem: DEKOR[x].gem || 0 });
export function kopDekor(x) {
  const d = DEKOR[x], k = dekorKost(x), b = B();
  if (!d || b.dekor?.includes(x) || b.niva < d.niva || S.mynt < k.mynt || S.gem < k.gem) return false;
  S.mynt -= k.mynt; S.gem -= k.gem; (b.dekor || (b.dekor = [])).push(x); spara(true); return true;
}
// står en inredning med egenskapen (glad, talamod, kunder) inom DEKOR_NARA rutor från rektangeln (c, r, w, h)?
export function dekorNara(eg, c, r, w = 1, h = 1) {
  for (const s of lay()) {
    if (sakTyp(s.id) !== 'dekor' || !DEKOR[sakArg(s.id)]?.[eg]) continue;
    const dx = Math.max(0, c - s.c, s.c - (c + w - 1)), dy = Math.max(0, r - s.r, s.r - (r + h - 1));
    if (Math.max(dx, dy) <= DEKOR_NARA) return true;
  }
  return false;
}
// fler kunder: skyltdockan nära entrén och fontänen var som helst (+10 % var)
export function dekorKunder() {
  let f = 0; const R = ytaRekt(), dc = R.c1, dr = R.r1;
  for (const s of lay()) {
    if (sakTyp(s.id) !== 'dekor') continue;
    const k = DEKOR[sakArg(s.id)]?.kunder;
    if (k === 'alla' || (k === 'dorr' && Math.max(Math.abs(s.c - dc), Math.abs(s.r - dr)) <= DEKOR_NARA)) f += DEKOR_KUNDER;
  }
  return f;
}
export function kopStation() { if (B().station || S.mynt < stationKost()) return false; S.mynt -= stationKost(); B().station = true; spara(true); return true; }
// korgar: kunderna bär korg när stationen står ute, och kör vagn med uppgraderingen Kundvagnar
export const korgar = () => !!staller('station');
// butikens storlek och utbyggnaden
export const ytaNr = () => B().yta || 0;
export function ytaRekt(i = ytaNr()) { const y = YTOR[i], c0 = Math.floor((MAX_K - y.k) / 2); return { c0, c1: c0 + y.k - 1, r0: MAX_R - y.r, r1: MAX_R - 1, k: y.k, r: y.r }; }
export const nastaYta = () => YTOR[ytaNr() + 1] || null;
export const ytaKost = () => { const n = nastaYta(); return n ? Math.round(n.kost * butikF()) : null; };
export const kanByggaUt = () => { const n = nastaYta(); return !!n && B().niva >= n.niva && S.mynt >= ytaKost(); };
export function byggUt() { if (!kanByggaUt()) return false; S.mynt -= ytaKost(); B().yta = ytaNr() + 1; layAndrad(); return true; }

// r2-s3: butikens betyg, 1–5 stjärnor. Glada kunder och hjärtan drar upp; sura, arga, tomma hyllor och gammalt drar ner.
// Varje ny dag väger det gamla hälften, så betyget följer hur butiken sköts nu. Fler stjärnor ger fler kunder.
const BETYG_PLUS = { glad: 1, hjarta: 1.5 }, BETYG_MINUS = { sur: 1, arg: 1.5, tom: 1, fy: 1 };
export const BETYG_F = [1, 0.85, 0.93, 1, 1.07, 1.15];
const betygG = () => (B().betyg ??= { p: 2, m: 2 });
export function betygRakna(typ) {
  const g = betygG();
  if (BETYG_PLUS[typ]) g.p += BETYG_PLUS[typ]; else if (BETYG_MINUS[typ]) g.m += BETYG_MINUS[typ];
}
export function betyg() { const g = betygG(); return Math.max(1, Math.min(5, Math.round(1 + 4 * g.p / (g.p + g.m)))); }
export function betygNyDag() { const g = betygG(); g.p = g.p * 0.5 + 1; g.m = g.m * 0.5 + 1; }

// ---------- r2-s6: Snattarveckan ----------
// Andra veckan i varje månad (måndagen den 8–14). Inte under guiden och inte de två första dagarna. ?snatt=1/0 tvingar.
const SNATT_TVING = /[?&]snatt=([01])/.exec(location.search)?.[1];
export function snattVecka() { if (SNATT_TVING != null) return SNATT_TVING === '1'; const d = +veckaNu().slice(8, 10); return d >= 8 && d <= 14; }
export const snattAktiv = () => snattVecka() && S.guide < 0 && !(S.butik === 0 && B().dag.n <= 2);
export function snattLage() { const v = veckaNu(); if (!S.snatt || S.snatt.v !== v) S.snatt = { v, n: 0, hamtad: false }; return S.snatt; }
// en fångad (spelaren tryckte eller larmet tog henne) → bockens nummer, eller 0 när kortet redan är fullt
export function snattFangad() { const s = snattLage(); if (s.n >= SNATT.bockar) return 0; s.n++; spara(); return s.n; }
export const snattAttHamta = () => snattAktiv() && snattLage().n >= SNATT.bockar && !snattLage().hamtad;
export function hamtaSnatt() { if (!snattAttHamta()) return 0; S.snatt.hamtad = true; S.gem += SNATT.gem; spara(true); return SNATT.gem; }
