// Tanıtım turu: ekranı buzlu camla örter, anlatılan yeri açıkta bırakır; cam karttan çıkan ok orayı gösterir. İlk adım karşılama, ötekiler bölümleri sırayla gezer. Külliye’deki turla aynı yapıdadır.
const $ = id => document.getElementById(id), nav = s => `nav [data-s=${s}]`;
/* a: açıkta kalan yer (dizi birleşik tek alan sayılır), b: ikinci alan, cek: çekme ipi parmakla çekilir, alt: kart hep altta durur, p: açıklığın üst payı, sol: açıklık ekranın soluna kadar uzar, im: karttaki simge */
const ADIM = [
  { a: [], ad: 'Postür’e hoş geldin', y: 'Bir dakikada her bölümü gezelim. Kartı parmağınla yana kaydırarak da ilerleyebilirsin.', im: 'M12 3v2.500M9 5.500h6v3H9zM8.500 10.500h7v3h-7zM8 15.500h8v3H8zM12 18.500V21M9 7H6.500M15 7h2.500M8.500 12H5.500M15.500 12h3M8 17H5M16 17h3' },
  { s: 'degerlendirme', a: ['#qS', '#qA h2', '#qA div'], alt: true, ad: 'Önce duruşunu tanıt', y: 'Otuz durumdan sende olanları seç, figür seçimine göre değişir. İki dakikada programın kurulur, ev testlerini ilk seanstan sonra yaparsın.', im: 'M9 4.500H6.500v16h11v-16H15M9 3.500h6v3H9zM9 11.500l1.200 1.200L12.500 10M9 16.500l1.200 1.200 2.300-2.700M14.500 12h.5M14.500 17h.5' },
  { s: 'bugun', a: ['#sahne', '.iki', '#bolge'], ad: 'Omurgan burada tamamlanır', y: 'Seans yaptıkça 24 omur sırayla yerine oturur. Figürü parmağınla çevir, bir omura dokunup gününü gör.', im: 'M12 3a9 9 0 1 0 9 9M12 3l3-1.500M12 3l3 2M9.500 8.500h5v2.500h-5zM9 13h6v2.500H9z' },
  { s: 'bugun', a: ['#sahne'], cek: true, ad: 'İpi çek, bırak', y: 'Omurga belinden boynuna yavaşça kurulur, sonra kendi kaldığın yere döner. Sayfayı aşağı çekmek de aynı işi görür.', im: 'M12 3.500v13M6.500 11.500L12 17l5.500-5.500M6 20.500h12' },
  { s: 'seans', a: ['#tam .bar', '#xC'], alt: true, ad: 'Figürü izle, birlikte yap', y: 'Başla’ya basınca süreyi, setleri ve dinlenmeyi uygulama sayar, sesle yönlendirir. Ağrıtan hareketi geçebilir, sonunda yenisiyle değiştirebilirsin.', im: 'M8 5l11 7-11 7z' },
  { s: 'bugun', a: ['#ust'], ad: 'Serin ve görünümün', y: 'Solda kaç gündür sürdürdüğün yazar, planlı dinlenme günleri seriyi bozmaz. Sağdaki düğme gündüz ve gece görünümünü değiştirir.', im: 'M12 3.500c.500 3.500 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.500 2-4.500.300 1.500 1 2 1.500 2 .800-2-.500-4.500 1.500-7.500' },
  { s: 'bugun', a: ['#hat'], ad: 'Saatin ve mini molan', y: 'Seansı her gün yaptığın bir işe bağla. Uzun oturuyorsan bir dakikalık molayı buradan başlat. Ayarlar’dan ikisini de takvimine ekleyebilirsin.', im: 'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17M12 7.500V12l3 2' },
  { s: 'program', a: ['#hareketler button:nth-of-type(1)', '#hareketler button:nth-of-type(2)'], alt: true, b: nav('program'), ad: 'Sekiz hareket, tek program', y: 'Isınma, güçlendirme ve germe. Birine dokununca üç boyutlu anlatımı ve püf noktası açılır. Hareketler aynı kalır, zamanla zorlaşır.', im: 'M3 12h18M6.500 7.500v9M4 9.500v5M17.500 7.500v9M20 9.500v5' },
  { s: 'yol', a: ['#yolL li:nth-last-child(4)', '#yolL li:nth-last-child(3)'], sol: true, alt: true, b: nav('program'), ad: 'Yol haritan', y: 'Omurganın yanından, aşağıdan yukarı ilerler. Hangi haftada ne beklenebileceğini tarihleriyle gösterir.', im: 'M6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4M18 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7' },
  { s: 'makale', a: ['#gorunum', '#makF', '#makL a:nth-of-type(1)'], alt: true, b: nav('program'), ad: 'Merak ettiğin araştırma', y: 'Duruş bozuklukları üzerine bilimsel makaleler. Önce senin seçtiğin durumlar gelir. Dokununca makalenin kendisi açılır.', im: 'M4 5.500c3-1 5.500-.5 8 1.500 2.500-2 5-2.500 8-1.500v13c-3-1-5.500-.5-8 1.500-2.500-2-5-2.500-8-1.500zM12 7v13' },
  { s: 'gelisim', a: ['#kiyas', '#sahne2'], b: nav('gelisim'), ad: 'Başlangıç, bugün, hedef', y: 'Dört haftada bir testleri yenilersin. Üç düğme arasında geçerek duruşundaki değişimi görürsün.', im: 'M4 20V10M10 20V4M16 20v-8M21 20H3' },
  { s: 'gelisim', a: ['#olcumler li:last-child', '#olcP', '#gelisim .cift'], b: nav('gelisim'), ad: 'Testlerin ve hekim özeti', y: 'Her testin başlangıcı ve bugünü yan yana. Hekim özeti düğmesi hepsini tek sayfalık PDF yapar.', im: 'M7 3.500h7l4 4v13H7zM14 3.500v4h4M10 12h5M10 15.500h5' },
  { s: 'gelisim', a: ['.ayBas', '#takvim'], b: nav('gelisim'), ad: 'Takvimin', y: 'Aylar arasında kaydır, bir güne dokunup o seansın süresini, zorluğunu ve ağrını gör.', im: 'M4 6h16v14H4zM4 10h16M8 3.500V7M16 3.500V7M8 14h.01M12 14h.01M16 14h.01' },
  { s: 'ayarlar', a: ['#yedP', '#yedB'], b: nav('ayarlar'), ad: 'Kayıtların sende kalır', y: 'Her şey bu telefonda durur, internetsiz de çalışır. Arada bir yedeğini kaydet. Figürün görünümü ve bu tur da Ayarlar’da.', im: 'M12 3.500l7 2.500v5.500c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6zM9 12l2.200 2.200L15.200 10' }
];
const BOS = [0, 0, 0, 0], az = () => matchMedia('(prefers-reduced-motion:reduce)').matches, kis = (x, a, b) => Math.max(a, Math.min(b, x)), OK = 58, yv = x => Math.round(x * 10) / 10;
const kutu = l => { const r = l.map(q => document.querySelector(q)).filter(x => x && x.offsetParent !== null || x?.closest('nav')).map(x => x.getBoundingClientRect()).filter(x => x.width && x.height); return r.length ? [Math.min(...r.map(x => x.left)), Math.min(...r.map(x => x.top)), Math.max(...r.map(x => x.right)), Math.max(...r.map(x => x.bottom))] : null; };
const yol = ([x, y, X, Y]) => { if (X - x < 2 || Y - y < 2) return ''; const r = Math.min(24, (X - x) / 2, (Y - y) / 2), k = (a, b) => `A${r} ${r} 0 0 1 ${a} ${b}`; return `M${x + r} ${y}H${X - r}${k(X, y + r)}V${Y - r}${k(X - r, Y)}H${x + r}${k(x, Y - r)}V${y + r}${k(x + r, y)}Z`; };
/* Karttan (sx, sy) hedefe (ex, ey) yay çizen ok; uç, yayın geliş yönüne bakar */
const okYol = (sx, sy, ex, ey) => {
  const dy = ey - sy, dx = ex - sx, cx = ex, cy = ey - dy * .7, a = Math.atan2(ey - cy, ex - cx), u = q => `${yv(ex - 10 * Math.cos(a + q))} ${yv(ey - 10 * Math.sin(a + q))}`;
  return [`M${yv(sx)} ${yv(sy)}C${yv(sx + dx * .1)} ${yv(sy + dy * .7)} ${yv(cx)} ${yv(cy)} ${yv(ex)} ${yv(ey)}`, `M${u(.58)}L${yv(ex)} ${yv(ey)}L${u(-.58)}`];
};

/* git: adımın ekranını açar, bitti: tur kapanınca */
export function tur(git, bitti, ornek) {
  const d = $('tur'), P = $('turPerde'), K = $('turKart'), E = $('turEl'), O = [...d.querySelectorAll('.turOk')], H = [[...BOS], [...BOS]]; let i = 0, son = '', ilk = true, bas = 0, sonY = null, kx = null, kd = 0;
  const hedefler = () => { const W = innerWidth, A = ADIM[i], a = kutu(A.a), b = A.b && kutu([A.b]); if (a && A.sol) a[0] = 14; const pay = (q, p, u = p) => q && [Math.max(6, q[0] - p), Math.max(6, q[1] - u), Math.min(W - 6, q[2] + p), Math.min(innerHeight - 6, q[3] + p)]; return [pay(a, 8, A.p), pay(b, 4)]; };
  /* Kart, okuna yer bırakarak alanın altına ya da üstüne konur; ikisine de sığmazsa en az örttüğü yere. Sekmeyi gösteren adımda alttaki oka da yer ayrılır */
  const kart = (a, b) => {
    const h = K.offsetHeight, V = innerHeight, dip = b && ADIM[i].b.startsWith('nav') ? b[1] - OK : V - 92, alt = dip - h; let y = (V - h) / 2;
    if (a) { const l = [Math.min(alt, a[3] + OK), Math.max(12, a[1] - OK - h)], ort = q => Math.max(0, Math.min(q + h, a[3]) - Math.max(q, a[1])); y = ADIM[i].alt || ort(l[0]) <= ort(l[1]) ? l[0] : l[1]; }
    y = Math.round(y); if (y !== sonY) { sonY = y; K.style.transform = `translate3d(-50%,${y}px,0)`; } return [y, y + h];
  };
  const oklar = (q, [ku, ka]) => q.forEach((h, j) => {
    if (j && h && q[0] && h[1] >= q[0][3]) ka = Math.max(ka, q[0][3]); // ikinci ok, arada kalan alanın üstünden geçmez, altından çıkar
    const G = O[j], W = innerWidth, kw = K.offsetWidth, sol = (W - kw) / 2 + 34, sag = (W + kw) / 2 - 34; let s = '';
    if (h) { const alta = h[1] >= ka, bos = alta ? h[1] - ka : ku - h[3]; if (bos >= 26) { const m = (h[0] + h[2]) / 2, genis = h[2] - h[0] > 120, yan = m > W / 2 + 4 ? -1 : 1, ex = genis ? m - yan * 26 : m, sx = kis(ex + yan * (genis ? 74 : 62), sol, sag), l = okYol(sx, alta ? ka + 7 : ku - 7, ex, alta ? h[1] - 8 : h[3] + 8); s = l.join('|'); } }
    if (G._s === s) return; G._s = s; G.toggleAttribute('hidden', !s); if (s) { const [g, u] = s.split('|'); G.children[0].setAttribute('d', g); G.children[1].setAttribute('d', u); G.style.setProperty('--iy', h[1] >= ka ? '5px' : '-5px'); }
  });
  const kare = t => {
    if (!d.open) return; const q = hedefler(), [a, b] = q, u = ilk || az() ? 1 : .2; q.forEach((q, j) => { const h = H[j]; if (!q) { h.splice(0, 4, ...BOS); return; } if (h[2] - h[0] < 2) { const x = (q[0] + q[2]) / 2, y = (q[1] + q[3]) / 2; h.splice(0, 4, x - 3, y - 3, x + 3, y + 3); } for (let k = 0; k < 4; k++) { h[k] += (q[k] - h[k]) * u; if (Math.abs(q[k] - h[k]) < .4) h[k] = q[k]; } }); ilk = false;
    const s = H.map(h => yol(h.map(yv))).join(''); if (s !== son) { son = s; P.style.clipPath = `path(evenodd,"M0 0H${innerWidth}V${innerHeight}H0Z${s}")`; for (const c of $('turCam').children) c.setAttribute('d', s); }
    oklar(q, kart(a, b)); const z = (t - bas) / 2200, c = ADIM[i].cek && a && z < 1 && !az(), I = $('cekIp'); E.hidden = !c; I.classList.toggle('tut', c && z < .66); I.style.setProperty('--cek', '0px'); if (c) { const o = Math.min(1, z * 6, (1 - z) * 4), q = kis((z - .15) / .5, 0, 1), e = q * q * (3 - 2 * q), r = I.getBoundingClientRect(); if (z < .66) I.style.setProperty('--cek', 84 * e + 'px'); E.style.opacity = Math.max(0, o); E.style.transform = `translate3d(${r.left + 6}px,${r.top + 60 + 84 * e}px,0)`; }
    requestAnimationFrame(kare);
  };
  const adim = n => {
    d.classList.toggle('geri', n < i); i = n; const A = ADIM[i], N = ADIM.length - 1; git(A); bas = performance.now(); $('turAd').textContent = A.ad; $('turYazi').textContent = A.y + (ornek && !i ? ' Ekranlarda örnek kayıtlar var.' : ''); d.classList.toggle('bas', !i);
    $('turSim').innerHTML = `<path d="${A.im}"/>`; $('turSay').textContent = i ? `${i} / ${N}` : ''; $('turNo').innerHTML = ADIM.slice(1).map((_, k) => `<i${k < i ? ` class="${k === i - 1 ? 'on' : 'gec'}"` : ''}></i>`).join(''); $('turGeri').hidden = !i; $('turIleri').textContent = i ? i === N ? 'Başla' : 'İleri' : 'Gezelim'; $('turGec').hidden = i === N;
    d.classList.remove('gir'); void K.offsetWidth; d.classList.add('gir'); // geçiş animasyonları her adımda baştan
    if (i) { const e = document.querySelector(A.a.at(-1)), r = e.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight - (A.alt ? 150 + K.offsetHeight : 90)) scrollTo(0, Math.max(0, scrollY + (document.querySelector(A.a[0]).getBoundingClientRect().top - 70))); } $('turAd').focus({ preventScroll: true });
  };
  const ileri = () => i < ADIM.length - 1 ? adim(i + 1) : d.close(), geri = () => i && adim(i - 1);
  $('turIleri').onclick = ileri; $('turGeri').onclick = geri; $('turGec').onclick = () => d.close();
  /* Kart yana kaydırılınca adım değişir */
  K.onpointerdown = e => { if (e.isPrimary && !e.target.closest('button')) { kx = e.clientX; kd = 0; try { K.setPointerCapture(e.pointerId); } catch {} } };
  K.onpointermove = e => { if (kx === null) return; kd = e.clientX - kx; if (!az()) { K.style.transition = 'none'; K.style.translate = `${yv(kd * .35)}px 0`; } };
  K.onpointerup = K.onpointercancel = e => { if (kx === null) return; kx = null; K.style.transition = ''; K.style.translate = ''; if (e.type === 'pointerup' && Math.abs(kd) > 56) { if (kd > 0) geri(); else if (i < ADIM.length - 1) ileri(); } };
  d.onkeydown = e => { if (e.key === 'ArrowRight' && i < ADIM.length - 1) ileri(); else if (e.key === 'ArrowLeft') geri(); };
  d.onclose = () => { d.onkeydown = null; $('cekIp').classList.remove('tut'); $('cekIp').style.setProperty('--cek', '0px'); bitti(); }; d.showModal(); adim(0); requestAnimationFrame(kare);
}
