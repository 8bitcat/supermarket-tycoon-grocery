// Prov av köptratten i statistiken (p1): node tools/kopprov.mjs
// Låtsas vara iPhone-appen (Capacitor med ett påhittat StoreKit), trycker på köpen från olika ställen och skriver ut
// händelserna som stats8.js skickar: butik_oppnad (plats), kop_start, kop, kop_avbrutet, kop_vantar, kop_fel, aterstall.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9541;
function spar() {
  const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nu = Date.now();
  return {
    v: 1, skapad: nu - 11 * 864e5, sessioner: 30, dagar: [idag], mynt: 48250, gem: 64, butik: 0,
    b: [{ avd: Object.fromEntries(['frukt', 'brod', 'mejeri'].map((a) => [a, { lager: 6, alder: 0 }])), bygge: null, xp: 10, niva: 4, forb: {},
      kassor: 2, folk: { tove: 1 }, dag: { n: 4, salt: 200, kunder: 8, tappade: 0, tid: 20, varor: 16 }, intjant: 4000, takt: 9 }],
    kop: { own: {}, tx: [] }, svit: { n: 2, sista: idag }, gava: { sista: idag }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 140, saltTot: 6200, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true },
    erbj: { start: nu - 100 * 3600e3, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true },
    ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {},
  };
}
const srv = await startServer(PORT);
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const fel = [], skickat = [];
pg.on('pageerror', (e) => fel.push(e.message));
await pg.route('**/stats.8bitcat.io/**', async (r) => { try { const b = JSON.parse(r.request().postData() || '{}'); for (const h of b.h || []) skickat.push(h); } catch { /* ok */ } r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/grocery.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
await pg.addInitScript((s) => {
  localStorage.setItem('grocery.spar', JSON.stringify(s));
  Object.defineProperty(navigator, 'webdriver', { get: () => false });
  const PFX = 'io.eightbitcat.supermarkettycoongrocery.';
  let n = 0;
  window.__kopSvar = 'ok';
  const NP = {
    getProducts: async ({ productIdentifiers }) => ({ products: productIdentifiers.map((id) => ({ identifier: id, priceString: '19,00 kr', price: 19, currencyCode: 'SEK' })) }),
    purchaseProduct: async ({ productIdentifier }) => {
      const s = window.__kopSvar;
      if (s === 'cancel') throw new Error('User cancelled the purchase');
      if (s === 'pending') throw new Error('Purchase is pending (deferred)');
      if (s === 'error') throw new Error('Network connection lost');
      return { productIdentifier, transactionId: 'tx' + (++n) };
    },
    restorePurchases: async () => ({}), getPurchases: async () => ({ purchases: [] }), addListener: () => {},
  };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: { NativePurchases: NP } };
}, spar());
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv${process.argv[2] === 'vinter' ? '&vinter=1' : '&vinter=0'}`);
await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 20000 });
await pg.evaluate(() => { for (let i = 0; i < 4; i++) window.__stang(); });
const vanta = (ms) => pg.waitForTimeout(ms);
async function tryck(id) {
  const z = await pg.evaluate((id) => { const z = window.__yta(id); if (!z) return null; const r = document.getElementById('spel').getBoundingClientRect(); return { x: r.left + (z.x + z.w / 2) / window.__Y.b * r.width, y: r.top + (z.y + z.h / 2) / window.__Y.h * r.height }; }, id);
  if (!z) { fel.push('saknar yta ' + id); return; }
  await pg.mouse.click(z.x, z.y); await vanta(500);
}
const stang = () => pg.evaluate(() => { for (let i = 0; i < 4; i++) window.__stang(); });
await vanta(800);
// node tools/kopprov.mjs borta: Startkorgen när «Medan du var borta» stängs (p3), högst en gång per dag, och Köp-rutan
if (process.argv[2] === 'borta') {
  await pg.evaluate(() => { const S = window.__S; S.erbj.start = Date.now() - 10 * 3600e3; S.erbj.startSedd = true; S.erbj.startDag = '2000-01-01'; });
  const tillbaka = async () => { await pg.evaluate(() => { window.__S.borta = Date.now() - 2 * 3600e3; document.dispatchEvent(new Event('visibilitychange')); }); await vanta(1200); };
  const ruta = () => pg.evaluate(() => (window.__D.namn ? window.__D.namn + (window.__D.data?.k ? ':' + window.__D.data.k : '') : null));
  await tillbaka(); console.log('tillbaka 1:', await ruta());
  await pg.evaluate(() => window.__stang()); await vanta(900); console.log('efter borta 1:', await ruta()); await pg.screenshot({ path: 'shots/p3-erbj.png' });
  await stang(); await vanta(600);
  await tillbaka(); console.log('tillbaka 2:', await ruta());
  await pg.evaluate(() => window.__stang()); await vanta(900); console.log('efter borta 2 (samma dag):', await ruta());
  await stang(); await vanta(600);
  await tryck('nav_kop'); await vanta(1200); await pg.screenshot({ path: 'shots/p3-kop.png' });
  console.log(fel.join('\n') || 'inga fel');
  await br.close(); srv.close(); process.exit(0);
}
// node tools/kopprov.mjs dubbla: raden «Med Dubbla: +N mynt» i Medan du var borta och på dagens kvitto (p4). Ett tryck
// startar köpet direkt (avbryt i borta-rutan, köp på kvittot); rutan står kvar och raden försvinner efter köpet.
if (process.argv[2] === 'dubbla') {
  const ruta = () => pg.evaluate(() => window.__D.namn);
  const rad = (p) => pg.evaluate((p) => !!window.__yta('dubbla_' + p), p);
  // r2-u6: raden i Medan du var borta visas från tredje speldagen (eller från 500 mynt)
  await pg.evaluate(() => { window.__S.dagar = ['2026-01-01', '2026-01-02', '2026-01-03']; window.__S.borta = Date.now() - 2 * 3600e3; document.dispatchEvent(new Event('visibilitychange')); }); await vanta(1200);
  console.log('borta:', await ruta(), '· raden', await rad('borta')); await pg.screenshot({ path: 'shots/p4-borta.png' });
  await pg.evaluate(() => { window.__kopSvar = 'cancel'; }); await tryck('dubbla_borta'); await vanta(400);
  console.log('efter avbrutet köp:', await ruta(), '· raden', await rad('borta'));
  await stang(); await vanta(600);
  // r2-u6: dag 1 med en liten summa har ingen Dubbla-rad, dag 1 med minst 500 mynt har den
  await pg.evaluate(() => window.__visa('kvitto', { n: 1, kunder: 6, varor: 12, tappade: 0, salt: 80, bonus: 9, rad: '' })); await vanta(1200);
  console.log('kvitto dag 1, 89 mynt · raden', await rad('kvitto')); await pg.screenshot({ path: 'shots/p4-kvitto-dag1.png' }); await stang(); await vanta(500);
  await pg.evaluate(() => window.__visa('kvitto', { n: 1, kunder: 30, varor: 60, tappade: 0, salt: 480, bonus: 48, rad: '' })); await vanta(1200);
  console.log('kvitto dag 1, 528 mynt · raden', await rad('kvitto')); await stang(); await vanta(500);
  await pg.evaluate(() => window.__visa('kvitto', { n: 4, kunder: 120, varor: 300, tappade: 0, salt: 9740, bonus: 974, rad: '', sedan: () => { window.__sedan = true; } })); await vanta(1400);
  console.log('kvitto:', await ruta(), '· raden', await rad('kvitto')); await pg.screenshot({ path: 'shots/p4-kvitto.png' });
  await pg.evaluate(() => { window.__kopSvar = 'ok'; }); await tryck('dubbla_kvitto'); await vanta(900);
  console.log('efter köpet:', JSON.stringify(await pg.evaluate(() => ({ ruta: window.__D.namn, ko: window.__D.ko.map((x) => x[0]), dubbla: !!window.__S.kop.own.dubbla }))), '· raden', await rad('kvitto'));
  await stang(); await vanta(300); await stang(); await vanta(300);
  console.log('kvittots sedan körde:', await pg.evaluate(() => !!window.__sedan));
  await pg.evaluate(() => window.dispatchEvent(new Event('pagehide'))); await vanta(5000);
  console.log('köpen:', JSON.stringify(skickat.filter((h) => typeof h === 'object' && /^kop/.test(h.n)).map(({ t, ...r }) => r)));
  console.log(fel.join('\n') || 'inga fel');
  await br.close(); srv.close(); process.exit(0);
}
// node tools/kopprov.mjs lapp: lappen när mynten inte räcker (p2) — Gemfickan för hyllan, Startkorgen för bygge och personal
if (process.argv[2] === 'lapp') {
  await pg.evaluate(() => { const S = window.__S; S.mynt = 0; S.erbj.start = Date.now() - 3600e3; S.erbj.startSedd = true; });
  await pg.evaluate(async () => { const m = await import('/js/spar.js'); m.B().avd.frukt.lager = 0; m.B().niva = 5; });
  const lappen = () => pg.evaluate(() => window.__G.toast?.kop || null);
  await tryck('hylla_frukt'); await vanta(300); console.log('hyllan:', await lappen()); await pg.screenshot({ path: 'shots/lapp-hylla.png' });
  await pg.evaluate(() => { window.__G.toast = null; }); await vanta(500);
  await tryck('nav_bygg'); await vanta(900); await tryck('bygg_frys'); await vanta(300); console.log('avdelningen:', await lappen()); await pg.screenshot({ path: 'shots/lapp-bygg.png' });
  await stang(); await pg.evaluate(() => { window.__G.toast = null; }); await vanta(600);
  await tryck('nav_folk'); await vanta(900); await tryck('folk_mira'); await vanta(300); console.log('anställd:', await lappen());
  await stang(); await vanta(500); await tryck('lapp_kop'); await vanta(500);
  await stang(); await pg.evaluate(() => { const S = window.__S; S.erbj.start = Date.now() - 100 * 3600e3; S.mynt = 0; window.__G.toast = null; }); await vanta(800);
  await tryck('nav_bygg'); await vanta(900); await tryck('bygg_frys'); await vanta(300); console.log('avdelningen när Startkorgen är köpt och erbjudandet slut:', await lappen());
  await stang();
  await pg.evaluate(() => window.dispatchEvent(new Event('pagehide'))); await vanta(5000);
  console.log('köp från lappen:', JSON.stringify(skickat.filter((h) => typeof h === 'object' && /^kop/.test(h.n)).map(({ t, ...r }) => r)));
  console.log(fel.join('\n') || 'inga fel');
  await br.close(); srv.close(); process.exit(0);
}
// node tools/kopprov.mjs vinter: Vinterpaketet (p5) i Köp-rutan och i Bygg → Utseende. Köpet från snögolvet ger 2 000 mynt,
// 40 gem och sätter på snögolvet och frostväggarna.
if (process.argv[2] === 'vinter') {
  await tryck('nav_kop'); await vanta(900); await pg.screenshot({ path: 'shots/p5-kop.png' });
  if (!(await pg.evaluate(() => !!window.__yta('kop_vinter')))) fel.push('vinter: Vinterpaketet saknas i Köp-rutan');
  await stang(); await vanta(400);
  await tryck('nav_bygg'); await vanta(900); await tryck('flik_3'); await vanta(500);
  for (let i = 0; i < 20 && !(await pg.evaluate(() => !!window.__yta('utse_golv_sno'))); i++) { await pg.evaluate(() => { window.__D.rull += 40; }); await vanta(150); }
  await pg.screenshot({ path: 'shots/p5-utseende.png' });
  const fore = await pg.evaluate(() => ({ mynt: window.__S.mynt, gem: window.__S.gem }));
  await tryck('utse_golv_sno'); await vanta(1200);
  const efter = await pg.evaluate(() => ({ mynt: window.__S.mynt, gem: window.__S.gem, val: window.__S.utse?.val, ruta: window.__D.namn }));
  await stang(); await vanta(900); await pg.screenshot({ path: 'shots/p5-tack.png' }); await stang(); await vanta(1200); await pg.screenshot({ path: 'shots/p5-butik.png' });
  console.log('vinter före', JSON.stringify(fore), 'efter', JSON.stringify(efter));
  if (efter.gem - fore.gem !== 40 || efter.mynt - fore.mynt !== 2000) fel.push('vinter: fel mynt eller gem');
  if (efter.val?.golv !== 'sno' || efter.val?.vagg !== 'frost') fel.push('vinter: stilarna sattes inte på');
  console.log(fel.join('\n') || 'inga fel');
  await br.close(); srv.close(); process.exit(0);
}
await tryck('nav_kop'); await vanta(900);
for (const svar of ['cancel', 'pending', 'error', 'ok']) { await pg.evaluate((s) => { window.__kopSvar = s; }, svar); await tryck('kop_gemficka*'); await vanta(400); }
await stang(); await vanta(300);
await tryck('hud_mynt'); await vanta(900); await stang(); await vanta(800);
await tryck('hud_meny'); await vanta(900); await pg.evaluate(() => { window.__D.rull = 1000; }); await vanta(300); if (process.env.BILD) await pg.screenshot({ path: 'shots/kopprov-meny.png' }); await tryck('aterstall_m'); await vanta(400); await stang();
await pg.evaluate(() => window.__visa('folk')); await vanta(900); await tryck('kop_extrakassa*'); await vanta(400); await stang();
await pg.evaluate(() => window.__visa('erbj', { k: 'startkorg', skal: 'Prov' })); await vanta(900); await stang();
await pg.evaluate(() => window.dispatchEvent(new Event('pagehide')));
await vanta(6000);
const KOP = /^(butik_oppnad|kop_start|kop|kop_avbrutet|kop_vantar|kop_fel|kop_fel_[a-z_]+|aterstall)$/;
if (!skickat.some((h) => (h?.n || h) === 'kop_fel_nat')) fel.push('kop_fel_nat skickades inte (felkoden i namnet)');
for (const h of skickat) if (typeof h === 'object' && KOP.test(h.n)) { const { t, ...rest } = h; console.log(JSON.stringify(rest)); } else if (typeof h === 'string' && KOP.test(h)) console.log(JSON.stringify({ n: h }));
console.log('händelser totalt:', skickat.length);
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
