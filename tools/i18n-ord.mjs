// Slå upp hur en text är översatt i alla språk: node tools/i18n-ord.mjs "Place" "Move"
import fs from 'node:fs';
for (const f of fs.readdirSync('js/i18n')) { const o = f.endsWith('json') ? JSON.parse(fs.readFileSync('js/i18n/' + f)) : (await import('../js/i18n/' + f)).default;
  console.log(f.slice(0, 2) + ' | ' + process.argv.slice(2).map((k) => o[k] ?? '–').join(' | ')); }
