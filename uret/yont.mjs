// Beden ve omurları uzaklık alanıyla yontar, model.bin üretir. Çalıştırma: node uret/yont.mjs
import fs from 'node:fs'; import { coz, YONTU, R } from '../iskelet.js';
const len = Math.hypot, cl = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }, smax = (a, b, k) => -smin(-a, -b, k);
const el = (p, c, r) => { const x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2], k0 = len(x, y, z), k1 = len(x / r[0], y / r[1], z / r[2]); return k1 < 1e-6 ? -Math.min(...r) : k0 * (k0 - 1) / k1; };
const kon = (p, a, b, r1, r2) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], h = cl(((p[0] - a[0]) * bx + (p[1] - a[1]) * by + (p[2] - a[2]) * bz) / (bx * bx + by * by + bz * bz), 0, 1); return len(p[0] - a[0] - bx * h, p[1] - a[1] - by * h, p[2] - a[2] - bz * h) - mix(r1, r2, h); };
const kut = (p, c, b, r) => { const x = Math.abs(p[0] - c[0]) - b[0] + r, y = Math.abs(p[1] - c[1]) - b[1] + r, z = Math.abs(p[2] - c[2]) - b[2] + r; return len(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(Math.max(x, y, z), 0) - r; };
// yüzey ağı: her sınır hücresine bir köşe
function ag(f, a, b, h) {
  const n = [0, 1, 2].map(i => Math.ceil((b[i] - a[i]) / h) + 1), N = n[0] * n[1] * n[2], G = new Float32Array(N), id = (i, j, k) => i + n[0] * (j + n[1] * k);
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) G[id(i, j, k)] = f([a[0] + i * h, a[1] + j * h, a[2] + k * h]);
  const V = [], I = [], H = new Int32Array(N).fill(-1), KEN = []; for (let c = 0; c < 8; c++) for (const e of [1, 2, 4]) if (!(c & e)) KEN.push([c, c | e]);
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    const g = []; for (let c = 0; c < 8; c++) g.push(G[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]); let s = 0, x = 0, y = 0, z = 0;
    for (const [p, q] of KEN) if (g[p] < 0 !== g[q] < 0) { const t = g[p] / (g[p] - g[q]); x += mix(p & 1, q & 1, t); y += mix(p >> 1 & 1, q >> 1 & 1, t); z += mix(p >> 2, q >> 2, t); s++; }
    if (s) { H[id(i, j, k)] = V.length; V.push([a[0] + (i + x / s) * h, a[1] + (j + y / s) * h, a[2] + (k + z / s) * h]); }
  }
  const dort = (p, q, r, s, t) => t ? I.push(p, q, r, p, r, s) : I.push(p, r, q, p, s, r);
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) { const g = G[id(i, j, k)] < 0;
    if (g !== G[id(i + 1, j, k)] < 0) dort(H[id(i, j - 1, k - 1)], H[id(i, j, k - 1)], H[id(i, j, k)], H[id(i, j - 1, k)], g);
    if (g !== G[id(i, j + 1, k)] < 0) dort(H[id(i - 1, j, k - 1)], H[id(i - 1, j, k)], H[id(i, j, k)], H[id(i, j, k - 1)], g);
    if (g !== G[id(i, j, k + 1)] < 0) dort(H[id(i - 1, j - 1, k)], H[id(i, j - 1, k)], H[id(i, j, k)], H[id(i - 1, j, k)], g); }
  const e = h * .5, nor = V.map(p => { const g = [0, 1, 2].map(i => { const q = [...p], r = [...p]; q[i] += e; r[i] -= e; return f(q) - f(r); }), l = len(...g) || 1; return g.map(x => x / l); });
  return { V, I, nor };
}
// --- beden
const Z = coz(YONTU), OM = 17.5, KA = 8.6;
const yer = (k, p) => { const c = Math.cos(k[2] * R), s = Math.sin(k[2] * R), x = p[0] - k[0], y = p[1] - k[1]; return [x * c + y * s, x * s - y * c, p[2]]; }; // [boyunca, ön, yan]
// kesit tablosu: omur sırası, merkez ön, yarı derinlik, yarı genişlik
const KES = [[-2, 2, 9.4, 16.4], [0, 2.4, 9.4, 16], [2, 3, 9.6, 14.6], [4, 3.8, 9.2, 13.4], [7, 4.3, 10.4, 14.3], [10, 4.6, 11.8, 16], [13, 4.2, 11.8, 16.6], [15, 2.8, 9.6, 14.5], [16.4, 1.6, 7.4, 10], [18, 1, 6, 6.6]];
const kes = i => { let j = 0; while (j < KES.length - 2 && i > KES[j + 1][0]) j++; const a = KES[j], b = KES[j + 1], t = ss(0, 1, (i - a[0]) / (b[0] - a[0])); return [1, 2, 3].map(q => mix(a[q], b[q], t)); };
const omurYer = p => { let en = 1e9, r; for (let i = 0; i < 18; i++) { const a = Z.om[i], b = Z.om[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy; let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / q; if (i > 0) t = Math.max(t, 0); if (i < 17) t = Math.min(t, 1); const d = len(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t); if (d < en) { en = d; const l = Math.sqrt(q); r = [i + t, ((p[0] - a[0]) * dy - (p[1] - a[1]) * dx) / l]; } } return r; };
const gov = p => { const [i, v] = omurYer(p), ii = cl(i, -2, 18), [c, a, b] = kes(ii), x = Math.abs(v - c) / a, y = Math.abs(p[2]) / b, n = 2.35, k = Math.pow(Math.pow(x, n) + Math.pow(y, n), 1 / n), d = (k - 1) * mix(a, b, y / (x + y + 1e-6)) * .9, u = Math.max(i - 18, -2 - i, 0) * 3; return u ? len(Math.max(d, 0), u) : d; };
const K = Z.K, sm = [p => { const q = yer(K[7], p); return q; }];
const parca = { // her kemiğin et payı; yan simetri |z| ile
  bas: p => { const q = yer(K[8], p); q[2] = Math.abs(q[2]); let d = el(q, [8.6, 1.4, 0], [9.4, 10, 7.7]); d = smin(d, el(q, [2.6, 6.2, 0], [8.4, 6, 6]), 4); d = smin(d, kon(q, [-1.6, 1.5, 5], [-4.2, 9.2, 1.4], 1.7, 1.9), 3.4); d = smin(d, kon(q, [6, 11.4, 0], [2.4, 13.4, 0], .8, 1.35), 1.5); d = smin(d, el(q, [7.6, 10.4, 2.8], [1, 1.3, 3]), 1.4); d = smin(d, el(q, [-.6, 11.4, 0], [1.4, 1.2, 2.3]), 1.2); d = smax(d, -el(q, [5.4, 12.2, 3.3], [1.5, 1.7, 2]), 1.4); return smin(d, el(q, [4.4, .8, 7.7], [3.1, 1.8, .9]), .8); },
  boyun: p => { const b = Z.om[17], t = Z.om[24]; const g = (o, u) => [o[0] + Math.sin(o[2] * R) * u, o[1] - Math.cos(o[2] * R) * u, 0]; return kon(p, g(b, 1.2), g(t, 2.4), 6.3, 5.7); },
  uk: p => { const q = yer(K[9], p); let d = kon(q, [0, 0, OM], [28, 0, OM + 1], 4.7, 3.7); d = smin(d, el(q, [1.5, 0, OM + 1.2], [7.2, 5.7, 4.5]), 3); d = smin(d, el(q, [15, -1.6, OM], [9, 3.6, 3.8]), 2.5); return smin(d, el(q, [13, 2, OM + .6], [10, 3.4, 3.8]), 2.5); },
  on: p => { const q = yer(K[10], p); return smin(kon(q, [0, 0, OM + 1], [25, 0, OM + .5], 4, 2.6), el(q, [7, 0, OM + 1], [8.5, 3.6, 4.3]), 2.5); },
  el: p => { const q = yer(K[11], p); let d = el(q, [5, 0, OM], [5.6, 1.7, 4.1]); d = smin(d, el(q, [11.6, .3, OM + .2], [7, 1.35, 3.5]), 1.6); return smin(d, kon(q, [2.5, -.6, OM - 3], [8.8, -1.6, OM - 5.2], 1.4, .95), 1.4); },
  uy: p => { const q = yer(K[15], p); let d = kon(q, [0, 0, KA], [41, 0, KA - .6], 8.4, 5.4); d = smin(d, el(q, [19, -2.6, KA + .8], [18, 6.2, 7.2]), 4); return smin(d, el(q, [21, 3.2, KA], [16, 5, 6.2]), 4); },
  ba: p => { const q = yer(K[16], p); let d = kon(q, [0, 0, KA - .6], [38, .3, KA - .6], 5.2, 3.1); d = smin(d, el(q, [-.5, -2.6, KA - .6], [4.2, 3.6, 3.9]), 2); return smin(d, el(q, [12, 3, KA - .4], [10.5, 4, 4.9]), 3); },
  ay: p => { const q = yer(K[17], p); let d = kon(q, [-4.4, 2.2, KA - .4], [0, 0, KA - .4], 3.1, 3.5); d = smin(d, kon(q, [0, .6, KA - .4], [12, 3.2, KA + .4], 3.4, 2.2), 2.5); d = smin(d, el(q, [13.5, 3.5, KA + .5], [5.6, 1.7, 4.2]), 2.5); return smax(d, q[1] - 5.2, .8); },
};
const kalca = p => { const q = yer(K[0], p); return el(q, [-4.6, -3.6, 7.4], [9, 7.2, 8]); }, gogus = p => { const q = yer(Z.om[13], p); return el(q, [-1, 12.8, 8], [6, 4, 8.4]); };
const trap = p => { const a = Z.om[21], b = Z.kol[0][0]; return kon(p, [a[0] - 1, a[1], 2], [b[0] - 1.5, b[1] + 2.5, OM - 3], 3.8, 4.2); };
const kur = p => { const q = yer(Z.om[12], p); return el(q, [0, -5.6, 9.5], [8.5, 2.6, 5.6]); };
const beden = p0 => { const p = [p0[0], p0[1], Math.abs(p0[2])]; let d = gov(p);
  d = smin(d, kalca(p), 4); d = smin(d, gogus(p), 4); d = smin(d, trap(p), 6); d = smin(d, kur(p), 3.5); d = smin(d, parca.boyun(p), 4.5); d = smin(d, parca.bas(p), 2);
  let k = smin(parca.uk(p), parca.on(p), 2); k = smin(k, parca.el(p), 1.8); d = smin(d, k, 4.5);
  let b = smin(parca.uy(p), parca.ba(p), 2.5); b = smin(b, parca.ay(p), 2.5); b = smax(b, .35 - p[2], .8); d = smin(d, b, 5);
  const o = yer(Z.om[8], p); d += .55 * Math.exp(-(p[2] ** 2) / 3) * ss(-16, -4, o[0]) * ss(24, 12, o[0]); return d; };
const B = ag(beden, [-24, 4, -26], [66, 190, 26], 1.05);
// ağırlıklar
const GI = [0, 3, 6, 9, 12, 15, 19, 22];
const ag4 = p0 => { const s = p0[2] >= 0 ? 0 : 1, p = [p0[0], p0[1], Math.abs(p0[2])], L = [], [i] = omurYer(p), ek = (b, d) => L.push([b, d]);
  let dt = Math.min(gov(p), kalca(p), gogus(p), kur(p)); ek('g', dt); ek('b', parca.boyun(p)); ek(8, parca.bas(p)); ek(9 + s * 3, parca.uk(p)); ek(10 + s * 3, parca.on(p)); ek(11 + s * 3, parca.el(p)); ek(15 + s * 3, parca.uy(p)); ek(16 + s * 3, parca.ba(p)); ek(17 + s * 3, parca.ay(p));
  const W = new Map(), ko = (b, w) => W.set(b, (W.get(b) || 0) + w), m = Math.min(...L.map(x => x[1]));
  for (const [b, d] of L) { const w = Math.exp(-(d - m) / 1.7); if (w < .004) continue; if (b === 'g' || b === 'b') { let ii = i; if (b === 'b') { const u = yer(Z.om[18], p)[0]; ii = cl(18 + u / 1.75, 16, 24); } let j = 0; while (j < 7 && ii >= GI[j + 1]) j++; if (ii >= 22) { const t = cl((ii - 22) / 2, 0, 1); ko(7, w * (1 - t)); ko(8, w * t); } else { const t = cl((ii - GI[j]) / (GI[j + 1] - GI[j]), 0, 1); ko(j, w * (1 - t)); ko(j + 1, w * t); } } else ko(b, w); }
  const y = new Float32Array(21); let t = 0; for (const [, w] of W) t += w; for (const [b, w] of W) y[b] = w / t; return y; };
// kas maskeleri: gluteus, karın, ekstansör, trapez, serratus, psoas, hamstring, boyun
const mas = p0 => { const p = [p0[0], p0[1], Math.abs(p0[2])], az = p[2], [i, v] = omurYer(p), e = (q, c, r) => ss(1.12, .72, len((q[0] - c[0]) / r[0], (q[1] - c[1]) / r[1], (q[2] - c[2]) / r[2])); const ks = parca.uk(p) < gov(p) - 2 ? 0 : 1, by = parca.uy(p) < gov(p) - 3 ? 0 : 1;
  return [e(yer(K[0], p), [-4.8, -7.6, 7.6], [9.5, 7.6, 8]), v > 5 ? ss(-1.5, 1, i) * ss(9.6, 8, i) * ss(7.4, 5.6, az) * ss(.3, 1.2, az) * by : 0, v < -1 ? ss(0, 1.5, i) * ss(16.5, 14, i) * ss(6.2, 4.4, az) * ss(.4, 1.4, az) : 0,
    v < 1 ? ss(8.6, 10.4, i) * ss(18.5, 17, i) * ss(mix(2, 17, cl((i - 8.5) / 6, 0, 1)) + 1, mix(2, 17, cl((i - 8.5) / 6, 0, 1)) - 2, az) * ss(.4, 1.4, az) * ks : 0, ks * ss(6.6, 8, i) * ss(13.4, 12, i) * ss(9.5, 11.5, az) * ss(-3, 0, v) * ss(10.5, 7.5, v) * (.45 + .55 * ss(.35, .65, .5 + .5 * Math.sin((i * 1.15 + v * .16) * Math.PI))),
    Math.max(e(yer(K[15], p), [3, -7, KA], [9, 5.5, 6]), e(yer(K[0], p), [3, 10, 7], [7, 5, 4.5])), e(yer(K[15], p), [21, 7, KA], [16.5, 6.5, 6.6]), parca.boyun(p) < 1.6 && parca.bas(p) > .4 ? ss(-1, 2, yer(Z.om[20], p)[1]) : 0]; };
// --- omurlar: [yukarı, ön, yan]
const omur = t => { const o = [{ h: 1.32, d: 1.75, w: 2.55, c: 1.1 }, { h: 1.12, d: 1.6, w: 1.75, c: 1 }, { h: .62, d: .95, w: 1.3, c: .75 }][t]; return p0 => { const p = [p0[0], p0[1], Math.abs(p0[2])], [e, f, z] = p;
  const bel = 1 - .13 * (1 - (e / o.h) ** 2), kk = len((f - o.c) / (o.d * bel), z / (o.w * bel)); let d = smax((kk - 1) * o.d * .95, Math.abs(e) - o.h, .32), kf = o.c - o.d - .72; d = smax(d, -(len((f - kf) / .95, z / 1.15) - 1) * .95, .3); // kanal
  const kr = t === 2 ? .78 : .95, ha = Math.abs(len(f - kf, z * .86) - kr - .28) - .3; let y = smax(ha, Math.abs(e - .05) - (t === 2 ? .42 : .78), .3); y = smax(y, f - kf - .8, .3); d = smin(d, y, .25); d = smin(d, kon(p, [.3, kf + .9, 1.15], [.3, kf + 1.7, 1.2], .5, .55), .4);
  if (t === 0) { d = smin(d, kut(p, [-.25, kf - 2.7, 0], [.95 + (kf - f) * .04, 1.75, .36], .3), .6); d = smin(d, kon(p, [.25, kf + .5, 1.3], [.45, kf - .1, 4.1], .5, .36), .5); d = smin(d, kon(p, [.4, kf - .3, 1.35], [1.75, kf - .5, 1.75], .55, .5), .35); d = smin(d, kon(p, [-.4, kf - .7, 1], [-1.85, kf - .7, 1.15], .5, .45), .35); }
  if (t === 1) { d = smin(d, kon(p, [-.2, kf - 1, 0], [-2.5, kf - 3.9, 0], .52, .36), .55); d = smin(d, kon(p, [.35, kf - .1, 1.2], [.75, kf - 1.4, 3.2], .5, .55), .45); d = smin(d, kon(p, [.3, kf - .4, .95], [1.3, kf - .5, 1.1], .42, .34), .3); }
  if (t === 2) { d = smin(d, kon(p, [0, kf - .9, .15], [-.45, kf - 2.5, .5], .36, .34), .35); d = smin(d, kon(p, [0, kf + 1, 1.2], [-.15, kf + .9, 2.35], .36, .4), .3); d = smin(d, kon(p, [-.45, kf + .1, 1.6], [.45, kf + .2, 1.6], .48, .48), .3); d = smax(d, -(len(f - kf - .95, z - 1.72) - .26), .12); }
  return d; }; };
const sak = t => [-10.5 * t, 1.2 - 5.4 * Math.sin(t * 2.3) + 2.6 * t]; // sakrum eğrisi
const legen = p0 => { const p = [p0[0], p0[1], Math.abs(p0[2])]; let d = 1e9; for (let i = 0; i < 9; i++) { const t = i / 8, [e, f] = sak(t), w = mix(5.3, .7, Math.pow(t, .85)), q = mix(1.75, .55, t); d = smin(d, el(p, [e, f, 0], [1.5 - .5 * t, q, w]), .9); } for (let i = 0; i < 4; i++) { const [e, f] = sak(.13 + i * .19); d = smax(d, -kon(p, [e, f - 3, 2.6 - i * .42], [e, f + 3, 2.6 - i * .42], .42 - i * .04, .42 - i * .04), .25); d = smin(d, el(p, [e, f - 1.6, 0], [.7, .55, .4]), .5); }
  // kalça kemiği: ince kıvrık kanat, kalın kenar, asetabulum, iskium ve pubis halkası
  const ka = [-.6, 1.6], u = p[0] - ka[0], g = p[1] - ka[1], z0 = 9 + .16 * u - .045 * g * g * .5 + .22 * g, kr = len(u / 6.6, g / 7.6); let k = smax(Math.abs(p[2] - z0) * .9 - mix(.42, .75, ss(.6, 1, kr)), (kr - 1) * 6.2, .5);
  const A = [-7.4, 2.6, 8.2], I = [-12.6, -1.4, 5.6], P = [-9.4, 9, 1.3]; k = smin(k, kon(p, [-4, 2, 8.6], A, 1.5, 2.9), 1.6); k = smin(k, kon(p, A, I, 1.7, 1.55), .9); k = smin(k, kon(p, A, P, 1.35, 1.05), .8); k = smin(k, kon(p, I, [-11, 7.6, 1.8], 1.1, .7), .6); k = smin(k, kon(p, P, [-11, 7.8, 1.1], 1, .8), .5); k = smax(k, -(len(p[0] - A[0], p[1] - A[1] - .3, p[2] - A[2] - 2.4) - 2.35), .4); return smin(d, k, .7); };
const M = { beden: B, bel: ag(omur(0), [-3.2, -6, -5], [3.2, 4, 5], .17), sirt: ag(omur(1), [-3.6, -7, -4.4], [2.6, 4, 4.4], .15), boyun: ag(omur(2), [-1.7, -4.4, -3.2], [1.7, 3, 3.2], .1), legen: ag(legen, [-16, -8, -13], [8, 13, 13], .34) };
// paket
const par = [], bas = {}; let yerr = 0; const koy = b => { const u = Buffer.from(b.buffer, b.byteOffset, b.byteLength), o = yerr; par.push(u); yerr += u.length; const d = (4 - yerr % 4) % 4; if (d) { par.push(Buffer.alloc(d)); yerr += d; } return [o, b.length]; };
for (const [ad, m] of Object.entries(M)) { const ol = ad === 'beden' ? 170 : 2000, x = { ol, p: koy(Int16Array.from(m.V.flat().map(v => Math.round(v * ol)))), n: koy(Int8Array.from(m.nor.flatMap(v => [...v.map(q => Math.round(q * 127)), 0]))), i: koy(m.V.length > 65535 ? Uint32Array.from(m.I) : Uint16Array.from(m.I)), u32: m.V.length > 65535 };
  if (ad === 'beden') { const w0 = m.V.map(ag4), ko = m.V.map(() => new Set()); for (let i = 0; i < m.I.length; i += 3) for (let s = 0; s < 3; s++) ko[m.I[i + s]].add(m.I[i + (s + 1) % 3]); let ww = w0; for (let n = 0; n < 14; n++) ww = ww.map((v, i) => { const y = new Float32Array(21); for (const j of ko[i]) for (let b = 0; b < 21; b++) y[b] += ww[j][b]; for (let b = 0; b < 21; b++) y[b] = v[b] * .4 + y[b] / ko[i].size * .6; return y; });
    const w = ww.map(v => { const e = [...v].map((q, b) => [b, q]).sort((a, b) => b[1] - a[1]).slice(0, 4), t = e.reduce((a, q) => a + q[1], 0); return e.map(q => [q[0], q[1] / t]); }), k = m.V.map(mas); x.b = koy(Uint8Array.from(w.flatMap(q => q.map(v => v[0])))); x.w = koy(Uint8Array.from(w.flatMap(q => q.map(v => Math.round(v[1] * 255))))); x.k = koy(Uint8Array.from(k.flatMap(q => q.map(v => Math.round(cl(v || 0, 0, 1) * 255))))); }
  bas[ad] = x; console.log(ad, m.V.length, 'köşe', m.I.length / 3, 'üçgen'); }
const js = Buffer.from(JSON.stringify(bas)), on = Buffer.alloc(4); on.writeUInt32LE(js.length); const dol = Buffer.alloc((4 - (4 + js.length) % 4) % 4, 32); on.writeUInt32LE(js.length + dol.length);
fs.writeFileSync(new URL('../model.bin', import.meta.url), Buffer.concat([on, js, dol, ...par])); console.log(4 + js.length + yerr);
