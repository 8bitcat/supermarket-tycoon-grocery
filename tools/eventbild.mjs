// Bilderna till In-App Eventet «Bygg ut-veckan» (app/tools/asc-event.mjs bilder byggut app/store/event/byggut):
// stormarknaden i största storleken full av kunder, ur spelets egen bild. Utan toppraden och knapparna längst ner,
// förstorad med heltal och utan utjämning, så att varje bildpunkt blir ett rent block.
//   kort.jpg 1920×1080 = utsnittet 192×108 × 10 (hela butiken i bredd), sida.jpg 1080×1920 = utsnittet 90×160 × 12
// Klockan ställs på 19 januari 2027 (eventveckan), så att kampanjen i skyltfönstret inte är julbordet.
//   node tools/eventbild.mjs  →  app/store/event/byggut/  (och shots/event-hel.png med hela skärmen)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'app', 'store', 'event', 'byggut'); fs.mkdirSync(OUT, { recursive: true });
const PORT = 9700 + Math.floor(Math.random() * 200);
const srv = await startServer(PORT);
const NU = new Date('2027-01-19T11:00:00');
const idag = () => { const d = NU; return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const AVD = ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis', 'blommor', 'kaffe', 'halsa', 'deli'];
const b = {
  avd: Object.fromEntries(AVD.map((a) => [a, { lager: 10, alder: 0 }])), bygge: null, xp: 20, niva: 24, forb: { skylt: 3, vagn: 2, hylla: 2, kyl: 1, musik: 1, pris: 1 },
  kassor: 3, folk: { mira: 2, tove: 2, olle: 1, greta: 1 }, dag: { n: 30, salt: 0, kunder: 0, tappade: 0, tid: 40, varor: 0 }, intjant: 90000, takt: 90, yta: 4, steg: 3, station: true,
};
const spar = {
  v: 1, skapad: NU.getTime() - 30 * 864e5, sessioner: 60, dagar: [idag()], mynt: 90000, gem: 40, butik: 0, b: [b],
  kop: { own: {}, tx: [] }, svit: { n: 3, sista: idag() }, gava: { sista: idag() }, mal: { dag: '', lista: [] },
  vecka: { v: '', kunder: 0 }, kunderTot: 3000, saltTot: 0, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true, bygg9: true, byggut: true },
  erbj: { start: 1, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true }, ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {},
};
const br = await chromium.launch();
const p = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const fel = []; p.on('pageerror', (e) => fel.push(e.message));
await p.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await p.clock.setSystemTime(NU);
await p.addInitScript((s) => { localStorage.setItem('grocery.spar', JSON.stringify(s)); }, spar);
await p.goto(`http://127.0.0.1:${PORT}/?lang=en&jul=0&snatt=0&vinter=0&byggut=0`);
await p.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_bygg'), null, { timeout: 20000 });
const vanta = (ms) => p.waitForTimeout(ms);
const stang = () => p.evaluate(() => { for (let i = 0; i < 6; i++) window.__stang(); });
await stang(); await vanta(600);
// ställ upp allt som står i förrådet snyggt och stäng flyttläget
await p.evaluate(() => { window.__ordna.ordna(); window.__G.bygg = null; }); await vanta(400); await stang();
// kunder i 20 sekunder, så att gångarna och köerna fylls
for (let i = 0; i < 40; i++) { await vanta(500); await p.evaluate(() => { for (let i = 0; i < 6; i++) window.__stang(); window.__G.toast = null; if (window.__SIM.kunder.length < 14) window.__nyKund?.(); }); }
await p.screenshot({ path: path.join(ROOT, 'shots', 'event-hel.png') });
const bilder = await p.evaluate(() => {
  const src = document.getElementById('spel'), L = window.__L, Y = window.__Y, k = src.width / Y.b;
  const gw = 11 * 16, gh = 10 * 16;
  const ut = (sx, sy, sw, sh, s) => {
    const c = document.createElement('canvas'); c.width = sw * s; c.height = sh * s;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.drawImage(src, sx * k, sy * k, sw * k, sh * k, 0, 0, sw * s, sh * s);
    return c.toDataURL('image/jpeg', 0.92);
  };
  const mx = L.gx0 + gw / 2, my = L.gy0 + gh / 2;
  return { kort: ut(Math.round(mx - 96), L.gy0 - 10, 192, 108, 10), sida: ut(Math.round(mx - 45), L.gy0 - 10, 90, 160, 12), info: { k, gx0: L.gx0, gy0: L.gy0, kunder: window.__SIM.kunder.length } };
});
for (const n of ['kort', 'sida']) fs.writeFileSync(path.join(OUT, n + '.jpg'), Buffer.from(bilder[n].split(',')[1], 'base64'));
console.log(JSON.stringify(bilder.info), fel.length ? 'FEL: ' + fel.join(' | ') : 'inga fel');
await br.close(); srv.close();
