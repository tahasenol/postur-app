// Mat yüzeylerin yansıma haritasını bir kez hesaplar, uret/ortam.bin olarak yazar; sadelestir.mjs onu model.bin içine koyar.
// Telefonda hesaplamak ilk gösterimde ekranı donduruyordu. Çalıştırma: playwright kurulu bir yerde node uret/ortam.cjs
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), yol = require('path'), KOK = yol.join(__dirname, '..');
(async () => {
  const s = http.createServer((q, r) => { if (q.url === '/') return r.writeHead(200, { 'content-type': 'text/html' }).end('<script type="importmap">{"imports":{"three":"/three/three.js"}}</script>'); const f = yol.join(KOK, q.url); if (!f.startsWith(KOK)) return r.writeHead(403).end(); fs.readFile(f, (h, d) => h ? r.writeHead(404).end() : r.writeHead(200, { 'content-type': 'text/javascript' }).end(d)); }).listen(0);
  const t = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await t.newPage(); await p.goto(`http://localhost:${s.address().port}/`);
  // küp haritanın 256 piksellik tabanından sona doğru kademeleri: pürüzlülüğü .4 ve üstü yüzeyler yalnız 32, 16 ve 8'liği okur
  const d = await p.evaluate(async () => { const T = await import('three'), { RoomEnvironment } = await import('/uret/RoomEnvironment.js'), ren = new T.WebGLRenderer(), rt = new T.PMREMGenerator(ren).fromScene(new RoomEnvironment(), .04), G = ren.getContext(), y = []; if (rt.width !== 256 || rt.texture.mipmaps.length !== 6) throw Error('three.js harita düzenini değiştirmiş');
    G.bindFramebuffer(G.FRAMEBUFFER, G.createFramebuffer()); for (const k of [3, 4, 5]) for (let f = 0; f < 6; f++) { const b = 256 >> k, a = new Float32Array(b * b * 4); G.framebufferTexture2D(G.FRAMEBUFFER, G.COLOR_ATTACHMENT0, G.TEXTURE_CUBE_MAP_POSITIVE_X + f, ren.properties.get(rt.texture).__webglTexture, k); G.readPixels(0, 0, b, b, G.RGBA, G.FLOAT, a); if (G.getError()) throw Error('okunamadı'); y.push(...a); } return y; });
  const yarim = x => { if (!(x > 6e-5)) return 0; const e = Math.floor(Math.log2(x)), m = Math.round((x / 2 ** e - 1) * 1024); return (e + 15 << 10) + m; };
  // yarım duyarlıklı sayılar: önce bütün üst baytlar, sonra alt baytlar (son üç bit yuvarlanır); böylece iyi sıkışır
  const n = d.length / 4, y = new Uint8Array(n * 6); for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const v = Math.min(0x7bf8, yarim(d[i * 4 + k]) + 4) & 0xfff8; y[k * n + i] = v >> 8; y[(3 + k) * n + i] = v & 255; }
  fs.writeFileSync(yol.join(__dirname, 'ortam.bin'), y); console.log(y.length); await t.close(); s.close();
})();
