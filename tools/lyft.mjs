// Prov av lyftet mellan butikens steg: node tools/lyft.mjs. Gammal sparfil (utan steg) med 2 avdelningar, sedan öppnas
// fler avdelningar och butiken ska lyftas 0→1→2→3 med rand, text och konfetti. Bilder: shots/pixelcity-lyft-*.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const srv = await startServer(9552);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
const fel = [];
pg.on('pageerror', (e) => fel.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const spar = { v: 1, skapad: Date.now() - 11 * 864e5, sessioner: 30, dagar: [idag], mynt: 9000, gem: 14, butik: 0,
  b: [{ avd: { frukt: { lager: 6, alder: 0 }, brod: { lager: 6, alder: 0 } }, bygge: null, xp: 120, niva: 20, forb: {}, kassor: 1, folk: {}, dag: { n: 12, salt: 0, kunder: 0, tappade: 0, tid: 40, varor: 0 }, intjant: 0, takt: 0 }],
  kop: { own: {}, tx: [] }, svit: { n: 6, sista: idag }, gava: { sista: idag }, mal: { dag: '', lista: [] }, vecka: { v: '', kunder: 0 }, kunderTot: 1460, saltTot: 0, ljud: { musik: 0, ljud: 0 },
  sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true }, erbj: { start: 1, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true }, ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {} };
await pg.addInitScript((s) => { if (!sessionStorage.getItem('satt')) { localStorage.setItem('grocery.spar', JSON.stringify(s)); sessionStorage.setItem('satt', '1'); } }, spar);
await pg.goto('http://127.0.0.1:9552/?lang=' + (process.argv[2] || 'sv') + '&notch&jul=0');
await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 15000 });
const steg = () => pg.evaluate(() => window.__S.b[0].steg);
await pg.waitForTimeout(2500);
console.log('gammal sparfil utan steg, 2 avdelningar → steg', await steg(), '(ska vara 0, utan lyft:', await pg.evaluate(() => !window.__SIM.lyft), ')');
for (const [till, avd] of [[1, ['mejeri']], [2, ['frys', 'kott']], [3, ['godis', 'blommor', 'kaffe']]]) {
  await pg.evaluate((avd) => { for (let i = 0; i < 5; i++) window.__stang(); for (const a of avd) window.__S.b[0].avd[a] = { lager: 6, alder: 0 }; }, avd);
  await pg.waitForFunction(() => !!window.__SIM.lyft, null, { timeout: 5000 }).catch(() => fel.push('inget lyft till ' + till));
  await pg.waitForTimeout(800); await pg.screenshot({ path: `shots/pixelcity-lyft-${till}a.png` });
  await pg.waitForTimeout(900); await pg.screenshot({ path: `shots/pixelcity-lyft-${till}b.png` });
  await pg.waitForTimeout(2200);
  console.log('lyft till', till, '→ steg', await steg(), 'lyft pågår:', await pg.evaluate(() => !!window.__SIM.lyft));
}
await pg.reload(); await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 15000 }); await pg.waitForTimeout(2500);
console.log('efter omstart: steg', await steg(), 'lyft:', await pg.evaluate(() => !!window.__SIM.lyft));
// stationen öppnar Bygg → Förbättringar
await pg.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
const z = await pg.evaluate(() => { const z = window.__yta('station'); if (!z) return null; const r = document.getElementById('spel').getBoundingClientRect(); return { x: r.left + (z.x + z.w / 2) / window.__Y.b * r.width, y: r.top + (z.y + z.h / 2) / window.__Y.h * r.height }; });
if (!z) fel.push('saknar yta station'); else { await pg.mouse.click(z.x, z.y); await pg.waitForTimeout(900); console.log('station → ruta', await pg.evaluate(async () => window.__D.namn + ' flik ' + window.__D.flik + ' senast ' + (await import('/js/yta.js')).senasteYta() + ' guide ' + window.__guide() + ' z ' + JSON.stringify(window.__yta('station')))); await pg.screenshot({ path: 'shots/pixelcity-forb.png' }); }
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
