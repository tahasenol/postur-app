// Postür hatırlatma sunucusu. Her telefon için ayrı bir Abone nesnesi vardır; sıradaki hatırlatmaya kendi alarmını kurar.
// Saklanan: bildirim adresi ve gelecek hatırlatma saatleri. Duruş bilgisi, ağrı, test ve seans kaydı buraya gelmez.
import { DurableObject } from 'cloudflare:workers';
import { anahtarUret, coz, gonder } from './webpush.js';

const KOKEN = ['https://tahasenol.github.io'], GEC = 15 * 6e4, UZUN = 60 * 864e5;
const PUSH = /^https:\/\/([\w-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)\//;
const METIN = { s: o => ({ b: 'Seans vakti', y: `${o.dk} dakika. Omurga modelin bir adım daha tamamlansın.`, e: 'seans' }), m: () => ({ b: 'Bir dakikalık mola', y: 'Ayağa kalk, mini molayı başlat.', e: 'mola' }), b: () => ({ b: 'Hatırlatmalar bitti', y: 'İki haftadır açmadın. Yeni saatler için Postür’ü bir kez aç.', e: 'seans' }) };

export class Abone extends DurableObject {
  async anahtar() { let a = await this.ctx.storage.get('vapid'); if (!a) { a = await anahtarUret(); await this.ctx.storage.put('vapid', a); } return a; }
  async yaz(d) { await this.ctx.storage.put('d', d); await this.kur(d); }
  async sil() { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
  async kur(d) { await this.ctx.storage.setAlarm(d.olay.length ? Math.max(Date.now() + 500, d.olay[0].t) : Date.now() + UZUN); }
  async alarm() {
    const d = await this.ctx.storage.get('d'); if (!d || !d.olay.length) return this.ctx.storage.deleteAll(); // iki ay hiç eşitlenmeyen kayıt silinir
    const t = Date.now(), gelen = d.olay.filter(o => o.t <= t); if (!gelen.length) return this.kur(d); d.olay = d.olay.filter(o => o.t > t);
    const yeni = gelen.filter(o => t - o.t < GEC), o = yeni.find(x => x.v === 's') || yeni.at(-1); let m = o ? METIN[o.v](o) : null; if (!d.olay.length) m = METIN.b();
    await this.ctx.storage.put('d', d); await this.kur(d); if (!m) return; // sonraki alarm, gönderimden önce kurulur: bildirim servisi çökse de zincir kopmaz
    let r = null; try { r = await gonder(d.sub, m, await this.env.ABONE.get(this.env.ABONE.idFromName('vapid')).anahtar(), 1800); } catch (e) { console.log('push', String(e).slice(0, 200)); }
    if (r?.status === 404 || r?.status === 410) return this.sil(); if (r && r.status < 500 && r.status !== 429) { if (!r.ok) console.log('push', r.status, (await r.text()).slice(0, 200)); return; }
    if (gelen.some(x => x.y)) return; const s = await this.ctx.storage.get('d'); if (!s || JSON.stringify(s) !== JSON.stringify(d)) return; // geçici arızada bir kez, iki dakika sonra yeniden denenir
    d.olay = [{ ...(o || { v: 'b' }), t: Date.now() + 12e4, y: 1 }, ...d.olay].sort((a, b) => a.t - b.t); await this.ctx.storage.put('d', d); await this.kur(d);
  }
}

function dogrula(d, env) {
  const s = d?.sub; if (!s || !(PUSH.test(s.endpoint) || (env.DENEME && String(s.endpoint).startsWith(env.DENEME))) || s.endpoint.length > 1000 || !/^[\w-]{80,100}={0,2}$/.test(s.keys?.p256dh) || !/^[\w-]{16,30}={0,2}$/.test(s.keys?.auth)) return null; const ua = coz(s.keys.p256dh); if (ua.length !== 65 || ua[0] !== 4 || coz(s.keys.auth).length !== 16) return null;
  if (!Array.isArray(d.olay) || d.olay.length > 300) return null; const son = Date.now() + 20 * 864e5, olay = [];
  for (const x of d.olay) { if (!Number.isFinite(x?.t) || x.t > son || !['s', 'm'].includes(x.v)) return null; if (x.v === 's' && !(Number.isInteger(x.dk) && x.dk > 0 && x.dk < 91)) return null; olay.push(x.v === 's' ? { t: x.t, v: 's', dk: x.dk } : { t: x.t, v: 'm' }); }
  return { sub: { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }, olay: olay.sort((a, b) => a.t - b.t) };
}

export default {
  async fetch(req, env) {
    const k = req.headers.get('Origin'), izin = KOKEN.includes(k) || (env.DENEME && k), bas = { 'Access-Control-Allow-Origin': izin ? k : KOKEN[0], 'Access-Control-Allow-Methods': 'GET,PUT,DELETE', 'Access-Control-Max-Age': '86400', Vary: 'Origin' }, yanit = (s, g = null) => new Response(g, { status: s, headers: bas });
    const yol = new URL(req.url).pathname, nesne = ad => env.ABONE.get(env.ABONE.idFromName(ad)); if (req.method === 'OPTIONS') return yanit(204); if (!izin) return yanit(403);
    if (req.method === 'GET' && yol === '/anahtar') return yanit(200, (await nesne('vapid').anahtar()).acik); const id = yol.match(/^\/a\/([0-9a-f]{32})$/)?.[1]; if (!id) return yanit(404);
    if (req.method === 'DELETE') { await nesne(id).sil(); return yanit(204); } if (req.method !== 'PUT') return yanit(405);
    const m = await req.text(); if (m.length > 4e4) return yanit(413); let d; try { d = dogrula(JSON.parse(m), env); } catch {} if (!d) return yanit(400); await nesne(id).yaz(d); return yanit(204);
  },
};
