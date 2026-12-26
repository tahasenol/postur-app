// Dokunma ve taş sesleri: dosya yok, hepsi burada hesaplanır. Sesli yönlendirme dosyanın sonundadır. Yalnız ilk dokunuştan sonra çalar.
const T2 = Math.PI * 2;
// Her ses: [süre, düzey, (t, gürültü) => örnek]. g(kesim) aynı gürültünün süzülmüş hâlidir
const vur = (t, f, d, k = 0, h = 60) => Math.sin(T2 * (f * t + k * (1 - Math.exp(-t * h)))) * Math.exp(-t * d);
const TARIF = {
  tok: [.16, .62, (t, g) => vur(t, 176, 32, 1.1) + .55 * vur(t, 352, 48) + .22 * vur(t, 610, 80) + 1.3 * g(1500) * Math.exp(-t * 170)],
  sekme: [.14, .5, (t, g) => vur(t, 236, 40, .9) + .5 * vur(t, 472, 60) + 1.1 * g(1900) * Math.exp(-t * 200)],
  tik: [.06, .26, (t, g) => vur(t, 420, 95) + .4 * vur(t, 840, 130) + .9 * g(2600) * Math.exp(-t * 330)],
  geri: [.18, .5, (t, g) => vur(t, 138, 27, .8) + .45 * vur(t, 276, 42) + .9 * g(800) * Math.exp(-t * 120)],
  acik: [.2, .55, (t, g) => vur(t, 205, 36, 1) + .5 * vur(t, 410, 55) + g(1700) * Math.exp(-t * 190) + (t > .055 ? .75 * vur(t - .055, 290, 40) + .35 * vur(t - .055, 580, 60) : 0)],
  kapali: [.22, .55, (t, g) => vur(t, 230, 38, 1) + .5 * vur(t, 460, 55) + g(1500) * Math.exp(-t * 190) + (t > .055 ? .85 * vur(t - .055, 155, 32) + .4 * vur(t - .055, 310, 48) : 0)],
  muhur: [.4, .7, (t, g) => vur(t, 118, 15, 1.6, 40) + .6 * vur(t, 262, 22) + .35 * vur(t, 498, 34) + 1.5 * g(1700) * Math.exp(-t * 95)],
  tamam: [.62, .72, (t, g) => [0, .11, .24].reduce((s, q, i) => t < q ? s : s + (.7 + i * .2) * (vur(t - q, [196, 220, 131][i], [30, 28, 13][i], 1) + .5 * vur(t - q, [392, 440, 262][i], [46, 44, 22][i])) + g(1300) * Math.exp(-(t - q) * 150), 0)],
};
export function uret(ad, sr) {
  const [s, duz, f] = TARIF[ad], n = Math.ceil(s * sr), o = new Float32Array(n), z = new Map(); let c = 1234567, tepe = 0;
  for (let i = 0; i < n; i++) {
    c = (Math.imul(c, 1664525) + 1013904223) | 0; const ham = c / 2147483648, t = i / sr;
    const g = k => { const a = 1 - Math.exp(-T2 * k / sr), q = (z.get(k) || 0) + a * (ham - (z.get(k) || 0)); z.set(k, q); return q; };
    o[i] = Math.tanh(f(t, g)) * Math.min(1, t / .0012) * Math.min(1, (s - t) / .02); tepe = Math.max(tepe, Math.abs(o[i]));
  }
  for (let i = 0; i < n; i++) o[i] *= duz / tepe; return o;
}

/* Tek ses çıkışı vardır. Uykudaki çıkışa ses yazılmaz: çıkış sonradan açılınca birikenlerin hepsi aynı anda çalardı.
   Yalnız son dokunuşun sesi bekletilir, çıkış BEKLE ms içinde açılmazsa o da atılır. */
const HIZ = 48000, BEKLE = 180, COK = 5, ARA = { tik: 45 }, ARA0 = 70;
let x = null, acik = true, sozAcik = false, cikis = null, bekleyen = null, son = null; const depo = {}, calan = new Set(), sonAn = {};
export const sesAcik = a => { acik = a; if (!a) { bekleyen = null; for (const v of [...calan]) kes(v); } };
const tampon = ad => { if (!depo[ad]) { const d = uret(ad, HIZ); depo[ad] = new AudioBuffer({ length: d.length, sampleRate: HIZ, numberOfChannels: 1 }); depo[ad].copyToChannel(d, 0); } return depo[ad]; };
const kes = v => { calan.delete(v); try { const t = x.currentTime; v.g.gain.setTargetAtTime(0, t, .006); v.k.stop(t + .04); } catch {} };
const cal = (k, g) => { const v = { k, g }; if (calan.size >= COK) kes(calan.values().next().value); calan.add(v); k.onended = () => { calan.delete(v); g.disconnect(); }; k.connect(g).connect(cikis); };
const birik = () => { son = null; if (x?.state !== 'running' || !bekleyen) return; const b = bekleyen; bekleyen = null; if (performance.now() - b.t < BEKLE) ses(b.ad, b.o); };
// Bazı iPhone sürümlerinde çıkış "çalışıyor" der ama saati durur. Öyleyse yenisi açılır
const takili = () => { const p = performance.now(), c = x.currentTime; if (x.state !== 'running') { son = null; return false; } if (son && p - son.p > 500 && c === son.c) return true; if (!son || c !== son.c) son = { p, c }; return false; };
function uyan() {
  if (!acik && !sozAcik) return; try {
    if (x && (x.state === 'closed' || takili())) { x.onstatechange = null; x.close().catch(() => {}); x = son = null; calan.clear(); }
    if (!x) { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; x = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); x.onstatechange = birik; cikis = x.createGain(); cikis.gain.value = .8; const s = x.createDynamicsCompressor(); s.threshold.value = -8; s.knee.value = 6; s.ratio.value = 12; s.attack.value = .002; s.release.value = .12; cikis.connect(s).connect(x.destination); }
    if (x.state !== 'running') x.resume().then(birik, () => {});
  } catch { x = null; }
}
// Çıkış ilk dokunuşta, hangi düğme olursa olsun açılır; sesler de boş anda önceden hesaplanır, ilk dokunuş takılmaz
for (const n of ['touchend', 'pointerup', 'keydown']) addEventListener(n, uyan, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { son = null; bekleyen = null; if (!document.hidden && (acik || sozAcik) && x && x.state !== 'running') x.resume().catch(() => {}); });
export function hazirla() { const l = Object.keys(TARIF), bos = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 3000 }) : f => setTimeout(f, 120), bir = () => { const ad = l.shift(); if (!ad) return; try { tampon(ad); } catch { return; } bos(bir); }; bos(bir); }
/* g: şiddet, h: perde. dokunus: parmağın kendi sesi, uyuyan ses çıkışını da açar */
export function ses(ad, o = {}) {
  const { g = 1, h = 1, dokunus = false } = o; if (dokunus) uyan(); if (!acik || !x || document.hidden) return; const t = performance.now();
  if (x.state !== 'running') { if (dokunus) bekleyen = { ad, o: { g, h }, t }; return; }
  if (t - (sonAn[ad] ?? -1e9) < (ARA[ad] ?? ARA0)) return; sonAn[ad] = t;
  try { const k = x.createBufferSource(), v = x.createGain(); k.buffer = tampon(ad); k.playbackRate.value = h * (.98 + Math.random() * .04); v.gain.value = g; cal(k, v); k.start(); } catch {}
}
// Seans sayacının düdüğü
export function bip(f, d = .12) {
  if (!acik || !x) return; if (x.state !== 'running') { x.resume().catch(() => {}); return; } try { const o = x.createOscillator(), g = x.createGain(), t = x.currentTime; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .005); g.gain.exponentialRampToValueAtTime(.001, t + d); cal(o, g); o.start(t); o.stop(t + d + .01); } catch {}
}

/* Sesli yönlendirme: soz/ klasöründeki hazır kayıtlar. Düdükle üst üste binmesin diye söz gec ms sonra başlar; arka arkaya gelirse yalnız sonuncusu okunur.
   Dokunma sesleri kapalıyken de çalışır. Kayıt yüklenemezse susar, aynı bilgi ekranda yazılıdır. */
const kayit = {}, SOZARA = .16; let sozNo = 0, sozCalan = [];
const kaydiAl = ad => kayit[ad] ||= fetch(`soz/${ad}.mp3`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => new Promise((t, h) => x.decodeAudioData(b, t, h))).catch(e => { delete kayit[ad]; throw e; });
export const sus = () => { sozNo++; for (const v of sozCalan) try { const t = x.currentTime; v.g.gain.setTargetAtTime(0, t, .012); v.k.stop(t + .08); } catch {} sozCalan = []; };
// Seansı başlatan dokunuşta çağrılır: çıkışı açar, seansta geçecek kayıtları önden yükler
export const sozHazir = l => { sozAcik = true; uyan(); if (x) for (const ad of l) kaydiAl(ad).catch(() => {}); };
export const sozKapat = () => { sozAcik = false; sus(); };
export async function soyle(l, gec = 120) {
  sus(); const no = sozNo; if (!sozAcik || !x) return;
  try { const [b] = await Promise.all([Promise.all(l.map(kaydiAl)), new Promise(t => setTimeout(t, gec))]); if (no !== sozNo || !sozAcik) return; if (x.state !== 'running') await x.resume(); if (no !== sozNo) return;
    let t = x.currentTime + .02; for (const d of b) { const k = x.createBufferSource(), g = x.createGain(); k.buffer = d; k.connect(g).connect(cikis); k.onended = () => g.disconnect(); k.start(t); t += d.duration + SOZARA; sozCalan.push({ k, g }); }
  } catch {}
}
