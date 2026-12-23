// Supermarket Tycoon – det som händer i butiken varje bildruta: kunderna kommer in med en inköpslista, plockar varor
// ur hyllorna, ställer sig i kön och betalar; personalen scannar, fyller på och byter ut gamla färskvaror.
// Simuleringen ritar ingenting (scen.js ritar) och pratar med main.js genom händelserna.
import { AVD, DAG_SEK, KUND_SEK, TALAMOD, SCAN_SEK, PLOCK_SEK, STAM, FOLK, STAND, ONSKA_ANDEL, SMIT, SNATT, MAX_K, RUTA, DEKOR_TALAMOD } from './data.js';
import { S, B, oppnaAvd, gammal, pris, kap, fyllHylla, fyllKost, forb, kampanj, kassorna, folkNiva, harFolk, ager, intaktF, farskTid, standOppen, korgar,
  dekorNara, dekorKunder, delKunder, staller, betyg, betygRakna, BETYG_F, snattAktiv } from './spar.js';
import { L, vagMellan, vidHyllan, punkt, ry } from './plan.js';
import { gangKarta, gar, ruta, dorrRuta, utRuta } from './rutnat.js';
import { utseende } from './folk.js';

export const SIM = {
  kunder: [], ko: [[], [], [], []], skanTid: [0, 0, 0, 0], tid: 0, nastaKund: 1.5, slutSkickat: false, folk: [],
  flyg: [], paus: false, guideKund: null, sistStam: -40, mal: { dag: 0, salt: 0 }, taktFonster: 0, taktSumma: 0,
  stangt: false, stangtVid: 0, sjalvVant: [0, 0, 0, 0], tomTid: 0, avtack: null,
};
let H = {};
export const simHandelser = (h) => { H = h; };
const GA = 26;           // bildpunkter per sekund
export const PRAT_SEK = 2.5; // så länge en stamkunds pratbubbla syns (förut 4,5 s)
let nastaId = 1;

// ---------- kunderna ----------
function oppnaKassor() {
  const k = kassorna(), ut = [];
  k.forEach((vem, i) => { if (vem !== false && L.kassor[i] && (i === 0 || vem)) ut.push(i); });
  return ut;
}
function valjLista(n) {
  const oppna = oppnaAvd(), kamp = kampanj().avd, lista = [];
  if (!oppna.length) return lista;
  for (let i = 0; i < n; i++) {
    const vikt = oppna.map((d) => (d === kamp ? 2.5 : 1)), sum = vikt.reduce((a, b) => a + b, 0);
    let r = Math.random() * sum, d = oppna[0];
    for (let j = 0; j < oppna.length; j++) { r -= vikt[j]; if (r <= 0) { d = oppna[j]; break; } }
    lista.push(d);
  }
  // s1: var fjärde till femte kund köper något från veckans stånd (i stället för en av hyllvarorna)
  if (standOppen() && Math.random() < STAND.andel) lista[Math.floor(Math.random() * lista.length)] = 'stand';
  return sortera(lista);
}
// närmast först: lägg varorna i den ordning raderna kommer, nerifrån
const sortera = (lista) => lista.sort((a, b) => L.plats[b].y - L.plats[a].y || L.plats[a].x - L.plats[b].x);
// s2: var stamkunden stannar och säger sin önskan: i högra korridoren strax ovanför entrén, där bubblan inte täcker
// kassornas lappar (hon står still medan hon pratar, så bubblan står still, a4)
// s9: i rutan innanför dörren (där inget får stå)
const onskePunkt = () => punkt(L.dorr.c, L.dorr.r);
export function nyKund(o = {}) {
  // guldvagnen (Startkorgen): varje kund köper en vara till, som köpet lovar (förut höjdes bara taket, och inte alls med Kundvagnar 3+)
  // s9: utan korgstation bär kunden varan i handen (en vara); korgarna ger en till och Kundvagnar en till per nivå
  const max = 1 + (korgar() ? Math.min(4, 1 + forb('vagn')) : 0), n = o.n || 1 + Math.floor(Math.random() * max) + (ager('startkorg') ? 1 : 0);
  const stam = o.stam ?? -1;
  // s2: två av tre stamkunder kommer in med en önskan om en vara som butiken har (o.onska = en viss avdelning)
  const oppna = oppnaAvd();
  const onska = stam >= 0 && o.onska !== false && oppna.length ? (o.onska || (Math.random() < ONSKA_ANDEL ? oppna[Math.floor(Math.random() * oppna.length)] : null)) : null;
  const u = stam >= 0 ? utseende(STAM[stam].seed, { gammal: !!STAM[stam].gammal, barn: !!STAM[stam].barn, lang: !!STAM[stam].lang, keps: !!STAM[stam].keps }) : utseende(Math.floor(Math.random() * 1e6));
  const k = {
    id: nastaId++, u, fil: Math.round(Math.random() * 10) - 5, x: L.in.x, y: L.in.y + 10, rikt: 1, t: Math.random(), vag: [], fas: 'in', lista: o.lista || valjLista(n), korg: [],
    plock: 0, talamod: TALAMOD * (1 + forb('musik') * 0.25) * (rusning() ? RUS_TALAMOD : 1), kassa: -1, skannade: 0, stam, bubbla: null, ledsen: 0,
    onska, onskaOk: false, pratat: !!onska, rus: rusning(),
    // s9: ibland försöker en kund smita ut utan att betala (aldrig stamkunder, första dagen eller när spelet bestämmer kunden)
    tjuv: !o.lista && stam < 0 && !(S.butik === 0 && B().dag.n <= 1) && S.guide < 0 && Math.random() < (snattAktiv() ? SNATT.andel : SMIT.andel),
  };
  if (onska && !k.lista.includes(onska)) { if (k.lista.length) k.lista[0] = onska; else k.lista.push(onska); sortera(k.lista); }
  k.vag = [{ x: L.in.x, y: L.in.y }];
  SIM.kunder.push(k);
  H.dorr?.();
  return k;
}
function gaTill(k, p) { k.vag = vagMellan(k, p); }
// r2-s2: inredningens närhet, räknad om bara när butiken ställs om
const dekorMinne = { ver: '', hylla: {}, kassa: {} };
function dekorFrisk() { const v = JSON.stringify(B().lay || []); if (dekorMinne.ver !== v) { dekorMinne.ver = v; dekorMinne.hylla = {}; dekorMinne.kassa = {}; } }
function dekorNaraHylla(d) { dekorFrisk(); if (!(d in dekorMinne.hylla)) { const s = staller(d === 'stand' ? 'stand' : 'avd:' + d); dekorMinne.hylla[d] = !!s && dekorNara('glad', s.c, s.r, 2, 1); } return dekorMinne.hylla[d]; }
function dekorNaraKassa(i) { dekorFrisk(); if (!(i in dekorMinne.kassa)) { const s = staller('kassa:' + i); dekorMinne.kassa[i] = !!s && dekorNara('talamod', s.c, s.r, 2, 2); } return dekorMinne.kassa[i]; }
// r2-a5: hur många kunder som står vid (eller är på väg till) en hylla och en ruta framför den
const vidHylla = (d, utom) => SIM.kunder.filter((o) => o !== utom && o.mal === d && (o.fas === 'handla' || o.fas === 'plocka')).length;
// straff för att stå nära någon annan som handlar: 0 på 12 bildpunkters avstånd, 120 på samma plats
const trangt = (x, y, utom) => SIM.kunder.reduce((s, o) => (o !== utom && o.malPunkt && (o.fas === 'handla' || o.fas === 'plocka') ? s + Math.max(0, 12 - Math.abs(o.malPunkt.x - x) - Math.abs(o.malPunkt.y - y) / 2) * 10 : s), 0);
function nastaMal(k) {
  if (k.lista.length) {
    // r2-a5: av varorna på listan tas den vid hyllan där minst folk står först (närmast vid lika), så att kunderna
    // sprids i en stor butik i stället för att klumpa sig vid de översta hyllorna
    let bi = 0;
    for (let i = 1; i < k.lista.length; i++) if (vidHylla(k.lista[i], k) < vidHylla(k.lista[bi], k)) bi = i;
    if (bi) { const [d0] = k.lista.splice(bi, 1); k.lista.unshift(d0); }
    const d = k.lista[0], p = L.plats[d], v = vidHyllan(p, Math.random(), (x, y) => trangt(x, y, k));
    k.mal = d; k.malPunkt = { x: v.x, y: v.y };
    gaTill(k, v);
    k.fas = 'handla';
    return;
  }
  if (!k.korg.length) { lamna(k, false); return; }
  // s9: kunden som tänker smita smyger mot dörren med korgen (spelaren kan trycka på henne och ta betalt)
  if (k.tjuv && dagOppen() && !k.fangad) { k.fas = 'smyger'; k.fart = SMIT.fart; k.sedd = {}; k.vag = vagMellan(k, punkt(L.utR.c, L.utR.r)); H.smyger?.(k); return; }
  const kassor = oppnaKassor();
  let bast = -1;
  for (const i of kassor) if (bast < 0 || SIM.ko[i].length < SIM.ko[bast].length) bast = i;
  // efter stängning får de sista ställa sig i kön även när den är full (ingen går ifrån en fylld korg kl. 20)
  if (bast < 0 || (SIM.ko[bast].length >= KO_MAX && dagOppen())) {
    // s3: den som kom under rusningen väntar vid hyllan på en plats i kön (högst 12 s, och hon tappar tålamod medan
    // hon väntar) i stället för att gå direkt, så att tålamodet hjälper även när köerna är fulla. Gränsen gör att
    // butiken inte står full av väntande ända till stängning.
    if (k.rus && bast >= 0 && k.talamod > 0 && (k.vantat || 0) < RUS_VANTA) { k.fas = 'vantar'; k.vantar = 1; k.rikt = 0; return; }
    k.bubbla = { typ: 'arg', t: 0 }; tappa(k); return;
  }
  k.kassa = bast; SIM.ko[bast].push(k); k.fas = 'ko';
  const p = koPlats(bast, SIM.ko[bast].length - 1);
  k.vag = vagMellan(k, p);
  // s9: känslor: lång kö = sur min
  if (SIM.ko[bast].length >= 4 && !k.bubbla) k.bubbla = { typ: 'sur', t: 0 };
}
// m8 + a1: kön står i en rad snett uppåt höger från kassan, ett steg (12 bildpunkter) mellan var och en, så att
// huvud och axlar syns på alla (figuren är 25 hög), och köerna för kassorna bredvid (32 isär) går parallellt och möts
// aldrig. Står en hylla ovanför kön (nedersta raden på låga telefoner) krymper steget så att hela kön står framför
// hyllan; annars börjar kön 5 bildpunkter högre, så att «Tryck!» inte täcker ansiktet på den som står näst på tur.
export const KO_MAX = 5;
const KO_DY = 12, KO_DX = 3;
// s9 + r2-a3: kön följer en väg från banan: uppåt genom de lediga rutorna ovanför (högst tre), och när något står i
// vägen eller väggen tar slut viker den av åt sidan längs raden (vänster först, annars höger, aldrig över entrén).
// En kund var 12:e bildpunkt. Förut krympte steget till 3 bildpunkter i den minsta butiken, så att kön blev en klump.
// Räcker vägen inte står resten på sista platsen och kassan visar «+N» (koDolda).
function koVag(i) {
  const k = L.kassor[i], g = gangKarta(), d = dorrRuta(), u = utRuta();
  const fri = (c, r) => gar(ruta(g, c, r)) && !(c === d.c && r === d.r) && !(c === u.c && r === u.r);
  let fria = 0;
  while (fria < 3 && fri(k.lane.c, k.lane.r - 1 - fria)) fria++;
  const rt = k.lane.r - fria, yv = fria ? ry(rt) + 6 : k.koY, pts = [{ x: k.banaX, y: k.koY }];
  if (fria) pts.push({ x: k.banaX, y: yv });
  for (const dir of [-1, 1]) {
    let n = 0;
    while (n < 3 && fri(k.lane.c + dir * (n + 1), rt)) n++;
    if (n) { pts.push({ x: k.banaX + dir * n * RUTA, y: yv }); break; }
  }
  return pts;
}
const vagLangd = (pts) => pts.reduce((s, p, j) => (j ? s + Math.abs(p.x - pts[j - 1].x) + Math.abs(p.y - pts[j - 1].y) : 0), 0);
const koPlats = (i, n) => {
  const k = L.kassor[i];
  if (!k) return { x: L.in.x, y: L.in.y };
  if (n === 0) return { x: k.banaX, y: k.betalY };
  const pts = koVag(i);
  let kvar = Math.min((n - 1) * KO_DY, vagLangd(pts));
  for (let j = 1; j < pts.length; j++) {
    const a = pts[j - 1], b = pts[j], l = Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
    if (kvar <= l) {
      const f = l ? kvar / l : 0, x = Math.round(a.x + (b.x - a.x) * f), y = Math.round(a.y + (b.y - a.y) * f);
      // i den lodräta delen står de lite snett (huvud och axlar syns på alla)
      return { x: j === 1 && a.x === b.x ? x + Math.min(3, n - 1) * KO_DX - 3 : x, y };
    }
    kvar -= l;
  }
  const s = pts[pts.length - 1];
  return { x: pts.length === 1 ? s.x - 3 : s.x, y: s.y };
};
// så många i kön som inte får en egen plats på vägen (de står på samma ställe som den sista)
export function koDolda(i) {
  const q = SIM.ko[i]; if (!q || q.length < 2 || !L.kassor[i]) return 0;
  return Math.max(0, q.length - 1 - (Math.floor(vagLangd(koVag(i)) / KO_DY) + 1));
}
// en kund som snart tröttnar och går (svettdroppar): mindre än 10 sekunder kvar av tålamodet
export const kundTrott = (k) => (k.fas === 'ko' || k.fas === 'vantar') && k.talamod < 9000 && (k.framme ? (k.talamod + 10) / 0.35 : k.talamod) < 10;
// 22 dec: alla går ut genom utgången (förbi kassorna, om spelaren har ställt dem där) och vidare över parkeringen
const utVag = (k) => [...vagMellan(k, { x: L.ut.x, y: L.dorrY + 4 }), { x: L.ut.x, y: L.bot + 10 }];
function lamna(k, glad) {
  k.fas = 'ut';
  k.vag = utVag(k);
  if (!glad && !k.korg.length && dagOppen()) H.tomhant?.(k);
}
function tappa(k) {
  if (k.kassa >= 0) { const q = SIM.ko[k.kassa]; const i = q.indexOf(k); if (i >= 0) q.splice(i, 1); flyttaKo(k.kassa); }
  k.kassa = -1; k.korg = []; k.lista = [];
  B().dag.tappade++;
  k.fas = 'ut'; k.vag = utVag(k);
  H.tappad?.(k);
}
function flyttaKo(i) { SIM.ko[i].forEach((k, n) => { const p = koPlats(i, n); if (k.vag.length <= 1) k.vag = [p]; else k.vag[k.vag.length - 1] = p; if (n === 0 && (k.x !== p.x || k.y !== p.y)) k.framme = false; }); }

// en vara scannas (av spelaren eller personalen) → true om kunden blev klar
function skanna(i) {
  const k = SIM.ko[i][0];
  if (!k || !k.framme) return false;
  k.skannade++;
  H.pip?.(i, k);
  if (k.skannade < k.korg.length) return false;
  // betalt
  const summa = Math.round(k.korg.reduce((a, v) => a + v.p, 0) * intaktF());
  SIM.ko[i].shift(); flyttaKo(i);
  SIM.taktSumma += summa;
  H.betalt?.(k, summa, i);
  k.kassa = -1;
  lamna(k, true);
  return true;
}
// ---------- s9 + 22 dec: kunder som smiter ----------
// Kunden smyger mot utgången med korgen. Tre saker stoppar henne, så att spelaren inte måste trycka på varje (Carl 22 dec:
// «jag kan inte trycka på folk som stjäl alltid»): den som står i en kassa ser henne när hon går förbi (inom en ruta,
// SMIT.kassa = varannan gång per kassa), och larmbågen vid utgången (nivå 1 varannan gång, nivå 2 alltid). Stoppad går
// hon till kassan och betalar. Trycker spelaren på henne betalar hon direkt med SMIT.bonus extra (bonusen för att se
// henne själv). Annars är varorna borta.
export const summaFor = (k) => Math.round(k.korg.reduce((a, v) => a + v.p, 0) * intaktF());
export function fanga(k) {
  if (k.fas !== 'smyger') return false;
  const summa = Math.round(summaFor(k) * (1 + SMIT.bonus));
  k.tjuv = false; k.fangad = true; k.bubbla = { typ: 'skams', t: 0 }; k.fart = 1;
  H.fangad?.(k, summa);
  k.korg = []; k.lista = [];
  k.fas = 'ut'; k.vag = utVag(k);
  return true;
}
// stoppad av larmet eller en kassa: hon skäms och ställer sig i kön (som en vanlig kund)
function stoppa(k, vem, i) {
  k.tjuv = false; k.fangad = true; k.fart = 1; k.bubbla = { typ: 'skams', t: 0 };
  if (vem === 'kassa') H.kassaSag?.(k, i); else H.larm?.(k);
  nastaMal(k);
}
// har någon i en öppen kassa sett henne? Kassan räknas när hon passerar inom en ruta, en gång per kassa.
// Självscanningen (kassa 4) har ingen som ser.
function sedd(k) {
  for (const i of oppnaKassor()) {
    const o = L.kassor[i]; if (!o || i === 3 || k.sedd[i]) continue;
    if (Math.abs(k.x - (o.banaX + RUTA / 2)) <= RUTA + 8 && Math.abs(k.y - (o.ry + RUTA)) <= RUTA + 8) {
      k.sedd[i] = true;
      if (Math.random() < SMIT.kassa) { SIM.kassaSagT = SIM.tid; SIM.kassaSagI = i; stoppa(k, 'kassa', i); return true; }
    }
  }
  return false;
}
function vidDorren(k) {
  const larm = forb('larm');
  if (larm && (larm >= 2 || Math.random() < 0.5)) { stoppa(k, 'larm'); return; }
  B().dag.smet = (B().dag.smet || 0) + 1;
  H.smet?.(k, summaFor(k));
  k.korg = []; k.lista = []; k.tjuv = false;
  k.fas = 'ut'; k.fart = 1.3; k.vag = [{ x: L.ut.x, y: L.bot + 10 }];
}
// spelaren trycker på en kassa: en vara per tryck
export function tryckKassa(i) { return skanna(i); }
export const kundVidKassa = (i) => { const k = SIM.ko[i]?.[0]; return k && k.framme ? k : null; };

// ---------- personalen som går omkring ----------
function personal() {
  // Olle och Greta: skapas när de anställs, står vid lagerdörren när de inte har något att göra
  for (const namn of ['olle', 'greta']) {
    if (harFolk(namn) && !SIM.folk.find((f) => f.namn === namn)) {
      SIM.folk.push({ namn, u: utseende(FOLK[namn].farg * 13 + 5, { personal: true, lang: namn === 'greta', barn: false, gammal: false, keps: false }), x: L.lagerDorr.fot.x, y: L.lagerDorr.fot.y, rikt: 0, t: 0, vag: [], fas: 'vila', vila: 1 });
    }
  }
  SIM.folk = SIM.folk.filter((f) => harFolk(f.namn));
}
function personalTanker(f, dt) {
  if (f.fas !== 'vila') return;
  f.vila -= dt;
  if (f.vila > 0) return;
  f.vila = 1.2;
  const upptagna = SIM.folk.filter((x) => x !== f && x.mal).map((x) => x.mal);
  const val = oppnaAvd().filter((d) => !upptagna.includes(d)).filter((d) => (f.namn === 'greta' ? gammal(d) : !gammal(d) && B().avd[d].lager <= Math.floor(kap() * 0.34) && fyllKost(d) > 0 && S.mynt >= Math.min(fyllKost(d), 1)));
  if (!val.length) return;
  const d = val[0], p = L.plats[d];
  if (!p) return;
  f.mal = d; f.fas = 'gar';
  f.vag = vagMellan(f, vidHyllan(p, 0.5));
}

// ---------- varje bildruta ----------
// s9: när något ställs ut, flyttas eller tas bort letar alla nya vägar (hyllan kan ha flyttats)
export function omdirigera() {
  for (const k of SIM.kunder) {
    if (k.fas === 'handla') nastaMal(k);
    else if (k.fas === 'ko') {
      if (!L.kassor[k.kassa]) { const q = SIM.ko[k.kassa], i = q.indexOf(k); if (i >= 0) q.splice(i, 1); k.kassa = -1; k.framme = false; nastaMal(k); }
      // 22 dec: kassan har flyttats: kön går hela vägen till den nya platsen (inte bara sista punkten)
      else { const i = SIM.ko[k.kassa].indexOf(k), p = koPlats(k.kassa, Math.max(0, i)), m = k.vag[k.vag.length - 1] || { x: k.x, y: k.y }; if (Math.abs(m.x - p.x) + Math.abs(m.y - p.y) > 2 || Math.abs(k.x - p.x) + Math.abs(k.y - p.y) > 2) { k.vag = vagMellan(k, p); if (i === 0) k.framme = false; } }
    }
    else if (k.fas === 'smyger') k.vag = vagMellan(k, punkt(L.utR.c, L.utR.r));
    else if (k.vag.length && k.fas !== 'ut') { const m = k.vag[k.vag.length - 1]; k.vag = vagMellan(k, m); }
    else if (k.fas === 'ut' && k.y < L.dorrY) k.vag = utVag(k);
  }
  SIM.ko.forEach((q, i) => { if (L.kassor[i]) flyttaKo(i); });
  for (const f of SIM.folk) if (f.fas === 'gar' && f.mal) { const p = L.plats[f.mal]; if (p) f.vag = vagMellan(f, vidHyllan(p, 0.5)); else { f.fas = 'tillbaka'; f.vag = vagMellan(f, L.lagerDorr.fot); } }
}
function rorelse(o, dt, fart) {
  const p = o.vag[0];
  if (!p) return true;
  const dx = p.x - o.x, dy = p.y - o.y, l = Math.hypot(dx, dy), s = fart * (o.fart || 1) * dt;
  if (Math.abs(dx) > Math.abs(dy)) o.rikt = dx < 0 ? 2 : 3; else if (l > 0.5) o.rikt = dy < 0 ? 1 : 0;
  if (l <= s) { o.x = p.x; o.y = p.y; o.vag.shift(); return !o.vag.length; }
  o.x += (dx / l) * s; o.y += (dy / l) * s; o.t += dt * 6;
  return false;
}
export const dagOppen = () => SIM.tid < DAG_SEK;
// s3: rusningen. Mellan 17:00 och 18:00 kommer dubbelt så många kunder (och fler får vara i butiken samtidigt), och
// de som kommer då har 30 % mer tålamod, så att rusningen inte bara straffar spelaren. Inte första dagen i första
// butiken, då spelaren just har gått igenom guiden med en kassa.
export const RUS_FRAN = 17, RUS_TILL = 18, RUS_TALAMOD = 1.3, RUS_VANTA = 12;
export function rusning() {
  const tim = 8 + (SIM.tid / DAG_SEK) * 12;
  return tim >= RUS_FRAN && tim < RUS_TILL && dagOppen() && !(S.butik === 0 && B().dag.n <= 1);
}
// m9 + a2: klockan slår åtta. Inga nya kunder kommer in (dagOppen), de som handlar slutar plocka och går till kassan
// med det de har i korgen, och de som inte har något går ut. Ingen tappar tålamodet efter stängning.
export const SJALV_VANT = 4, SJALV_SEK = 0.4;   // utan kassör: efter 4 s betalar de sista själva, en vara per 0,4 s
function stangButik() {
  SIM.stangt = true; SIM.stangtVid = performance.now() / 1000;
  for (const k of SIM.kunder) {
    k.fart = Math.max(k.fart || 1, 2);   // alla skyndar sig: till kassan eller ut
    if (k.fas === 'ut') continue;
    if (k.fas === 'handla' || k.fas === 'plocka') {
      k.lista = []; k.pratar = false; if (k.bubbla?.typ === 'prat') k.bubbla = null;
      nastaMal(k);
    } else if (k.fas === 'in') k.lista = [];
    else if (k.fas === 'vantar') nastaMal(k);
    else if (k.fas === 'tillOnska' || k.fas === 'onskar') { k.lista = []; if (k.bubbla?.typ === 'prat') k.bubbla = null; nastaMal(k); }
  }
  H.stangt?.();
}
export function uppdatera(dt) {
  if (!L.klar) return;
  personal();
  const oppna = oppnaAvd(), oppen = dagOppen() || SIM.kunder.length > 0;
  if (!SIM.paus && oppen) SIM.tid = Math.min(DAG_SEK, SIM.tid + dt);
  if (!dagOppen() && !SIM.stangt) stangButik();
  // färskvarorna åldras medan butiken är öppen
  if (!SIM.paus && oppen) for (const d of oppna) if (farskTid(d)) B().avd[d].alder += dt;
  // nya kunder
  const skylt = S.skylt > Date.now() ? 2 : 1, rus = rusning();
  if (rus && !SIM.rus) H.rusning?.();
  SIM.rus = rus;
  const intervall = KUND_SEK / (1 + 0.16 * (oppna.length - 1)) / (1 + forb('skylt') * 0.15) / skylt / (rus ? 2 : 1) / (1 + dekorKunder() + delKunder()) / BETYG_F[betyg()];
  const max = rus ? Math.min(24, Math.round((4 + oppna.length * 2) * 1.5)) : Math.min(18, 4 + oppna.length * 2);
  // s9: kunder kommer bara när det finns en avdelning och en kassa i butiken
  if (!SIM.paus && !SIM.ingaNya && dagOppen() && oppna.length && oppnaKassor().length) {
    SIM.nastaKund -= dt;
    if (SIM.nastaKund <= 0 && SIM.kunder.filter((k) => k.fas !== 'ut').length < max) {
      SIM.nastaKund = intervall * (0.6 + Math.random() * 0.8);
      const stamNu = SIM.tid - SIM.sistStam > 30 && Math.random() < 0.14 && !SIM.kunder.some((k) => k.stam >= 0);
      if (stamNu) { SIM.sistStam = SIM.tid; nyKund({ stam: Math.floor(Math.random() * STAM.length) }); } else nyKund();
    }
  }
  // kunderna
  for (const k of SIM.kunder) {
    if (k.bubbla && !k.bubbla.r) { k.bubbla.r = 1; betygRakna(k.bubbla.typ); }   // r2-s3: varje bubbla räknas en gång
    if (k.bubbla) { k.bubbla.t += dt; if (k.bubbla.t > (k.bubbla.typ === 'prat' ? PRAT_SEK : 1.4)) k.bubbla = null; }
    if (k.fas === 'in') {
      if (!rorelse(k, dt, GA)) continue;
      // s2: stamkunden med en önskan går först en bit in och säger vad hon vill ha
      if (k.onska && dagOppen()) { k.fas = 'tillOnska'; k.vag = vagMellan(k, onskePunkt(k)); } else nastaMal(k);
      continue;
    }
    if (k.fas === 'smyger') { if (sedd(k)) continue; if (rorelse(k, dt, GA)) vidDorren(k); continue; }
    if (k.fas === 'tillOnska') { if (rorelse(k, dt, GA)) { k.fas = 'onskar'; k.rikt = 0; k.plock = PRAT_SEK; k.bubbla = { typ: 'prat', t: 0 }; k.pratPos = null; H.onskar?.(k); } continue; }
    if (k.fas === 'onskar') { k.plock -= dt; if (k.plock <= 0) nastaMal(k); continue; }
    if (k.fas === 'handla') {
      if (rorelse(k, dt, GA)) { k.fas = 'plocka'; k.plock = PLOCK_SEK; k.rikt = 1; }
      continue;
    }
    if (k.fas === 'plocka') {
      if (SIM.paus && SIM.guideKund !== k) continue;
      k.plock -= dt;
      if (k.plock > 0) continue;
      if (k.pratar) { k.pratar = false; nastaMal(k); continue; }
      const d = k.lista.shift(), h = B().avd[d];
      if (d === 'stand') {
        // s1: ståndet tar aldrig slut (leverantören fyller på vagnen), och varan kostar som kampanjvaran
        const ka = kampanj().avd;
        k.korg.push({ d: ka, p: pris(ka), gml: false, stand: true });
        SIM.standTaget = performance.now() / 1000;
        H.plockat?.(k, d);
      } else if (h && h.lager > 0) {
        const gml = gammal(d);
        h.lager--;
        k.korg.push({ d, p: gml ? Math.round(pris(d) * 0.5) : pris(d), gml });
        if (gml) { k.ledsen++; k.bubbla = { typ: 'fy', t: 0 }; H.gammalt?.(k, d); }
        else if (d === k.onska) k.onskaOk = true;   // s2: önskan uppfylld (färsk vara på hyllan)
        // s9: glad när varan finns; r2-s2: dubbelt så ofta med en krukväxt eller fontän intill hyllan
        else if (!k.bubbla && Math.random() < (dekorNaraHylla(d) ? 0.7 : 0.35)) k.bubbla = { typ: 'glad', t: 0 };
        H.plockat?.(k, d);
      } else { k.ledsen++; k.bubbla = { typ: 'tom', t: 0 }; H.tom?.(k, d); }
      // a4: stamkunden stannar vid hyllan medan hon pratar, så att bubblan står still där den inte täcker något
      if (k.stam >= 0 && !k.pratat) { k.pratat = true; k.bubbla = { typ: 'prat', t: 0 }; k.pratPos = null; H.stam?.(k); k.pratar = true; k.plock = PRAT_SEK; continue; }
      nastaMal(k);
      continue;
    }
    if (k.fas === 'vantar') {
      if (SIM.paus) continue;
      k.talamod -= dt; k.vantar -= dt; k.vantat = (k.vantat || 0) + dt;
      if ((k.talamod <= 0 || k.vantat >= RUS_VANTA) && dagOppen()) { k.bubbla = { typ: 'arg', t: 0 }; tappa(k); } else if (k.vantar <= 0) { k.vantar = 1; nastaMal(k); }
      continue;
    }
    if (k.fas === 'ko') {
      const q = SIM.ko[k.kassa], n = q.indexOf(k);
      if (rorelse(k, dt, GA) && n === 0 && !k.framme) { k.framme = true; k.rikt = 3; H.framme?.(k); }
      // r2-s2: en bänk intill kassan gör att kön tappar tålamod långsammare
      const tf = dekorNaraKassa(k.kassa) ? DEKOR_TALAMOD : 1;
      if (!k.framme && n > 0 && !SIM.paus && dagOppen()) { k.talamod -= dt * tf; if (k.talamod <= 0) { k.bubbla = { typ: 'arg', t: 0 }; tappa(k); } }
      if (k.framme && !SIM.paus && dagOppen()) { k.talamod -= dt * 0.35 * tf; if (k.talamod <= -10) { k.bubbla = { typ: 'arg', t: 0 }; tappa(k); } }
      continue;
    }
    if (k.fas === 'ut') { if (rorelse(k, dt, GA * 1.1)) k.borta = true; }
  }
  SIM.kunder = SIM.kunder.filter((k) => !k.borta);
  // kassorna med personal scannar själva
  kassorna().forEach((vem, i) => {
    if (vem === false || SIM.paus || (!vem && dagOppen())) return;
    // efter stängning vid en kassa utan kassör: de sista väntar 4 s (räknat från 20:00) på spelaren och betalar sedan själva
    if (!vem) SIM.sjalvVant[i] += dt;
    const k = SIM.ko[i][0];
    if (!k || !k.framme) { SIM.skanTid[i] = 0; return; }
    if (!vem && SIM.sjalvVant[i] < SJALV_VANT) return;
    const takt = !vem ? SJALV_SEK : vem === 'själv' ? 1.0 : SCAN_SEK / (1 + 0.35 * (folkNiva(vem) - 1));
    SIM.skanTid[i] += dt;
    if (SIM.skanTid[i] >= takt) { SIM.skanTid[i] = 0; skanna(i); }
  });
  // Olle och Greta
  for (const f of SIM.folk) {
    personalTanker(f, dt);
    if (f.fas === 'gar' && rorelse(f, dt, GA * (1 + 0.2 * (folkNiva(f.namn) - 1)))) {
      const n = fyllHylla(f.mal);
      if (n > 0) { H.fyllt?.(f.mal, n, f); }
      f.fas = 'tillbaka'; f.vag = vagMellan(f, L.lagerDorr.fot);
    } else if (f.fas === 'tillbaka' && rorelse(f, dt, GA)) { f.fas = 'vila'; f.mal = null; f.rikt = 0; f.vila = 0.6; }
  }
  // flygande lådor
  SIM.flyg = SIM.flyg.filter((o) => (o.t += dt) < o.dur);
  // takten (mynt per sekund) till uträkningen när spelaren är borta
  SIM.taktFonster += dt;
  if (SIM.taktFonster >= 20) { const t = SIM.taktSumma / SIM.taktFonster; B().takt = Math.round(((B().takt || t) * 0.6 + t * 0.4) * 100) / 100; SIM.taktFonster = 0; SIM.taktSumma = 0; }
  // dagen är slut när klockan slagit åtta och sista kunden gått; kvittot kommer en kort stund efter att butiken är tom,
  // så att spelaren hinner se den stängda butiken
  if (!dagOppen() && !SIM.kunder.length && !SIM.slutSkickat) { SIM.tomTid += dt; if (SIM.tomTid >= 0.8) { SIM.slutSkickat = true; H.dagSlut?.(); } }
}
export function nyDag() { SIM.rus = false; SIM.tid = 0; SIM.slutSkickat = false; SIM.nastaKund = 1; SIM.stangt = false; SIM.sjalvVant = [0, 0, 0, 0]; SIM.tomTid = 0; }
// en låda flyger från lagret till hyllan
export function flygLada(d) { const p = L.plats[d]; SIM.flyg.push({ x0: L.lagerDorr.fot.x, y0: L.lagerDorr.fot.y - 10, x1: p.x + p.w / 2, y1: p.y + 8, t: 0, dur: 0.45, d }); }
// när butiken byter (ny butik): töm allt
export function nollstall() { SIM.kunder = []; SIM.ko = [[], [], [], []]; SIM.folk = []; SIM.flyg = []; nyDag(); }
export const AVD_NAMN = (d) => AVD[d].namn;
