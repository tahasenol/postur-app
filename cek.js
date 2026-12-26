// Aşağı çekme: sayfa en üstteyken parmağı izler. oyna(o) 0-1 arası çekişi bildirir, birak(tam) parmak kalkınca çalışır.
const ESIK = 150, KAYMA = 84;
// İp: parmakla ya da fareyle aşağı çekilir, dokunmak ve Enter da tam çekiş sayılır
export function ip(el, { hazir, oyna, birak }) {
  const TAM = 84; let id = null, y0 = 0, u = 0, d = 0, ban = 0; const az = matchMedia('(prefers-reduced-motion:reduce)');
  const yer = q => el.style.setProperty('--cek', `${q.toFixed(1)}px`), sal = () => { el.classList.remove('tut', 'tam'); yer(0); };
  for (const n of ['touchstart', 'touchmove']) el.addEventListener(n, e => { e.stopPropagation(); if (n === 'touchmove' && e.cancelable) e.preventDefault(); }, { passive: false });
  el.addEventListener('pointerdown', e => { if (id != null || e.button || !hazir()) return; id = e.pointerId; y0 = e.clientY; u = d = 0; el.setPointerCapture(id); });
  el.addEventListener('pointermove', e => { if (e.pointerId !== id) return; d = Math.max(0, e.clientY - y0); if (d < 4 && !u) return; el.classList.add('tut'); const v = Math.min(1, d / TAM); yer(d <= TAM ? d : TAM + (d - TAM) * .25); el.classList.toggle('tam', v === 1); if (v !== u) { u = v; oyna(u); } });
  const bit = e => { if (e.pointerId !== id) return; id = null; if (!u) return; ban = e.timeStamp; const t = u === 1 && e.type === 'pointerup'; sal(); birak(t); };
  el.addEventListener('pointerup', bit); el.addEventListener('pointercancel', bit);
  el.addEventListener('click', e => { if (ban && e.timeStamp - ban < 400) return; if (!hazir()) return; if (az.matches) return birak(true); el.classList.add('tut', 'oto'); yer(TAM * .8); setTimeout(() => { el.classList.remove('oto'); sal(); birak(true); }, 260); });
}
export function cek(el, { hazir, basla, oyna, birak }) {
  let x0 = 0, y0 = 0, hal = 0, o = 0; const az = matchMedia('(prefers-reduced-motion:reduce)'); // hal: 0 boş, 1 yön belirsiz, 2 çekiliyor
  const yer = q => { el.style.transform = q ? `translate3d(0,${(KAYMA * q).toFixed(1)}px,0)` : ''; el.style.setProperty('--cek', q); };
  const bitir = tam => { if (hal === 2) { el.classList.add('don'); yer(0); el.classList.remove('tamCek', 'cekil'); birak(tam); } hal = 0; o = 0; };
  el.addEventListener('touchstart', e => { if (e.touches.length > 1) return bitir(false); hal = scrollY <= 0 && !az.matches && hazir() ? 1 : 0; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchmove', e => {
    if (!hal) return; const dx = Math.abs(e.touches[0].clientX - x0), dy = e.touches[0].clientY - y0;
    if (hal === 1) { if (dy < 0 || dx > dy) { if (dx > 6 || dy < 0) hal = 0; return; } if (dy > 0 && e.cancelable) e.preventDefault(); if (dy < 10) return; hal = 2; y0 += 10; el.classList.remove('don'); el.classList.add('cekil'); basla(); }
    if (e.cancelable) e.preventDefault(); const u = Math.min(1, Math.max(0, (e.touches[0].clientY - y0) / ESIK)); if (u === o) return; o = u; yer(1 - (1 - u) ** 1.7); el.classList.toggle('tamCek', u === 1); oyna(u);
  }, { passive: false });
  el.addEventListener('touchend', () => bitir(o === 1)); el.addEventListener('touchcancel', () => bitir(false));
  return () => hal === 2;
}
