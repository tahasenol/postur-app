// Omurları ve leğen kemiğini uzaklık alanıyla yontar; insan.mjs çağırır.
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
export const kemikler = () => ({ bel: ag(omur(0), [-3.2, -6, -5], [3.2, 4, 5], .17), sirt: ag(omur(1), [-3.6, -7, -4.4], [2.6, 4, 4.4], .15), boyun: ag(omur(2), [-1.7, -4.4, -3.2], [1.7, 3, 3.2], .1), legen: ag(legen, [-16, -8, -13], [8, 13, 13], .34) });
