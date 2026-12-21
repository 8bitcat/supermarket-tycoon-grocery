// Prov av butikens steg (fult → fint) och korg/vagn: node tools/steg.mjs [bredd höjd] [språk] [väntan s]
// Bilder: shots/pixelcity-steg<0..3>-<korg|vagn>.png. Fel i konsolen skrivs ut.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [W = '390', H = '844', LANG = 'sv', SEK = '14'] = process.argv.slice(2);
const ORD = ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis', 'blommor', 'kaffe', 'halsa', 'deli'];
function spar(nAvd, vagn, butik = 0) {
  const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const avd = ORD.slice(0, nAvd);
  const b = () => ({ avd: Object.fromEntries(avd.map((a, i) => [a, { lager: 6 - (i % 3 === 2 ? 3 : 0), alder: 0 }])), bygge: null, xp: 120, niva: 3 + nAvd * 2, forb: vagn ? { vagn } : {}, kassor: nAvd >= 8 ? 4 : nAvd >= 5 ? 3 : nAvd >= 3 ? 2 : 1, folk: nAvd >= 5 ? { mira: 1, tove: 1 } : {},
    dag: { n: 12, salt: 0, kunder: 0, tappade: 0, tid: 40, varor: 0 }, intjant: 0, takt: 0 });
  return {
    v: 1, skapad: Date.now() - 11 * 864e5, sessioner: 30, dagar: [idag], mynt: 9000, gem: 14, butik,
    b: Array.from({ length: butik + 1 }, b),
    kop: { own: {}, tx: [] }, svit: { n: 6, sista: idag }, gava: { sista: idag }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 1460, saltTot: 0, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true },
    erbj: { start: 1, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true }, ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {},
  };
}
const srv = await startServer(9551);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const fel = [];
const VAL = process.env.VAL ? process.env.VAL.split(',') : null;
for (const [namn, nAvd, vagn, butik, extra] of [['steg0-korg', 2, 0, 0, ''], ['steg1-korg', 4, 0, 0, ''], ['steg2-vagn', 6, 1, 0, ''], ['steg3-korg', 10, 0, 0, ''], ['steg3-vagn', 10, 2, 0, ''], ['steg3-jul', 10, 2, 0, '&jul=1'], ['steg3-butik2', 10, 1, 1, '']]) {
  if (VAL && !VAL.includes(namn)) continue;
  const pg = await br.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 3 });
  pg.on('pageerror', (e) => fel.push(namn + ': ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
  pg.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('ERR_') && !m.text().includes('503')) fel.push(namn + ': ' + m.text()); });
  await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.addInitScript((s) => { localStorage.setItem('grocery.spar', JSON.stringify(s)); }, spar(nAvd, vagn, butik));
  await pg.goto(`http://127.0.0.1:9551/?lang=${LANG}&notch${extra || '&jul=0'}`);
  try { await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 15000 }); } catch { fel.push(namn + ': startade inte'); await pg.screenshot({ path: `shots/pixelcity-${namn}.png` }); await pg.close(); continue; }
  await pg.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
  for (let i = 0; i < +SEK; i++) { await pg.waitForTimeout(1000); await pg.evaluate(() => { for (let i = 0; i < 3; i++) window.__stang(); if (Math.random() < 0.6) window.__nyKund?.(); }); }
  await pg.screenshot({ path: `shots/pixelcity-${namn}${W === '390' ? '' : '-' + W}.png` });
  console.log(namn, await pg.evaluate(() => JSON.stringify({ steg: window.__S.b[window.__S.butik].steg, kunder: window.__SIM.kunder?.length })));
  await pg.close();
}
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
