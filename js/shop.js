// Köpen i App Store (StoreKit 2 via @capgo/native-purchases, samma tillägg som Santa Surfer och Kurvkungen).
// Produkterna skapas i App Store Connect med asc/asc-iap.mjs (id io.eightbitcat.supermarkettycoongrocery.<nyckel>).
// Fyra engångsköp (går att återställa) och två förbrukningsköp med glimmer (G3: prisstegen). Webben har inga köp ("Finns i appen"). ?testkop=1 låtsas köpa (testerna).
import { finns as known } from './typsnitt.js';
import { S, spara, geProdukt } from './spar.js';
import { SPRAK } from './oversatt.js';
import { KOP } from './data.js';

const PFX = 'io.eightbitcat.supermarkettycoongrocery.';
const TEST = (() => { try { return new URLSearchParams(location.search).has('testkop'); } catch { return false; } })();
const plug = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.NativePurchases || null : null; } catch { return null; } };
export const canBuy = () => !!plug() || TEST;
const prices = {};
const belopp = {}, valuta = {};                          // StoreKits pris som tal och valutan (SEK, USD …), till statistiken

// ── Köptratten i statistiken (stats.8bitcat.io, js/stats8.js version 2), samma steg som i Cafe Tycoon (p1) ──────────
//   butikVisad(plats) → kop_start → kop | kop_avbrutet | kop_vantar | kop_fel, och aterstall.
//   butikVisad(plats): en gång per ställe där spelaren möter köpen (Köp-rutan öppnas, ett erbjudande visas), med
//     varifrån: mynt, gem, nav, meny, lager, bygget, erbjudande_<köp>. Köp utanför Köp-rutan (folk, bygget, lapp)
//     skickar sin plats själva; annars tas platsen från senaste butikVisad.
//   sku = Apples produkt-id (io.eightbitcat.supermarkettycoongrocery.<nyckel>). Pris och valuta kommer från StoreKit.
const s8 = (f, ...a) => { try { window.stats8?.[f]?.(...a); } catch { /* ingen statistik */ } };
export const butikVisad = (plats) => s8('butik', plats || 'okand');
const s8Kop = (k, plats) => s8('kop', PFX + k, belopp[k] ?? KOP[k].usd, valuta[k] || (belopp[k] == null ? 'USD' : undefined), plats);
let kopPagar = false;
export const priceText = (k) => prices[k] || (plug() ? '...' : KOP[k].usd);   // kopkollen: inget pris förrän App Store har svarat

// 24 dec: vad gemen motsvarar i pengar, räknat på Gemfickans pris i spelarens valuta (tomt på webben, där inget säljs)
export function pengar(n) {
  const c = belopp.gemficka ?? (TEST ? 0.99 : 0); if (!c || !(n > 0)) return '';
  try { const s = '≈ ' + new Intl.NumberFormat(SPRAK, { style: 'currency', currency: valuta.gemficka || 'USD' }).format(n / KOP.gemficka.gem * c).replace(/[\u00a0\u202f\u2009]/g, ' '); return known(s) ? s : ''; } catch { return ''; }
}

function book(tx) {
  const id = String(tx?.productIdentifier || '');
  if (!id.startsWith(PFX)) return null;
  const k = id.slice(PFX.length);
  if (!KOP[k] || tx.revocationDate) return null;
  const tid = String(tx.transactionId || tx.id || '');
  if (tid && S.kop.tx.includes(tid)) return null;
  const ny = KOP[k].forbruk || !S.kop.own[k];
  geProdukt(k);
  if (tid) { S.kop.tx.push(tid); if (S.kop.tx.length > 200) S.kop.tx.splice(0, S.kop.tx.length - 200); }
  spara(true);
  return ny ? k : null;
}

// r2-p1: felets kod i händelsens namn (kop_fel_ej_hittad, kop_fel_nat …), så att statistiken visar varför köp inte går
// igenom utan att man behöver läsa texterna. Texten följer ändå med i fältet fel.
export function felKod(m) {
  if (/not.?found|invalid.?product|no.?product|unavailable|not available|could not find|productidentifier/i.test(m)) return 'ej_hittad';
  if (/network|internet|offline|timed?.?out|connection/i.test(m)) return 'nat';
  if (/not.?allowed|disabled|restricted|cannot make payments|parental|not authori[sz]ed/i.test(m)) return 'ej_tillatet';
  if (/verif|receipt|signature|jws/i.test(m)) return 'verifiering';
  if (/already|owned/i.test(m)) return 'redan';
  return 'okant';
}
// → 'ok' | 'cancel' | 'pending' | 'error' | 'web' | 'owned'. plats = varifrån köpet gjordes, om inte från Köp-rutan.
export async function buy(k, plats) {
  if (!KOP[k]) return 'error';
  if (!KOP[k].forbruk && S.kop.own[k]) return 'owned';
  const NP = plug();
  if (!NP && !TEST) return 'web';
  s8('kopStart', PFX + k, plats);                        // tratten: spelaren tryckte på köp (före App Store-rutan)
  if (!NP) { geProdukt(k); s8Kop(k, plats); return 'ok'; }   // ?testkop=1
  kopPagar = true;
  try {
    const tx = await NP.purchaseProduct({ productIdentifier: PFX + k, productType: 'inapp', quantity: 1, isConsumable: !!KOP[k].forbruk });
    if (!book(tx) && !tx?.transactionId && (KOP[k].forbruk || !S.kop.own[k])) geProdukt(k);
    s8Kop(k, plats);                                     // tratten: köpet gick igenom (med pris och valuta)
    return 'ok';
  } catch (e) {
    const m = String(e?.message || e || '');
    if (/pending|deferred/i.test(m)) { s8('kopVantar', PFX + k, plats); return 'pending'; }   // Ask to Buy
    if (/cancel/i.test(m)) { s8('kopAvbrutet', PFX + k, plats, 'avbrutet'); return 'cancel'; }
    s8('kopFel', PFX + k, plats, m.slice(0, 80) || 'okant');
    s8('h', 'kop_fel_' + felKod(m), { sku: PFX + k, plats: plats || '', fel: m.slice(0, 80) || 'okant' });
    return 'error';
  } finally { kopPagar = false; }
}
// → antal köp som kom tillbaka, eller 'web' / 'error'. quiet = den tysta kollen vid start (räknas inte).
export async function restore(quiet = false) {
  if (!quiet) s8('aterstall');                           // tratten: spelaren tryckte «Återställ köp»
  const NP = plug();
  if (!NP) return TEST ? 0 : 'web';
  try {
    if (!quiet) await NP.restorePurchases();
    const r = await NP.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true });
    let n = 0;
    for (const tx of r?.purchases || []) if (book(tx)) n++;
    return n;
  } catch { return 'error'; }
}
// vid start: priser i rätt valuta och köp som blir klara senare (t.ex. när en förälder godkänner)
export function startShop(onBought) {
  const NP = plug();
  if (!NP) return;
  // ett köp som blir klart senare (en förälder godkänner) räknas här, med platsen från senaste butikVisad
  try { NP.addListener?.('transactionUpdated', (tx) => { const k = book(tx); if (k) { if (!kopPagar) s8Kop(k); onBought?.(k); } }); } catch { /* ok */ }
  NP.getProducts({ productIdentifiers: Object.keys(KOP).map((k) => PFX + k), productType: 'inapp', vantaTills: true })
    .then((r) => { for (const pr of r?.products || []) { const k = String(pr.identifier || pr.productIdentifier || '').slice(PFX.length); if (KOP[k] && pr.priceString) { const ps = String(pr.priceString).replace(/[\u00a0\u202f\u2009]/g, ' '); prices[k] = known(ps) ? ps : (pr.price != null && pr.currencyCode ? `${pr.price} ${pr.currencyCode}` : ps.replace(/[^0-9.,' ]/g, '').trim() || KOP[k].usd); if (pr.price != null && Number.isFinite(+pr.price)) belopp[k] = +pr.price; if (pr.currencyCode) valuta[k] = String(pr.currencyCode); } } onBought?.(null); })
    .catch(() => {});
  setTimeout(() => { restore(true).then((n) => { if (n > 0) onBought?.(null); }).catch(() => {}); }, 3000);
}
