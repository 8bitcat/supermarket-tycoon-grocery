// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv|de…|alla] [iphone69|iphone65|ipad]
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap  → app/store/iap/granskning.jpg (köpen i spelet, 1242×2208)
// Bilderna: 1 butiken full av kunder, 2 dagens kvitto, 3 bygget (avdelningarna), 4 personalen, 5 stamkundernas uppdrag,
// 6 Torgets saluhall med åtta avdelningar.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9100 + Math.floor(Math.random() * 300);
const IAP = process.argv[2] === 'iap';
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const SPRAK = IAP ? ['en'] : process.argv[2] === 'alla' ? ALLA : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 }, iap: { vp: [414, 736], dpr: 3 } };
const ENHETER = IAP ? ['iap'] : process.argv[3] ? [process.argv[3]] : ['iphone69', 'iphone65', 'ipad'];

// en spelare som kommit en bit: Hildas hörnbutik på nivå 9 med sex avdelningar, två kassor och tre anställda
function spar(saluhall) {
  const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nu = Date.now();
  const butik = (avd, o) => ({
    avd: Object.fromEntries(avd.map((a) => [a, { lager: 99, alder: 0 }])), bygge: null, xp: 120, niva: 9, forb: { skylt: 3, vagn: 2, hylla: 2, kyl: 1, musik: 1, pris: 1 },
    kassor: 2, folk: { mira: 2, tove: 1, olle: 1 }, dag: { n: 12, salt: 2140, kunder: 38, tappade: 1, tid: 64, varor: 96 }, intjant: 41000, takt: 90, ...o,
  });
  const b = [butik(['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis'])];
  if (saluhall) {
    b.push(butik(['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis', 'blommor', 'kaffe'], { niva: 13 }));
    b.push(butik(['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis', 'blommor', 'kaffe', 'halsa'], { niva: 16, kassor: 3, folk: { mira: 3, tove: 2, olle: 2, greta: 1, sixten: 1 } }));
  }
  return {
    v: 1, skapad: nu - 11 * 864e5, sessioner: 30, dagar: [idag], mynt: saluhall ? 38500000 : 48250, gem: 64, butik: saluhall ? 2 : 0, b,
    kop: { own: {}, tx: [] }, svit: { n: 6, sista: idag }, gava: { sista: idag }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 1460, saltTot: 61200, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true },
    erbj: { start: nu - 100 * 3600e3, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true },
    ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {},
  };
}

const fel = [];
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
for (const lang of SPRAK) for (const enh of ENHETER) {
  const E = ENHET[enh];
  const mapp = IAP ? path.join(ROOT, 'app', 'store', 'iap') : path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  let n = 0;
  async function sida(saluhall) {
    const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr });
    pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
    await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
    await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
    await pg.route('**/grocery.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
    await pg.addInitScript((s) => { localStorage.setItem('grocery.spar', JSON.stringify(s)); }, spar(saluhall));
    await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${enh.startsWith('iphone') || IAP ? '&notch=1' : ''}`);
    await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 20000 });
    // hyllorna nästan fulla (kapaciteten räknas av spelet) och reaskylten uppe, så att butiken är full av kunder
    await pg.evaluate(async () => {
      const m = await import('/js/spar.js');
      m.oppnaAvd().forEach((d, i) => { m.B().avd[d].lager = Math.max(1, m.kap(d) - (i % 3)); });
      m.S.skylt = Date.now() + 600e3;
      window.__stang();
    });
    return pg;
  }
  const bild = async (pg, vanta = 500) => { await pg.waitForTimeout(vanta); await pg.evaluate(() => window.__SIM.kunder.forEach((k) => { if (k.bubbla?.typ === 'prat') k.bubbla = null; })); await pg.screenshot({ path: path.join(mapp, `${enh}-${++n}.png`) }); };

  if (IAP) {
    const pg = await sida(false);
    await pg.evaluate(() => window.__visa('kop'));
    await pg.waitForTimeout(1400); await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
    console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
  }
  const pg = await sida(false);
  // 1. butiken full av kunder (de kommer in medan spelet går)
  await pg.waitForTimeout(20000); await pg.evaluate(() => window.__stang());
  await bild(pg, 300);
  // 2. dagens kvitto vid stängning
  await pg.evaluate(() => window.__visa('kvitto', { n: 12, kunder: 64, varor: 158, tappade: 1, salt: 4870, bonus: 487, rad: '' }));
  await bild(pg, 1800);
  // 3. bygget: avdelningarna
  await pg.evaluate(() => { window.__stang(); window.__stang(); window.__visa('bygg', { flik: 0 }); });
  await bild(pg, 1400);
  // 4. personalen och kassorna
  await pg.evaluate(() => { window.__stang(); window.__visa('folk'); });
  await bild(pg, 1400);
  // 5. stamkundernas uppdrag
  await pg.evaluate(() => { window.__stang(); window.__visa('mal'); });
  await bild(pg, 1400);
  await pg.close();
  // 6. Stationens stormarknad med nio avdelningar och tre kassor
  const pg2 = await sida(true);
  await pg2.waitForTimeout(15000); await pg2.evaluate(() => window.__stang());
  await bild(pg2, 300);
  await pg2.close();
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
}
await br.close(); srv.close();
if (fel.length) { console.log('FEL:\n' + fel.join('\n')); process.exit(1); }
