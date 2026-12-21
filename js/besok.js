// Supermarket Tycoon – r2-s5: en kompis butik som den är ställd. Ritar kompisens upplägg (från servern) på en egen
// liten bild: golvet i butikens storlek och sakerna på sina rutor, bakifrån och framåt. Bilden sparas tills
// upplägget ändras. Okända saker (en kompis med nyare version) hoppas över.
import { SAKER, AVD, DEKOR, YTOR } from './data.js';
import { ytaRekt } from './spar.js';
import { sakBild } from './scen.js';
import * as R from './ritverk.js';

const OVAN = 22;            // plats ovanför golvet för höga hyllor
const RUTA = 16;
let minne = { nyckel: '', bild: null };

function giltig(id) {
  const [t, a] = id.split(':');
  if (!SAKER[t]) return false;
  if (t === 'avd') return !!AVD[a];
  if (t === 'dekor') return !!DEKOR[a];
  return true;
}

export function besokBild(butik) {
  const nyckel = JSON.stringify(butik);
  if (minne.nyckel === nyckel) return minne.bild;
  const yi = Math.max(0, Math.min(YTOR.length - 1, butik.yta | 0)), Q = ytaRekt(yi);
  const w = Q.k * RUTA, h = Q.r * RUTA + OVAN;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const x = cv.getContext('2d');
  x.imageSmoothingEnabled = false;
  // bakväggen (kakel med en grön list) och golvet i rutor
  x.fillStyle = '#ece6d6'; x.fillRect(0, 0, w, OVAN);
  x.fillStyle = '#d8d0bc'; for (let yy = 5; yy < OVAN - 3; yy += 6) x.fillRect(0, yy, w, 1);
  x.fillStyle = '#2f8a4a'; x.fillRect(0, OVAN - 3, w, 3);
  for (let r = 0; r < Q.r; r++) for (let k = 0; k < Q.k; k++) {
    x.fillStyle = (r + k) % 2 ? '#e4d8c2' : '#d6c8ae';
    x.fillRect(k * RUTA, OVAN + r * RUTA, RUTA, RUTA);
  }
  const lista = (Array.isArray(butik.lay) ? butik.lay : [])
    .filter((s) => Array.isArray(s) && giltig(String(s[0])))
    .map(([id, c, r]) => ({ id: String(id), c: +c, r: +r, s: SAKER[String(id).split(':')[0]] }))
    .filter((o) => o.c >= Q.c0 && o.c + o.s.w - 1 <= Q.c1 && o.r >= Q.r0 && o.r + o.s.h - 1 <= Q.r1)
    .sort((a, b) => a.r + a.s.h - (b.r + b.s.h));
  for (const o of lista) {
    let img;
    try { img = sakBild(o.id, butik.steg | 0); } catch { continue; }
    if (!img) continue;
    const px = (o.c - Q.c0) * RUTA, bot = OVAN + (o.r - Q.r0 + o.s.h) * RUTA;
    // markskugga och saken, nederkanten på sakens nedersta rad
    x.fillStyle = 'rgba(60,40,30,0.25)'; x.fillRect(px + 1, bot - 3, o.s.w * RUTA - 2, 3);
    const ix = px + Math.round((o.s.w * RUTA - img.width) / 2), iy = bot - img.height;
    x.drawImage(img, ix, iy);
    // hyllorna fulla med varor, som i butiken
    const [t, d] = o.id.split(':');
    if (t === 'avd') {
      const typ = AVD[d].typ, pl = R.platser(typ, img.width, 8);
      for (let i = 0; i < pl.length; i++) {
        const v = R.varaRa(d, i * 7 + (i >> 1)), vy = iy + pl[i][1] + 1 - v.height;
        x.drawImage(v, ix + pl[i][0], vy); if (pl[i][2] === 2) x.drawImage(v, ix + pl[i][0] + 5, vy);
      }
      const glas = R.glas(typ, img.width, butik.steg | 0); if (glas) x.drawImage(glas, ix, iy);
    }
  }
  minne = { nyckel, bild: cv };
  return cv;
}
