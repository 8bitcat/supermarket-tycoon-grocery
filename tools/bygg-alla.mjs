// Hela byggprovet uppdelat: delarna i LUGNA körs högst fyra åt gången på var sin port, och sedan körs de tidskänsliga
// delarna (ordna, känslor, snatt) en i taget, för de faller om något annat prov körs samtidigt.
// node tools/bygg-alla.mjs [bredd höjd] [språk]      → en rad per del med tid, och felen sist (exit 1 vid fel)
import { spawn } from 'node:child_process';
const LUGNA = ['guide', 'gammal', 'betyg', 'dekor', 'besok', 'sprid', 'utbygg', 'tips', 'stand', 'ko', 'granne', 'byggut', 'startkorg'];
const KANSLIGA = ['ordna', 'kanslor', 'snatt'];
const arg = process.argv.slice(2), fel = [];
let port = 9570;
const kor = (del) => new Promise((ok) => {
  const t0 = Date.now(), b = spawn(process.execPath, ['tools/bygg.mjs', ...arg], { env: { ...process.env, VAL: del, PORT: String(port++) } });
  let ut = '';
  const stopp = setTimeout(() => b.kill(), 150000);
  b.stdout.on('data', (d) => { ut += d; }); b.stderr.on('data', (d) => { ut += d; });
  b.on('close', () => {
    clearTimeout(stopp);
    const bra = ut.trim().endsWith('inga fel');
    console.log(`${bra ? '✓' : '✗'} ${del} ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    if (!bra) fel.push(`--- ${del}\n${ut.trim().split('\n').slice(-8).join('\n')}`);
    ok();
  });
});
const ko = [...LUGNA];
await Promise.all([1, 2, 3, 4].map(async () => { while (ko.length) await kor(ko.shift()); }));
for (const d of KANSLIGA) await kor(d);
console.log(fel.join('\n') || 'allt grönt');
process.exit(fel.length ? 1 : 0);
