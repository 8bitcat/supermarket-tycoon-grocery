// r2-a4: det som ställs ut faller ner en ruta, studsar och dammar. Filmar med falsk klocka (en bild per 33 ms) och
// lägger bilderna i en remsa. node tools/fall.mjs   Bild: shots/fall-remsa.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import { execFileSync } from 'node:child_process';
const PORT = 9566, srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const fel = [];
const idag = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const b = {
  avd: { frukt: { lager: 5, alder: 0 } }, bygge: null, xp: 20, niva: 3, forb: {}, kassor: 1, folk: {},
  dag: { n: 4, salt: 0, kunder: 0, tappade: 0, tid: 40, varor: 0 }, intjant: 0, takt: 0, yta: 0, station: false,
  lay: [{ id: 'avd:frukt', c: 2, r: 6 }, { id: 'kassa:0', c: 6, r: 8 }],
};
const spar = {
  v: 1, skapad: Date.now() - 5 * 864e5, sessioner: 12, dagar: [idag()], mynt: 900, gem: 14, butik: 0, b: [b],
  kop: { own: {}, tx: [] }, svit: { n: 3, sista: idag() }, gava: { sista: idag() }, mal: { dag: '', lista: [] },
  vecka: { v: '', kunder: 0 }, kunderTot: 300, saltTot: 0, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true, bygg9: true },
  erbj: { start: 1, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true }, ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {},
};
const p = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
p.on('pageerror', (e) => fel.push(e.message));
await p.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await p.addInitScript((s) => { localStorage.setItem('grocery.spar', JSON.stringify(s)); }, spar);
await p.clock.install();
await p.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch&jul=0`);
await p.clock.runFor(3000);
await p.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_bygg'), null, { timeout: 15000 });
await p.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
await p.clock.runFor(500);
// flytta disken en ruta åt höger och ställ ner den
await p.evaluate(() => { window.__bygg.start('avd:frukt'); const g = window.__bygg.G(); g.c = 3; });
await p.clock.runFor(100);
await p.evaluate(() => window.__bygg.ok());
const o = await p.evaluate(() => { const o = window.__L.saker.find((s) => s.id === 'avd:frukt'); const el = document.getElementById('spel').getBoundingClientRect(), s = el.width / window.__Y.b; return { x: el.left + (o.x - 10) * s, y: el.top + (o.y - 30) * s, width: (o.w + 20) * s, height: 60 * s }; });
const bilder = [];
for (let i = 0; i < 14; i++) { const f = `shots/fall-${String(i).padStart(2, '0')}.png`; await p.screenshot({ path: f, clip: o }); bilder.push(f); await p.clock.runFor(33.334); }
execFileSync('python', ['-c', `
import sys
from PIL import Image
ims=[Image.open(f) for f in sys.argv[1:]]
w,h=ims[0].size
out=Image.new('RGB',(w*7,h*2))
for k,im in enumerate(ims): out.paste(im,((k%7)*w,(k//7)*h))
out.save('shots/fall-remsa.png')
import os
for f in sys.argv[1:]: os.remove(f)
`, ...bilder]);
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(0);
