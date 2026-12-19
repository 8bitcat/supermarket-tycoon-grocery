// Prov av väggens texter (rättningen av kampanjskylten): node tools/vagg.mjs [språk,språk …] [bredd,bredd …]
// Räknar ut kampanjskylten, dagens nummer, lagerdörrens text, klockan, fönstret och anslagstavlan för alla kampanjer
// (och julbordet), dag 1, 12 och 123, på alla 15 språk i 375 och 430 punkters bredd, och skriver ut varje överlapp.
// Bilder av väggen: shots/vagg-<språk>-<bredd>.png
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const SPRAK = (process.argv[2] || 'en,sv,de,fr,es,it,pt,nl,da,nb,fi,pl,tr,id,ms').split(',');
const BREDD = (process.argv[3] || '375,430').split(',').map(Number);
const BILD = ['fi', 'nl', 'pt', 'de', 'fr'];
function spar() {
  const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const avd = ['frukt', 'brod', 'mejeri', 'frys', 'kott', 'godis', 'blommor', 'kaffe', 'halsa', 'deli'];
  return {
    v: 1, skapad: Date.now() - 11 * 864e5, sessioner: 30, dagar: [idag], mynt: 48250, gem: 64, butik: 0,
    b: [{ avd: Object.fromEntries(avd.map((a) => [a, { lager: 6, alder: 0 }])), bygge: null, xp: 120, niva: 18, forb: {}, kassor: 1, folk: {},
      dag: { n: 12, salt: 0, kunder: 0, tappade: 0, tid: 40, varor: 0 }, intjant: 0, takt: 0 }],
    kop: { own: {}, tx: [] }, svit: { n: 6, sista: idag }, gava: { sista: idag }, mal: { dag: '', lista: [] },
    vecka: { v: '', kunder: 0 }, kunderTot: 1460, saltTot: 0, ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, ab: true, fyllt: true, startkassa: true },
    erbj: { start: 1, startSedd: true, chef: true, dubbla: true, extrakassa: true, gemsack: true }, ab: 'a', nick: 'Lucky Grocer 42', borta: 0, skylt: 0, guide: -1, stamSett: {},
  };
}
const srv = await startServer(9543);
const br = await chromium.launch();
const fel = [];
let krockar = 0, utanSkylt = 0, prov = 0;
for (const W of BREDD) {
  for (const lang of SPRAK) {
    const pg = await br.newPage({ viewport: { width: W, height: 812 }, deviceScaleFactor: 3 });
    pg.on('pageerror', (e) => fel.push(`${lang} ${W}: ${e.message}`));
    await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
    await pg.addInitScript((s) => { localStorage.setItem('grocery.spar', JSON.stringify(s)); }, spar());
    await pg.goto(`http://127.0.0.1:9543/?lang=${lang}&notch&jul=0`);
    await pg.waitForFunction(() => !!window.__S && !!window.__yta?.('nav_kop'), null, { timeout: 20000 });
    await pg.evaluate(() => { for (let i = 0; i < 5; i++) window.__stang(); });
    const r = await pg.evaluate(async () => {
      const { vaggRutor } = await import('/js/scen.js'), { KAMPANJER, JUL } = await import('/js/data.js'), { T } = await import('/js/oversatt.js');
      const L = window.__L, ut = [];
      const fasta = { anslag: { x: L.anslag.x, y: L.anslag.y, w: L.anslag.w, h: L.anslag.h }, fonster: { x: L.fonster.x, y: L.fonster.y, w: 26, h: 16 },
        klocka: { x: L.klocka.x, y: L.klocka.y, w: L.klocka.w, h: L.klocka.h }, dorr: { x: L.lagerDorr.x, y: L.lagerDorr.y + 12, w: L.lagerDorr.w, h: 16 } };
      const over = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
      let utan = 0, n = 0;
      for (const kamp of [...KAMPANJER, JUL]) for (const dag of [1, 12, 123]) {
        const v = vaggRutor(kamp, dag), rutor = { ...fasta, dag: v.dag, lager: v.lager };
        if (v.skylt) rutor.skylt = { x: v.skylt.x, y: v.skylt.y - 4, w: v.skylt.w, h: v.skylt.h + 4 }; else utan++;
        n++;
        const namn = Object.keys(rutor);
        for (let i = 0; i < namn.length; i++) for (let j = i + 1; j < namn.length; j++) {
          const a = rutor[namn[i]], b = rutor[namn[j]];
          if ((namn[i] === 'lager' && namn[j] === 'dorr') || (namn[i] === 'dag' && namn[j] === 'klocka') || (namn[i] === 'klocka' && namn[j] === 'dag')) continue;
          if (over(a, b)) ut.push(`${T(kamp.namn)} dag ${dag}: ${namn[i]} ${JSON.stringify(a)} × ${namn[j]} ${JSON.stringify(b)}`);
        }
        for (const [k, a] of Object.entries(rutor)) if (a.x < 0 || a.x + a.w > L.w) ut.push(`${T(kamp.namn)} dag ${dag}: ${k} utanför skärmen`);
      }
      return { ut, utan, n, b: L.w };
    });
    prov += r.n; utanSkylt += r.utan; krockar += r.ut.length;
    console.log(`${r.ut.length ? '✗' : '✓'} ${lang} ${W} (${r.b} bp): ${r.ut.length} överlapp${r.utan ? `, ${r.utan}/${r.n} utan skylt` : ''}`);
    for (const s of r.ut.slice(0, 4)) console.log('   ', s);
    if (BILD.includes(lang)) {
      const h = await pg.evaluate(() => Math.round(((window.__L.top + 40) * window.__Y.skala) / 3));
      await pg.screenshot({ path: `shots/vagg-${lang}-${W}.png`, clip: { x: 0, y: 0, width: W, height: h } });
    }
    await pg.close();
  }
}
console.log(`${prov} väggar provade: ${krockar} överlapp, ${utanSkylt} utan skylt`);
console.log(fel.join('\n') || 'inga fel');
await br.close(); srv.close(); process.exit(krockar || fel.length ? 1 : 0);
