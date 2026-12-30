// node tools/build-data.mjs [trips.json]  ← film/data.js (الطرق الحقيقية من OSRM + المسافات)
// الخصوصية: كنصيفطو لـ OSRM غير إحداثيات الأماكن المكتوبة فالملف. ما تكتبش عنوان الدار، كتب وسط المدينة.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const root = path.resolve(import.meta.dirname, '..');
const src = process.argv[2] || (fs.existsSync(path.join(root, 'trips.json')) ? 'trips.json' : 'trips.sample.json');
const T = JSON.parse(fs.readFileSync(path.resolve(root, src), 'utf8'));
const cache = path.join(root, 'cache'); fs.mkdirSync(cache, {recursive: true});
const R = Math.PI / 180;
const merc = ([lo, la]) => [lo / 360 + .5, .5 - Math.log(Math.tan(Math.PI / 4 + la * R / 2)) / (2 * Math.PI)];
const hav = (a, b) => { const s = Math.sin((b[1] - a[1]) * R / 2) ** 2 + Math.cos(a[1] * R) * Math.cos(b[1] * R) * Math.sin((b[0] - a[0]) * R / 2) ** 2; return 12742 * Math.asin(Math.sqrt(s)); };
const simplify = (p, tol) => { // Douglas-Peucker
  const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1; const st = [[0, p.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let m = 0, k = -1; const dx = p[b][0] - p[a][0], dy = p[b][1] - p[a][1], L = Math.hypot(dx, dy) || 1e-12;
    for (let i = a + 1; i < b; i++) { const ex = p[i][0] - p[a][0], ey = p[i][1] - p[a][1]; const d = L < 1e-9 ? Math.hypot(ex, ey) : Math.abs(ex * dy - ey * dx) / L; if (d > m) { m = d; k = i; } }
    if (m > tol) { keep[k] = 1; st.push([a, k], [k, b]); } }
  return p.filter((_, i) => keep[i]); };
async function road(a, b) {
  const url = `https://router.project-osrm.org/route/v1/driving/${a};${b}?overview=full&geometries=geojson`;
  const f = path.join(cache, 'r' + crypto.createHash('sha1').update(url).digest('hex') + '.json');
  if (!fs.existsSync(f)) { const r = await fetch(url); if (!r.ok) throw new Error('OSRM ' + r.status); fs.writeFileSync(f, await r.text()); await new Promise(r => setTimeout(r, 1100)); }
  const j = JSON.parse(fs.readFileSync(f)).routes[0];
  return {pts: j.geometry.coordinates.map(merc), km: j.distance / 1000};
}
function flight(a, b) { // قوس مرفوع شوية باش يتفرق على الطريق
  const A = merc(a), B = merc(b), L = Math.hypot(B[0] - A[0], B[1] - A[1]), pts = [];
  for (let i = 0; i <= 80; i++) { const u = i / 80; pts.push([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u - L * .13 * Math.sin(Math.PI * u)]); }
  return {pts, km: hav(a, b)};
}
const P = T.places, scenes = []; let flights = 0; const cities = new Set();
for (const s of T.scenes) {
  if (s.at) { scenes.push({city: s.city, month: s.month, beats: s.beats, at: s.at, z: s.z, title: !!s.title, legs: []}); continue; } // وقفة: كاميرا قريبة على مكان واحد
  const legs = [];
  for (let i = 0; i + 1 < s.route.length; i++) {
    const [a, b] = [s.route[i], s.route[i + 1]]; for (const k of [a, b]) if (!P[k]) throw new Error('مكان ناقص: ' + k);
    const A = P[a].slice(1, 3), B = P[b].slice(1, 3), g = s.mode === 'flight' ? flight(A, B) : await road(A, B);
    if (s.mode === 'flight') flights++;
    const xs = g.pts.map(p => p[0]), ys = g.pts.map(p => p[1]);
    const ext = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    legs.push({a, b, km: g.km, pts: simplify(g.pts, ext / 4000).map(p => p.map(v => +v.toFixed(9)))});
  }
  if (!s.city) s.route.forEach(k => P[k][0] && cities.add(k)) /* بلا سمية = نقطة مرور */;
  scenes.push({city: s.city || '', month: s.month, beats: s.beats, flight: s.mode === 'flight', near: !!s.near, legs});
}
const places = Object.fromEntries(Object.entries(P).map(([k, v]) => [k, {name: v[0], p: merc(v.slice(1, 3)), city: cities.has(k), minor: v[3] === 'minor'}]));
const out = {sample: !!T.sample, title: T.title, handle: T.handle, year: T.year, bpm: T.bpm, finaleBeats: T.finaleBeats, places, scenes, flights, cities: cities.size, stats: T.stats || ''};
fs.writeFileSync(path.join(root, 'film/data.js'), 'window.DATA=' + JSON.stringify(out));
const km = scenes.reduce((s, x) => s + x.legs.reduce((q, l) => q + l.km, 0), 0);
console.log(src, '→', Math.round(km), 'km', cities.size, 'cities', flights, 'flights', (scenes.reduce((s, x) => s + x.beats, T.finaleBeats) * 60 / T.bpm).toFixed(1) + 's');
