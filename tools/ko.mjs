// Prov av kön (node tools/ko.mjs [bredd höjd] [a|b|c]) (m8/a1), kunderna på skärmen (a3) och bubblorna (a4): node ko.mjs [bredd höjd] [scen]
// UT: ko… = fulla köer, annat = vanliga kunder (bilderna heter shots/<UT>-<scen>-<bredd>-N.png)
// scen: a = kassa 1 utan kassörska + kassa 2 med Tove, b = 3 kassor + självscanning, alla bemannade
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [W = '390', H = '844', SCEN = 'b', UT = 'ko'] = process.argv.slice(2);
const ROOT = 'C:/GamesProjects/supermarket-tycoon-grocery/shots/';
function spar() {
  const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nu = Date.now();
  const avd = SCEN === 'c' ? ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis', 'blommor', 'kaffe', 'halsa', 'deli'] : ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis'];
  const folk = SCEN === 'a' ? { tove: 1, olle: 1 } : { mira: 1, tove: 1, olle: 1, sixten: 1 };
  return {
    v: 1, skapad: nu - 11 * 864e5, sessioner: 30, dagar: [idag], mynt: 48250, gem: 64, butik: 0,
    b: [{ avd: Object.fromEntries(avd.map((a) => [a, { lager: 99, alder: 0 }])), bygge: null, xp: 120, niva: SCEN === 'c' ? 18 : 9, forb: { skylt: 3, vagn: 2, hylla: 2, kyl: 1, musik: 0, pris: 1 },
      kassor: SCEN === 'a' ? 2 : 3, folk, dag: { n: 12, salt: 2140, kunder: 38, tappade: 1, tid: 64, varor: 96 }, intjant: 41000, takt: 90 }],
    kop: { own: SCEN === 'a' ? {} : { extrakassa: true }, tx: [] }, svit: { n: 6, sista: idag }, gava: { sista: idag }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 1460, saltTot: 61200, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true },
    erbj: { start: nu - 100 * 3600e3, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true },
    ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {},
  };
}
const srv = await startServer(9531);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2 });
const fel = [];
pg.on('pageerror', (e) => fel.push(e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/grocery.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
await pg.addInitScript((s) => { localStorage.setItem('grocery.spar', JSON.stringify(s)); }, spar());
await pg.goto(`http://127.0.0.1:9531/?lang=sv&notch=1`);
await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 20000 });
await pg.evaluate(async () => { const m = await import('/js/spar.js'); m.oppnaAvd().forEach((d, i) => { m.B().avd[d].lager = Math.max(1, m.kap(d) - (i % 3)); }); window.__stang(); window.__stang(); window.__stang(); });
console.log('plan', JSON.stringify(await pg.evaluate(() => ({ b: window.__Y.b, h: window.__Y.h, korr: window.__L.korr, kassaY: window.__L.kassaY, rad: window.__L.rad, rad3: window.__L.plats.deli.y + 30, sw: window.__L.sw }))));
// många kunder snabbt, så att köerna blir fulla
// UT = 'prat': stamkunder vid hyllor på alla rader, en bild per pratbubbla och vilka önskningar de sa (a4)
if (UT === 'prat') {
  if (process.env.NIVA) await pg.evaluate(async (n) => { const m = await import('/js/spar.js'); m.B().niva = n; }, +process.env.NIVA);
  // ONSKA=1: slumpen ger alltid önskan när den är tillåten (så att provet visar vad stamkunderna får önska)
  if (process.env.ONSKA) await pg.evaluate(() => { const r = Math.random; Math.random = () => (new Error().stack.includes('stam') ? 0.1 : r()); });
  await pg.evaluate(() => { window.__prat = []; let i = 0; const avd = ['frukt', 'kott', 'kaffe', 'deli', 'brod', 'godis', 'halsa', 'mejeri'];
    window.__pi = setInterval(() => { if (i < 16) { const k = window.__nyKund({ stam: i % 8, lista: [avd[i % 8]], n: 1 }); k.fart = 2; i++; } }, 1500);
    setInterval(() => { for (const k of window.__SIM.kunder) if (k.prat && !k.__sedd) { k.__sedd = true; window.__prat.push(k.prat); } }, 100); });
  let n = 0;
  for (let i = 0; i < 70 && n < 6; i++) {
    await pg.waitForTimeout(500);
    const pos = await pg.evaluate(() => { const k = window.__SIM.kunder.find((k) => k.bubbla?.typ === 'prat' && k.pratPos && !k.__bild); if (!k) return null; k.__bild = true; return { ...k.pratPos, poang: k.pratPos.poang, rad: Math.round((k.y - window.__L.radY0) / window.__L.rad) }; });
    if (pos) { n++; console.log('bubbla', JSON.stringify(pos)); await pg.screenshot({ path: `${ROOT}prat-${SCEN}-${W}-${n}.png` }); }
  }
  console.log('sagt:', JSON.stringify(await pg.evaluate(() => window.__prat)));
  console.log(fel.join('\n') || 'inga fel');
  await br.close(); srv.close(); process.exit(0);
}
// UT = 'ko…': många kunder snabbt med samma lista (fulla köer); annars vanliga kunder lite tätare än i spelet
await pg.evaluate((ko) => {
  window.__ko = ko ? setInterval(() => { if (window.__SIM.kunder.length < 22) { const k = window.__nyKund({ lista: ['frukt', 'brod', 'mejeri'], n: 3 }); k.fart = 2.5; } }, 350)
    : setInterval(() => { if (window.__SIM.kunder.length < 16) window.__nyKund(); }, 900);
}, UT.startsWith('ko'));
await pg.evaluate(() => { window.__utMax = 0; setInterval(() => { window.__utMax = Math.max(window.__utMax, window.__SIM.kunder.filter((k) => k.x - 8 < 0 || k.x + 8 > window.__Y.b).length); }, 100); });
for (let i = 1; i <= 4; i++) {
  await pg.waitForTimeout(i === 1 ? 9000 : 2500);
  if (i === 3) await pg.evaluate(() => window.__SIM.ko.forEach((q) => q.slice(1).forEach((k, n) => { if (n % 2 === 0) k.talamod = 6; })));
  await pg.evaluate(() => { window.__stang(); });
  console.log('köer', JSON.stringify(await pg.evaluate(() => window.__SIM.ko.map((q) => q.length))),
    'utanför', await pg.evaluate(() => window.__SIM.kunder.filter((k) => k.x - 8 < 0 || k.x + 8 > window.__Y.b).length),
    'plockar', await pg.evaluate(() => window.__SIM.kunder.filter((k) => k.fas === 'plocka').length),
    'framför lappen', await pg.evaluate(() => window.__SIM.kunder.filter((k) => k.fas === 'plocka' && k.x + 5 > window.__L.plats[k.lista[0]].lappX).length));
  await pg.screenshot({ path: `${ROOT}${UT}-${SCEN}-${W}-${i}.png` });
}
console.log('utanför skärmen (mest samtidigt under provet):', await pg.evaluate(() => window.__utMax));
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
