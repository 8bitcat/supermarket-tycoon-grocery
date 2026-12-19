// Supermarket Tycoon – det som händer i butiken varje bildruta: kunderna kommer in med en inköpslista, plockar varor
// ur hyllorna, ställer sig i kön och betalar; personalen scannar, fyller på och byter ut gamla färskvaror.
// Simuleringen ritar ingenting (scen.js ritar) och pratar med main.js genom händelserna.
import { AVD, DAG_SEK, KUND_SEK, TALAMOD, SCAN_SEK, PLOCK_SEK, STAM, FOLK, STAND, ONSKA_ANDEL } from './data.js';
import { S, B, oppnaAvd, gammal, pris, kap, fyllHylla, fyllKost, forb, kampanj, kassorna, folkNiva, harFolk, ager, intaktF, farskTid, standOppen } from './spar.js';
import { L, vagMellan, vidHyllan, KANT } from './plan.js';
import { HYLLA_H } from './ritverk.js';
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
  k.forEach((vem, i) => { if (i === 0 || vem) ut.push(i); });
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
const onskePunkt = (k) => ({ x: Math.max(KANT, Math.min(L.w - KANT, L.korr[3] + (k.fil || 0))), y: L.kassaY - 6 });
export function nyKund(o = {}) {
  // guldvagnen (Startkorgen): varje kund köper en vara till, som köpet lovar (förut höjdes bara taket, och inte alls med Kundvagnar 3+)
  const max = 1 + Math.min(4, 1 + forb('vagn')), n = o.n || 1 + Math.floor(Math.random() * max) + (ager('startkorg') ? 1 : 0);
  const stam = o.stam ?? -1;
  // s2: två av tre stamkunder kommer in med en önskan om en vara som butiken har (o.onska = en viss avdelning)
  const oppna = oppnaAvd();
  const onska = stam >= 0 && o.onska !== false && oppna.length ? (o.onska || (Math.random() < ONSKA_ANDEL ? oppna[Math.floor(Math.random() * oppna.length)] : null)) : null;
  const u = stam >= 0 ? utseende(STAM[stam].seed, { gammal: !!STAM[stam].gammal, barn: !!STAM[stam].barn, lang: !!STAM[stam].lang, keps: !!STAM[stam].keps }) : utseende(Math.floor(Math.random() * 1e6));
  const k = {
    id: nastaId++, u, fil: Math.round(Math.random() * 10) - 5, x: L.in.x, y: L.in.y + 10, rikt: 1, t: Math.random(), vag: [], fas: 'in', lista: o.lista || valjLista(n), korg: [],
    plock: 0, talamod: TALAMOD * (1 + forb('musik') * 0.25) * (rusning() ? RUS_TALAMOD : 1), kassa: -1, skannade: 0, stam, bubbla: null, ledsen: 0,
    onska, onskaOk: false, pratat: !!onska, rus: rusning(),
  };
  if (onska && !k.lista.includes(onska)) { if (k.lista.length) k.lista[0] = onska; else k.lista.push(onska); sortera(k.lista); }
  k.vag = [{ x: L.in.x, y: L.in.y }];
  SIM.kunder.push(k);
  H.dorr?.();
  return k;
}
function gaTill(k, p) { k.vag = vagMellan(k, p); }
function nastaMal(k) {
  if (k.lista.length) {
    const d = k.lista[0], p = L.plats[d];
    gaTill(k, vidHyllan(p));
    k.fas = 'handla';
    return;
  }
  if (!k.korg.length) { lamna(k, false); return; }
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
  const p = koPlats(bast, SIM.ko[bast].length - 1), topp = L.kassaY - 46;
  k.vag = k.y < topp ? [...vagMellan(k, { x: p.x, y: topp }), p] : [{ x: p.x, y: Math.min(k.y, topp) }, p];
}
// m8 + a1: kön står i en rad snett uppåt höger från kassan, ett steg (12 bildpunkter) mellan var och en, så att
// huvud och axlar syns på alla (figuren är 25 hög), och köerna för kassorna bredvid (32 isär) går parallellt och möts
// aldrig. Står en hylla ovanför kön (nedersta raden på låga telefoner) krymper steget så att hela kön står framför
// hyllan; annars börjar kön 5 bildpunkter högre, så att «Tryck!» inte täcker ansiktet på den som står näst på tur.
export const KO_MAX = 5;
const KO_DY = 12, KO_DX = 3;
const koStegMinne = { nyckel: '', steg: [] };
function koSteg(i) {
  const nyckel = `${L.w}:${L.h}:${L.top}`;
  if (koStegMinne.nyckel !== nyckel) {
    koStegMinne.nyckel = nyckel;
    koStegMinne.steg = L.kassor.map((k) => {
      const x0 = k.banaX - 8, x1 = k.banaX + 8 + (KO_MAX - 2) * KO_DX;
      let grans = -1e9;
      for (const p of Object.values(L.plats)) if (p.x < x1 && p.x + p.w > x0 && p.y < k.koY) grans = Math.max(grans, p.y + HYLLA_H + 1);
      const rum = k.koY - grans, behov = (KO_MAX - 2) * KO_DY;
      return rum >= behov + 5 ? [5, KO_DY] : [0, Math.max(8, Math.min(KO_DY, Math.floor(rum / (KO_MAX - 2))))];
    });
  }
  return koStegMinne.steg[i];
}
const koPlats = (i, n) => {
  const k = L.kassor[i];
  if (n === 0) return { x: k.banaX, y: k.betalY };
  const [s0, dy] = koSteg(i);
  return { x: k.banaX + (n - 1) * KO_DX, y: k.koY - s0 - (n - 1) * dy };
};
// en kund som snart tröttnar och går (svettdroppar): mindre än 10 sekunder kvar av tålamodet
export const kundTrott = (k) => (k.fas === 'ko' || k.fas === 'vantar') && k.talamod < 9000 && (k.framme ? (k.talamod + 10) / 0.35 : k.talamod) < 10;
function lamna(k, glad) {
  k.fas = 'ut';
  // efter stängning går den som inte handlat ut genom gångarna och entrén (inte rakt ner genom hyllorna)
  if (!glad && !dagOppen() && k.y < L.kassaY - 10) k.vag = [...vagMellan(k, { x: L.in.x, y: L.dorrY + 4 }), { x: L.in.x, y: L.bot + 10 }];
  else k.vag = [{ x: k.x, y: L.dorrY + 4 }, { x: k.x, y: L.bot + 10 }];
  if (!glad && !k.korg.length && dagOppen()) H.tomhant?.(k);
}
function tappa(k) {
  if (k.kassa >= 0) { const q = SIM.ko[k.kassa]; const i = q.indexOf(k); if (i >= 0) q.splice(i, 1); flyttaKo(k.kassa); }
  k.kassa = -1; k.korg = []; k.lista = [];
  B().dag.tappade++;
  k.fas = 'ut'; k.vag = [{ x: L.in.x, y: k.y }, { x: L.in.x, y: L.bot + 10 }];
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
  f.mal = d; f.fas = 'gar';
  f.vag = vagMellan(f, vidHyllan(p, 0.5));
}

// ---------- varje bildruta ----------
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
  const intervall = KUND_SEK / (1 + 0.16 * (oppna.length - 1)) / (1 + forb('skylt') * 0.15) / skylt / (rus ? 2 : 1);
  const max = rus ? Math.min(24, Math.round((4 + oppna.length * 2) * 1.5)) : Math.min(18, 4 + oppna.length * 2);
  if (!SIM.paus && !SIM.ingaNya && dagOppen()) {
    SIM.nastaKund -= dt;
    if (SIM.nastaKund <= 0 && SIM.kunder.filter((k) => k.fas !== 'ut').length < max) {
      SIM.nastaKund = intervall * (0.6 + Math.random() * 0.8);
      const stamNu = SIM.tid - SIM.sistStam > 30 && Math.random() < 0.14 && !SIM.kunder.some((k) => k.stam >= 0);
      if (stamNu) { SIM.sistStam = SIM.tid; nyKund({ stam: Math.floor(Math.random() * STAM.length) }); } else nyKund();
    }
  }
  // kunderna
  for (const k of SIM.kunder) {
    if (k.bubbla) { k.bubbla.t += dt; if (k.bubbla.t > (k.bubbla.typ === 'prat' ? PRAT_SEK : 1.4)) k.bubbla = null; }
    if (k.fas === 'in') {
      if (!rorelse(k, dt, GA)) continue;
      // s2: stamkunden med en önskan går först en bit in och säger vad hon vill ha
      if (k.onska && dagOppen()) { k.fas = 'tillOnska'; k.vag = vagMellan(k, onskePunkt(k)); } else nastaMal(k);
      continue;
    }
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
      if (!k.framme && n > 0 && !SIM.paus && dagOppen()) { k.talamod -= dt; if (k.talamod <= 0) { k.bubbla = { typ: 'arg', t: 0 }; tappa(k); } }
      if (k.framme && !SIM.paus && dagOppen()) { k.talamod -= dt * 0.35; if (k.talamod <= -10) { k.bubbla = { typ: 'arg', t: 0 }; tappa(k); } }
      continue;
    }
    if (k.fas === 'ut') { if (rorelse(k, dt, GA * 1.1)) k.borta = true; }
  }
  SIM.kunder = SIM.kunder.filter((k) => !k.borta);
  // kassorna med personal scannar själva
  kassorna().forEach((vem, i) => {
    if (SIM.paus || (!vem && dagOppen())) return;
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
