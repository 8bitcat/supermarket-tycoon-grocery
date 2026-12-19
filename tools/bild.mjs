// Tar skärmbilder av spelet i iPhone-storlek: node tools/bild.mjs <namn> [query] [väntan ms] [js att köra före bilden]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [namn = 'prov', q = '?ny&lang=sv&notch', vanta = '2500', js = ''] = process.argv.slice(2);
const srv = startServer(8937);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
const fel = [];
p.on('pageerror', (e) => fel.push('FEL: ' + e.message));
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') fel.push(m.type() + ': ' + m.text()); });
await p.goto('http://localhost:8937/' + q);
await p.waitForTimeout(+vanta);
if (js) { await p.evaluate(js); await p.waitForTimeout(600); }
await p.screenshot({ path: `shots/${namn}.png` });
console.log(fel.join('\n') || 'inga fel');
await b.close(); srv?.close?.(); process.exit(0);
