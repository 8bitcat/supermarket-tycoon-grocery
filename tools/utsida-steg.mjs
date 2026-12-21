// 21 dec: gräset och parkeringen i butikens steg. node tools/utsida-steg.mjs [bredd höjd] → shots/utsida-<bredd>-<fall>.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const [W = '390', H = '844'] = process.argv.slice(2);
await startServer(9572);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const fel = [];
const idag = () => new Date().toISOString().slice(0, 10);
function spar({ avd, yta, steg, niva = 12 }) {
  const b = { avd: Object.fromEntries(avd.map((a) => [a, { lager: 5, alder: 0 }])), bygge: null, xp: 20, niva, forb: {}, kassor: 2, folk: {},
    dag: { n: 6, salt: 0, kunder: 0, tappade: 0, tid: 40, varor: 0 }, intjant: 0, takt: 0, yta, station: true, steg };
  return { v: 1, skapad: Date.now() - 5 * 864e5, sessioner: 12, dagar: [idag()], mynt: 90000, gem: 14, butik: 0, b: [b],
    kop: { own: {}, tx: [] }, svit: { n: 3, sista: idag() }, gava: { sista: idag() }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 300, saltTot: 0, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true, bygg9: true },
    erbj: { start: 1, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true }, ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {} };
}
const fall = [
  ['ny', null],
  ['s0', spar({ avd: ['frukt', 'brod', 'mejeri', 'frys'], yta: 1, steg: 0 })],
  ['s1', spar({ avd: ['frukt', 'brod', 'mejeri', 'frys', 'kott'], yta: 2, steg: 1 })],
  ['s2', spar({ avd: ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'nyhet'], yta: 3, steg: 2 })],
  ['s3', spar({ avd: ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'nyhet', 'drick', 'blommor', 'kaffe', 'deli'], yta: 9, steg: 3 })],
];
for (const [namn, s] of fall) {
  const p = await br.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => fel.push(namn + ': ' + e.message));
  await p.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  if (s) await p.addInitScript((s) => localStorage.setItem('grocery.spar', JSON.stringify(s)), s);
  await p.goto(`http://127.0.0.1:9572/?${s ? '' : 'ny&'}lang=sv&notch&jul=0&snatt=0`);
  await p.waitForFunction(() => !!window.__L?.klar, null, { timeout: 15000 });
  await p.waitForTimeout(s ? 14000 : 1500);
  await p.screenshot({ path: `shots/utsida-${W}-${namn}.png` });
  await p.close();
}
console.log(fel.length ? fel.join('\n') : 'inga fel');
await br.close(); process.exit(0);
