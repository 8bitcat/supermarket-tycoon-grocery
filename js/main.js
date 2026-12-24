// Supermarket Tycoon: Grocery – start och bildruta. Mormor Hildas slitna hörnbutik i Plumbrook ska bli stadens
// mysigaste stormarknad. Här kopplas butiken (butik.js), bilden (scen.js), kvittona (kvitton.js), guiden, köpen,
// notiserna, kompisarna och appens livscykel ihop.
// Skärmen uppifrån: prislapparna (mynt, nivå, gem, meny) · butiken · mätaren mot nästa avdelning · kassatangenterna.
import { VERSION, WEB, APP_STORE_ID, BUNDLE, STATS_APP, NAMN } from './config.js';
import { T, mynt as tal, langTid, valjSprak, SPRAK } from './oversatt.js';
import { panel, finger, F, Y, c, storlek, fyll, rita, genom, skriv, bredden, kapa, radbryt, prislapp, tangent, matare, lampa, yta, ytorKlara, lyssna, skakaTangent, senasteYta, ytaMed } from './yta.js';
import { AVD, AVD_ORDNING, STAM, SKVALLER, ONSKAN, ONSKA, KOP, FOLK, FORB, GEM_SNABB, GEM_SKYLT, SKYLT_SEK, BUTIKER, BUTIK_DELAR, STAND, HANDELSER, HANDELSE_ORDNING, DAG_SEK } from './data.js';
import { S, nySpelare, spara, markeraDag, speldagar, idag, veckaNu, veckaForra, svitNu, gavaKlar, hamtaGava, ager, B, butikF, avdOppen, nastaAvd, avdKost,
  kanBygga, byggAvd, byggKoll, byggNu, byggKvar, fyllHylla, fyllKost, kopForb, byggKassa, anstall, trana, geXp, geMynt, uppdragSteg, hamtaUppdrag,
  dekorKost, uppdragAttHamta, raknaKund, bortaRakna, oppnaButik, bytButik, kanNyButik, nastaButik, nastaDel, kedjaSteg, gaBort, kampanj, oppnaAvd, harFolk, kanAnstalla, forbKost,
  xpNasta, kassorna, intaktF, standSalt, standAttHamta, hamtaStand, utseAger, utseVal, utseKop, utseStil, stegNytt, stegKlart,
  staller, agerSak, iForradet, stallUt, taBort, sakTyp, sakArg, stationKost, kopStation, kanKopaKassa, kassaKost, ytaRekt, nastaYta, ytaKost, kanByggaUt, byggUt, lay, grannPar, pris as varaPris, kopDekor, betyg, betygNyDag, ytaNr, stegSett, snattAktiv, snattFangad, hamtaSnatt, snattAttHamta, xpF } from './spar.js';
import { SIM, simHandelser, uppdatera, nyKund, tryckKassa, kundVidKassa, flygLada, nyDag, dagOppen, nollstall as tomButik, fanga, omdirigera } from './butik.js';
import { L, planera, ritaButik, ritaPrat, LYFT_SEK, ritaBygg, startUtbygg, ritaUtbyggAnim, utbyggPagar, startFall, FALL_SEK } from './scen.js';
import { ordna, rutaVid } from './plan.js';
import { kanStalla, hittaPlats, stallUppGammal, ordnaGammal, ordnaAt, tillbaka, sparaUpplagg, anvandUpplagg, dorrar, kanStallaDorr, flyttaDorr } from './rutnat.js';
import { AVD as AVDATA, KASSOR, YTOR, SAKER, MAX_K, DEKOR, SNATT } from './data.js';
import { D, visa, stang, oppen, ritaKvitto, kvittoHandelser } from './kvitton.js';
import { ritaGuide, ritaTipsHand, guideHandelse, guideHandelser, guideAktiv, guideSteg, guideStart, guideHopp } from './guide.js';
import * as R from './ritverk.js';
import { ritaNivaFest, NIVA_FLYG, ritaLada, LADA_OPPNA, storText, konfetti } from './fest.js';
import { startPacka, ritaPacka, packaAktiv, packaHandelser } from './packa.js';
import { portratt, utseende } from './folk.js';
import * as ljud from './ljud.js';
import { startShop, buy, restore, priceText, pengar, butikVisad } from './shop.js';
import { startNotify, canAsk, askOnce, declineAsk, notisOn, setNotis } from './notify.js';
import { happyMoment } from './rate.js';
import { bjudIn } from './share.js';
import { vanner } from './vanner.js';
import { startaAppuppdatering, appinfo, vidAppinfo } from './appupdate.js';

startaAppuppdatering();
const b8 = (n, ...a) => { try { window.balans8?.[n](...a); } catch { /* ingen statistik */ } };
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false, forsta: new Date(S.skapad).toISOString().slice(0, 10) }); } catch { /* ok */ }
if (!S.nick) {
  const a = ['Happy', 'Busy', 'Lucky', 'Sunny', 'Jolly', 'Speedy', 'Cosy', 'Friendly', 'Clever', 'Merry'], b = ['Grocer', 'Cashier', 'Baker', 'Shopkeeper', 'Florist', 'Barista', 'Stocker', 'Manager'];
  S.nick = `${a[Math.floor(Math.random() * a.length)]} ${b[Math.floor(Math.random() * b.length)]} ${10 + Math.floor(Math.random() * 90)}`;
}
// s9: gamla sparfiler (från före byggläget) får butiken uppställd automatiskt i en rimlig storlek
{
  const forr = S.butik;
  let gammal = false;
  S.b.forEach((b, i) => {
    const plan = stallUppGammal(b, i);
    if (!plan) return;
    gammal = true; S.butik = i;
    ordnaGammal(plan, ager('extrakassa') ? ['kassa:3'] : []);
    b.steg = Math.max(i > 0 ? 1 : 0, YTOR[b.yta].steg);   // utan lyft: butiken visas direkt som den är
  });
  S.butik = forr;
  if (gammal) { if (S.guide > 0) S.guide = -1; S.sett.bygg9 = true; spara(true); }
}
const dagarBorta = (() => { const s = S.dagar[S.dagar.length - 1]; return s && s !== idag() ? Math.round((new Date(idag() + 'T12:00') - new Date(s + 'T12:00')) / 864e5) : 0; })();
markeraDag();
if (!S.sett.ab) { S.sett.ab = true; st8('ab_' + S.ab); }
spara(true);

const G = { flyt: [], flygMynt: [], iLuften: 0, gemLuften: 0, lada: null, visat: null, studs: 0, toast: null, toastT: {}, vanLista: [], topp: null, fler: [], info: '', forstaSalj: !!S.kunderTot };
window.__S = S; window.__SIM = SIM; window.__G = G; window.__D = D; window.__L = L;
const oppnaUrl = (u) => { try { const Br = window.Capacitor?.Plugins?.Browser; if (Br?.open) Br.open({ url: u }); else window.open(u, '_blank'); } catch { window.open(u, '_blank'); } };
// en lapp längst ner; samma sorts lapp visas högst var 12:e sekund (o.nyckel)
function lapp(s, f = F.blek, o = {}) {
  const nu = performance.now();
  if (o.nyckel) { if (nu - (G.toastT[o.nyckel] || -1e9) < (o.var ?? 12000)) return; G.toastT[o.nyckel] = nu; }
  G.toast = { s, f, t: nu, d: o.d || 2.8, kop: o.kop };
}
const flyttext = (x, y, s, f = F.gul) => G.flyt.push({ x, y, s, f, t: 0 });
const musikNu = () => ljud.musik(oppnaAvd().length + S.butik);

// ---------- kunderna betalar ----------
// a6: ny nivå firas. Stjärnan flyger från kassan där kunden betalade upp till nivåräknaren, och när den är framme
// kommer konfetti och «Nivå 4!» i stora bokstäver med gemen under (fest.js). Förut kom bara en lapp längst ner.
function sattNiva(upp, x0 = Y.b / 2, y0 = Y.h / 2) {
  if (!upp) return;
  st8('niva_' + B().niva);
  S.gem += 2 * upp; spara();
  const d = nastaAvd(), las = d && AVD[d].niva === B().niva;
  G.fest = { t0: performance.now() / 1000, niva: B().niva, upp, gem: 2 * upp, x0, y0, mx: G.nivaX ?? Y.b / 2, my: Y.ovan + 3, text: T(['Level {0}!', 'Nivå {0}!'], B().niva), framme: false };
  if (las) setTimeout(() => lapp(T(['{0} can now be built!', '{0} kan byggas nu!'], T(AVD[d].namn)), F.gul0), 1900);
  if (B().niva % 3 === 0) happyMoment('niva', speldagar());
}
simHandelser({
  betalt: (k, summa, i) => {
    geMynt(summa);
    const kx = L.kassor[i].banaX, ky = L.kassor[i].betalY - 18;
    flyttext(kx, ky, '+' + tal(summa)); skickaMynt(kx, ky, summa);
    ljud.spela('kassa');
    raknaKund(k.korg.length);
    const glad = k.ledsen === 0;
    sattNiva(geXp(k.korg.length + (glad ? 2 : 0)), kx - 6, ky);
    uppdragSteg('kunder'); uppdragSteg('tjana', summa);
    for (const v of k.korg) uppdragSteg('salj', 1, v.d);
    // s1: varorna från veckans stånd räknas mot dagens bock i Mål; siffran stiger över vagnen
    const franStand = k.korg.filter((v) => v.stand).length;
    if (franStand) {
      const r = standSalt(franStand), p = L.plats.stand;
      flyttext(p.x + p.w / 2, p.y - 14, `${Math.min(r.n, STAND.perDag)}/${STAND.perDag}`, r.n >= STAND.perDag ? F.gron0 : F.gul0);
      if (r.bock) { ljud.spela('hurra'); st8('stand_bock_' + r.bockar); lapp(T(['A tick for the stall! {0}/{1}', 'En bock för ståndet! {0}/{1}'], r.bockar, STAND.bockar), F.gron0); }
    }
    if (glad && Math.random() < 0.3) k.bubbla = { typ: 'hjarta', t: 0 };
    // s2: stamkunden fick det hon önskade: ett hjärta över huvudet och en gem som flyger till gemräknaren
    if (k.onskaOk) {
      S.gem += 1; spara(); k.bubbla = { typ: 'hjarta', t: 0 };
      skickaMynt(k.x, k.y - 26, 1, { gem: true, n: 1 }); st8('onskan_uppfylld');
      lapp(T(['{0} says thanks! +1 gem', '{0} tackar! +1 gem'], STAM[k.stam].namn), F.gul0, { nyckel: 'onskan', var: 6000 });
    }
    if (!G.forstaSalj) { G.forstaSalj = true; st8('forsta_vinst'); st8('forsta_kund'); }
    if (S.kunderTot === 10) st8('tio_kunder');
    guideHandelse('betalt');
    if (SIM.guideKund === k) SIM.guideKund = null;
  },
  pip: (i) => { ljud.spela('pip'); SIM.blink = SIM.blink || []; SIM.blink[i] = performance.now() / 1000; },
  tappad: () => {
    ljud.spela('arg'); st8('kund_gick'); forstaKundGick();
    lapp(T(['A customer got tired of queueing and left!', 'En kund tröttnade på kön och gick!']), F.rod0, { nyckel: 'tappad', var: 15000 });
    if (B().dag.tappade >= 3 && !ager('extrakassa') && !S.erbj.extrakassa && !guideAktiv() && S.kunderTot > 40 && farErbj()) { S.erbj.extrakassa = true; spara(); setTimeout(() => erbjud('extrakassa', T(['The queues are long and customers are leaving. A self-checkout scans on its own, forever.', 'Köerna är långa och kunderna går. En självscanningskassa scannar själv, för alltid.'])), 400); }
  },
  tom: (k, d) => { ljud.spela('tom'); st8('hylla_tom'); lapp(T(['The {0} shelf is empty! Tap it to refill.', 'Hyllan med {0} är tom! Tryck på den och fyll på.'], T(AVD[d].namn).toLowerCase()), F.ora0 || F.gul0, { nyckel: 'tom' }); },
  gammalt: (k, d) => { lapp(T(['Old {0}! Tap the shelf to swap in fresh goods.', 'Gammal {0}! Tryck på hyllan och byt till färska varor.'], T(AVD[d].namn).toLowerCase()), F.gul0, { nyckel: 'gml', var: 20000 }); },
  // a4: stamkunden önskar bara en avdelning som spelaren kan bygga nu eller snart (högst en nivå kvar), annars skvaller
  stam: (k) => { const d = nastaAvd(), kan = d && ONSKAN[d] && B().niva + 1 >= AVD[d].niva; const s = Math.random() < 0.35 && kan ? ONSKAN[d] : SKVALLER[Math.floor(Math.random() * SKVALLER.length)]; k.prat = T(s); st8('stamkund'); },
  // s3: rusningen börjar kl. 17 (bandet «Rusning!» hänger i butiken till 18)
  rusning: () => { ljud.spela('dorr'); st8('rusning'); lapp(T(['Rush hour! Twice the customers until 18:00.', 'Rusning! Dubbelt så många kunder till 18:00.']), F.gul0, { nyckel: 'rusning', var: 60000 }); },
  // s2: önskan när stamkunden kommer in, med varan i bubblan
  onskar: (k) => { k.prat = T(ONSKA[k.onska]); k.pratIkon = k.onska; st8('onskan'); },
  fyllt: (d) => { uppdragSteg('fyll', 1); flygLada(d); ljud.spela('fyll', { vol: 0.5 }); },
  dorr: () => ljud.spela('dorr', { vol: 0.5 }),
  // s9: en kund försöker smita. Första gången säger en lapp vad man gör (22 dec: kassorna och larmet stoppar en del
  // själva, och den som trycker själv får bonus)
  smyger: () => { st8('smit_forsok'); if (!S.sett.smit2) { S.sett.smit = S.sett.smit2 = true; spara(); lapp(T(['A customer is sneaking out! The tills and the alarm at the exit stop some. Tap her yourself for a bonus.', 'En kund smiter! Kassorna och larmet vid utgången stoppar en del. Tryck på henne själv så får du bonus.']), F.gul0, { d: 5 }); } else lapp(T(['Someone is sneaking out! Tap her for a bonus.', 'Någon smiter! Tryck på henne för bonus.']), F.gul0, { nyckel: 'smit', var: 8000 }); },
  fangad: (k, summa) => {
    geMynt(summa); flyttext(k.x, k.y - 30, '+' + tal(summa)); skickaMynt(k.x, k.y - 26, summa); ljud.spela('kassa'); st8('smit_fangad');
    sattNiva(geXp(1), k.x, k.y - 26); raknaKund(1);
    lapp(T(['Caught! She blushes and pays {0} coins, with a bonus for spotting her.', 'Fast! Hon rodnar och betalar {0} mynt, med bonus för att du såg henne.'], tal(summa)), F.gul0, { nyckel: 'fangad', var: 3000 });
    snattBock(k);
  },
  larm: (k) => { SIM.larmT = performance.now() / 1000; ljud.spela('varning'); st8('smit_larm'); lapp(T(['Beep! The alarm stopped a customer. She goes to the till.', 'Pip! Larmet stoppade en kund. Hon går till kassan.']), F.gul0, { nyckel: 'larm', var: 6000 }); snattBock(k); },
  // 22 dec: den som står i kassan såg henne gå förbi
  kassaSag: (k) => { ljud.spela('varning', { vol: 0.6 }); st8('smit_kassa'); lapp(T(['The till saw her! She goes back and pays.', 'Kassan såg henne! Hon går tillbaka och betalar.']), F.gul0, { nyckel: 'kassasag', var: 6000 }); snattBock(k); },
  smet: (k, summa) => { ljud.spela('arg'); st8('smit_lyckad'); lapp(T(['A customer slipped out with {0} coins of goods!', 'En kund smet med varor för {0} mynt!'], tal(summa)), F.rod0, { nyckel: 'smet', var: 6000 }); },
  framme: () => {},
  plockat: () => {},
  tomhant: () => forstaKundGick(),
  dagSlut: () => dagSlut(),
  // m9: klockan slog åtta. Står de sista vid en kassa utan kassör säger mätaren (med kassans ikon) att spelaren ska ta
  // betalt (annars betalar de själva efter 4 s, butik.js). Ingen lapp, så att skylten «Stängt» på dörren syns.
  stangt: () => { ljud.spela('dorr', { vol: 0.5 }); st8('stangt'); },
});
const sistaUtanKassor = () => !kassorna()[0] && SIM.kunder.some((k) => k.kassa === 0);
// m7: mätpunkten när den första kunden går utan att ha betalat (tröttnade på kön eller hittade inget i hyllorna)
function forstaKundGick() { if (S.sett.kundGick) return; S.sett.kundGick = true; spara(); st8('forsta_kund_gick'); }
// dagen är slut: kvittot skrivs ut
function dagSlut() {
  const d = B().dag, bonus = Math.round(d.salt * 0.1);
  S.mynt += bonus; spara(true);
  ljud.spela('kassa'); st8('dag_' + Math.min(d.n, 30)); st8('betyg_' + betyg());
  const rekord = d.salt > (B().basta || 0); if (rekord) B().basta = d.salt;
  visa('kvitto', { n: d.n, kunder: d.kunder, varor: d.varor, tappade: d.tappade, salt: d.salt, bonus, rad: rekord && d.n > 1 ? T(['A new record day!', 'Ett nytt rekord!']) : '', sedan: () => {
    Object.assign(B().dag, { n: d.n + 1, salt: 0, kunder: 0, tappade: 0, varor: 0 }); betygNyDag(); spara(true);
    nyDag(); rapportera();
    if (rekord && d.n > 2) happyMoment('rekord', speldagar());
    if (canAsk() && !S.sett.notisFragad) { S.sett.notisFragad = true; spara(); visa('notis'); }
    if (d.salt >= 10000 * butikF() && !ager('dubbla') && !S.erbj.dubbla && farErbj()) { S.erbj.dubbla = true; spara(); setTimeout(() => erbjud('dubbla', T(['What a day! Double Takings would have made it {0} coins.', 'Vilken dag! Med dubbla intäkter hade det blivit {0} mynt.'], tal(d.salt * 2))), 300); }
    setTimeout(erbjudanden, 500); setTimeout(kollaSnatt, 1200);
  } });
}

// ---------- spelaren trycker i butiken ----------
function fyllPa(d, kalla = 'hylla') {
  const n = fyllHylla(d);
  if (n > 0) {
    flygLada(d); ljud.spela('fyll'); uppdragSteg('fyll', 1);
    const p = L.plats[d]; flyttext(p.x + p.w / 2, p.y - 2, `+${n}`, F.gron0);
    if (!S.sett.fyllt) { S.sett.fyllt = true; st8('forsta_fyll'); }
    guideHandelse('fyllt');
    return true;
  }
  if (n === 0) { if (kalla === 'hylla') lapp(T(['This shelf is already full.', 'Hyllan är redan full.']), F.blek, { nyckel: 'full', var: 3000 }); return false; }
  saknas('hylla');
  return false;
}
// fyll alla hyllor som inte är fulla, så långt mynten räcker (Lagret och Medan du var borta)
function fyllAlla() { let n = 0; for (const d of oppnaAvd()) if (fyllKost(d) > 0 && fyllPa(d, 'lager')) n++; if (!n) saknas('hylla'); }
// p2: lappen när mynten inte räcker visar köpet som hjälper: Startkorgen (5 000 mynt) så länge erbjudandet gäller och
// det var mynt till en avdelning, kassa, anställd eller annat bygge som saknades, och Gemfickan när det var hyllorna
// (gem ger Expressleveransen i lagret) eller när Startkorgen inte gäller.
function saknas(vad = 'mynt') {
  ljud.spela('varning'); skakaTangent(senasteYta()); st8('mynt_saknas');
  const start = vad !== 'hylla' && startKvar() > 0 && !ager('startkorg');
  lapp(T(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']), F.gul0, { d: 4, kop: S.sessioner >= 2 && !guideAktiv() ? (start ? 'startkorg' : 'gemficka') : null });
}
const scenH = {
  guideDorrar: () => guideSteg() === 'dorrar',
  // korg- och vagnstationen vid entrén öppnar Bygg → Förbättringar, där Kundvagnar köps
  station: () => { if (!guideAktiv()) visa('bygg', { flik: 1 }); },
  hylla: (d) => fyllPa(d),
  kassa: (i) => {
    const k = kundVidKassa(i);
    if (!k) { if (!SIM.ko[i]?.length) lapp(T(['No one at this till yet.', 'Ingen vid den här kassan än.']), F.blek, { nyckel: 'ingen', var: 6000 }); return; }
    tryckKassa(i);
  },
  vanner: () => visa('vanner'), pokal: () => visa('vanner', { flik: 1 }), lager: () => visa('lager'),
  bygget: (d) => visa('bygget', { avd: d }), gava: () => visa('gava'),
  // s9: byggläget, utbyggnaden och kunderna som smiter
  utbygg: () => { if (!guideAktiv()) visa('utbygg'); },
  betyg: () => { if (guideAktiv()) return; st8('betyg_info'); visa('info', { titel: T(['Shop rating', 'Butikens betyg']), text: T(['Your shop has {0} of 5 stars. Happy customers and hearts raise it. Long queues, empty shelves, old goods and angry customers lower it. More stars bring more customers.', 'Butiken har {0} av 5 stjärnor. Glada kunder och hjärtan drar upp betyget. Långa köer, tomma hyllor, gamla varor och arga kunder drar ner det. Fler stjärnor ger fler kunder.'], betyg()) }); },
  fanga: (k) => { if (fanga(k)) ljud.spela('pip'); },
  valj: (id) => { if (G.bygg) G.bygg.vald = G.bygg.vald === id ? null : id; ljud.spela('tap'); },
  byggFlytta: (x, y, drar) => byggFlytta(x, y, drar),
  klocka: () => visa('info', { titel: T(['Opening hours', 'Öppettider']), text: T(['The shop is open 08:00–20:00. A day takes two and a half minutes. At closing time the till prints the day\'s receipt and a bonus.', 'Butiken har öppet 08:00–20:00. En dag tar två och en halv minut. Vid stängning skriver kassan ut dagens kvitto och en bonus.']) }),
  stand: () => { const k = kampanj(); visa('info', { titel: T(k.namn), text: T(['Customers buy this week\'s treats here for 150%. Sell {0} in a day for a tick in Goals. {1} ticks give {2} gems.', 'Kunderna köper veckans godsaker här för 150 %. Sälj {0} på en dag så får du en bock i Mål. {1} bockar ger {2} gem.'], STAND.perDag, STAND.bockar, STAND.gem) }); },
  kampanj: () => { const k = kampanj(); visa('info', { titel: T(k.namn), text: avdOppen(k.avd) ? T(['This week {0} sells for 150% and more customers want it.', 'Den här veckan säljs {0} för 150 % och fler kunder vill ha det.'], T(AVD[k.avd].namn)) : T(['This week is {0}, but you have no {1} yet. Build it to join in!', 'Den här veckan är det {0}, men du har ingen {1} än. Bygg den och var med!'], T(k.namn), T(AVD[k.avd].namn)) }); },
};

// ---------- s9: att ställa ut, flytta och ta bort saker i butiken ----------
// G.bygg = { lage: 'stall', id, c, r, ok, kost, mynt } medan en sak ställs ut (eller flyttas: flytt = true), eller
// { lage: 'flytta', vald } när spelaren väljer vad som ska flyttas. Simuleringen går som vanligt under tiden.
function sakNamn(id) {
  const t = sakTyp(id), a = sakArg(id);
  if (t === 'avd') return T(AVD[a].namn);
  if (t === 'kassa') return a === '3' ? T(KOP.extrakassa.namn) : T(['Till {0}', 'Kassa {0}'], +a + 1);
  if (t === 'station') return T(['Basket stand', 'Korgstation']);
  if (t === 'dekor') return T(DEKOR[a].namn);
  if (t === 'dorr') return a === 'in' ? T(['Entrance', 'Ingång']) : T(['Exit', 'Utgång']);
  return T(['This week\'s stall', 'Veckans stånd']);
}
// vad saken kostar att ställa ut: 0 = den finns redan (förrådet eller en flytt), null = går inte att köpa än
function sakKost(id) {
  if (agerSak(id)) return 0;
  const t = sakTyp(id), a = sakArg(id);
  if (t === 'avd') return avdKost(a);
  if (t === 'kassa') return +a === B().kassor && kanKopaKassa() ? kassaKost(+a) : null;
  if (t === 'station') return stationKost();
  if (t === 'dekor') return DEKOR[a] ? dekorKost(a).mynt : 0;   // r2-s2: gem-inredningen kostar gem (G.bygg.gem)
  return null;
}
function startStall(id) {
  // 22 dec: ingången och utgången flyttas längs nedersta raden
  if (sakTyp(id) === 'dorr') {
    if (oppen()) stang();
    G.bygg = { lage: 'stall', id, c: dorrar()[sakArg(id)], r: ytaRekt().r1, kost: 0, gem: 0, flytt: true, ok: 'ok' };
    ljud.spela('tap'); guideHandelse('stall_start_' + id); return;
  }
  const kost = sakKost(id);
  if (kost == null) return;
  if (sakTyp(id) === 'avd' && !agerSak(id)) {
    const d = sakArg(id);
    if (B().niva < AVD[d].niva) { lapp(T(['Needs shop level {0}.', 'Kräver butiksnivå {0}.'], AVD[d].niva), F.gul0); return; }
    if (B().bygge) { lapp(T(['The builders are busy with another department.', 'Byggarna håller på med en annan avdelning.']), F.gul0); return; }
  }
  // r2-s2: inredningen kräver sin nivå, och de dyra kostar gem
  const gem = sakTyp(id) === 'dekor' && !agerSak(id) ? DEKOR[sakArg(id)].gem || 0 : 0;
  if (sakTyp(id) === 'dekor' && !agerSak(id) && B().niva < DEKOR[sakArg(id)].niva) { lapp(T(['Needs shop level {0}.', 'Kräver butiksnivå {0}.'], DEKOR[sakArg(id)].niva), F.gul0); return; }
  if (gem > S.gem) { visa('kop', { plats: 'gem' }); return; }
  if (kost > S.mynt) { saknas(); return; }
  const p = staller(id) || hittaPlats(id) || { c: ytaRekt().c0, r: ytaRekt().r0 };
  if (!staller(id) && !hittaPlats(id)) lapp(T(['The shop is full. Expand it to make room!', 'Butiken är full. Bygg ut den så får det plats!']), F.gul0, { d: 4 });
  if (oppen()) stang();
  G.bygg = { lage: 'stall', id, c: p.c, r: p.r, kost, gem, flytt: !!staller(id) };
  G.bygg.ok = kanStalla(id, p.c, p.r);
  ljud.spela('tap'); guideHandelse('stall_start_' + id);
}
// drar = fingret är fortfarande nere (r2-u4): saken följer med, och ljudet hörs bara när den byter ruta.
// Ett släpp är ett tryck på golvet, och guiden går då vidare till «Ställ ut» (r2-m1).
function byggFlytta(x, y, drar = false) {
  const g = G.bygg; if (!g || g.lage !== 'stall') return;
  if (sakTyp(g.id) === 'dorr') {
    const R0 = ytaRekt(), c = Math.max(R0.c0, Math.min(R0.c1, rutaVid(x, y).c)), ny = c !== g.c;
    g.c = c; if (ny || !drar) { g.ok = kanStallaDorr(sakArg(g.id), c); ljud.spela(g.ok === 'ok' ? 'tap' : 'varning', { vol: 0.4 }); }
    if (!drar) { g.rord = true; guideHandelse('golv'); }
    return;
  }
  const sk = SAKER[sakTyp(g.id)], R0 = ytaRekt(), p = rutaVid(x - (sk.w - 1) * 8, y + 6 - (sk.h - 1) * 8);
  const c = Math.max(R0.c0, Math.min(R0.c1 - sk.w + 1, p.c)), r = Math.max(R0.r0, Math.min(R0.r1 - sk.h + 1, p.r)), ny = c !== g.c || r !== g.r;
  g.c = c; g.r = r;
  if (ny || !drar) g.ok = kanStalla(g.id, g.c, g.r);
  if (ny || !drar) ljud.spela(g.ok === 'ok' ? 'tap' : 'varning', { vol: 0.4 });
  if (!drar) { g.rord = true; guideHandelse('golv'); }
}
const VARFOR = { utanfor: ['Outside the shop.', 'Utanför butiken.'], upptaget: ['Something is in the way.', 'Något står i vägen.'], vag: ['It would block the way for the customers.', 'Den stänger vägen för kunderna.'] };
function byggBekrafta() {
  const g = G.bygg; if (!g || g.lage !== 'stall') return;
  if (sakTyp(g.id) === 'dorr') {
    g.ok = kanStallaDorr(sakArg(g.id), g.c);
    if (g.ok !== 'ok') { ljud.spela('varning'); skakaTangent('bygg_ok'); lapp(T(VARFOR[g.ok]), F.gul0, { d: 3 }); return; }
    flyttaDorr(sakArg(g.id), g.c); ordna(); omdirigera(); G.bygg = null;
    ljud.spela('bygg'); st8('flyttat_dorr_' + sakArg(g.id)); guideHandelse('stallt_' + g.id);
    return;
  }
  g.ok = kanStalla(g.id, g.c, g.r);
  if (g.ok !== 'ok') { ljud.spela('varning'); skakaTangent('bygg_ok'); lapp(T(VARFOR[g.ok]), F.gul0, { d: 3 }); return; }
  const id = g.id, t = sakTyp(id), a = sakArg(id), ny = !agerSak(id);
  if (ny) {
    if (t === 'avd') { if (!kanBygga(a)) { saknas(); return; } byggAvd(a); st8('bygg_' + a); }
    else if (t === 'kassa') { if (!byggKassa()) { saknas(); return; } st8('kassa_' + B().kassor); }
    else if (t === 'station') { if (!kopStation()) { saknas(); return; } st8('station'); }
    else if (t === 'dekor') { if (!kopDekor(a)) { if (g.gem && S.gem < g.gem) visa('kop', { plats: 'gem' }); else saknas(); return; } st8('dekor_' + a); }
  }
  stallUt(id, g.c, g.r); ordna(); omdirigera();
  G.bygg = null;
  ljud.spela('bygg'); st8(ny ? 'stallt_' + t : 'flyttat_' + t);
  // r2-a4: saken faller ner en ruta och studsar; dammet kommer när den landar
  const nuS = performance.now() / 1000; startFall(id, nuS);
  G.damm = { t0: nuS + FALL_SEK, x: L.saker.find((o) => o.id === id)?.x ?? 0, y: L.saker.find((o) => o.id === id)?.bot ?? 0 };
  if (ny && g.kost) flyttext(G.damm.x + 16, G.damm.y - 26, '-' + tal(g.kost), F.gul0);
  if (t === 'avd' && ny && avdOppen(a)) klarAvd(a);
  else if (t === 'avd' && ny) lapp(T(['The builders start on the {0}. Ready in {1}.', 'Byggarna börjar på {0}. Klar om {1}.'], T(AVD[a].namn).toLowerCase(), langTid(byggKvar())), F.gul0);
  if (t === 'kassa' && ny && +a > 0 && +a < 3) lapp(T(['Till {0} is built! Hire a cashier to open it.', 'Kassa {0} är byggd! Anställ en kassör så öppnar den.'], +a + 1), F.gul0);
  if (t === 'station' && ny) lapp(T(['Customers take a basket and buy more!', 'Kunderna tar en korg och köper mer!']), F.gul0);
  if (t === 'dekor' && ny) lapp(T(DEKOR[a].text), F.gul0, { d: 4 });
  if (ny && g.gem) flyttext(G.damm.x + 8, G.damm.y - 26, '-' + g.gem, F.bla0);
  guideHandelse('stallt_' + id);
  if (t === 'avd') setTimeout(kollaGrannar, 900);
  if (t === 'avd' && ny && byggKvar() > 3600 && !S.erbj.gemsack && farErbj()) { S.erbj.gemsack = true; spara(); setTimeout(() => erbjud('gemsack', T(['The builders need {0}. Gems finish it right away.', 'Byggarna behöver {0}. Med gem blir det klart direkt.'], langTid(byggKvar()))), 500); }
}
function byggTaBort(id) {
  if (id === 'kassa:0') { lapp(T(['The shop needs its first till. You can move it.', 'Butiken behöver sin första kassa. Du kan flytta den.']), F.gul0); return; }
  if (sakTyp(id) === 'avd' && B().bygge?.avd === sakArg(id)) { lapp(T(['The builders are working here. You can move it.', 'Byggarna jobbar här. Du kan flytta den.']), F.gul0); return; }
  taBort(id); ordna(); omdirigera(); ljud.spela('stang'); st8('borttaget_' + sakTyp(id));
  G.bygg.vald = null;
  lapp(T(['{0} is in the store room. Place it again under Build.', '{0} står i förrådet. Ställ ut den igen under Bygg.'], sakNamn(id)), F.gul0, { d: 3.5 });
}
// listen längst ner i byggläget (i stället för mätaren och knappraden)
function ritaByggList(t, y) {
  const g = G.bygg, h = Y.h - y;
  fyll(0, y, Y.b, h, F.mork); fyll(0, y, Y.b, 2, F.brun2);
  const bw = Math.floor((Y.b - 12) / 3);
  if (g.lage === 'flytta') {
    const s = g.vald ? sakNamn(g.vald) : T(['Tap what you want to move.', 'Tryck på det du vill flytta.']);
    skriv(kapa(s, Y.b - 12), Y.b / 2, y + 6, { mitt: true, f: F.blek });
    if (g.vald) {
      tangent('flytta_flytta', 4, y + 18, bw, 22, T(['Move', 'Flytta']), () => startStall(g.vald), { farg: 'gul' });
      if (sakTyp(g.vald) !== 'dorr') tangent('flytta_bort', 8 + bw, y + 18, bw, 22, T(['Remove', 'Ta bort']), () => byggTaBort(g.vald), { farg: 'rod' });
    }
    // r2-s4: Ordna åt mig (Ångra efteråt) och de sparade uppläggen
    if (!g.vald && !guideAktiv()) {
      if (g.fore) tangent('flytta_angra', 4, y + 18, bw, 22, T(['Undo', 'Ångra']), () => { tillbaka(g.fore); g.fore = null; ordna(); omdirigera(); ljud.spela('bygg'); st8('ordna_angra'); }, { farg: 'gradde' });
      else tangent('flytta_ordna', 4, y + 18, bw, 22, T(['Tidy up', 'Ordna']), () => ordnaKnapp(), { farg: 'gul' });
      tangent('flytta_upplagg', 8 + bw, y + 18, bw, 22, T(['Layouts', 'Upplägg']), () => visa('upplagg'), { farg: 'gradde' });
    }
    tangent('flytta_klar', Y.b - 4 - bw, y + 18, bw, 22, T(['Done', 'Klar']), () => { G.bygg = null; }, { farg: 'gron' });
    return;
  }
  const kost = g.gem ? `${sakNamn(g.id)} · ${g.gem}` : g.kost ? `${sakNamn(g.id)} · ${tal(g.kost)}` : `${sakNamn(g.id)} · ${T(['Free', 'Gratis'])}`;
  skriv(kapa(kost, Y.b - 12), Y.b / 2, y + 5, { mitt: true, f: F.blek });
  skriv(kapa(g.ok === 'ok' ? T(['Tap the floor to move it.', 'Tryck på golvet för att flytta.']) : T(VARFOR[g.ok]), Y.b - 12), Y.b / 2, y + 15, { mitt: true, f: g.ok === 'ok' ? F.gron0 : F.rod0 });
  if (!guideAktiv()) tangent('bygg_avbryt', 4, y + 26, bw, 22, T(['Cancel', 'Avbryt']), () => { G.bygg = null; ljud.spela('stang'); }, { farg: 'gradde' });
  tangent('bygg_ok', Y.b - 8 - 2 * bw, y + 26, 2 * bw + 4, 22, T(['Place', 'Ställ ut']), () => byggBekrafta(), { farg: g.ok === 'ok' && !(guideAktiv() && !g.rord) ? 'gron' : 'gradde', ikon: g.gem ? R.ikon('gem') : g.kost ? R.ikon('mynt') : null });
}
// r2-s4: Ordna åt mig ställer upp allt som står i butiken snyggt; det gamla upplägget finns kvar för Ångra
function ordnaKnapp() {
  const fore = ordnaAt();
  if (!fore) { ljud.spela('varning'); lapp(T(['Everything would not fit. The shop is as before.', 'Allt fick inte plats. Butiken är som förut.']), F.gul0, { d: 3 }); return; }
  ordna(); omdirigera(); ljud.spela('bygg'); st8('ordna');
  if (G.bygg) G.bygg.fore = fore;
  lapp(T(['All tidied up! Undo brings back your own layout.', 'Nu är det ordnat! Ångra ger tillbaka ditt eget upplägg.']), F.gul0, { d: 3.5 });
  setTimeout(kollaGrannar, 900);
}
window.__ordna = { ordna: () => ordnaKnapp(), spara: (i) => sparaUpplagg(i), anvand: (i) => anvandUpplagg(i) };
window.__granne = { par: () => grannPar(), pris: (d) => varaPris(d) };
window.__betyg = () => betyg();
window.__byggut = { xpF: () => xpF() };
window.__snatt = { aktiv: () => snattAktiv(), larm: () => forbKost('larm') };
window.__bygg = { start: startStall, flytta: (x, y) => byggFlytta(x, y), ok: () => byggBekrafta(), G: () => G.bygg, plats: (id) => hittaPlats(id) };

// ---------- erbjudanden (G2 Startkorgen och köpen där spelaren möter dem) ----------
// 23 dec: Startkorgen lyfts fram de första START_H timmarna. Den går att köpa till samma pris även sedan, så spelet säger
// inte längre att erbjudandet tar slut. Högst ett erbjudande visas av sig självt per spelpass (ett nytt pass börjar när
// spelaren har varit borta i en halvtimme); det som inte får plats väntar till nästa pass.
const START_H = 72, NYTT_PASS = 30 * 60e3;
let erbjVisat = false;
const farErbj = () => { if (erbjVisat) return false; erbjVisat = true; return true; };
const startKvar = () => (S.erbj.start ? Math.max(0, S.erbj.start + START_H * 3600e3 - Date.now()) : 0);
function erbjud(k, skal, o = {}) { if (ager(k)) return; st8('erbjudande_visat'); st8('erbj_' + k); visa('erbj', { k, skal, ...o }); }
// p3: när «Medan du var borta» stängs visas Startkorgen igen de första 72 timmarna om den inte har visats i dag
// (spelaren som kommer tillbaka har ofta mynt att spendera). Står en annan ruta på tur
// (dagens leverans, välkommen tillbaka) ställer sig erbjudandet i kön efter den.
function startkorgIgen() {
  if (guideAktiv() || ager('startkorg') || !startKvar() || !S.erbj.startSedd || S.erbj.startDag === idag() || !farErbj()) return false;
  S.erbj.startDag = idag(); spara();
  erbjud('startkorg', T(['A good start for new shopkeepers!', 'En bra start för nya butiksägare!']));
  return true;
}
function erbjudanden() {
  if (oppen() || guideAktiv()) return;
  const sess = S.ab === 'b' ? 2 : 3;
  if (!ager('startkorg') && !S.erbj.start && avdOppen('brod') && S.sessioner >= sess) { S.erbj.start = Date.now(); spara(); }
  if (startKvar() && !S.erbj.startSedd && !ager('startkorg') && farErbj()) { S.erbj.startSedd = true; S.erbj.startDag = idag(); spara(); erbjud('startkorg', T(['A good start for new shopkeepers!', 'En bra start för nya butiksägare!'])); return; }
  if (nastaAvd() === 'kaffe' && B().niva >= 11 && !ager('chef') && !S.erbj.chef && farErbj()) { S.erbj.chef = true; spara(); erbjud('chef', T(['Bertil dreams of a coffee bar. The Store Manager Pack opens it right away.', 'Bertil drömmer om en kaffebar. Butikschefspaketet öppnar den direkt.'])); }
}

// ---------- köpen ----------
// plats: varifrån köpet gjordes när det inte är Köp-rutan eller ett erbjudande (folk, bygget, lapp); annars tar
// statistiken platsen från senaste butik_oppnad (p1)
async function kop(k, plats) {
  if (ager(k)) return;
  st8('kop_tryck_' + k);
  const r = await buy(k, plats);
  if (r === 'ok') { st8(`kop:${k}:d${speldagar()}`); kopt(k); }
  // dagens kvitto och borta-rutan får inte ersättas (kvittot startar nästa dag när det stängs), så där blir det en lapp
  else if (r === 'web' && (D.namn === 'kvitto' || D.namn === 'borta')) lapp(T(['Purchases are made in the app.', 'Köpen görs i appen.']));
  else if (r === 'web') visa('info', { titel: T(['In the app', 'I appen']), text: T(['Purchases are made in the iPhone and iPad app.', 'Köpen görs i appen på iPhone och iPad.']), ersatt: true });
  else if (r === 'pending') lapp(T(['Waiting for approval…', 'Väntar på godkännande …']));
  else if (r === 'error') lapp(T(['The purchase did not go through.', 'Köpet gick inte igenom.']), F.rod0);
}
function kopt(k) {
  ljud.spela('kassa');
  // s9: självscanningen och kaffebaren (Butikschefspaketet) ställs ut direkt om det finns plats, annars i förrådet
  for (const id of ['kassa:3', 'avd:kaffe']) if (agerSak(id) && !staller(id)) { const p = hittaPlats(id); if (p) { stallUt(id, p.c, p.r); ordna(); omdirigera(); } }
  if (D.namn === 'erbj' || D.namn === 'kop') stang();
  musikNu();
  // p5: Vinterpaketet sätter på snögolvet och frostväggarna direkt, så tacket säger var man byter tillbaka
  const text = k === 'vinter' ? T(['Your shop is dressed for winter! Change it any time in Build → Decor.', 'Butiken är klädd för vintern! Byt när du vill i Bygg → Utseende.']) : T(['{0} is yours. Plumbrook thanks you!', '{0} är din. Plumbrook tackar!'], T(KOP[k].namn));
  visa('belon', { titel: T(['Thank you!', 'Tack!']), ikon: k === 'vinter' ? 'kyl' : 'gem', text });
}

// ---------- kvittonas knappar ----------
kvittoHandelser({
  ljud: (n) => ljud.spela(n),
  // r2-p1: ett fel i en ruta skickas med text och var i koden (rutan stängs, så det når inte window.onerror)
  rutaFel: (n, e) => { try { window.stats8?.h('ruta_fel_' + n, { text: String(e?.message || e || '').slice(0, 80), plats: ((e?.stack || '').split('\n')[1] || '').trim().slice(-60) }); } catch { /* ingen statistik */ } },
  visad: (namn) => {
    st8('ruta_' + namn); guideHandelse('ruta_' + namn);
    // p1: butik_oppnad med varifrån (mynt, gem, nav, meny, lager, bygget) och erbjudandena som egna platser
    if (namn === 'kop') butikVisad(D.data?.plats || 'okand');
    if (namn === 'erbj') butikVisad('erbjudande_' + D.data?.k);
    if (namn === 'vanner') { hamtaVanner(); G.topp = null; rapportera(true); vanner.topp(idag()).then((t) => { G.topp = t || { topp: [] }; }).catch(() => { G.topp = { topp: [] }; }); }
    if (namn === 'fler') hamtaFler();
  },
  stangd: (namn) => {
    if (namn === 'borta') { setTimeout(() => { if (!startkorgIgen()) erbjudanden(); }, 250); return; }
    if (['kop', 'bygg', 'folk', 'mal', 'lager'].includes(namn)) setTimeout(erbjudanden, 60);
  },
  fyll: (d) => fyllPa(d, 'lager'),
  fyllAlla: () => fyllAlla(),
  // m15: «Hämta och fyll alla hyllor» i Medan du var borta (mynten är redan räknade i bortaRakna)
  bortaFyll: () => { st8('borta_fyll'); stang(); fyllAlla(); },
  snabb: () => { if (S.gem < GEM_SNABB) { b8('valutaSlut'); visa('kop', { ersatt: true, plats: 'lager' }); return; } S.gem -= GEM_SNABB; for (const d of oppnaAvd()) if (fyllHylla(d, true) > 0) flygLada(d); ljud.spela('fyll'); st8('gem_snabb'); spara(true); stang(); },
  skylt: () => { if (S.gem < GEM_SKYLT) { b8('valutaSlut'); visa('kop', { ersatt: true, plats: 'lager' }); return; } S.gem -= GEM_SKYLT; S.skylt = Date.now() + SKYLT_SEK * 1000; spara(true); ljud.spela('hurra'); st8('gem_skylt'); stang(); lapp(T(['Sale sign is up: twice as many customers!', 'Reaskylten sitter uppe: dubbelt så många kunder!']), F.gul0); },
  // s9: kassor, avdelningar och allt annat ställs ut i butiken (byggläget)
  byggKassa: () => startStall('kassa:' + B().kassor),
  stall: (id) => startStall(id),
  flytta: () => { stang(); G.bygg = { lage: 'flytta', vald: null }; st8('flytta'); },
  // 22 dec: Flytta direkt från Bygg-listan (ingången, utgången och kassorna)
  flyttaSak: (id) => { stang(); startStall(id); st8('flytta_' + id.replace(':', '_')); },
  byggUt: () => {
    // r2-a1: de gamla måtten sparas så att väggarna kan glida ut från dem
    const fran = L.R ? { sx: L.sx, sw: L.sw, wy: L.wy, R: L.R } : null;
    if (!byggUt()) { const n = nastaYta(); if (n && B().niva < n.niva) lapp(T(['Needs shop level {0}.', 'Kräver butiksnivå {0}.'], n.niva), F.gul0); else saknas(); return; }
    stang(); ordna(); omdirigera(); ljud.spela('hurra'); st8('utbygg_' + B().yta);
    if (fran) startUtbygg(fran, performance.now() / 1000);
    const y = YTOR[B().yta]; lapp(T(['The shop is bigger: {0} × {1} squares!', 'Butiken är större: {0} × {1} rutor!'], y.k, y.r), F.gul0, { d: 3.5 });
  },
  anstall: (n) => { if (anstall(n)) { ljud.spela('hurra'); st8('anstalld_' + n); lapp(T(['{0} is hired!', '{0} är anställd!'], FOLK[n].namn), F.gul0); } else saknas(); },
  trana: (n) => { if (trana(n)) { ljud.spela('niva'); st8('tranad_' + n); lapp(T(['{0} got faster!', '{0} blev snabbare!'], FOLK[n].namn), F.gul0); } else saknas(); },
  bygg: (d) => startStall('avd:' + d),
  byggNu: (gem) => { if (byggNu(gem)) { st8(gem ? 'gem_bygg' : 'gem_bygg_gratis'); stang(); } else { b8('valutaSlut'); visa('kop', { ersatt: true, plats: 'bygget' }); } },
  forb: (k) => { if (kopForb(k)) { ljud.spela('bygg'); st8(`forb_${k}_${B().forb[k]}`); lapp(T(['{0} improved!', '{0} förbättrad!'], T(FORB[k].namn)), F.gul0); } else saknas(); },
  bytButik: (i) => { if (bytButik(i)) { tomButik(); R.rensa(); ordna(); G.bygg = null; stang(); musikNu(); lapp(T(BUTIKER[i].namn), F.gul0); } },
  nyButik: () => {
    const del = nastaDel(), har = AVD_ORDNING.filter((d) => B().avd[d]).length;
    if (del && S.butik === S.b.length - 1 && har < del.avd) { lapp(T(['Prices ×{0}. The {1} needs {2} departments here.', 'Priser ×{0}. {1} kräver {2} avdelningar här.'], nastaButik().f, T(del.namn), del.avd), F.gul0, { d: 4 }); return; }
    const r = oppnaButik();
    if (!r) { saknas(); return; }
    // en del av nästa butik är betald (ritningen, tomten eller byggnaden): nyfikna kunder kommer tills butiken öppnar
    if (r === 'del') { ljud.spela('hurra'); st8(`butik_${S.b.length}_del_${S.nyDel}`); lapp(T(['{0}: done! Curious customers come: +10%.', '{0}: klart! Nyfikna kunder kommer: +10 %.'], T(del.namn)), F.gul0, { d: 4 }); return; }
    tomButik(); R.rensa(); ordna(); G.bygg = null; stang(); musikNu(); ljud.spela('hurra'); st8('butik_' + S.butik);
    visa('belon', { titel: T(['Welcome to {0}!', 'Välkommen till {0}!'], T(BUTIKER[S.butik].del)), ikon: 'hem', text: T(['{0} opens its doors. Prices here are ×{1}, and your old shop keeps earning money for you.', '{0} öppnar sina dörrar. Priserna här är ×{1}, och din gamla butik fortsätter tjäna pengar åt dig.'], T(BUTIKER[S.butik].namn), BUTIKER[S.butik].f), sedan: () => happyMoment('butik', speldagar()) });
  },
  hamtaUppdrag: (i) => { const u = hamtaUppdrag(i); if (u) { ljud.spela('gava'); st8('uppdrag'); lapp(T(['{0} says thanks! +{1} gems', '{0} tackar! +{1} gem'], STAM[u.stam].namn, u.gem), F.gul0); skickaMynt(Y.b / 2, Y.h / 2, u.mynt); } },
  oppnaBygg: () => visa('bygg', { flik: 0 }),
  // s4: Bygg → Utseende. Det man redan har väljs direkt; annars köps det för mynt eller gem och väljs.
  utse: (del, id) => {
    if (utseAger(del, id)) { utseVal(del, id); ljud.spela('fyll', { vol: 0.5 }); st8(`utse_val_${del}`); return; }
    const r = utseKop(del, id);
    if (r === 'ok') { ljud.spela('hurra'); st8(`utse_${del}_${id}`); lapp(T(['{0} is yours! It shows in every shop.', '{0} är ditt! Det syns i alla butiker.'], T(utseStil(del, id).namn)), F.gul0); }
    else if (r === 'mynt') saknas();
    else if (r === 'gem') visa('kop', { ersatt: true, plats: 'utseende' });
    else if (r === 'kop') kop(utseStil(del, id).kop, 'utseende');
  },
  // s6: spelaren valde i händelsen. Kostar valet mynt dras de först; sedan kommer följden och en lapp som säger vad den gav.
  handelse: (i) => {
    const d = D.data, v = HANDELSER[d.id]?.val[i]; if (!v) return;
    const kost = d.kost[i] || 0;
    if (kost > S.mynt) { saknas(); return; }
    S.mynt -= kost; stang();
    const g = v.gor, namn = d.stam >= 0 ? STAM[d.stam].namn : d.avd ? (SPRAK === 'de' ? T(AVD[d.avd].namn) : T(AVD[d.avd].namn).toLowerCase()) : '', mx = Y.b / 2, my = Y.h / 2;
    st8(`handelse_${d.id}_${i}`);
    if (g.talamod) for (const k of SIM.kunder) if (k.talamod < 9000) { k.talamod += g.talamod; if (k.bubbla?.typ !== 'arg' && Math.random() < 0.5) k.bubbla = { typ: 'hjarta', t: 0 }; }
    if (g.gem) { S.gem += g.gem; skickaMynt(mx, my, g.gem, { gem: true, n: g.gem }); }
    if (g.mynt) { S.mynt += d.mynt; skickaMynt(mx, my, d.mynt); }
    if (g.kunder) S.skylt = Math.max(S.skylt, Date.now()) + g.kunder * 1000;
    if (g.fyllAlla) for (const a of oppnaAvd()) if (fyllHylla(a, true) > 0) flygLada(a);
    if (g.fyllEn && d.avd && fyllHylla(d.avd, true) > 0) flygLada(d.avd);
    // stamkunden kommer in glad (ett hjärta över huvudet) och gemen flyger från dörren
    if (g.glad) {
      S.gem += g.glad;
      const k = dagOppen() ? nyKund({ stam: d.stam, onska: false }) : null;
      if (k) { k.pratat = true; k.bubbla = { typ: 'hjarta', t: 0 }; }
      skickaMynt(k ? k.x : mx, k ? k.y - 26 : my, g.glad, { gem: true, n: g.glad });
    }
    spara(true);
    ljud.spela(g.gem || g.glad || g.mynt ? 'hurra' : g.fyllAlla || g.fyllEn ? 'fyll' : 'gava');
    const svar = v.svar ? T(v.svar, namn, tal(d.mynt)) : g.glad === 1 ? T(['{0} says thanks! +1 gem', '{0} tackar! +1 gem'], namn) : T(['{0} says thanks! +{1} gems', '{0} tackar! +{1} gem'], namn, g.glad);
    lapp(svar, F.gul0, { d: 3.5 });
  },
  hamtaSnatt: () => { const g = hamtaSnatt(); if (g) { ljud.spela('gava'); st8('snatt_kort'); lapp(T(['The shoplifter card is full! +{0} gems', 'Snattarkortet är fullt! +{0} gem'], g), F.gul0); skickaMynt(Y.b / 2, Y.h / 2, g, { gem: true, n: 5 }); } },
  hamtaStand: () => { const g = hamtaStand(); if (g) { ljud.spela('gava'); st8('stand_kort'); lapp(T(['The stall card is full! +{0} gems', 'Ståndets kort är fullt! +{0} gem'], g), F.gul0); skickaMynt(Y.b / 2, Y.h / 2, g, { gem: true, n: 5 }); } },
  // a7: lådan packas upp i butiken: den landar, skakar, locket flyger av och mynten och gemen flyger till räknarna
  // (fest.js). Mynten och gemen är redan sparade, men räknarna visar dem först när de har flugit fram.
  taGava: () => {
    const g = hamtaGava(); if (!g) return;
    ljud.spela('fyll'); st8('gava'); stang();
    G.iLuften += g.mynt; G.gemLuften += g.gem;
    G.lada = { t0: performance.now() / 1000, x: Math.round(Y.b / 2), y: Math.round(Y.ovan + HUD_H + (Y.h - Y.ovan - HUD_H) * 0.4), titel: T(['Day {0} delivery!', 'Leverans dag {0}!'], g.dag), g, oppnad: false, dimTop: Y.ovan + HUD_H };
  },
  musik: () => ljud.vaxlaMusik(), ljudAv: () => ljud.vaxlaLjud(),
  notisPa: () => notisOn(), notiser: () => setNotis(!notisOn()),
  sprak: (k) => valjSprak(k),
  upplaggSpara: (i) => { sparaUpplagg(i); st8('upplagg_spara'); ljud.spela('bygg'); lapp(T(['Layout {0} saved.', 'Upplägg {0} är sparat.'], i + 1), F.gron0, { d: 2.5 }); },
  upplaggAnvand: (i) => {
    const fore = lay().map((s) => ({ ...s }));
    if (!anvandUpplagg(i)) { ljud.spela('varning'); lapp(T(['Everything would not fit. The shop is as before.', 'Allt fick inte plats. Butiken är som förut.']), F.gul0, { d: 3 }); return; }
    stang(); ordna(); omdirigera(); ljud.spela('bygg'); st8('upplagg_anvand');
    if (G.bygg) G.bygg.fore = fore;
    lapp(T(['Layout {0} is set up. Undo brings back the one before.', 'Upplägg {0} är uppställt. Ångra ger tillbaka det förra.'], i + 1), F.gul0, { d: 3.5 });
    setTimeout(kollaGrannar, 900);
  },
  guide: () => { st8('guide_omstart'); stang(); G.bygg = null; guideStart(1); },
  betyg: () => { st8('betyg_lank'); oppnaUrl(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`); },
  lank: (k) => oppnaUrl(WEB + (k === 'privacy' ? 'privacy.html' : 'support.html')),
  nollstall: async () => { const r = await vanner.nollstall(); lapp(r.ok ? T(['Friend code erased. You have a new one.', 'Kompiskoden är raderad. Du har fått en ny.']) : T(['No connection right now.', 'Inget nät just nu.'])); if (r.ok) G.vanLista = []; },
  versionsrad: () => G.info || `${NAMN} ${VERSION}`,
  aterstall: async () => { const n = await restore(false); if (n === 'web') lapp(T(['Purchases are made in the app.', 'Köpen görs i appen.'])); else if (n === 'error') lapp(T(['Could not reach the App Store.', 'Kunde inte nå App Store.']), F.rod0); else lapp(n ? T(['{0} purchases restored.', '{0} köp återställda.'], n) : T(['No purchases to restore.', 'Inga köp att återställa.'])); },
  minKod: () => vanner.kod(),
  bjudIn: () => { const k = vanner.kod(); if (k) { st8('bjud_in'); bjudIn(k); } else lapp(T(['No connection right now.', 'Inget nät just nu.'])); },
  vanLista: () => G.vanLista,
  besok: (v) => {
    st8('besok');
    visa('besok', { kod: v.kod, namn: v.namn, laddar: true, ersatt: true, sedan: () => visa('vanner') });
    vanner.besok(v.kod).then((j) => { if (D.namn === 'besok' && D.data.kod === v.kod) Object.assign(D.data, j ? { ...j, laddar: false } : { fel: true, laddar: false }); }).catch(() => {});
  },
  hjarta: async (kod) => {
    const d = D.data; if (d.skickar) return; d.skickar = true;
    const j = await vanner.hjarta(kod); d.skickar = false;
    if (j?.ok) { S.gem += 1; spara(true); d.hjarta = true; d.kvar = false; ljud.spela('belon'); st8('hjarta_gav'); lapp(T(['You gave {0} a heart! +1 gem for you both.', 'Du gav {0} ett hjärta! +1 gem till er båda.'], d.namn || '?'), F.rod0, { d: 3.5 }); }
    else if (j?.fel === 'idag') { d.kvar = false; lapp(T(['You have given today\'s heart. Come back tomorrow!', 'Du har gett dagens hjärta. Kom tillbaka i morgon!']), F.gul0); }
    else lapp(T(['No connection right now.', 'Inget nät just nu.']), F.rod0);
  },
  veckoTopp: () => veckoTopp(),
  laggTill: async (kod) => { const r = await vanner.laggTill(kod); if (r?.ok) { G.vanLista = r.vanner || G.vanLista; G.vanData = vanner.cachad(); lapp(T(['Friend added!', 'Kompis tillagd!']), F.gul0); st8('van_tillagd'); } else lapp({ kod: T(['No player has that code.', 'Ingen spelare har den koden.']), egen: T(['That is your own code.', 'Det är din egen kod.']), full: T(['Your friend list is full.', 'Kompislistan är full.']) }[r?.fel] || T(['No connection right now.', 'Inget nät just nu.']), F.rod0); },
  topp: () => G.topp,
  flerLista: () => G.fler, oppnaApp: (a) => { st8('fler_spel_tryck'); oppnaUrl(a.url); },
  notisJa: () => askOnce(), notisNej: () => declineAsk(),
  pris: (k) => priceText(k), kr: (gem) => pengar(gem), kop, startKvar,
});
// en ny avdelning öppnar. a5: först avtäckningen i butiken (avspärrningen faller, damm och glitter, varorna ställs
// fram, scen.js), och först när den är klar efter 1,25 s kommer rutan «… har öppnat!»
const AVTACK_SEK = 1.25;
// r2-s1: första gången ett par blir grannar säger en lapp vad det ger
// r2-s6: Snattarveckan. Varje fångad smitare under veckan blir en bock på kortet i Mål (5 bockar = 10 gem).
function snattBock(k) {
  if (!snattAktiv()) return;
  const n = snattFangad(); if (!n) return;
  flyttext(k.x, k.y - 40, `${n}/${SNATT.bockar}`, F.gron0); st8('snatt_bock_' + n);
  if (n === SNATT.bockar) { ljud.spela('hurra'); lapp(T(['The shoplifter card is full! Collect {0} gems in Goals.', 'Snattarkortet är fullt! Hämta {0} gem i Mål.'], SNATT.gem), F.gron0, { d: 4 }); }
}
// en gång i veckan, första gången spelet öppnas under Snattarveckan
function kollaSnatt() {
  if (kollaByggut()) return;
  if (!snattAktiv() || S.sett.snattV === veckaNu() || oppen() || guideAktiv()) return;
  S.sett.snattV = veckaNu(); spara(); st8('snatt_vecka');
  visa('belon', { titel: T(['Shoplifter Week!', 'Snattarveckan!']), ikon: 'larm', knapp: T(['I\'m ready!', 'Jag är redo!']),
    text: T(['This week more customers try to sneak out. Catch {0} and get {1} gems in Goals. The Shop Alarm is half price all week.', 'Den här veckan försöker fler kunder smita. Fånga {0} så får du {1} gem i Mål. Larmbågen kostar halva priset hela veckan.'], SNATT.bockar, SNATT.gem) });
}
// r2-p5: en gång, första gången spelet öppnas under Bygg ut-veckan → true om rutan visades
function kollaByggut() {
  if (xpF() < 2 || S.sett.byggut || oppen() || guideAktiv()) return false;
  S.sett.byggut = true; spara(); st8('byggut_vecka');
  visa('belon', { titel: T(['Expansion Week!', 'Bygg ut-veckan!']), ikon: 'utbygg', knapp: T(['Let\'s build!', 'Nu bygger vi!']),
    text: T(['All week every happy customer gives double experience. Reach new levels faster and unlock departments and bigger shops.', 'Hela veckan ger varje nöjd kund dubbel erfarenhet. Nå nya nivåer snabbare och lås upp avdelningar och större butiker.']) });
  return true;
}
function kollaGrannar() {
  const sett = S.sett.grannar || (S.sett.grannar = []);
  for (const [a, g] of grannPar()) {
    if (sett.includes(a)) continue;
    sett.push(a); spara(); st8('granne_' + a);
    lapp(T(['Neighbours! {0} and {1} sell for 10% more side by side.', 'Grannar! {0} och {1} säljer för 10 % mer bredvid varandra.'], T(AVD[a].namn), T(AVD[g].namn)), F.gul0, { d: 4 });
    return;
  }
}
function klarAvd(d) {
  ljud.spela('bygg'); st8('avd_' + d); setTimeout(kollaGrannar, 2500);
  guideHandelse('byggt');
  if (D.namn === 'bygg' || D.namn === 'bygget') stang();
  SIM.avtack = { d, t0: performance.now() / 1000 };
  setTimeout(() => { SIM.avtack = null; avdOppnad(d); }, AVTACK_SEK * 1000);
  if (!guideAktiv()) setTimeout(() => nyKund({ stam: AVD[d].stam, lista: [d, d], onska: d }), 600);
}
function avdOppnad(d) {
  ljud.spela('hurra'); musikNu();
  const st = STAM[AVD[d].stam];
  visa('belon', { titel: T(['{0} is open!', '{0} har öppnat!'], T(AVD[d].namn)), ikon: R.vara(d, 0), text: T(['{0} is the first in line. More departments bring more customers, and they buy more.', '{0} står först i kön. Fler avdelningar ger fler kunder, och de köper mer.'], st.namn),
    sedan: () => { if (AVD_ORDNING.indexOf(d) >= 3) happyMoment('avd', speldagar()); setTimeout(erbjudanden, 300); } });
}

// ---------- guiden ----------
const STARTKASSA = 150, STARTKASSA1 = 50;
function geStartkassa(n) { S.mynt += n; spara(true); const y = Y.ovan + HUD_H + 40; flyttext(Y.b / 2, y, '+' + tal(n)); skickaMynt(Y.b / 2, y, n); }
guideHandelser({
  st8,
  // s9: varje steg syns först när spelet är där steget handlar om (Bygg öppen, byggläget igång osv.)
  redo: (steg) => {
    if (steg === 'frukt' || steg === 'kassa') return D.namn === 'bygg';
    if (steg === 'stallFrukt') return G.bygg?.id === 'avd:frukt';
    if (steg === 'stallKassa') return G.bygg?.id === 'kassa:0';
    return !oppen() && !G.bygg;
  },
  // första kunden: steget väntar på kunden och går vidare först när spelaren trycker på kassan
  vantar: (steg) => steg === 'kassaTryck' && !kundVidKassa(0),
  // r2-m1: i stegen där något ställs ut pekar guiden först på golvet och sedan på Ställ ut
  golvRord: () => !!G.bygg?.rord,
  start: (steg) => {
    // 23 dec: de första 50 mynten kommer när disken är utställd (förut kom allt sist i guiden)
    if (steg === 'bygg2' && staller('avd:frukt') && !S.sett.startkassa && !S.sett.startkassa1) { S.sett.startkassa1 = true; geStartkassa(STARTKASSA1); }
    // efter en omstart mitt i guiden: hoppa över det som redan står ute
    if (['bygg', 'frukt', 'stallFrukt'].includes(steg) && staller('avd:frukt')) { setTimeout(() => guideHopp('bygg2'), 0); return; }
    if (['bygg2', 'kassa', 'stallKassa'].includes(steg) && staller('kassa:0')) { setTimeout(() => guideHopp('hylla'), 0); return; }
    if (steg === 'stallFrukt' && G.bygg?.id !== 'avd:frukt') startStall('avd:frukt');
    if (steg === 'stallKassa' && G.bygg?.id !== 'kassa:0') startStall('kassa:0');
    if (steg === 'start' || steg === 'bygg') SIM.paus = true;
    if (steg === 'hylla') { SIM.paus = true; const h = B().avd.frukt; h.lager = 1; h.alder = 0; if (S.mynt < fyllKost('frukt')) S.mynt = fyllKost('frukt') + 20; spara(); }
    if (steg === 'kassaTryck') {
      SIM.paus = true;
      const k = nyKund({ lista: ['frukt'], n: 1 }); k.talamod = 9999; k.fart = 2.4; SIM.guideKund = k;
    }
    // u2: en startkassa när guiden är klar (en gång, inte när guiden körs om)
    if (steg === 'klar') {
      SIM.paus = false;
      if (!S.sett.startkassa) { S.sett.startkassa = true; geStartkassa(STARTKASSA - (S.sett.startkassa1 ? STARTKASSA1 : 0)); }
    }
  },
  klar: () => { SIM.paus = false; st8('intro_klar'); lapp(T(['Your shop is open. Good luck!', 'Din butik är öppen. Lycka till!']), F.gul0); },
  hoppad: () => { SIM.paus = false; SIM.guideKund = null; },
});

// ---------- s5: packa upp leveransen ----------
const lappLeverans = (g) => lapp(T(['{0} coins and {1} gems from the truck.', '{0} mynt och {1} gem från lastbilen.'], tal(g.mynt), g.gem), F.gul0);
packaHandelser({
  ljud: (n) => ljud.spela(n), skickaMynt, flyttext, st8,
  klar: (r) => {
    if (r.gem) { ljud.spela('hurra'); lapp(T(['All goods on the right shelf! +{0} coins and +1 gem', 'Alla varor på rätt hylla! +{0} mynt och +1 gem'], tal(r.bonus)), F.gul0, { d: 3.5 }); }
    else if (r.bonus) lapp(T(['{0} of {1} on the right shelf: +{2} coins', '{0} av {1} på rätt hylla: +{2} mynt'], r.ratt, r.n, tal(r.bonus)), F.gul0, { d: 3.5 });
    else lappLeverans(r.g);
  },
});

// ---------- s6: händelser i butiken ----------
// Högst en per speldag och butik, aldrig dag 1, under guiden eller när något annat visas. När dagen börjar lottas en
// tid mellan 10:00 och 16:00 (tre dagar av tio blir utan händelse). Kostnaderna följer butiken och nivån.
const handelseSkala = () => butikF() * (1 + 0.3 * (B().niva - 1));
function visaHandelse(id) {
  const avd = oppnaAvd().filter((a) => fyllKost(a) > 0).sort((a, b) => fyllKost(b) - fyllKost(a))[0] || null;
  if (!id) { const ok = HANDELSE_ORDNING.filter((h) => h !== S.handelse.senast && (h !== 'rea' || avd)); id = ok[Math.floor(Math.random() * ok.length)]; }
  const h = HANDELSER[id]; if (!h || (id === 'rea' && !avd)) return false;
  const f = handelseSkala(), alla = oppnaAvd().reduce((s, a) => s + fyllKost(a), 0);
  const kost = h.val.map((v) => (v.kost === 'rea' ? Math.ceil(alla / 2) : v.kost ? Math.round(v.kost * f) : 0));
  const mynt = Math.round((h.val.find((v) => v.gor.mynt)?.gor.mynt || 0) * f);
  S.handelse.senast = id; S.handelse.vid = -1; spara(true);
  st8('handelse_' + id); ljud.spela('pip');
  visa('handelse', { id, stam: h.stam ? Math.floor(Math.random() * STAM.length) : -1, avd: id === 'rea' ? avd : null, kost, mynt });
  return true;
}
function kollaHandelse() {
  if (guideAktiv() || S.guide > 0 || oppen() || packaAktiv() || G.lada || G.fest || !dagOppen() || B().dag.n < 2) return;
  const nyckel = `${S.butik}:${B().dag.n}`;
  if (S.handelse.dag !== nyckel) { S.handelse.dag = nyckel; S.handelse.vid = Math.random() < 0.7 ? 10 + Math.random() * 6 : -1; spara(); }
  const tim = 8 + (SIM.tid / DAG_SEK) * 12;
  if (S.handelse.vid >= 0 && tim >= S.handelse.vid && tim < 17) visaHandelse();
}

// ---------- kompisar och topplistan ----------
let sistRapport = 0;
function rapportera(nu = false) {
  if (!nu && Date.now() - sistRapport < 20000) return;
  sistRapport = Date.now();
  try { vanner.rapportera({ dag: idag(), stjarnor: S.vecka.v === veckaNu() ? S.vecka.kunder : 0, tips: S.kunderTot, ledtradar: S.butik, streak: svitNu(), rang: B().niva }); } catch { /* inget nät */ }
}
// ---------- s7: veckans topp bland kompisarna ----------
// Servern ger varje kompis kunder den här veckan (vecka) och förra veckans slutsiffra (forra), och samma för mig
// (jag). De tre bästa förra veckan (jag och kompisarna, lika många = samma plats) får en pokal på väggen hela veckan
// och gem en gång (15, 10, 5), första gången listan hämtas från måndag och framåt. Minst en kompis måste ha spelat
// förra veckan. Utan nät, utan kompisar eller med en äldre server (inget «jag») händer ingenting.
const VECKO_GEM = [15, 10, 5];
let sistVanner = 0;
// r2-s5: mitt upplägg till servern när det har ändrats (kompisarna ser butiken som den står), och hjärtan som
// kompisarna gett butiken (1 gem var, högst 3 om dagen)
function skickaButik() {
  const b = { yta: ytaNr(), steg: stegSett(), lay: lay().map((s) => [s.id, s.c, s.r]) }, j = JSON.stringify(b);
  if (localStorage.getItem('grocery.butikSkickad') === j) return;
  vanner.butik(b).then((ok) => { if (ok) localStorage.setItem('grocery.butikSkickad', j); }).catch(() => {});
}
function hamtaHjartan() {
  vanner.hjartan().then((j) => {
    if (!j || !j.fran?.length) return;
    if (j.gem > 0) { S.gem += j.gem; spara(true); }
    const vem = j.fran.length > 1 ? T(['{0} and {1} more', '{0} och {1} till'], j.fran[0], j.fran.length - 1) : j.fran[0];
    lapp(j.gem > 0 ? T(['{0} gave your shop a heart! +{1} gems', '{0} gav din butik ett hjärta! +{1} gem'], vem, j.gem) : T(['{0} gave your shop a heart!', '{0} gav din butik ett hjärta!'], vem), F.rod0, { d: 4 });
    ljud.spela('belon'); st8('hjarta_fick');
  }).catch(() => {});
}
function hamtaVanner() {
  sistVanner = Date.now();
  skickaButik(); hamtaHjartan();
  vanner.lista(idag()).then((l) => { if (!l) return; G.vanLista = l.vanner || []; G.vanData = l; kollaVeckoPris(l); }).catch(() => {});
}
const veckoData = (l) => (l?.jag && l.veckor?.nu === veckaNu() && Array.isArray(l.vanner) && l.vanner.length ? l : null);
// listan i Veckans topp: jag och kompisarna den här veckan, flest kunder först
function veckoTopp() {
  const l = veckoData(G.vanData);
  if (!l) return null;
  const rader = [{ namn: T(['You', 'Du']), n: l.jag.vecka || 0, jag: true }, ...l.vanner.map((v) => ({ namn: v.namn || '?', n: v.vecka || 0 }))].sort((a, b) => b.n - a.n || (b.jag ? 1 : 0) - (a.jag ? 1 : 0));
  for (const r of rader) r.plats = 1 + rader.filter((x) => x.n > r.n).length;
  return { rader, gem: VECKO_GEM };
}
function kollaVeckoPris(l) {
  l = veckoData(l);
  if (!l || l.cachad || guideAktiv() || S.veckoPris.v === l.veckor.forra || l.veckor.forra !== veckaForra()) return;
  const mig = l.jag.forra || 0;
  if (mig <= 0 || !l.vanner.some((v) => (v.forra || 0) > 0)) return;
  const plats = 1 + l.vanner.filter((v) => (v.forra || 0) > mig).length;
  if (plats > 3) return;
  const gem = VECKO_GEM[plats - 1];
  S.veckoPris = { v: l.veckor.forra, plats }; S.gem += gem; spara(true);
  st8('veckopris_' + plats); ljud.spela('hurra');
  const titel = [T(['Gold!', 'Guld!']), T(['Silver!', 'Silver!']), T(['Bronze!', 'Brons!'])][plats - 1];
  const text = [T(['You served the most customers among your friends last week: {0}. +{1} gems', 'Du tog emot flest kunder bland kompisarna förra veckan: {0}. +{1} gem'], tal(mig), gem),
    T(['Second among your friends last week with {0} customers. +{1} gems', 'Tvåa bland kompisarna förra veckan med {0} kunder. +{1} gem'], tal(mig), gem),
    T(['Third among your friends last week with {0} customers. +{1} gems', 'Trea bland kompisarna förra veckan med {0} kunder. +{1} gem'], tal(mig), gem)][plats - 1];
  visa('belon', { titel, ikon: R.pokal(plats), text: `${text}\n${T(['The trophy stands in your shop all week.', 'Pokalen står i din butik hela veckan.'])}` });
}
window.__hamtaVanner = hamtaVanner; window.__veckoTopp = veckoTopp;

// «Fler spel från 8bitcat» (grundregel 9): listan kommer från appar.8bitcat.io; det här är reserven utan nät
const RESERV = {
  6818844405: 'Pixelcity: Life Sim', 6844266864: 'Add & Conquer', 6845627013: 'Kurvkungen', 6845551031: 'Survive the Sea', 6843474604: 'Moon Dust Inc',
  6843512242: 'Last Fire: Survive the Night', 6839119728: 'Smartphone Empire: Tycoon', 6840295031: 'Imperium: Laws & Nations', 6846817380: 'Tinker Lane',
};
const flerLank = (id) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=grocery-flerspel&mt=8`;
async function hamtaFler() {
  if (G.fler.length) return;
  const reserv = Object.entries(RESERV).map(([id, namn]) => ({ id, namn, ikon: `img/more/${id}.jpg` }));
  let lista = reserv;
  try { const l = await window.flerspel8?.hamta({ app: STATS_APP, bundle: BUNDLE, reserv }); if (l?.length) lista = l; } catch { /* reserven */ }
  G.fler = lista.filter((a) => String(a.id) !== APP_STORE_ID).map((a) => { const b = new Image(); b.src = a.ikon || `img/more/${a.id}.jpg`; return { ...a, url: flerLank(a.id), bild: b }; });
}

// ---------- mynten flyger till prislappen ----------
// o.gem = gem till gemräknaren i stället för mynt, o.reserv = summan ligger redan i luften (lådan, a7), o.n = antal,
// o.hopp = hur högt bågen går
function skickaMynt(x, y, summa, o = {}) {
  if (!summa) return;
  const t = performance.now() / 1000, n = o.n || Math.min(6, 2 + Math.floor(Math.log10(summa + 1)));
  for (let i = 0; i < n; i++) G.flygMynt.push({ x, y, t0: t + i * 0.06, v: i === n - 1 ? summa - Math.floor(summa / n) * (n - 1) : Math.floor(summa / n), dx: (Math.random() - 0.5) * (o.hopp ? 70 : 34), hopp: o.hopp || 46, gem: !!o.gem });
  if (!o.reserv) { if (o.gem) G.gemLuften += summa; else G.iLuften += summa; }
}
function ritaFlygMynt(t) {
  const ik = R.ikon('mynt'), gi = R.ikon('gem');
  G.flygMynt = G.flygMynt.filter((m) => {
    const a = (t - m.t0) / 0.55, tx = m.gem ? (G.gemX ?? Y.b - 60) + 14 : 22, ty = Y.ovan + 10;
    if (a >= 1) {
      if (m.gem) { G.gemLuften = Math.max(0, G.gemLuften - m.v); G.gemStuds = t; } else { G.iLuften = Math.max(0, G.iLuften - m.v); G.studs = t; }
      ljud.spela('mynt', { vol: 0.4 }); return false;
    }
    if (a < 0) return true;
    const e = a * a * (3 - 2 * a), cx = m.x + m.dx, cy = m.y - m.hopp;
    rita(m.gem ? gi : ik, (1 - e) ** 2 * m.x + 2 * (1 - e) * e * cx + e * e * tx - 6, (1 - e) ** 2 * m.y + 2 * (1 - e) * e * cy + e * e * ty - 6);
    return true;
  });
}
function visatSaldo() {
  const mal = S.mynt - G.iLuften;
  if (G.visat == null || mal < G.visat) G.visat = mal;
  else if (mal > G.visat) G.visat = Math.min(mal, G.visat + Math.max(1, Math.ceil((mal - G.visat) * 0.2)));
  return G.visat;
}

// ---------- skärmen ----------
const HUD_H = 24, MAT_H = 18;
// knappraden har egna, korta namn per språk (nycklarna «nav:…» i js/i18n; engelskan är det som står efter «nav:»).
// Ett namn som ändå inte får plats bryts på två rader (\n i översättningen, mellanslag eller avstavning), och då blir
// knappraden 8 bildpunkter högre. Inget namn kapas med «…».
const NAV = [
  ['lager', 'lager', ['nav:Stock', 'Lager']], ['folk', 'folk', ['nav:Staff', 'Folk']], ['bygg', 'bygg', ['nav:Build', 'Bygg']], ['mal', 'mal', ['nav:Goals', 'Mål']], ['kop', 'kop', ['nav:Shop', 'Köp']],
];
const navBredd = () => Math.floor((Y.b - 8) / NAV.length);
let navMinne = { b: 0, rader: [] };
function navRader() {
  if (navMinne.b === Y.b) return navMinne.rader;
  const max = navBredd() - 6;
  navMinne = { b: Y.b, rader: NAV.map(([, , namn]) => radbryt(T(namn).replace(/^nav:/, ''), max).flatMap((r) => avstava(r, max)).slice(0, 2)) };
  return navMinne.rader;
}
// ett ord som är bredare än max delas med bindestreck
function avstava(ord, max) {
  const ut = [];
  while (bredden(ord) > max && ord.length > 2) { let i = ord.length - 1; while (i > 2 && bredden(ord.slice(0, i) + '-') > max) i--; ut.push(ord.slice(0, i) + '-'); ord = ord.slice(i); }
  ut.push(ord);
  return ut;
}
const navH = () => (navRader().some((r) => r.length > 1) ? 48 : 40);
// markisen under hyllan: röda och gräddvita flikar, 5 bildpunkter ner, med skugga på gräset
let markisBild = null;
function ritaMarkis(y) {
  if (!markisBild || markisBild.width !== Y.b) {
    markisBild = Object.assign(document.createElement('canvas'), { width: Y.b, height: 8 }); const g = markisBild.getContext('2d');
    for (let x = 0; x < Y.b; x++) {
      const k = x % 10, rod = Math.floor(x / 10) % 2 === 0, d = k === 0 || k === 9 ? 3 : k === 1 || k === 8 ? 4 : 5, [l, b, m] = rod ? [F.rod0, F.rod, F.rod2] : [F.vit, F.papp, F.papp2];
      g.fillStyle = 'rgba(30,16,20,0.28)'; g.fillRect(x, d + 1, 1, 2); g.fillStyle = b; g.fillRect(x, 0, 1, d); g.fillStyle = l; g.fillRect(x, 1, 1, 1); g.fillStyle = m; g.fillRect(x, d - 1, 1, 1); if (k === 9) g.fillRect(x, 1, 1, d - 1); g.fillStyle = F.kant; g.fillRect(x, 0, 1, 1); g.fillRect(x, d, 1, 1);
    }
  }
  rita(markisBild, 0, y);
}
function ritaHud(t) {
  const y = Y.ovan;
  // butikens trähylla upptill, och en randig markis som hänger ner över himlen
  panel(0, 0, Y.b, y + HUD_H, { fas: (y + HUD_H) % 12 - 12 });
  ritaMarkis(y + HUD_H - 1);
  // mynten på en gul prislapp
  const st = t - G.studs < 0.14 ? 1 : 0, ms = tal(visatSaldo()), mw = Math.max(58, bredden(ms) + 30);
  prislapp(4, y + 3 - st, mw, 18, { farg: 'gul' });
  rita(R.ikon('mynt'), 12, y + 6 - st);
  skriv(ms, 27, y + 8 - st, { f: st ? F.blek : F.text });
  yta('hud_mynt', 2, y + 1, mw + 4, 22, () => visa('kop', { plats: 'mynt' }));
  // nivån: stjärna och mätare
  const nx = 4 + mw + 6, mx = Y.b - 4 - 22 - 4 - 46;
  const nw = Math.max(30, mx - nx - 4);
  G.nivaX = nx;
  // a6: siffran visar den gamla nivån tills stjärnan är framme, och hoppar sedan till och lyser vitt en kort stund
  const nStuds = t - (G.nivaStuds ?? -9) < 0.25 ? 1 : 0, nVis = G.fest && !G.fest.framme ? G.fest.niva - G.fest.upp : B().niva;
  rita(R.ikon('stjarna'), nx, y + 2 - nStuds);
  skriv(String(nVis), nx + 15, y + 5 - nStuds, { f: nStuds ? F.vit : F.gul0 });
  // r2-p5: under Bygg ut-veckan står ×2 efter nivån
  if (xpF() > 1) skriv('×' + xpF(), nx + 15 + bredden(String(nVis)) + 4, y + 5, { f: F.gron0 });
  matare(nx, y + 16, nw, 5, B().xp / xpNasta(), F.gul2, F.mork2);
  yta('hud_niva', nx, y + 1, nw, 22, () => visa('mal'));
  // gem
  // gem som flyger (lådan, a7) räknas in först när de är framme
  const gs = tal(Math.max(0, S.gem - G.gemLuften)), gst = t - (G.gemStuds ?? -9) < 0.14 ? 1 : 0;
  G.gemX = mx;
  prislapp(mx, y + 3 - gst, 46, 18, { farg: 'bla' });
  rita(R.ikon('gem'), mx + 7, y + 6 - gst);
  skriv(kapa(gs, 18), mx + 22, y + 8 - gst, { f: gst ? F.blek : F.text });
  yta('hud_gem', mx - 2, y + 1, 50, 22, () => visa('kop', { plats: 'gem' }));
  tangent('hud_meny', Y.b - 26, y + 3, 22, 18, '', () => visa('meny'), { farg: 'mork', ikon: R.ikon('meny') });
}
// mätaren mot nästa avdelning, med stamkunden som vill ha den
function ritaMatare(t, y) {
  panel(0, y, Y.b, MAT_H, { ljus: true, bh: MAT_H }); fyll(0, y, Y.b, 1, F.kant); fyll(0, y + 1, Y.b, 1, F.brun0);
  const d = nastaAvd(), b = B();
  let s, andel, lamp = false, gor = () => visa('bygg', { flik: 0 }), pu = null, fm = null;
  const iKo = SIM.ko[0].length;
  // r2-m3: Veckans stånd säljer bara när bageriet och veckans kampanjavdelning är öppna, så mätaren nämner det först då
  // och tidigast dag 2. Förut stod «Ställ ut: Veckans stånd» där samma minut som bageriet öppnade första dagen. I Bygg
  // finns ståndet hela tiden.
  const forr = iForradet().filter((id) => id !== 'stand' || (avdOppen('brod') && avdOppen(kampanj().avd) && b.dag.n >= 2));
  // u2: står det folk i kön och ingen kassör finns är kassan det enda som ger mynt, så mätaren pekar dit först
  if (!dagOppen() && sistaUtanKassor()) {
    s = T(['Closed! Serve the last customers.', 'Stängt! Ta betalt av de sista.']); andel = 1; lamp = true; pu = R.ikon('kassa');
    fm = Math.floor(t * 3) % 2 ? F.gul : F.gul2; gor = () => scenH.kassa(0);
  } else if (iKo && !kassorna()[0] && !guideAktiv()) {
    s = T(['Tap the till! {0} in line', 'Tryck på kassan! {0} i kö'], iKo); andel = 1; lamp = true; pu = R.ikon('kassa');
    fm = Math.floor(t * 3) % 2 ? F.gul : F.gul2; gor = () => scenH.kassa(0);
  } else if (forr.length && !guideAktiv()) {
    // s9: något som spelaren äger står inte ute (efter «Hoppa över», en ny butik eller ett köp)
    const id = forr[0]; s = T(['Place: {0}', 'Ställ ut: {0}'], sakNamn(id)); andel = 1; lamp = true; fm = Math.floor(t * 3) % 2 ? F.gul : F.gul2; gor = () => startStall(id);
  } else if (b.bygge) { s = T(['Building {0}: {1}', 'Bygger {0}: {1}'], T(AVD[b.bygge.avd].namn), langTid(byggKvar())); andel = 1 - byggKvar() / b.bygge.tid; gor = () => visa('bygget', { avd: b.bygge.avd }); }
  else if (d) {
    const st = STAM[AVD[d].stam]; pu = portratt(utseende(st.seed, { gammal: !!st.gammal, barn: !!st.barn, lang: !!st.lang, keps: !!st.keps }));
    if (b.niva < AVD[d].niva) { s = T(['Next: {0} at level {1}', 'Nästa: {0} på nivå {1}'], T(AVD[d].namn), AVD[d].niva); andel = (b.niva - 1 + b.xp / xpNasta()) / Math.max(1, AVD[d].niva - 1); }
    else if (!hittaPlats('avd:' + d) && nastaYta()) {
      // s9: nästa avdelning får inte plats: utbyggnaden är nästa mål
      s = T(['The shop is full! Expand · {0}', 'Butiken är full! Bygg ut · {0}'], tal(ytaKost())); andel = S.mynt / ytaKost(); lamp = kanByggaUt(); gor = () => visa('utbygg');
    } else { s = T(['Next: {0} · {1}', 'Nästa: {0} · {1}'], T(AVD[d].namn), tal(avdKost(d))); andel = S.mynt / avdKost(d); lamp = andel >= 1; }
  } else if (nastaButik()) { const nd = nastaDel(); s = T(['Next shop: {0} · {1}', 'Nästa butik: {0} · {1}'], `${T(nd.namn)} ${nd.i + 1}/${BUTIK_DELAR.length}`, tal(nd.kost)); andel = S.mynt / nd.kost; lamp = kanNyButik(); gor = () => visa('bygg', { flik: 2 }); }
  else { s = T(['Every shop in town is yours!', 'Alla butiker i stan är dina!']); andel = 1; }
  let x = 4;
  if (pu) { rita(pu, x, y + Math.round((MAT_H - pu.height) / 2)); x += pu.width + 3; }
  const w = Y.b - x - 4;
  matare(x, y + 4, w, 11, andel, fm || (lamp ? F.gul : F.gron), F.mork);
  // mörk text på den gula mätaren (den ljusa gick knappt att läsa), annars ljus text med mörk kant
  if (lamp) skriv(kapa(s, w - 6), x + 4, y + 6, { f: F.text }); else skriv(kapa(s, w - 6), x + 4, y + 6, { f: F.blek, ram: F.kant });
  if (lamp) lampa(Y.b - 6, y + 4);
  yta('matare', 0, y, Y.b, MAT_H, gor);
}
function ritaNav(t, y) {
  panel(0, y, Y.b, Y.h - y, { bh: 14 }); fyll(0, y, Y.b, 1, F.kant); fyll(0, y + 1, Y.b, 1, F.brun0);
  // kassaapparatens tangentbord: fem tangenter på en metallplåt
  const bw = navBredd(), alla = navRader(), tva = navH() > 40;
  NAV.forEach(([id, ik], i) => {
    const x = 4 + i * bw, farg = id === 'kop' ? 'bla' : id === 'bygg' ? 'gul' : 'gradde';
    const gor = { lager: () => visa('lager'), folk: () => visa('folk'), bygg: () => visa('bygg', { flik: 0 }), mal: () => visa('mal'), kop: () => visa('kop', { plats: 'nav' }) }[id];
    tangent('nav_' + id, x + 1, y + 5, bw - 2, navH() - 8, '', gor, { farg });
    const nere = finger.ner && finger.yta?.id === 'nav_' + id ? 2 : 0, ic = R.navIkon(id);
    rita(ic, x + Math.floor((bw - ic.width) / 2), y + 6 + nere);
    const rader = alla[i], ty = y + 21 + (tva && rader.length === 1 ? 4 : 0);
    rader.forEach((s, j) => skriv(s, x + bw / 2, ty + nere + j * 9, { mitt: true, f: farg === 'bla' ? F.blek : F.text }));
    const har = { lager: oppnaAvd().some((d) => B().avd[d].lager === 0), folk: Object.keys(FOLK).some((f) => kanAnstalla(f)), bygg: !B().bygge && kanBygga(nastaAvd()) || Object.keys(FORB).some((k) => forbKost(k) != null && S.mynt >= forbKost(k) * 1.0 && B().niva >= 2) || kanNyButik(), mal: uppdragAttHamta() > 0 || standAttHamta() || snattAttHamta(), kop: startKvar() > 0 && !ager('startkorg') }[id];
    if (har) lampa(x + bw - 6, y + 7);
  });
}
function ritaToast(nu) {
  const tt = G.toast;
  if (!tt) return;
  const a = (nu - tt.t) / 1000;
  if (a > tt.d) { G.toast = null; return; }
  const bas = Y.h - Y.nedan - navH() - MAT_H - 6;
  if (tt.kop && !ager(tt.kop)) {
    const w = Math.min(Y.b - 16, 190), x = Math.round((Y.b - w) / 2), yy = bas - 46;
    fyll(x, yy, w, 44, F.kant); fyll(x + 1, yy + 1, w - 2, 42, F.mork2);
    skriv(kapa(tt.s, w - 10), Y.b / 2, yy + 6, { mitt: true, f: tt.f });
    const start = tt.kop === 'startkorg';
    tangent('lapp_kop', x + 6, yy + 18, w - 12, 20, `${T(KOP[tt.kop].namn)} · ${priceText(tt.kop) || KOP[tt.kop].usd}`, () => { G.toast = null; kop(tt.kop, 'lapp'); }, { farg: start ? 'rod' : 'bla', ikon: R.ikon(start ? 'guldvagn' : 'gem') });
    return;
  }
  const rader = bredden(tt.s) + 16 > Y.b - 16 ? 2 : 1, w = Math.min(Y.b - 16, bredden(tt.s) + 16), x = Math.round((Y.b - w) / 2);
  const yy = bas - 10 - rader * 10 + Math.round(Math.max(0, 0.15 - a) * 60);
  fyll(x, yy, w, 8 + rader * 10, F.kant); fyll(x + 1, yy + 1, w - 2, 6 + rader * 10, F.mork2);
  if (rader === 1) skriv(tt.s, Y.b / 2, yy + 4, { mitt: true, f: tt.f });
  else { const ord = tt.s.split(' '), half = Math.ceil(ord.length / 2); skriv(ord.slice(0, half).join(' '), Y.b / 2, yy + 4, { mitt: true, f: tt.f }); skriv(ord.slice(half).join(' '), Y.b / 2, yy + 14, { mitt: true, f: tt.f }); }
}
// s9: ett dammoln när något ställs ut
function ritaDamm(t) {
  const d = G.damm; if (!d) return;
  const a = t - d.t0; if (a < 0) return; if (a > 0.5) { G.damm = null; return; }
  for (let i = 0; i < 10; i++) { const sida = i % 2 ? 1 : -1, v = 0.4 + ((i * 37) % 11) / 14, st = a < 0.2 ? 3 : a < 0.35 ? 2 : 1; fyll(d.x + 16 + sida * (6 + 22 * v * Math.sqrt(a / 0.5)) - 1, d.y - 3 - ((i * 53) % 7) - 8 * a * v, st, st, i % 3 ? '#e4dfd2' : '#c4c8d0'); }
}
function ritaAllt(t, nu) {
  const top = Y.ovan + HUD_H, navY = Y.h - Y.nedan - navH(), matY = navY - MAT_H, h = matY - top;
  if (!L.klar || L.top !== top || L.w !== Y.b || L.h !== h) planera(top, Y.b, h);
  fyll(0, 0, Y.b, Y.h, F.mork);
  ritaButik(t, scenH);
  ritaUtbyggAnim(t);
  ritaBygg(G.bygg, t, scenH);
  ritaDamm(t);
  G.flyt = G.flyt.filter((f) => { f.t += 1 / 60; skriv(f.s, f.x, Math.round(f.y - f.t * 14), { mitt: true, f: f.f, ram: F.kant }); return f.t < 1.3; });
  ritaPrat(t);
  ritaHud(t);
  if (G.bygg) ritaByggList(t, matY); else { ritaMatare(t, matY); ritaNav(t, navY); }
  if (G.lada) {
    const l = G.lada;
    if (!l.oppnad && t - l.t0 >= LADA_OPPNA) {
      l.oppnad = true; ljud.spela('gava');
      skickaMynt(l.x, l.y - 4, l.g.mynt, { reserv: true, n: 8, hopp: 40 });
      if (l.g.gem) skickaMynt(l.x, l.y - 4, l.g.gem, { reserv: true, gem: true, n: Math.min(6, l.g.gem), hopp: 50 });
    }
    // s5: när lådan är öppnad kan spelaren packa upp varorna till hyllorna för en bonus (packa.js)
    if (ritaLada(l, t) === 'slut') { G.lada = null; if (guideAktiv() || oppen() || !startPacka(l, t)) lappLeverans(l.g); }
  }
  ritaPacka(t, matY);
  ritaFlygMynt(t);
  ritaKvitto(t);
  ritaLyft(t);
  if (G.fest) {
    const f = G.fest;
    if (!f.framme && t - f.t0 >= NIVA_FLYG) { f.framme = true; G.nivaStuds = t; ljud.spela('niva'); }
    if (ritaNivaFest(f, t) === 'slut') G.fest = null;
  }
  // p2: lappen ritas ovanpå rutorna, så att «Inte tillräckligt med mynt än» och köpet på den syns även när spelaren
  // trycker i Bygg eller Folk (förut låg lappen bakom rutan)
  ritaToast(nu);
  ritaTips(t);
  ritaGuide(t);
}
// r2-m2: första dagen efter guiden pekar handen på kassan när tre eller fler väntar och ingen kassör finns, annars
// på en tom disk. Bara i den första butiken och bara när inget annat visas.
function ritaTips(t) {
  if (S.guide !== -1 || S.butik !== 0 || B().dag.n !== 1 || oppen() || G.bygg || G.lada || G.fest || packaAktiv() || !dagOppen()) return;
  const vad = SIM.ko[0].length >= 3 && !kassorna()[0] ? 'kassa_0' : (oppnaAvd().find((d) => B().avd[d].lager === 0) ?? null);
  if (!vad) return;
  const id = vad === 'kassa_0' ? vad : 'hylla_' + vad;
  if (ritaTipsHand(t, id) && G.tipsSett !== id) { G.tipsSett = id; st8('tips_' + (vad === 'kassa_0' ? 'kassa' : 'disk')); }
}

// ---------- fingret och appens livscykel ----------
lyssna({ tryck: () => {}, ljud: (n) => ljud.spela(n), vacka: () => ljud.vacka() });
document.addEventListener('visibilitychange', () => {
  ljud.tyst(document.hidden);
  if (document.hidden) { gaBort(); spara(true); rapportera(true); return; }
  if (S.borta && Date.now() - S.borta > NYTT_PASS) erbjVisat = false;
  const res = bortaRakna();
  if (res && !guideAktiv() && (res.summa + res.kedja > 0 || res.sek > 900)) { visa('borta', { res }); st8('borta_salt'); }
});
startShop((k) => { if (k) kopt(k); });
startNotify((djup) => { if (djup === 'kassa') visa('folk'); else if (gavaKlar()) visa('gava'); });
const visaInfo = () => appinfo().then((i) => { G.info = `${NAMN} ${i.spel}` + (i.app ? ` · app ${i.app}` : '') + (i.vantar ? ` · ${T(['update ready', 'uppdatering klar'])}` : ''); }).catch(() => {});
vidAppinfo(visaInfo); visaInfo();
if (nySpelare) st8('ny_spelare');
// start: guiden för nya spelare, annars det som hänt medan spelaren var borta, gåvan och välkommen tillbaka
{
  storlek();
  const top = Y.ovan + HUD_H, navY = Y.h - Y.nedan - navH(); planera(top, Y.b, navY - MAT_H - top);
  if (S.guide === 0) { if (nySpelare) guideStart(1); else S.guide = -1; }
  else if (guideAktiv()) guideStart(S.guide);
  const res = nySpelare ? null : bortaRakna();
  if (res && !guideAktiv() && (res.summa + res.kedja > 0 || res.sek > 3600)) visa('borta', { res });
  if (dagarBorta >= 3 && !nySpelare) {
    const gava = Math.round((dagarBorta >= 14 ? 1500 : dagarBorta >= 7 ? 800 : 400) * butikF() * (1 + B().niva * 0.2));
    S.mynt += gava; S.gem += 3; spara(true); st8('valkommen_tillbaka');
    visa('belon', { titel: T(['Welcome back!', 'Välkommen tillbaka!']), ikon: 'gava', text: T(['The regulars missed you! A welcome-back gift: {0} coins and 3 gems.', 'Stamkunderna har saknat dig! En välkommen tillbaka-gåva: {0} mynt och 3 gem.'], tal(gava)) });
  }
  if (!guideAktiv() && gavaKlar() && !nySpelare) visa('gava');
  if (!guideAktiv()) { setTimeout(erbjudanden, 500); setTimeout(() => { if (!oppen() && !guideAktiv()) kollaGrannar(); }, 2500); setTimeout(kollaSnatt, 4000); }
}
window.__visa = visa; window.__stang = stang; window.__Y = Y; window.__yta = ytaMed; window.__guide = () => guideSteg(); window.__nyKund = nyKund; window.__handelse = visaHandelse;

// ---------- bildrutan ----------
// ---------- butiken lyfts ett steg (grafiken): sliten hörnbutik → nymålad → riktig butik → stormarknad ----------
// När antalet avdelningar når nästa steg (spar.js stegNytt) rullas den nya butiken fram uppifrån och ner (scen.js),
// med stora bokstäver och konfetti. Väntar tills inget annat pågår, så att avtäckningen av avdelningen syns först.
const STEG_TEXT = [null, ['Fresh paint!', 'Nymålat!'], ['A real shop!', 'En riktig butik!'], ['Supermarket!', 'Stormarknad!']];
function kollaSteg() {
  if (SIM.lyft || utbyggPagar() || oppen() || guideAktiv() || packaAktiv() || SIM.avtack || G.fest || G.lada) return;
  const n = stegNytt(); if (!n) return;
  const t0 = performance.now() / 1000;
  SIM.lyft = { t0, fran: n.fran, till: n.till };
  G.lyft = { t0, text: T(STEG_TEXT[n.till]) };
  ljud.spela('hurra'); st8('steg_' + n.till);
  setTimeout(() => { stegKlart(); SIM.lyft = null; }, LYFT_SEK * 1000);
}
function ritaLyft(t) {
  const f = G.lyft; if (!f) return;
  const a = t - f.t0;
  if (a > LYFT_SEK + 1.3) { G.lyft = null; return; }
  // en lång text (t.ex. spanskans) delas på två rader vid mellanslaget närmast mitten
  let rader = [f.text];
  if (storText(f.text).width > Y.b - 6 && f.text.includes(' ')) {
    const ord = f.text.split(' '); let bast = 1;
    for (let i = 1; i < ord.length; i++) if (Math.abs(ord.slice(0, i).join(' ').length - f.text.length / 2) < Math.abs(ord.slice(0, bast).join(' ').length - f.text.length / 2)) bast = i;
    rader = [ord.slice(0, bast).join(' '), ord.slice(bast).join(' ')];
  }
  const in_ = Math.min(1, a / 0.25), y = Math.round(Y.h * 0.42 - (1 - in_) * 10 + (a > LYFT_SEK + 1 ? (a - LYFT_SEK - 1) * -40 : 0));
  konfetti(Y.b / 2, y + 8, a - 0.5, 44, 1.2);
  genom(Math.min(1, in_ * 1.2), () => rader.forEach((r, i) => { const b = storText(r); rita(b, Math.round((Y.b - b.width) / 2), y + i * 25 - (rader.length - 1) * 12); }));
}
let forra = performance.now(), sekund = 0;
function bildruta(nu) {
  const dt = Math.min(0.1, (nu - forra) / 1000); forra = nu;
  const t = nu / 1000;
  // s5: butiken står still medan spelaren packar upp leveransen
  if (!oppen() || D.namn === 'kvitto') uppdatera(oppen() || packaAktiv() ? 0 : dt);
  sekund += dt;
  if (sekund >= 1) {
    sekund = 0;
    if (!guideAktiv()) kedjaSteg(1);
    b8('tick', 1); b8('niva', B().niva + S.butik * 100); if (!nastaAvd() && !nastaButik()) b8('ingetAttKopa');   // balans8: niva 105 = butik 2, nivå 5
    const d = byggKoll(); if (d) klarAvd(d);
    kollaHandelse(); kollaSteg();
    if (B().dag.tid !== undefined) B().dag.tid = SIM.tid;
  }
  ritaAllt(t, nu);
  ytorKlara();
  requestAnimationFrame(bildruta);
}
addEventListener('resize', storlek);
SIM.tid = Math.min(B().dag.tid || 0, 140);
musikNu();
requestAnimationFrame(bildruta);
setInterval(() => { if (!document.hidden) { rapportera(); if (vanner.kod() && Date.now() - sistVanner > 30 * 60000) hamtaVanner(); } }, 120000);
// s7: kompislistan (och veckans pokal) hämtas strax efter start, om spelaren har en kompiskod
setTimeout(() => { if (vanner.kod() && !guideAktiv()) hamtaVanner(); }, 5000);
