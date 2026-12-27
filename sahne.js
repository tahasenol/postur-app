// Tek tuval, tek sahne: cam beden, içindeki omurga, çalışan kaslar, zemin ve gereçler.
import * as THREE from 'three';
import { coz, kar, R, YONTU as yontu } from './iskelet.js';
export { coz, kar };
export const KASLAR = ['gluteus', 'karin', 'ekstansor', 'trapez', 'serratus', 'psoas', 'hamstring', 'boyun', 'gogus', 'baldir'];
export const OMURLAR = ['L5', 'L4', 'L3', 'L2', 'L1', 'T12', 'T11', 'T10', 'T9', 'T8', 'T7', 'T6', 'T5', 'T4', 'T3', 'T2', 'T1', 'C7', 'C6', 'C5', 'C4', 'C3', 'C2', 'C1'];
// v vurgu, ten beden camı, kenar ışığı, kemik, disk; film=1 olunca kemik röntgen gibi ışır
export const TEMALAR = {
  film: { ad: 'Röntgen', v: '#a5dcf0', ten: '#54808f', kenar: '#a9dcf0', kemik: '#e6f5fb', disk: '#5e93a8', kas: '#ff6a55', gok: '#0a1a22', film: 1, g: { v: '#0b6d92', ten: '#a9c4cf', kenar: '#3d6c80', kemik: '#0a3448', disk: '#4a8ba6', kas: '#d8402c', gok: '#cfe3ec' } },
  kemik: { ad: 'Kemik', v: '#ecd2a4', ten: '#737d88', kenar: '#c3ccd4', kemik: '#e6d3ab', disk: '#7fa6b4', kas: '#e8483c', gok: '#15130f', film: 0, g: { v: '#8a5c16', ten: '#bcc3c9', kenar: '#6b757e', kemik: '#e2cb9c', disk: '#6d9cae', kas: '#d63a2c', gok: '#e6dfd0' } }
};
const C = c => new THREE.Color(c), V = (x, y, z) => new THREE.Vector3(x, y, z);
export let ren = null; try { ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); ren.toneMapping = THREE.NeutralToneMapping; } catch { ren = null; }
export const tuval = ren?.domElement; if (tuval) tuval.className = 'uc';
const sah = new THREE.Scene(), kam = new THREE.PerspectiveCamera(22, 1, 10, 3000), kok = new THREE.Object3D(); sah.add(kok);
const isik = new THREE.DirectionalLight('#fff', 2.1), arka = new THREE.DirectionalLight('#cfe6ff', 1.6); sah.add(isik, arka, isik.target, arka.target);
if (ren) { sah.environmentIntensity = .5; tuval.addEventListener('webglcontextrestored', () => istek()); }
// yansıma haritası önceden hesaplanıp model.bin içine konur (uret/ortam.cjs): telefonda hesaplamak ekranı donduruyordu
function ortam(d) {
  const n = d.length / 6, a = new Uint16Array(n * 4), bos = new Uint16Array(256 * 256 * 4); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) a[i * 4 + k] = d[k * n + i] << 8 | d[(3 + k) * n + i]; a[i * 4 + 3] = 0x3c00; }
  // küpün 32, 16 ve 8 piksellik kademeleri dosyadan gelir; daha keskin kademeleri okuyacak kadar parlak malzeme (pürüzlülük < .4) yok, boş kalırlar
  let y = 0; const yuz = b => [...Array(6)].map(() => { const dolu = b < 64 && b > 4, data = dolu ? a.subarray(y, y += b * b * 4) : bos.subarray(0, b * b * 4), image = { width: b, height: b, data }; return { isDataTexture: true, image }; });
  const t = new THREE.Texture(yuz(256)); t.isCubeTexture = t.isPMREMTexture = t.isRenderTargetTexture = true; t.mipmaps = [128, 64, 32, 16, 8, 4].map(b => ({ image: yuz(b), width: b * 2 })); t.mapping = 301; t.type = 1016; t.format = 1023; t.magFilter = 1006; t.minFilter = 1008; t.generateMipmaps = t.flipY = false; t.unpackAlignment = 1; t.needsUpdate = true; sah.environment = t; // 301: küp, 1016: yarım duyarlık, 1023: RGBA, 1006/1008: doğrusal
}

const U = { av: { value: 0 }, ten: { value: C('#fff') }, kenar: { value: C('#fff') }, kasR: { value: C('#fff') }, B: { value: Array.from({ length: 21 }, () => new THREE.Vector4()) }, k1: { value: new THREE.Vector4() }, k2: { value: new THREE.Vector4() }, k3: { value: new THREE.Vector2() }, dol: { value: .5 }, isk: { value: V(.3, .8, .6) }, Z: { value: new Float32Array(21) }, vx: { value: 0 }, diz: { value: new THREE.Vector2() }, yan: { value: 0 }, Q: { value: new Float32Array(54) }, Pr: { value: Array.from({ length: 6 }, () => new THREE.Vector3()) }, Bk: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) }, Ph: { value: Array.from({ length: 6 }, () => new THREE.Vector3()) } };
const BV = `attribute vec4 kb,kw,m1,m2;attribute vec3 f;attribute vec2 m3;attribute float ao,ka;uniform vec4 B[21];uniform vec4 k1,k2;uniform vec2 k3;uniform float Z[21],vx,av;uniform vec2 diz;uniform float yan;uniform mat3 Q[6];uniform vec3 Pr[6],Ph[6];uniform vec4 Bk[4];varying vec3 vN,vP;varying float vM,vA,vK;varying vec2 vL;
vec3 kolN(int k,vec3 v,float nk){vec3 q=Q[k]*(v-Pr[k]*nk);if(k==0||k==3){vec4 h=k==0?Bk[0]:Bk[1];float a=h.w*(1.-smoothstep(-2.,27.,dot(Q[k]*(position-Pr[k]),h.xyz))),c=cos(a),s=sin(a);q=q*c+cross(h.xyz,q)*s+h.xyz*dot(h.xyz,q)*(1.-c);}else if(k==1||k==4){vec4 h=k==1?Bk[2]:Bk[3];float a=h.w*smoothstep(1.,23.,dot(Q[k]*(position-Pr[k]),h.xyz)),c=cos(a),s=sin(a);q=q*c+cross(h.xyz,q)*s+h.xyz*dot(h.xyz,q)*(1.-c);}return q+Ph[k]*nk;}
vec2 d2(vec4 b,vec2 p){return vec2(b.x*p.x-b.y*p.y,b.y*p.x+b.x*p.y);}
// yan=1 iken kol kemikleri (9-14) yana açılır: üç boyutlu döner, ötekiler yan düzlemde kalır
void main(){vec3 o=position+f*av,n3=vec3(0.);vec2 p=vec2(0.),n=vec2(0.);float t=kw.x+kw.y+kw.z+kw.w,z=o.z,bc=0.;if(yan>.5){int e=o.z<0.?0:3;vec3 A=vec3(0.),Ga=vec3(0.),G=vec3(0.),Gn=vec3(0.);float ta=0.,tg=0.;for(int i=0;i<4;i++){int j=int(kb[i]+.5);float w=kw[i];if(j>8&&j<15){A+=w*kolN(j-9,o,1.);Ga+=w*kolN(j-9,normal,0.);ta+=w;}else{vec4 b=B[j];G+=w*vec3(d2(b,o.xy)+b.zw,o.z+Z[j]);Gn+=w*vec3(d2(b,normal.xy),normal.z);tg+=w;}}
if(ta<.004){A=kolN(e,o,1.);Ga=kolN(e,normal,0.);ta=1.;}if(tg<.004){vec4 b=B[4];G=vec3(d2(b,o.xy)+b.zw,o.z);Gn=vec3(d2(b,normal.xy),normal.z);tg=1.;}
vec3 q=mix(G/tg,A/ta,ka);p=q.xy;z=q.z;n3=mix(Gn/tg,Ga/ta,ka);}
else for(int i=0;i<4;i++){int j=int(kb[i]+.5);vec4 b=B[j];float w=kw[i]/t;z+=w*Z[j];n3.z+=w*normal.z;if(j>14)bc+=w;p+=w*(d2(b,o.xy)+b.zw);n+=w*d2(b,normal.xy);}
vec2 dd=o.xy-diz;z-=sign(o.z)*vx*bc*exp(-dot(dd,dd)/700.);vM=clamp(dot(m1,k1)+dot(m2,k2)+dot(m3,k3),0.,1.);vL=position.xy;vA=ao;vK=yan*4.*ka*(1.-ka);vec3 N=normalize(vec3(n,0.)+n3+vec3(0.,0.,1e-5));vN=normalize(normalMatrix*N);vec4 q=modelViewMatrix*vec4(p,z,1.);vP=q.xyz;gl_Position=projectionMatrix*q;}`;
const BF = `uniform vec3 ten,kenar,kasR,isk;uniform float dol;varying vec3 vN,vP;varying float vM,vA,vK;varying vec2 vL;
void main(){vec3 n=normalize(vN),v=normalize(-vP);float nv=min(1.,abs(dot(n,v))),lif=.93+.07*sin(vL.x*3.1+vL.y*4.3);vec3 c;float a;
float f=pow(1.-nv,2.6)*(1.-.85*vK),l=clamp(dot(n,isk)*.6+.4,0.,1.);l*=l*mix(.6,1.,vA);float s=pow(clamp(dot(n,normalize(isk+v)),0.,1.),42.);
c=ten*(.22+1.15*l)+kenar*(f*.95+s*.22);a=mix(.12+.34*dol,1.,f*.85)+s*.2;float g=vM*lif;c=mix(c,kasR*(.4+.95*l)+vec3(1.,.8,.7)*s*.3,g);a=mix(a,.9,g);
gl_FragColor=vec4(c,clamp(a,0.,1.));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const cam = new THREE.ShaderMaterial({ uniforms: U, vertexShader: BV, fragmentShader: BF, transparent: true, depthWrite: false });
// derinlik ön geçişi: camla aynı gölgelendiriciyi kullanır ve bir tutam geriye itilir. Ayrı gölgelendirici aynı noktayı ayrı yuvarlayıp yüzeyde siyah noktalar bırakıyordu
const once = new THREE.ShaderMaterial({ uniforms: U, vertexShader: BV, fragmentShader: BF, colorWrite: false, transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4 });
// röntgen: ışın yüzeye teğet geçtikçe daha çok kemik görür, kenarlar parlar
const film = (g, a) => new THREE.ShaderMaterial({ uniforms: { r: { value: C('#fff') }, g: { value: g }, a: { value: a }, n: { value: 0 } }, vertexShader: 'varying vec3 N,p;void main(){N=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*q;}', fragmentShader: `uniform vec3 r;uniform float g,a,n;varying vec3 N,p;void main(){float k=max(0.,1.-abs(dot(normalize(N),normalize(-p)))),q=a+g*pow(k,1.7),s=clamp(q*1.5,.001,1.);gl_FragColor=vec4(r*mix(q/s,1.,n),s);
#include <colorspace_fragment>
}`, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
const mKemik = new THREE.MeshStandardMaterial({ roughness: .56 }), mFilm = film(.7, .13), mHayal = film(.2, .012), mSira = film(.75, .08), mKat = film(.95, .2), mKurF = Array.from({ length: 24 }, () => film(.7, .13)), mKurK = Array.from({ length: 24 }, () => new THREE.MeshStandardMaterial({ roughness: .56, transparent: true })), mDisk = new THREE.MeshStandardMaterial({ roughness: .4 }), mDiskF = film(.16, .05), mGerec = new THREE.MeshStandardMaterial({ color: '#26282d', roughness: .8 }), mDuvar = new THREE.MeshStandardMaterial({ color: '#3a3d44', roughness: .9, transparent: true, opacity: .55 }), mBant = new THREE.MeshStandardMaterial({ roughness: .5 });
const zU = { v: { value: C('#fff') }, t: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, o: { value: 1 }, y: { value: 90 }, zc: { value: C('#fff') } };
const zemin = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.ShaderMaterial({ uniforms: zU, transparent: true, depthWrite: false, vertexShader: 'varying vec2 p;uniform float y;void main(){p=position.xy*y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,0.,-p.y,1.);}', fragmentShader: `uniform vec3 v,zc;uniform vec4 t[8];uniform float o,y;varying vec2 p;void main(){float r=length(p)/y,h=1.-smoothstep(.55,1.,r),g=0.;for(int i=0;i<8;i++){vec2 d=p-vec2(t[i].x,-t[i].y);g=max(g,t[i].z*exp(-dot(d,d)/(t[i].w*t[i].w)));}
float w=fwidth(r),c=1.-smoothstep(0.,w*1.4,abs(r-.985));vec3 k=zc*(.5+.5*h);k*=1.-.7*g;k=mix(k,v*.45,c*.7);gl_FragColor=vec4(k,o*max(c*.7,1.-smoothstep(.97,1.,r)));
#include <colorspace_fragment>
}` })); zemin.renderOrder = -2; zemin.frustumCulled = false; kok.add(zemin);
const duvar = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mDuvar), kutu = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mGerec), bant = [0, 1].map(() => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mBant)); kok.add(duvar, kutu, ...bant);
let beden = null, on = null, omur = [], disk = [], legen = null, tema = TEMALAR.film, hazirOl; export const hazir = new Promise(r => hazirOl = r);
const YONK = coz(yontu).K;

// dosyada bölgesi olmayan iki kas, bağlama duruşundaki yerinden boyanır: göğsün önü ve baldırın arkası
const yum = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const onBolge = (p, n) => { const o = new Uint8Array(p.length / 3 * 2), [d, b] = coz(yontu).bacak[0].slice(1); for (let i = 0; i < p.length / 3; i++) { const x = p[i * 3], y = p[i * 3 + 1], z = Math.abs(p[i * 3 + 2]), g = Math.hypot((y - 131 - (z - 9) * .35) / 9, (z - 9.5) / 8.5), e = d[0] + (b[0] - d[0]) * (d[1] - y) / (d[1] - b[1]); if (x > 4 && x < 18 && n[i * 3] > 0) o[i * 2] = 255 * (1 - yum(.55, 1.05, g)); if (y < 53 && y > 20 && z < 18) o[i * 2 + 1] = 255 * yum(0, 4, e - x) * yum(22, 34, y) * (1 - yum(46, 53, y)); } return o; };
export async function yukle() {
  const b = await (await fetch('model.bin')).arrayBuffer(), n = new DataView(b).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), t0 = 4 + n;
  const al = (T, [o, l]) => new T(b, t0 + o, l), geo = (m, ek) => { const g = new THREE.BufferGeometry(), p = Float32Array.from(al(Int16Array, m.p), v => v / m.ol); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const q = al(Int8Array, m.n), nn = new Int8Array(q.length / 4 * 3); if (ek) { g.setAttribute('ao', new THREE.BufferAttribute(Int8Array.from({ length: q.length / 4 }, (_, i) => q[i * 4 + 3]), 1, true)); g.setAttribute('f', new THREE.BufferAttribute(Float32Array.from(al(Int16Array, m.f), v => v / m.ol), 3)); } for (let i = 0; i < q.length / 4; i++) for (let k = 0; k < 3; k++) nn[i * 3 + k] = q[i * 4 + k]; g.setAttribute('normal', new THREE.BufferAttribute(nn, 3, true)); g.setIndex(new THREE.BufferAttribute(al(m.u32 ? Uint32Array : Uint16Array, m.i), 1));
    if (ek) { g.setAttribute('kb', new THREE.BufferAttribute(al(Uint8Array, m.b), 4)); g.setAttribute('kw', new THREE.BufferAttribute(al(Uint8Array, m.w), 4, true)); const k = al(Uint8Array, m.k), a = new Uint8Array(k.length / 2), c = new Uint8Array(k.length / 2); for (let i = 0; i < k.length / 8; i++) for (let s = 0; s < 4; s++) { a[i * 4 + s] = k[i * 8 + s]; c[i * 4 + s] = k[i * 8 + 4 + s]; } g.setAttribute('m1', new THREE.BufferAttribute(a, 4, true)); g.setAttribute('m2', new THREE.BufferAttribute(c, 4, true)); g.setAttribute('m3', new THREE.BufferAttribute(onBolge(p, nn), 2, true)); } return g; };
  ortam(al(Uint8Array, j.ortam)); const G = geo(j.beden, 1); G.setAttribute('ka', new THREE.BufferAttribute(al(Uint16Array, j.beden.ka), 1, true)); on = new THREE.Mesh(G, once); beden = new THREE.Mesh(G, cam); on.renderOrder = 4; beden.renderOrder = 5; on.frustumCulled = beden.frustumCulled = false; kok.add(on, beden);
  const T = [geo(j.bel), geo(j.sirt), geo(j.boyun)], dg = new THREE.SphereGeometry(1, 28, 12);
  for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(T[i < 5 ? 0 : i < 17 ? 1 : 2], mKemik), d = new THREE.Mesh(dg, mDisk); const s = i < 5 ? 1 - i * .02 : i < 17 ? 1.12 - (i - 5) * .024 : 1.02; m.scale.setScalar(s * .96); if (i === 23) m.scale.set(.75, .9, 1.25); d.scale.set(.52 - (i > 16) * .22, (i < 5 ? 1.75 : i < 17 ? 1.5 : .92) * s, (i < 5 ? 2.45 : i < 17 ? 1.7 : 1.25) * s); m.renderOrder = 1; d.renderOrder = 1; omur.push(m); disk.push(d); kok.add(m, d); }
  legen = new THREE.Mesh(geo(j.legen), mKemik); legen.scale.setScalar(.88); legen.renderOrder = 1; kok.add(legen); temala(tema);
  // gölgelendiriciler ilk kareden önce, ekranı kilitlemeden derlenir; derleyici gecikirse en çok 1,5 sn beklenir
  if (tema.film) { const g = new THREE.Object3D(); g.add(new THREE.Mesh(G, cam), ...[mFilm, mDiskF].map((m, i) => new THREE.Mesh(i ? dg : T[0], m))); await Promise.race([ren.compileAsync(g, kam, sah).catch(() => {}), new Promise(r => setTimeout(r, 1500))]); }
  hazirOl(); istek();
}
export function temala(t0, gunduz) { const t = tema = gunduz ? { ...t0, ...t0.g, gunduz: 1 } : t0, film = t.film; for (const m of [mFilm, mHayal, mSira, mKat, mDiskF, ...mKurF]) { m.uniforms.n.value = gunduz ? 1 : 0; m.blending = gunduz ? 1 : 2; m.needsUpdate = true; } zU.zc.value.setRGB(...(gunduz ? [.62, .65, .69] : [.055, .058, .066])); mGerec.color.set(gunduz ? '#b9bec6' : '#26282d'); mDuvar.color.set(gunduz ? '#aab0b9' : '#3a3d44'); sah.environmentIntensity = gunduz ? .75 : .5; U.ten.value.set(t.ten); U.kenar.value.set(t.kenar); U.kasR.value.set(t.kas); mKemik.color.set(t.kemik); for (const m of mKurK) m.color.set(t.kemik); mDisk.color.set(t.disk); for (const m of [mFilm, mHayal]) m.uniforms.r.value.set(film ? t.kemik : t.kenar); mDiskF.uniforms.r.value.set(t.disk); mSira.uniforms.r.value.set(t.v); mKat.uniforms.r.value.set(film ? gunduz ? '#a35f00' : '#ffc46b' : gunduz ? '#0b6d92' : '#8fd8ec'); zU.v.value.set(t.v); mBant.color.set(t.v); istek(); }

// --- durum
const D = { dur: null, kas: {}, say: 24, sira: -1, dus: null, dol: .5, yon: 0, egim: .06, kutu: null, duvar: null, bant: null, legen: true, nefes: 0, kurgu: null, yalniz: false, ciz: null, ayna: false, kat: false }; // ayna: figür öteki tarafını çalıştırır, kat: ikinci ve sonraki dönemde kazanılan omurlar kaplanır
let nefBit = 0, nefT = 0, kadraj = null, W = 0, H = 0, ele = 0, hiz = 0, tut = null, istendi = 0, surucu = null, sonT = 0, kirli = true, kalite = 1, agir = 0, kareN = 0, uyku = 0;
const yonM = new kam.matrix.constructor(), dik = V(0, 1, 0);
const yerlestir = (o, a, b, kay = 0) => { const an = (a[2] + b[2]) / 2 * R, c = Math.cos(an), s = Math.sin(an), x = (a[0] + b[0]) / 2 - s * kay, y = (a[1] + b[1]) / 2 + c * kay; o.position.set(x, y, 0); o.rotation.set(Math.PI, 0, an, 'ZYX'); };
function uygula() {
  let du0 = D.dur; if (D.nefes && nefT) { const s = .5 - .5 * Math.cos(nefT * 1.45); du0 = { ...du0, K: du0.K - 1.1 * s, C: du0.C - .7 * s, om: (du0.om || 0) - .45 * s }; }
  const c = coz(du0, D.duvar); if (D.duvar > 0) for (const i of [11, 14]) if (Math.abs(c.K[i][0] - D.duvar) < 8) c.K[i][2] = 88; U.av.value = D.av ? 1 : 0; c.K.forEach((k, i) => { const r = YONK[i], a = (k[2] - r[2]) * R, co = Math.cos(a), si = Math.sin(a); U.B.value[i].set(co, si, k[0] - co * r[0] + si * r[1], k[1] - si * r[0] - co * r[1]); });
  U.yan.value = c.yan ? 1 : 0; if (c.yan) c.yan.forEach((q, i) => { const r = YONK[9 + i], a = r[2] * R, z = i < 3 ? -21 : 21, co = Math.cos(a), si = Math.sin(a), [u, n, b] = q.e, g = k => u[k] * co - b[k] * si, h = k => u[k] * si + b[k] * co; U.Q.value.set([g(0), g(1), g(2), h(0), h(1), h(2), ...n], i * 9); U.Pr.value[i].set(r[0], r[1], z); U.Ph.value[i].set(...q.p);
    // omuzda kolun kendi ekseninde burulması dirseğe doğru yayılır, yoksa omuz büzülür
    if (i % 3 === 2) U.Bk.value[i < 3 ? 2 : 3].set(...u, q.b);
    if (i % 3 === 0) { const u0 = V(co, si, 0), u1 = V(...u), ek = u0.clone().cross(u1), cs = u0.dot(u1), n0 = V(0, 0, 1), n1 = n0.clone().multiplyScalar(cs).add(ek.clone().cross(n0)).addScaledVector(ek, ek.dot(n0) / (1 + cs)), nn = V(...n); U.Bk.value[i / 3].set(...u, Math.atan2(nn.clone().cross(n1).dot(u1), nn.dot(n1))); } });
  kok.scale.z = D.ayna ? -1 : 1; beden.visible = on.visible = !D.yalniz;
  const kv = KASLAR.map(k => D.kas[k] || 0); U.k1.value.set(...kv.slice(0, 4)); U.k2.value.set(...kv.slice(4, 8)); U.k3.value.set(...kv.slice(8)); U.dol.value = D.dol; U.Z.value.set(c.Z); U.vx.value = D.dur.vx || 0; U.diz.value.set(YONK[16][0], YONK[16][1]);
  const f = tema.film, mB = f ? mFilm : mKemik;
  for (let i = 0; i < 24; i++) { const du = D.dus && D.dus.i === i ? 1 - D.dus.t : 0, var_ = i < D.say; yerlestir(omur[i], c.om[i], c.om[i + 1], du * 16); omur[i].visible = true; omur[i].position.z = (c.oz[i] + c.oz[i + 1]) / 2; omur[i].material = var_ ? D.kat ? mKat : mB : i === D.sira ? mSira : D.kat ? mB : mHayal; omur[i].renderOrder = var_ || D.kat ? 1 : 3; const d = disk[i]; d.position.set(c.om[i][0] + Math.sin(c.om[i][2] * R) * 1.05, c.om[i][1] - Math.cos(c.om[i][2] * R) * 1.05, c.oz[i]); d.rotation.set(0, 0, c.om[i][2] * R); d.visible = (var_ || D.kat) && !du; d.material = f ? mDiskF : mDisk; }
  if (D.kurgu) kurguCiz(c, f);
  const a0 = c.om[0]; legen.position.set(a0[0], a0[1], 0); legen.rotation.set(Math.PI, 0, a0[2] * R, 'ZYX'); legen.material = mB; legen.visible = D.legen;
  const t = zU.t.value; [[c.kol[0][2], -(c.kol[0][2][2] ? Math.abs(c.kol[0][2][2]) : 18)], [c.kol[1][2], c.kol[1][2][2] || 18], [c.bacak[0][2], -9], [c.bacak[1][2], 9], [c.bacak[0][1], -9], [c.bacak[1][1], 9], [[D.dur.kx, D.dur.ky], 0], [c.om[13], 0]].forEach(([p, z], i) => t[i].set(p[0] + (i > 1 && i < 4 ? 6 : 0), z, Math.max(0, 1 - p[1] / (i > 5 ? 60 : 32)), i > 5 ? 26 : 12)); 
  duvar.visible = D.duvar != null; if (duvar.visible) { const s = Math.sign(D.duvar); duvar.position.set(D.duvar + s * 2, 102, 0); duvar.scale.set(3, 204, D.dur.kf ? 150 : 96); }
  kutu.visible = !!D.kutu; if (D.kutu) { const [a, b, h] = D.kutu; kutu.position.set((a + b) / 2, h / 2, 0); kutu.scale.set(b - a, h, 62); }
  bant.forEach((m, i) => { m.visible = !!D.bant; if (!D.bant) return; const k = c.kol[i], e = k[2], b0 = c.bacak[0], g = b0[2] ? b0[3] * R : 0, z = e[2] ?? (i ? 20 : -20), f = k[4] || [Math.cos(k[3] * R), Math.sin(k[3] * R), 0], q = D.bant === 'ayak1' ? V(b0[2][0] + Math.cos(g) * 11 + Math.sin(g) * 5, b0[2][1] + Math.sin(g) * 11 - Math.cos(g) * 5, i ? -7 : -11) : D.bant === 'ayak' ? V(c.bacak[i][2][0] + 6, 1.5, i ? 9 : -9) : V(D.bant[0], D.bant[1], i ? 1.5 : -1.5), p = V(e[0] + f[0] * 8, e[1] + f[1] * 8, z + f[2] * 8), d = q.clone().sub(p), u = d.length(); m.position.copy(p).add(q).multiplyScalar(.5); m.scale.set(.5, 2.2, u); m.quaternion.setFromRotationMatrix(yonM.lookAt(q, p, dik)); });
  return c;
}
// Baştan kurulum. p: 0-27, omurlar sırayla arkadan süzülüp oturur; s: 0-1, kişinin henüz kazanmadığı omurlar boyundan aşağı söner
const kis = v => Math.min(1, Math.max(0, v));
function kurguCiz(c, f) {
  const { p, s, k } = D.kurgu;
  for (let i = 0; i < 24; i++) {
    const q = kis((p - i) / 3), e = 1 - Math.pow(1 - q, 3), par = q > .55 ? Math.sin(Math.PI * kis((p - i - 1.6) / 2.6)) : 0, son_ = i < k ? 1 : 1 - kis((s * (26 - k) - (23 - i)) / 3), o = omur[i];
    yerlestir(o, c.om[i], c.om[i + 1], (1 - e) * 9); const g = c.om[i][2] * R; o.position.x -= Math.sin(g) * (1 - e) * 11; o.position.y += Math.cos(g) * (1 - e) * 11; o.position.z = (c.oz[i] + c.oz[i + 1]) / 2; o.rotation.y = (1 - e) * 1.5; o.visible = q > 0; o.renderOrder = 1;
    const m = f ? mKurF[i] : mKurK[i]; o.material = m; if (f) { m.uniforms.g.value = e * (.2 + .5 * son_) + par * .3; m.uniforms.a.value = e * (.012 + .118 * son_) + par * .22; m.uniforms.r.value.set(tema.kemik).lerp(new THREE.Color(tema.v), i === k ? 1 - son_ : par * .5); } else { m.opacity = e * (.12 + .88 * son_); m.emissive.set(tema.v); m.emissiveIntensity = par * .35; m.depthWrite = m.opacity > .95; }
    disk[i].visible = q === 1 && son_ > .7; }
}
// kadraj: verilen duruşların tamamı ya da y aralığı tuvale sığar
function bak(yon) {
  const ce = Math.cos(D.egim), se = Math.sin(D.egim), cy = Math.cos(yon), sy = Math.sin(yon), o = kadraj, tn = Math.tan(kam.fov / 2 * R), en = W / H, F = [sy * ce, se, cy * ce], S = [cy, 0, -sy], Y = [-sy * se, ce, -cy * se], nok = (v, p) => v[0] * p[0] + v[1] * p[1] + v[2] * p[2]; let a = 1e9, b = -1e9, u = 1e9, w = -1e9; for (const p of o.p) { const x = nok(S, p), y = nok(Y, p); a = Math.min(a, x); b = Math.max(b, x); u = Math.min(u, y); w = Math.max(w, y); }
  const ust = o.ust || 0, alt = o.alt || 0, kh = 1 - ust - alt; let m = Math.max((w - u) / 2 / kh / tn, (b - a) / 2 / tn / en * (o.yan || 1.04)); m += 24; const mx = (a + b) / 2, my = (u + w) / 2 + (ust - alt) * m * tn; const h = V(S[0] * mx + Y[0] * my, S[1] * mx + Y[1] * my, S[2] * mx + Y[2] * my), of = nok(F, [h.x, h.y, h.z]);
  kam.position.set(h.x + F[0] * (m - of), h.y + F[1] * (m - of), h.z + F[2] * (m - of)); kam.up.set(0, 1, 0); kam.lookAt(h.x - F[0] * of, h.y - F[1] * of, h.z - F[2] * of);
  isik.position.set(S[0] * 60 + F[0] * 50, 120, S[2] * 60 + F[2] * 50); arka.position.set(-S[0] * 80 - F[0] * 60, 90, -S[2] * 80 - F[2] * 60);
}
const noktalar = (dl, aralik, duvar, yalniz) => { const p = []; for (const d of dl) { const c = coz(d, duvar); if (yalniz) { for (const o of c.om) p.push([o[0], o[1], 4.2], [o[0], o[1], -4.2]); const u = c.om[24], l = c.om[0]; p.push([u[0], u[1] + 1.5, 0], [l[0], l[1] - (D.legen ? 13 : 2), 0]); continue; } for (const k of c.kol) for (const e of k.slice(0, 3)) p.push([e[0], e[1] + (e[2] ? 8 : 0), Math.abs(e[2] || 0) + 22 * !e[2] + 4 * !!e[2]], [e[0], e[1], -Math.abs(e[2] || 0) - 22 * !e[2] - 4 * !!e[2]]); for (const k of c.bacak) { for (const e of k.slice(1, 3)) p.push([e[0], e[1] - 5, 12], [e[0], e[1] - 5, -12]); const g = k[3] * R; p.push([k[2][0] + Math.cos(g) * 17, k[2][1] + Math.sin(g) * 17, 12]); } for (const o of c.om) p.push([o[0] + 8, o[1], 0], [o[0] - 8, o[1], 0]); p.push([c.bas[0] + 11, c.bas[1] + 9, 0], [c.bas[0] - 11, c.bas[1] + 9, 0], [c.bas[0], c.bas[1] - 11, 0]); } return aralik ? p.filter(e => e[1] >= aralik[0]).concat([[0, aralik[0], 20], [0, aralik[0], -20]]) : p; };
export function kur(o) { // { d:[duruşlar], yon, egim, aralik, ust, alt, kas, say, sira, dol, kutu, duvar, bant, zemin }
  Object.assign(D, { kas: {}, say: 24, sira: -1, dus: null, dol: .5, egim: .07, kutu: null, duvar: null, bant: null, av: null, nefes: 0, kurgu: null, yalniz: false, legen: true, ciz: null, ayna: false, kat: false }, o); nefBit = performance.now() + 45e3; D.av ??= o.d.some(d => { const c = coz(d, o.duvar); return d.kf || c.kol.some(k => k[2][1] < 9 || (o.duvar > 0 && Math.abs(k[2][0] - o.duvar) < 8)); }); D.dur = o.d[0]; kadraj = { p: noktalar(o.d, o.aralik, o.duvar, o.yalniz), ust: o.ust, alt: o.alt, yan: o.yan }; if (o.kutu) kadraj.p.push([o.kutu[0], 0, 31], [o.kutu[0], 0, -31]);
  const xs = kadraj.p.map(p => p[0]), a = Math.min(...xs), b = Math.max(...xs); zemin.position.x = 0; kok.position.x = 0; zU.y.value = o.zemin || Math.max(58, (b - a) / 2 + 14); zemin.position.set((a + b) / 2, 0, 0); zemin.visible = o.zemin !== 0; zU.t.value.kay = (a + b) / 2; ele = 0; hiz = 0; istek();
}
export const ayar = o => { Object.assign(D, o); istek(); };
export const sur = f => { surucu = f; sonT = 0; istek(); };
const cizK = () => { const c = uygula(); for (const t of zU.t.value) t.x -= zemin.position.x; bak(D.yon + ele); if (duvar.visible) { const on_ = (kam.position.x - D.duvar) * Math.sign(D.duvar) < 0; mDuvar.opacity = on_ ? .55 : .1; mDuvar.depthWrite = on_; duvar.renderOrder = on_ ? 0 : 7; } ren.render(sah, kam); if (D.ciz) { const v = V(0, 0, 0); D.ciz(omur.map(o => { v.copy(o.position).applyMatrix4(kok.matrixWorld).project(kam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; })); } return c; };
const boy = () => { const k = tuval.parentElement; if (!k) return false; const w = k.clientWidth, h = k.clientHeight; if (!w || !h) return false; if (w !== W || h !== H) { W = w; H = h; ren.setPixelRatio(Math.max(1, Math.min(devicePixelRatio || 1, 2.5) * kalite)); ren.setSize(w, h); kirli = true; kam.aspect = w / h; kam.updateProjectionMatrix(); } return true; };
/* Zorlanan telefonda çözünürlük kademeli düşer: 60 karenin 40'ı 40 ms'yi aşarsa bir basamak iner */
const olc = ms => { if (window.tamKalite || kalite < .55) return; kareN++; if (ms > 40) agir++; if (kareN < 60) return; if (agir >= 40) { kalite *= .8; W = 0; } kareN = agir = 0; };
function kare(t) { istendi = 0; if (!beden || !D.dur) return; if (sonT) olc(t - sonT); const dt = sonT ? Math.min(.1, (t - sonT) / 1000) : .016; sonT = t; if (!tut && Math.abs(hiz) > 1e-4) { ele += hiz * dt * 60; hiz *= Math.pow(.93, dt * 60); } const f = surucu, devam = f?.(dt, t); if (!devam && surucu === f) surucu = null; /* biten sürücü bırakılır, yoksa nefes onu her karede yeniden çağırır ve sesi üst üste çalar */ const nf = D.nefes && t < nefBit; nefT = D.nefes ? t / 1000 : 0; /* figür kıpırdamadıysa (tutma, dinlenme, duraklatma) yeniden çizilmez */ if (boy() && (kirli || nf || Math.abs(hiz) > 1e-4)) { cizK(); kirli = false; } if (devam === 'bekle' && !nf && Math.abs(hiz) <= 1e-4) { sonT = 0; clearTimeout(uyku); uyku = setTimeout(iste, 100); } /* duraklatılan sahnede döngü seyrekleşir */ else if (devam || Math.abs(hiz) > 1e-4) iste(); else { sonT = 0; if (nf) setTimeout(istek, 24); } }
const iste = () => { if (!istendi && ren && !document.hidden) istendi = requestAnimationFrame(kare); };
export function istek() { kirli = true; iste(); }
document.addEventListener('visibilitychange', () => { sonT = 0; istek(); });
export function tak(ev) { if (!tuval) return; if (tuval.parentElement !== ev) ev.prepend(tuval); istek(); }
new ResizeObserver(istek).observe(document.documentElement); if (tuval) {
  let x = 0; tuval.addEventListener('pointerdown', e => { tut = e.pointerId; x = e.clientX; hiz = 0; nefBit = performance.now() + 45e3; }); tuval.addEventListener('pointermove', e => { if (e.pointerId !== tut) return; const d = (x - e.clientX) * .009; x = e.clientX; ele += d; hiz = d; istek(); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (tut != null) { tut = null; istek(); } });
}
// küçük resim: aynı sahneyi verilen 2B tuvale bir kez çizer, asıl durumu geri koyar
export function resim(cv, o, t) { if (!beden) return; const s = { ...D }, k = kadraj, z = [W, H, ele, zemin.position.x, zU.y.value, zemin.visible], w = cv.clientWidth, h = cv.clientHeight, p = Math.min(devicePixelRatio || 1, 2.5); kur(o); D.dur = kar(o.d[0], o.d[1], t); ren.setPixelRatio(p); ren.setSize(w, h, false); W = w; H = h; kam.aspect = w / h; kam.updateProjectionMatrix(); cizK(); cv.width = w * p; cv.height = h * p; cv.getContext('2d').drawImage(tuval, 0, 0); Object.assign(D, s); kadraj = k; W = H = 0; ele = z[2]; zemin.position.x = z[3]; zU.y.value = z[4]; zemin.visible = z[5]; istek(); }

// dokunulan omur: ekran noktasına en yakın olanı bulur, uzaksa -1
export function omurBul(x, y) { const r = tuval.getBoundingClientRect(), v = V(0, 0, 0); let i = -1, m = 30; omur.forEach((o, k) => { v.copy(o.position).applyMatrix4(kok.matrixWorld).project(kam); const d = Math.hypot(r.left + (v.x + 1) / 2 * r.width - x, r.top + (1 - v.y) / 2 * r.height - y); if (d < m) { m = d; i = k; } }); return i; }
