// Prov utan nät (Apple 2.1a): alla anrop utanför den lokala servern bryts. Spelet ska ändå starta, visa guiden,
// ta betalt i kassan och öppna köpen, kompisarna och Fler spel utan fel.   node tools/utan-nat.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const srv = await startServer(8939);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
const fel = [];
p.on('pageerror', (e) => fel.push(e.message));
await p.route('**/*', (r) => (r.request().url().startsWith('http://127.0.0.1:8939/') ? r.continue() : r.abort()));
await p.goto('http://127.0.0.1:8939/?ny&lang=en');
await p.waitForFunction(() => !!window.__yta?.('guide_hoppa'), null, { timeout: 30000 });
for (const r of ['kop', 'vanner', 'fler', 'meny']) { await p.evaluate((r) => { window.__stang(); window.__visa(r); }, r); await p.waitForTimeout(1500); }
await p.evaluate(() => window.__stang());
await p.waitForTimeout(1000);
const ok = await p.evaluate(() => window.__S.mynt >= 0 && !!window.__yta('nav_kop'));
console.log(fel.length ? 'FEL: ' + fel.join(' | ') : 'inga fel', '·', ok ? 'spelet går utan nät' : 'SPELET STANNADE');
await b.close(); srv.close(); process.exit(fel.length || !ok ? 1 : 0);
