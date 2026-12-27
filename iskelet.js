// Duruş çözücü: kalça noktası, omurga eğrileri ve el/ayak hedeflerinden eklem çerçeveleri. cm, x yüzün yönü, y yukarı.
export const R = Math.PI / 180, UK = 29, ON = 26, UY = 42, BA = 41;
// gerçek insan ağından ölçülen yerler: S1 kalça eklemine göre, omuz eklemi T3 hizasına göre; omur aralıkları bel, sırt, boyun
export const S1 = [6.4, -2.2], OMZ = [15, 2.8, -3.5], ARA = [3.5, 2.65, 1.8];
export const kar = (a, b, t) => {
  if (typeof a === 'number') return a + (b - a) * t;
  if (Array.isArray(a)) return a.map((v, i) => kar(v, b[i], t));
  const o = {}; for (const k in a) o[k] = b[k] === undefined ? a[k] : kar(a[k], b[k], t); return o;
};
const ik = (p, q, l1, l2, yon) => {
  let dx = q[0] - p[0], dy = q[1] - p[1]; const d = Math.hypot(dx, dy) || .01, m = Math.min(d, l1 + l2 - .3); dx /= d; dy /= d;
  const c = (l1 * l1 - l2 * l2 + m * m) / (2 * m), h = Math.sqrt(Math.max(0, l1 * l1 - c * c)) * yon;
  return [[p[0] + dx * c - dy * h, p[1] + dy * c + dx * h], [p[0] + dx * m, p[1] + dy * m]];
};
const yon = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / R;
// om: 0 sakrum üstü, 1-5 L5..L1, 6-17 T12..T1, 18-24 C7..C1
export function coz(s, duvar) {
  let a = s.a, x = s.kx + Math.cos(a * R) * S1[0] + Math.sin(a * R) * S1[1], y = s.ky + Math.sin(a * R) * S1[0] - Math.cos(a * R) * S1[1]; const om = [[x, y, a]];
  const it = (n, uz, top) => { for (let i = 0; i < n; i++) { a += top / n / 2; x += Math.cos(a * R) * uz; y += Math.sin(a * R) * uz; a += top / n / 2; om.push([x, y, a]); } };
  it(5, ARA[0], s.L); it(12, ARA[1], -s.K); it(7, ARA[2], s.C);
  const v = (i, on, uz = 0) => { const [px, py, pa] = om[i], g = pa * R; return [px + Math.sin(g) * on + Math.cos(g) * uz, py - Math.cos(g) * on + Math.sin(g) * uz]; };
  const om0 = s.om || 0, omuz = v(OMZ[0], OMZ[1] + om0, OMZ[2] - Math.abs(om0) * .15), ba = om[24][2] + (s.h || 0), kalca = [s.kx, s.ky];
  const kol = [s.e1, s.e2].map(e => { const [d, b] = ik(omuz, e, UK, ON, -1), el = b[1] < 7 && omuz[1] > 25 ? 0 : yon(d, b); return [[...omuz], [...d], [...b], el]; });
  // yana açık kollar (duvar meleği): u üst kolun yataydan yüksekliği, f ön kolun dikeyden dışa açısı; dirsek ve el sırtı duvara değer
  let yan = null; if (s.kf) { yan = []; const D0 = duvar ?? -11, bir = v => { const n = Math.hypot(...v); return v.map(x => x / n); }, car = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    kol.forEach((k, i) => { const z = i ? 1 : -1, S = [omuz[0], omuz[1] + 1.5 * Math.sin(s.kf.u * R), z * 19], ac = (p, uz, xt, ca, sa) => { const dx = Math.max(-uz * .9, Math.min(uz * .9, xt - p[0])), r = Math.sqrt(uz * uz - dx * dx); return [p[0] + dx, p[1] + r * ca, p[2] + z * r * sa]; };
      const E = ac(S, UK, D0 + s.kf.d, Math.sin(s.kf.u * R), Math.cos(s.kf.u * R)), W = ac(E, ON, D0 + s.kf.e, Math.cos(s.kf.f * R), Math.sin(s.kf.f * R)), u = bir(E.map((v, j) => v - S[j])), f = bir(W.map((v, j) => v - E[j])), n = bir(car(u, f)), T = z * (s.kf.t || 0) * R, fn = car(f, n), nb = n.map((v, j) => v * Math.cos(T) + fn[j] * Math.sin(T)); // T: el sırtını duvara çeviren ön kol dönmesi, bilekten dirseğe yayılır
      k[0] = S; k[1] = E; k[2] = W; k[3] = 90; yan.push({ p: S, e: [u, n, car(n, u)] }, { p: E, e: [f, n, car(n, f)] }, { p: W, e: [f, nb, car(nb, f)], b: T }); }); }
  // serbest üç boyutlu kol: k3 = { z: elin orta çizgiye uzaklığı, p: dirseğin baktığı yön [ön, yukarı, dışa], t: elin ön kol çevresinde dönmesi }
  if (s.k3) { yan = []; const nk = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], bir = v => { const n = Math.hypot(...v) || 1; return v.map(x => x / n); }, car = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    kol.forEach((k, i) => { const z = i ? 1 : -1, el = i ? s.e2 : s.e1, S = [omuz[0], omuz[1], z * 19], H = [el[0], el[1], z * s.k3.z], fark = H.map((v, j) => v - S[j]), d = bir(fark), m = Math.min(Math.hypot(...fark), UK + ON - .3), c = (UK * UK - ON * ON + m * m) / (2 * m), h = Math.sqrt(Math.max(0, UK * UK - c * c)), p0 = [s.k3.p[0], s.k3.p[1], z * s.k3.p[2]], iz = nk(p0, d), p = bir(p0.map((v, j) => v - d[j] * iz)), E = S.map((v, j) => v + d[j] * c + p[j] * h), W = S.map((v, j) => v + d[j] * m), u = bir(E.map((v, j) => v - S[j])), f = bir(W.map((v, j) => v - E[j])), n = bir(car(p, d)), T = z * (s.k3.t || 0) * R, fn = car(f, n), nb = n.map((v, j) => v * Math.cos(T) + fn[j] * Math.sin(T));
      k[0] = S; k[1] = E; k[2] = W; k[4] = f; yan.push({ p: S, e: [u, n, car(n, u)] }, { p: E, e: [f, n, car(n, f)] }, { p: W, e: [f, nb, car(nb, f)], b: T }); }); }
  const bacak = [s.b1, s.b2].map(b => { const [d, k] = ik(kalca, b, UY, BA, 1); return [kalca, d, k, b[2]]; });
  const oy = s.oy || 0; if (oy) kol.forEach((k, i) => { for (const p of [k[0], k[1], k[2]]) p[1] += i ? -oy : oy; });
  // yana eğrilik: göğüste C, belde karşı kavis
  const sk = s.sk || 0, oz = om.map((_, i) => sk * (i <= 6 ? -.45 * Math.sin(Math.PI * i / 6) : i <= 18 ? Math.sin(Math.PI * (i - 6) / 12) : 0));
  // kemik çerçeveleri: [x, y, açı]
  const K = [0, 3, 6, 9, 12, 15, 19, 22].map(i => om[i]); K.push([om[24][0], om[24][1], ba]);
  for (const k of kol) K.push([...k[0], yon(k[0], k[1])], [...k[1], yon(k[1], k[2])], [...k[2], k[3]]);
  for (const b of bacak) K.push([...b[0], yon(b[0], b[1])], [...b[1], yon(b[1], b[2])], [...b[2], b[3]]);
  const kz = oz[15]; const Z = [0, 3, 6, 9, 12, 15, 19, 22].map(i => oz[i]).concat(0, kz, kz, kz, kz, kz, kz, 0, 0, 0, 0, 0, 0); return { yan, om, kol, bacak, K, oz, Z, bas: [om[24][0] + Math.cos(ba * R) * 7 + Math.sin(ba * R) * 3, om[24][1] + Math.sin(ba * R) * 7 - Math.cos(ba * R) * 3] };
}
// Bağlama duruşu: gövde insan ağının kendi duruşu, kollar 45 derece önde, kalça ve diz hafif bükük; eklemler iki yöne de az döner
const T = -66 * R, D = -96 * R, Y0 = { kx: -.8, ky: 94, a: 78.8, L: 20.4, K: 30, C: 15.9, h: 0, e1: [40, 100], e2: [40, 100] }, kn = [-.8 + Math.cos(T) * UY, 94 + Math.sin(T) * UY];
Y0.b1 = Y0.b2 = [kn[0] + Math.cos(D) * BA, kn[1] + Math.sin(D) * BA, -4];
const om = coz(Y0).kol[0][0], el = [om[0] + 39, om[1] - 39]; export const YONTU = { ...Y0, e1: el, e2: el };
