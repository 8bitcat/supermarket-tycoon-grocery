// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv|de…|alla] [iphone69|iphone65|ipad]
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap  → app/store/iap/granskning.jpg (köpen i spelet, 1242×2208)
// Bilderna (r2-p3, 1.1): 1 stormarknaden i största storleken full av kunder, 2 byggläget när en disk ställs ut på
// rutnätet, 3 Hildas lilla hörnbutik där allt börjar, 4 dagens kvitto, 5 personalen, 6 stamkundernas uppdrag.
// Klockan står på 19 januari 2027, så att ingen julkampanj syns.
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

const NU = new Date('2027-01-19T11:00:00');
const AVD = ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis', 'blommor', 'kaffe', 'halsa', 'deli'];
// stor: stormarknaden (11 × 10 rutor) på nivå 24 med alla tio avdelningar, tre kassor och korgstationen.
// liten: Hildas hörnbutik (7 × 4) på nivå 3 med frukt och bröd. Sakerna ställs upp med «Ordna» när sidan har laddat.
function spar(typ) {
  const d = NU, idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nu = NU.getTime(), stor = typ === 'stor';
  const avd = stor ? AVD : ['frukt', 'brod'];
  const b = {
    avd: Object.fromEntries(avd.map((a) => [a, { lager: 99, alder: 0 }])), bygge: null, xp: stor ? 120 : 30, niva: stor ? 24 : 3,
    forb: stor ? { skylt: 3, vagn: 2, hylla: 2, kyl: 1, musik: 1, pris: 1 } : {}, kassor: stor ? 3 : 1,
    folk: stor ? { mira: 3, tove: 2, olle: 2, greta: 1 } : {}, dag: { n: stor ? 30 : 4, salt: 2140, kunder: 38, tappade: 1, tid: 64, varor: 96 },
    intjant: stor ? 90000 : 900, takt: 90, yta: stor ? 4 : 0, steg: stor ? 3 : 0, station: stor,
  };
  return {
    v: 1, skapad: nu - 30 * 864e5, sessioner: 60, dagar: [idag], mynt: stor ? 482500 : 1250, gem: 64, butik: 0, b: [b],
    kop: { own: {}, tx: [] }, svit: { n: 6, sista: idag }, gava: { sista: idag }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 1460, saltTot: 61200, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true, bygg9: true, byggut: true, grannar: [...AVD] },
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
  async function sida(typ) {
    const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr });
    pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
    await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
    await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
    await pg.route('**/grocery.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
    await pg.clock.setSystemTime(NU);
    await pg.addInitScript((s) => { localStorage.setItem('grocery.spar', JSON.stringify(s)); }, spar(typ));
    await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${enh.startsWith('iphone') || IAP ? '&notch=1' : ''}&jul=0&snatt=0&vinter=${IAP ? 1 : 0}&byggut=0`);
    await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 20000 });
    // hyllorna nästan fulla (kapaciteten räknas av spelet) och reaskylten uppe, så att butiken är full av kunder
    await pg.evaluate(async () => {
      const m = await import('/js/spar.js');
      window.__stang(); window.__ordna.ordna(); window.__G.bygg = null;
      m.oppnaAvd().forEach((d, i) => { m.B().avd[d].lager = Math.max(1, m.kap() - (i % 3)); });
      m.S.skylt = Date.now() + 600e3;
      for (let i = 0; i < 4; i++) window.__stang();
      window.__G.toast = null;
    });
    return pg;
  }
  const bild = async (pg, vanta = 500) => { await pg.waitForTimeout(vanta); await pg.evaluate(() => window.__SIM.kunder.forEach((k) => { if (k.bubbla?.typ === 'prat') k.bubbla = null; }) || (window.__G.toast = null)); await pg.screenshot({ path: path.join(mapp, `${enh}-${++n}.png`) }); };

  if (IAP) {
    const pg = await sida('stor');
    await pg.evaluate(() => window.__visa('kop'));
    await pg.waitForTimeout(1400); await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
    console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
  }
  const tryck = async (pg, id) => {
    const z = await pg.evaluate((id) => { const z = window.__yta(id); if (!z) return null; const r = document.getElementById('spel').getBoundingClientRect(); return { x: r.left + (z.x + z.w / 2) / window.__Y.b * r.width, y: r.top + (z.y + z.h / 2) / window.__Y.h * r.height }; }, id);
    if (!z) { fel.push(`${lang} ${enh}: saknar ${id}`); return; }
    await pg.mouse.click(z.x, z.y); await pg.waitForTimeout(400);
  };
  const pg = await sida('stor');
  // 1. stormarknaden full av kunder (de kommer in medan spelet går)
  for (let i = 0; i < 40; i++) { await pg.waitForTimeout(500); await pg.evaluate(() => { window.__stang(); window.__G.toast = null; if (window.__SIM.kunder.length < 16) window.__nyKund?.(); }); }
  await bild(pg, 300);
  // 2. byggläget: delikatessdisken står i förrådet och ställs ut på en ledig ruta
  await pg.evaluate(async () => { const m = await import('/js/spar.js'); m.taBort('avd:deli'); window.__visa('bygg', { flik: 0 }); });
  await pg.waitForTimeout(900); await tryck(pg, 'stall_avd:deli');
  await bild(pg, 900);
  await pg.evaluate(async () => { window.__G.bygg = null; window.__stang(); const m = await import('/js/spar.js'), r = await import('/js/rutnat.js'); const p = r.hittaPlats('avd:deli'); if (p) m.stallUt('avd:deli', p.c, p.r); });
  // 3. Hildas lilla hörnbutik, där allt börjar
  const pg3 = await sida('liten');
  for (let i = 0; i < 24; i++) { await pg3.waitForTimeout(500); await pg3.evaluate(() => { window.__stang(); window.__G.toast = null; if (window.__SIM.kunder.length < 5) window.__nyKund?.(); }); }
  await bild(pg3, 300);
  await pg3.close();
  // 4. dagens kvitto vid stängning
  await pg.evaluate(() => { window.__stang(); window.__visa('kvitto', { n: 30, kunder: 164, varor: 418, tappade: 1, salt: 48700, bonus: 4870, rad: '' }); });
  await bild(pg, 1800);
  // 5. personalen och kassorna
  await pg.evaluate(() => { window.__stang(); window.__stang(); window.__visa('folk'); });
  await bild(pg, 1400);
  // 6. stamkundernas uppdrag
  await pg.evaluate(() => { window.__stang(); window.__visa('mal'); });
  await bild(pg, 1400);
  await pg.close();
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
}
await br.close(); srv.close();
if (fel.length) { console.log('FEL:\n' + fel.join('\n')); process.exit(1); }
