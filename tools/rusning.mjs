// Prov av rusningen (s3): node tools/rusning.mjs [bredd höjd] [sprak] [utan]
// Hoppar till 16:00 och räknar hur många kunder som kommer in per speltimme (16, 17, 18, 19), tar bilder på bandet
// «Rusning!», kollar tålamodet och kön, och mäter sedan hur lång tid det tar från 20:00 till dagens kvitto (m9).
// Bilder: shots/rusning-<bredd>-<namn>.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [W = '390', H = '844', LANG = 'sv', UTAN = ''] = process.argv.slice(2);   // UTAN = 'utan': samma kväll utan rusning (dag 1)
const ROOT = 'C:/GamesProjects/supermarket-tycoon-grocery/shots/';
function spar() {
  const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nu = Date.now(), avd = ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis'];
  return {
    v: 1, skapad: nu - 11 * 864e5, sessioner: 30, dagar: [idag], mynt: 48250, gem: 64, butik: 0,
    b: [{ avd: Object.fromEntries(avd.map((a) => [a, { lager: 30, alder: 0 }])), bygge: null, xp: 120, niva: 9, forb: { skylt: 3, vagn: 2, hylla: 2 },
      kassor: 2, folk: { mira: 1, tove: 1, olle: 1 }, dag: { n: UTAN ? 1 : 12, salt: 2140, kunder: 38, tappade: 0, tid: 100, varor: 96 }, intjant: 41000, takt: 90 }],
    kop: { own: {}, tx: [] }, svit: { n: 6, sista: idag }, gava: { sista: idag }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 1460, saltTot: 61200, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true },
    erbj: { start: nu - 100 * 3600e3, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true },
    ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {},
  };
}
const srv = await startServer(9544);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2 });
const fel = [];
pg.on('pageerror', (e) => fel.push(e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/grocery.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
await pg.addInitScript((s) => { localStorage.setItem('grocery.spar', JSON.stringify(s)); }, spar());
await pg.goto(`http://127.0.0.1:9544/?lang=${LANG}&notch=1`);
await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 20000 });
await pg.evaluate(() => { window.__stang(); window.__stang(); window.__stang(); });
// räkna nya kunder per speltimme, och tålamodet de fick
await pg.evaluate(() => {
  window.__SIM.tid = 100; window.__SIM.kunder.length = 0;
  window.__tim = {}; window.__tal = {}; window.__sedda = new Set(); window.__koMax = 0; window.__trott = 0;
  setInterval(() => {
    const tim = Math.floor(8 + (window.__SIM.tid / 150) * 12);
    for (const k of window.__SIM.kunder) if (!window.__sedda.has(k.id)) { window.__sedda.add(k.id); window.__tim[tim] = (window.__tim[tim] || 0) + 1; (window.__tal[tim] ||= []).push(Math.round(k.talamod)); }
    window.__koMax = Math.max(window.__koMax, ...window.__SIM.ko.map((q) => q.length));
    (window.__tapp ||= {})[tim] = window.__S.b[0].dag.tappade - Object.entries(window.__tapp).filter(([h]) => +h < tim).reduce((a, [, v]) => a + v, 0);
  }, 50);
});
const bild = (n) => pg.screenshot({ path: `${ROOT}rusning-${W}-${n}.png` });
await pg.waitForFunction(() => window.__SIM.tid >= 113.5, null, { timeout: 30000 }); await pg.waitForTimeout(300); await bild('1700');
console.log('17:00 rusning', await pg.evaluate(async () => (await import('/js/butik.js')).rusning()), 'lapp', await pg.evaluate(() => window.__G.toast?.s));
await pg.waitForFunction(() => window.__SIM.tid >= 121, null, { timeout: 30000 }); await bild('1735');
await pg.waitForFunction(() => window.__SIM.tid >= 126, null, { timeout: 30000 }); await bild('1805');
console.log('18:05 rusning', await pg.evaluate(async () => (await import('/js/butik.js')).rusning()));
await pg.waitForFunction(() => window.__SIM.tid >= 150, null, { timeout: 40000 });
console.log('20:00 i butiken', JSON.stringify(await pg.evaluate(() => { const r = {}; for (const k of window.__SIM.kunder) r[k.fas] = (r[k.fas] || 0) + 1; return r; })), 'köer', JSON.stringify(await pg.evaluate(() => window.__SIM.ko.map((q) => q.length))));
const t0 = Date.now();
let kvitto = null;
for (let i = 0; i < 160; i++) { if (await pg.evaluate(() => window.__D.namn === 'kvitto')) { kvitto = Date.now() - t0; break; } await pg.waitForTimeout(250); }
await pg.waitForTimeout(600); await bild('kvitto');
const r = await pg.evaluate(() => ({ tim: window.__tim, tal: Object.fromEntries(Object.entries(window.__tal).map(([k, v]) => [k, Math.round(v.reduce((a, b) => a + b, 0) / v.length)])), koMax: window.__koMax, tappade: window.__S.b[0].dag.tappade, tapp: window.__tapp }));
console.log('kunder in per timme', JSON.stringify(r.tim), '· tålamod i snitt', JSON.stringify(r.tal), '· längsta kö', r.koMax, '· tappade', r.tappade, JSON.stringify(r.tapp));
console.log('kvittot kom efter', kvitto == null ? 'MER ÄN 40 s' : (kvitto / 1000).toFixed(1) + ' s');
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
