// yont.mjs ve insan.mjs sonrası son adım: kemikleri gözün seçemeyeceği kadar sadeleştirir, omuz ağırlığını önceden hesaplar.
// Çalıştırma: npm i meshoptimizer (depo dışında bir klasöre), sonra node uret/sadelestir.mjs <o klasör>/node_modules/meshoptimizer/index.js
import fs from 'fs'; import { pathToFileURL } from 'url'; import { coz, YONTU } from '../iskelet.js';
const { MeshoptSimplifier: M, MeshoptEncoder: E } = await import(pathToFileURL(process.argv[2])); await M.ready; await E.ready;
const YER = new URL('../model.bin', import.meta.url), b0 = fs.readFileSync(YER), b = b0.buffer.slice(b0.byteOffset, b0.byteOffset + b0.length), n = new DataView(b).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), t0 = 4 + n;
if (j.beden.ka) throw Error('Bu model zaten sadeleştirilmiş, önce yont.mjs ve insan.mjs çalıştır');
const al = (T, [o, l]) => new T(b.slice(t0 + o, t0 + o + l * T.BYTES_PER_ELEMENT)), par = []; let yer = 0;
const koy = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength), r = [yer, a.length], d = (4 - u.length % 4) % 4; par.push(Buffer.from(u), Buffer.alloc(d)); yer += u.length + d; return r; };

// omuzda kol ve gövde ağırlığını ağ üzerinde yayar: kol yana açılınca koltuk altı yırtılmasın diye
function omuzYay(m) {
  const K = coz(YONTU).K, P = Float32Array.from(al(Int16Array, m.p), v => v / m.ol), kb = al(Uint8Array, m.b), kw = al(Uint8Array, m.w), ix = al(m.u32 ? Uint32Array : Uint16Array, m.i), N = P.length / 3, es = new Int32Array(N), ad = new Map(); let a = new Float32Array(N);
  for (let i = 0; i < N; i++) { const k = [0, 1, 2].map(q => P[i * 3 + q].toFixed(2)).join(); es[i] = ad.get(k) ?? (ad.set(k, i), i); let t = 0, q = 0; for (let s = i * 4; s < i * 4 + 4; s++) { t += kw[s]; if (kb[s] > 8 && kb[s] < 15) q += kw[s]; } a[i] = q / t; }
  const uzak = i => Math.hypot(P[i * 3] - K[9][0], P[i * 3 + 1] - K[9][1], Math.abs(P[i * 3 + 2]) - 19), uz = i => { const q = Math.min(1, Math.max(0, (22 - uzak(i)) / 13)); return q * q * (3 - 2 * q); }, a0 = a, kn = new Set();
  for (let i = 0; i < ix.length; i += 3) for (let s = 0; s < 3; s++) { const u = es[ix[i + s]], v = es[ix[i + (s + 1) % 3]]; if (u !== v && uzak(u) < 24 && uzak(v) < 24) kn.add(u < v ? u * N + v : v * N + u); }
  const L = [...kn].map(k => [Math.floor(k / N), k % N]); for (let t = 0; t < 60; t++) { const s = new Float32Array(N), c = new Uint16Array(N); for (const [u, v] of L) { s[u] += a[v]; s[v] += a[u]; c[u]++; c[v]++; } for (let i = 0; i < N; i++) s[i] = c[i] ? .5 * a[i] + .5 * s[i] / c[i] : a[i]; a = s; }
  return Uint16Array.from(es, i => Math.round(65535 * Math.min(1, Math.max(0, a0[i] + (a[i] - a0[i]) * uz(i)))));
}
const HEDEF = { bel: +process.argv[3] || 2400, sirt: +process.argv[3] || 2400, boyun: +process.argv[3] || 2400, legen: (+process.argv[3] || 2400) * 3 }, cik = {};
for (const [ad, m] of Object.entries(j)) {
  if (ad === 'beden') { const y = { ol: m.ol }; for (const [k, T] of [['p', Int16Array], ['n', Int8Array], ['i', m.u32 ? Uint32Array : Uint16Array], ['b', Uint8Array], ['w', Uint8Array], ['k', Uint8Array], ['f', Int16Array]]) y[k] = koy(al(T, m[k])); if (m.u32) y.u32 = m.u32; y.ka = koy(omuzYay(m)); cik[ad] = y; continue; }
  const p = al(Int16Array, m.p), q = al(Int8Array, m.n), N = p.length / 3, P = Float32Array.from(p, v => v / m.ol), Q = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) Q[i] = q[(i / 3 | 0) * 4 + i % 3] / 127;
  const ix = Uint32Array.from(al(m.u32 ? Uint32Array : Uint16Array, m.i)), [s, hata] = M.simplifyWithAttributes(ix, P, 3, Q, 3, [.35, .35, .35], null, HEDEF[ad] * 3, .03); // seçilen noktalar aynen kalır, yüzey yönleri ayrıntılı modelden gelir
  const [es, say] = E.reorderMesh(s, true, true), y = new Int16Array(say * 3), z = new Int8Array(say * 4); for (let i = 0; i < N; i++) { const e = es[i]; if (e === 0xffffffff) continue; for (let k = 0; k < 3; k++) y[e * 3 + k] = p[i * 3 + k]; for (let k = 0; k < 4; k++) z[e * 4 + k] = q[i * 4 + k]; }
  cik[ad] = { ol: m.ol, p: koy(y), n: koy(z), i: koy(Uint16Array.from(s)) }; console.log(ad, 'üçgen', ix.length / 3, '→', s.length / 3, 'nokta', N, '→', say, 'hata', hata.toFixed(4));
}
cik.ortam = koy(fs.readFileSync(new URL('ortam.bin', import.meta.url))); // yansıma haritası, ortam.cjs üretir
const js = Buffer.from(JSON.stringify(cik)), dol = Buffer.alloc((4 - js.length % 4) % 4, 32), on = Buffer.alloc(4); on.writeUInt32LE(js.length + dol.length); const son = Buffer.concat([on, js, dol, ...par]); fs.writeFileSync(YER, son); console.log(b0.length, '→', son.length);
