// Telefon sürümü: ana ekrana kurulum, çevrimdışı dosyalar ve bildirimler. claude.ai içindeki kopyada hepsi kapalı kalır.
export const yerel = !window.claude && 'serviceWorker' in navigator && isSecureContext;
export const kurulu = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const SUNUCU = location.hostname === 'localhost' ? 'http://localhost:8787' : 'https://postur-hatirlatma.tahasenol1078.workers.dev';

// Android'de tarayıcının kendi kurulum penceresi; yoksa adımlar resimle anlatılır (kurulum.js)
let istem = null, haber = () => {}; export let kuruldu = false; export const kurHazir = () => !!istem, kurDinle = f => { haber = f; };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); istem = e; haber(); }); addEventListener('appinstalled', () => { istem = null; kuruldu = true; haber(); });
export async function kurIste() { if (!istem) return; const e = istem; istem = null; e.prompt(); if ((await e.userChoice.catch(() => null))?.outcome === 'accepted') kuruldu = true; }

// yeni sürüm inince uygun anda yenilenir: seans ya da soru sırasında sayfa asla kendiliğinden yenilenmez
export let bekliyor = false;
export function baslat(yenile, mesaj) {
  if (!yerel) return; let vardi = !!navigator.serviceWorker.controller;
  // ilk açılışta çevrimdışı kopya, ekran gelmeden bağlantıyı bölüşmesin
  setTimeout(() => navigator.serviceWorker.register('sw.js').then(r => { document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); return navigator.serviceWorker.ready; }).then(r => r.active?.postMessage('denetle')).catch(() => {}), vardi ? 0 : 2500);
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (vardi) { bekliyor = true; yenile(); } vardi = true; }); navigator.serviceWorker.addEventListener('message', e => mesaj(e.data));
  if (kurulu) navigator.storage?.persist?.().catch(() => {});
}

// --- bildirim: sunucuya yalnız telefonun bildirim adresi ve gelecek hatırlatma saatleri gider
const AN = 'dik-push', oku = () => { try { return JSON.parse(localStorage.getItem(AN)) || null; } catch { return null; } }, yaz = p => p ? localStorage.setItem(AN, JSON.stringify(p)) : localStorage.removeItem(AN);
export const acik = () => yerel && !!oku();
export const destek = () => 'PushManager' in window && 'Notification' in window ? Notification.permission === 'denied' ? 'red' : 'var' : 'yok';
const iste = async (yol, o) => { const r = await fetch(SUNUCU + yol, { ...o, signal: AbortSignal.timeout(12000) }); if (!r.ok) throw Error(r.status); return r; };
let anahtar = null; export const sunucuVar = async () => { if (!yerel) return false; try { anahtar ??= await (await iste('/anahtar')).text(); return true; } catch { return false; } };
const coz = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), ayni = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
async function gonder(p, sub, v) { const oz = JSON.stringify([v.oz, sub.endpoint]); if (p.oz === oz) return; await iste('/a/' + p.id, { method: 'PUT', body: JSON.stringify({ sub: sub.toJSON(), olay: v.olay }) }); yaz({ ...p, oz }); }
const abone = async () => { const r = await navigator.serviceWorker.ready, k = coz(anahtar); let sub = await r.pushManager.getSubscription(); if (sub?.options.applicationServerKey && !ayni(new Uint8Array(sub.options.applicationServerKey), k)) { await sub.unsubscribe(); sub = null; } return sub || r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k }); };
// telefon aboneliği kendiliğinden sildiyse: izin duruyorsa sessizce yenilenir, durmuyorsa Bugün ekranında haber verilir
const DUS = AN + '-dustu'; export const dustu = () => { try { return !!localStorage.getItem(DUS); } catch { return false; } }, dusSil = () => { try { localStorage.removeItem(DUS); } catch {} };
export async function ac(veri) {
  if (await Notification.requestPermission() !== 'granted') throw Error('izin'); if (!await sunucuVar()) throw Error('sunucu'); const sub = await abone(); dusSil();
  await gonder({ id: [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('') }, sub, veri());
}
// her kayıttan sonra ve her açılışta eşitlenir; bağlantı yoksa bir sonraki sefere kalır
let zam, sira = Promise.resolve(); export function esitle(veri, ms = 1500) { if (!acik()) return; clearTimeout(zam); zam = setTimeout(() => { sira = sira.then(async () => { const p = oku(); if (!p) return; let sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (!sub) { if (Notification.permission === 'granted') { if (!await sunucuVar()) return; sub = await abone().catch(() => null); } if (!sub) { yaz(null); localStorage.setItem(DUS, '1'); return; } } await gonder(p, sub, veri()); }).catch(() => {}); }, ms); }
export async function kapat() { clearTimeout(zam); const p = oku(); yaz(null); const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); await Promise.allSettled([sub?.unsubscribe(), p && iste('/a/' + p.id, { method: 'DELETE' })]); }
