// Tanıtım görselleri: gerçek uygulamanın ekranlarını örnek kayıtlarla çeker, gorsel.html içindeki düzene koyar.
// Kullanım: playwright ve pillow kurulu bir yerde `node tanitim/gorsel.cjs` (yalnız düzen değiştiyse sonuna `duzen` eklenir)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), yol = require('path'), { execFileSync } = require('child_process');
const KOK = yol.join(__dirname, '..'), EK = yol.join(__dirname, 'ekran'), TUR = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
const AD = ['', '01-dik', '02-degerlendirme', '03-ilerleme', '04-seans', '05-program', '06-yol', '07-gelisim', '08-mola', '09-gorunum', '10-kurulum'], bekle = ms => new Promise(r => setTimeout(r, ms));
// iPhone'da çentik ve alt çizginin payı; masaüstü tarayıcıda env() sıfır döndüğü için elle verilir
const PAY = ':root{--navAlt:24px!important}main{padding-top:58px!important}#tam>div{padding-top:58px!important;padding-bottom:34px!important}';
(async () => {
  fs.mkdirSync(EK, { recursive: true });
  const s = http.createServer((q, r) => { const f = yol.join(KOK, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(KOK)) return r.writeHead(403).end(); fs.readFile(f.endsWith('/') ? f + 'index.html' : f, (h, d) => h ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': TUR[yol.extname(f)] || (f.endsWith('/') ? 'text/html' : 'application/octet-stream') }).end(d)); }).listen(0); const U = `http://localhost:${s.address().port}/`;
  const t = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ac = async ek => { const c = await t.newContext({ ...ek, viewport: { width: 440, height: 956 }, deviceScaleFactor: 3, locale: 'tr-TR', serviceWorkers: 'block' }), p = await c.newPage(); p.on('pageerror', e => console.error(e.message)); await p.addInitScript(() => localStorage.setItem('dik-tur', '1')); await p.goto(U); await p.addStyleTag({ content: PAY }); await p.click('#gO'); return p; }, cek = (p, ad) => p.screenshot({ path: `${EK}/${ad}.png` });
  if (process.argv[2] !== 'duzen') await Promise.all([
    async () => { const p = await ac(); fs.writeFileSync(EK + '/plan.json', JSON.stringify(await p.evaluate(() => { const l = document.querySelector('[data-s=program]'); l.click(); return [...document.querySelectorAll('#hareketler [data-h]')].map(b => b.dataset.h); }))); await p.click('[data-s=bugun]'); await bekle(3500); await cek(p, 'bugun'); await p.click('#modB'); await bekle(1500); await cek(p, 'gunduz'); },
    async () => { const p = await ac({ reducedMotion: 'reduce' }); await p.click('nav [data-s=program]'); await p.click('[data-g=yol]'); await bekle(1500); await p.evaluate(() => scrollBy(0, document.querySelector('#yolL .b').getBoundingClientRect().top - 210)); await bekle(1500); await cek(p, 'yol'); }, // animasyonsuz: omurga hemen tamamlanmış görünür
    async () => { const p = await ac(); await p.click('nav [data-s=gelisim]'); await p.addStyleTag({ content: '#sahne2{height:560px!important}' }); for (const i of [0, 1, 2]) { await p.click(`#kiyas button:nth-child(${i + 1})`); await bekle(2000); await p.locator('#sahne2').screenshot({ path: `${EK}/g${i}.png` }); } },
    async () => { const p = await ac(); await p.click('#basla'); for (let i = 0; i < 5; i++) await p.click('#xA'); await p.waitForFunction(() => +document.getElementById('say').textContent <= 42 && document.getElementById('soz').textContent.includes('Tut') || +document.getElementById('say').textContent < 8, null, { timeout: 50000 }); await cek(p, 'seans'); },
    async () => { const p = await ac(); await p.click('#molaB'); await p.click('#xA'); await p.waitForFunction(() => +document.getElementById('say').textContent <= 48); await cek(p, 'mola'); },
    async () => { const p = await ac(); await p.click('nav [data-s=ayarlar]'); await p.evaluate(() => {}); await p.click('#turAc'); await p.click('#turIleri'); await bekle(1500); await p.evaluate(() => { document.getElementById('tur').style.display = 'none'; }); await cek(p, 'soru'); }
  ].map(f => f()));
  const p = await t.newPage({ viewport: { width: 1200, height: 956 }, deviceScaleFactor: 3 }); p.on('pageerror', e => console.error(e.message)); await p.goto(`${U}tanitim/gorsel.html?e=${Date.now()}`); await p.waitForFunction(() => document.title === 'hazir', null, { timeout: 60000 });
  for (let i = 1; i < 11; i++) await p.locator('#p' + i).screenshot({ path: `${EK}/son-${AD[i]}.png` }); await p.locator('#k').screenshot({ path: `${EK}/son-kapak.png` }); await t.close(); s.close();
  // 1320×2868 (App Store 6,9 inç) JPEG; bağlantı önizlemesi 1200×630
  execFileSync('python3', ['-c', `
import glob,os,sys
from PIL import Image
ek,kok=sys.argv[1:]
for f in sorted(glob.glob(ek+'/son-*.png')):
    a=os.path.basename(f)[4:-4]; i=Image.open(f).convert('RGB')
    if a=='kapak': i.resize((1200,630),Image.LANCZOS).save(kok+'/simge/kapak.jpg',quality=88,optimize=True)
    else: i.save(kok+'/tanitim/'+a+'.jpg',quality=93,subsampling=0,optimize=True)
l=[Image.open(f) for f in sorted(glob.glob(kok+'/tanitim/[01][0-9]-*.jpg'))]; w,h=440,956; b=22
v=Image.new('RGB',(len(l)*(w+b)+b,h+2*b),'#1b1d21')
for k,i in enumerate(l): v.paste(i.resize((w,h),Image.LANCZOS),(b+k*(w+b),b))
v.save(kok+'/tanitim/hepsi.jpg',quality=88,optimize=True)`, EK, KOK], { stdio: 'inherit' });
})();
