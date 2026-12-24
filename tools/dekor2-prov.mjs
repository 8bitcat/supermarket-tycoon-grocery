// Prov (24 dec): akvariet och tuggummiautomaten i listan och i butiken, kronpriset vid gemen, det första gratishoppet
// och att den som redan spelar behåller sina gemsiffror och andelar.   node tools/dekor2-prov.mjs [språk]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const LANG = process.argv[2] || 'sv', PORT = 9700 + Math.floor(Math.random() * 90), srv = await startServer(PORT), br = await chromium.launch({ args: ['--use-angle=d3d11'] }), fel = [];
const koll = (ok, s) => { console.log((ok ? '✓ ' : '✗ ') + s); if (!ok) fel.push(s); };
const idag = new Date().toLocaleDateString('sv-SE'), AVD = ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis', 'blommor', 'kaffe'];
const butik = (x = {}) => ({ avd: Object.fromEntries(AVD.map((a) => [a, { lager: 9, alder: 0 }])), bygge: null, xp: 5, niva: 22, forb: {}, kassor: 2, folk: { mira: 1, olle: 1 }, lay: [], yta: 4, station: true, dag: { n: 9, salt: 300, kunder: 10, tappade: 0, tid: 0, varor: 0 }, intjant: 5e5, takt: 20, ...x });
const spar = (x = {}, b = {}) => ({ v: 1, skapad: Date.now() - 9 * 864e5, sessioner: 20, dagar: [idag], mynt: 5e6, gem: 40, butik: 0, b: [butik(b)], kop: { own: { startkorg: true, extrakassa: true, dubbla: true, chef: true }, tx: [] }, svit: { n: 4, sista: idag }, gava: { sista: idag }, mal: { dag: '', lista: [] }, vecka: { v: '', kunder: 0 }, kunderTot: 500, saltTot: 1e6, ljud: { musik: 0, ljud: 0 }, sett: {}, erbj: { start: 1, startSedd: true, extrakassa: true, dubbla: true, chef: true, gemsack: true }, ab: 'a', nick: 'Prov', borta: 0, skylt: 0, guide: -1, stamSett: {}, stand: { v: '', dagar: [], dag: '', n: 0, hamtad: false }, standKort: 0, utse: { val: {}, ager: [] }, handelse: { dag: idag, vid: -1, senast: '' }, veckoPris: { v: '', plats: 0 }, ...x });
async function sida(s, extra = '') {
  const cx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }), p = await cx.newPage(); p.on('pageerror', (e) => fel.push('sidfel: ' + e.message));
  await p.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  if (s) await p.addInitScript((s) => { if (!localStorage.getItem('grocery.spar')) localStorage.setItem('grocery.spar', s); }, JSON.stringify(s));
  await p.goto(`http://127.0.0.1:${PORT}/?lang=${LANG}&notch&jul=0&vinter=0${extra}`); await p.waitForFunction(() => !!window.__S && !!window.__visa); await p.waitForTimeout(1200);
  await p.evaluate(() => { for (let i = 0; i < 6; i++) window.__stang(); }); await p.waitForTimeout(500); return p;
}
const mod = (p, kod) => p.evaluate(`Promise.all([import('/js/spar.js'), import('/js/data.js'), import('/js/rutnat.js')]).then(([m, d, R]) => (${kod}))`);
{ // den som redan spelar
  const p = await sida(spar({ nyDel: 3 }, { bygge: { avd: 'halsa', klart: Date.now() + 600e3, tid: 14400 } }), '&testkop=1');
  koll(await mod(p, 'm.S.gemNy') === false && await mod(p, 'd.gemForTid(600, m.S.gemNy) + "/" + d.gemForTid(2700, m.S.gemNy)') === '3/12', 'gammal sparfil: hoppen kostar 3 och 12 som förut');
  koll(await mod(p, 'm.nastaDel().kost') === 275000 && await mod(p, 'm.S.delGammal') === true, 'har betalat Byggnad: Inredning kostar 25 %, så att högst 50 % är kvar');
  koll(await mod(p, 'm.hoppKost()') === 0, 'det första hoppet är gratis');
  await p.evaluate(() => window.__visa('bygget', { avd: 'halsa' })); await p.waitForTimeout(700); await p.screenshot({ path: `shots/balans2-gratis-${LANG}.png` });
  koll(await mod(p, 'm.byggNu(m.hoppKost()) && m.S.gem === 40 && m.S.hoppat') === true, 'gratishoppet drar inga gem');
  await mod(p, "(m.B().avd.halsa = { lager: 5, alder: 0 }, m.B().bygge = { avd: 'deli', klart: Date.now() + 2700e3, tid: 28800 }, 1)"); koll(await mod(p, 'm.hoppKost()') === 12, 'nästa hopp kostar 12 gem');
  await p.evaluate(() => { window.__stang(); window.__visa('bygget', { avd: 'deli' }); }); await p.waitForTimeout(700); await p.screenshot({ path: `shots/balans2-hopp-${LANG}.png` });
  await p.evaluate(() => { window.__stang(); window.__visa('lager'); }); await p.waitForTimeout(700); await p.screenshot({ path: `shots/balans2-lager-${LANG}.png` });
  await p.evaluate(() => { window.__stang(); window.__visa('bygg', { flik: 3 }); }); await p.waitForTimeout(700); await p.screenshot({ path: `shots/balans2-utseende-${LANG}.png` });
  await p.context().close();
}
{ // inredningen
  const p = await sida(spar());
  await p.evaluate(() => window.__visa('bygg', { flik: 0 })); await p.waitForTimeout(500); await p.evaluate(() => { window.__D.rull = 9999; }); await p.waitForTimeout(500); await p.screenshot({ path: `shots/balans2-lista-${LANG}.png` });
  const f = await mod(p, 'm.S.mynt');
  koll(await mod(p, "m.kopDekor('akvarium') && m.kopDekor('automat')") === true && Math.abs(f - 60000 - await mod(p, 'm.S.mynt')) < 3000, 'akvariet och automaten kostar 25 000 och 35 000 i första butiken');
  await mod(p, "(m.B().dekor.push('vaxt', 'bank', 'docka', 'fontan'), R.ordnaAt(), m.iForradet().forEach((id) => { const q = R.hittaPlats(id); if (q) m.stallUt(id, q.c, q.r); }), 1)");
  await p.evaluate(() => { for (let i = 0; i < 4; i++) window.__stang(); }); await p.waitForTimeout(2500); await p.screenshot({ path: `shots/balans2-butik-${LANG}.png` });
  koll(await mod(p, "!!m.staller('dekor:akvarium') && !!m.staller('dekor:automat')"), 'båda står i butiken'); await p.context().close();
}
{ // ny spelare
  const p = await sida(null, '&ny'); koll(await mod(p, 'm.S.gemNy') === true && await mod(p, 'd.gemForTid(600, m.S.gemNy) + "/" + d.gemForTid(2700, m.S.gemNy)') === '6/15', 'ny sparfil: hoppen kostar 6 och 15'); await p.context().close();
}
await br.close(); srv.close?.(); console.log(fel.length ? 'FEL: ' + fel.join(' · ') : 'inga fel'); process.exit(fel.length ? 1 : 0);
