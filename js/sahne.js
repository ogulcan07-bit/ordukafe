// Ordu Kafe 3D sahneleri. Bütün modeller ve dokular burada koddan üretilir; hazır model ya da fotoğraf yoktur.
import * as T from 'three';

export const RENK = { bg: '#14180f', haki: '#4b5530', kum: '#dcc48c', krem: '#efe8d6', turuncu: '#e8743b' };

/* ---------- küçük yardımcılar ---------- */
function rastgele(tohum) { let a = tohum; return () => { a |= 0; a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const kar = (a, b, t) => a + (b - a) * t;
const yumusak = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function gurultu(tohum) {
  const r = rastgele(tohum), g = Float32Array.from({ length: 65536 }, r), al = (x, y) => g[(y & 255) * 256 + (x & 255)];
  const n = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = yumusak(0, 1, x - i), v = yumusak(0, 1, y - j); return kar(kar(al(i, j), al(i + 1, j), u), kar(al(i, j + 1), al(i + 1, j + 1), u), v); };
  return (x, y, okt = 5) => { let s = 0, a = .5, t = 0; for (let i = 0; i < okt; i++) { s += a * n(x, y); t += a; a *= .5; x = x * 2 + 17.3; y = y * 2 + 9.1; } return s / t; };
}
function tuval(w, h, ciz, renkli = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); if (renkli) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
function pikselTuval(w, h, f, renkli = true) {
  return tuval(w, h, g => { const d = g.createImageData(w, h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const c = f(x / w, y / h); d.data[i] = c[0]; d.data[i + 1] = c[1]; d.data[i + 2] = c[2]; d.data[i + 3] = c[3] ?? 255; } g.putImageData(d, 0, 0); }, renkli);
}
const mat = (color, roughness = .5, ek = {}) => new T.MeshPhysicalMaterial({ color, roughness, ...ek });
function agi(geo, m, golge = true) { const o = new T.Mesh(geo, m); o.castShadow = golge; o.receiveShadow = true; return o; }
const yol = f => { const p = new T.Path(); f(p); return p; };
const torna = (p, n = 24, dilim = 96) => new T.LatheGeometry(p.getPoints(n).map(v => new T.Vector2(Math.max(0, v.x), v.y)), dilim);

/* ---------- dokular ---------- */
function ahsap(koyu, acik, tohum = 3) {
  const n = gurultu(tohum), A = new T.Color(koyu).convertLinearToSRGB(), B = new T.Color(acik).convertLinearToSRGB(), tahta = 4;
  const t = pikselTuval(1024, 1024, (u, v) => {
    const k = Math.floor(v * tahta), kay = k * 7.7, ara = Math.abs(v * tahta - k - .5);
    const dalga = n(u * 3 + kay, v * 10 + kay, 4), damar = .5 + .5 * Math.sin((v * 26 + dalga * 7 + kay) * 6), ince = n(u * 6 + kay, v * 260, 3);
    let m = .22 + .3 * damar * dalga + .5 * ince + (n(kay, 3.3, 1) - .5) * .3; m *= 1 - yumusak(.485, .5, ara) * .85;
    return ['r', 'g', 'b'].map(c => 255 * kar(A[c], B[c], Math.min(1, Math.max(0, m))));
  });
  t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
let _puruz; function puruz() { if (!_puruz) { const n = gurultu(11); _puruz = pikselTuval(512, 512, (u, v) => { const a = 255 * n(u * 24, v * 24, 5); return [a, a, a]; }, false); _puruz.wrapS = _puruz.wrapT = T.RepeatWrapping; } return _puruz; }

function kahveYuzu(tur) {
  const n = gurultu(21);
  return tuval(1024, 1024, (g, W) => {
    const R = W / 2, sutlu = tur === 'kalp' || tur === 'yaprak';
    g.translate(R, R);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
    (sutlu ? [[0, '#97633a'], [.6, '#83502a'], [.88, '#64381b'], [1, '#3f200d']] : tur === 'krema' ? [[0, '#a06d3e'], [.55, '#8d5a2f'], [.85, '#64381b'], [1, '#381b0a']] : [[0, '#1c0c05'], [.75, '#241006'], [.93, '#4a230d'], [1, '#7a4218']]).forEach(([o, c]) => gr.addColorStop(o, c));
    g.fillStyle = gr; g.fillRect(-R, -R, W, W);
    const sut = '#f6e9d2', kah = '#8b5830';
    if (tur === 'kalp') {
      const kalp = (s, dy) => { g.beginPath(); g.moveTo(0, 235 * s + dy); g.bezierCurveTo(-60 * s, 130 * s + dy, -270 * s, 40 * s + dy, -250 * s, -110 * s + dy); g.bezierCurveTo(-235 * s, -235 * s + dy, -60 * s, -235 * s + dy, 0, -120 * s + dy); g.bezierCurveTo(60 * s, -235 * s + dy, 235 * s, -235 * s + dy, 250 * s, -110 * s + dy); g.bezierCurveTo(270 * s, 40 * s + dy, 60 * s, 130 * s + dy, 0, 235 * s + dy); };
      g.filter = 'blur(2.5px)'; [[1.42, 0, sut], [1.3, 2, kah], [1.19, 4, sut], [1.06, 7, kah], [.94, 10, sut]].forEach(([s, d, c]) => { kalp(s, d); g.fillStyle = c; g.fill(); }); g.filter = 'none';
    }
    if (tur === 'yaprak') {
      g.filter = 'blur(2px)'; g.fillStyle = sut;
      for (let i = 0; i < 9; i++) for (const y of [-1, 1]) {
        const t = i / 8, by = 300 - t * 500, en = 300 * Math.sin(Math.PI * (.2 + .68 * (1 - t))) , kal = 34 - 12 * t;
        g.beginPath(); g.moveTo(0, by); g.bezierCurveTo(y * en * .45, by - 6, y * en * .95, by - 60, y * en, by - 128); g.bezierCurveTo(y * en * .82, by - 78, y * en * .45, by - 46 - kal * .2, 0, by - kal); g.fill();
      }
      g.beginPath(); g.moveTo(0, -300); g.bezierCurveTo(-14, -170, -9, 180, 0, 395); g.bezierCurveTo(9, 180, 14, -170, 0, -300); g.fill();
      g.beginPath(); g.moveTo(0, -225); g.bezierCurveTo(-95, -290, -70, -375, 0, -330); g.bezierCurveTo(70, -375, 95, -290, 0, -225); g.fill(); g.filter = 'none';
    }
    if (tur !== 'sade') { // mikro köpük
      const d = g.getImageData(0, 0, W, W), k = tur === 'krema' ? 46 : 20;
      for (let y = 0, i = 0; y < W; y++) for (let x = 0; x < W; x++, i += 4) { const a = (n(x / 26, y / 26, 5) - .5) * k + (n(x / 3, y / 3, 1) - .5) * 12; d.data[i] += a; d.data[i + 1] += a * .8; d.data[i + 2] += a * .55; }
      g.putImageData(d, 0, 0);
    }
  });
}

/* ---------- modeller ---------- */
let _bean;
function cekirdekGeo() {
  if (_bean) return _bean;
  const g = new T.SphereGeometry(1, 48, 32), p = g.attributes.position, renk = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const cizgi = z - .09 * Math.sin(x * 3.2), ust = yumusak(.05, .4, y);
    const oluk = ust * Math.exp(-((cizgi / .1) ** 2)) * (1 - Math.abs(x) ** 6);
    y = y > 0 ? y * .5 - oluk * .3 : y * .62; renk.set([1, 1, 1].map(() => 1 - .72 * oluk), i * 3);
    p.setXYZ(i, x * (1 - .04 * z * z), y, z * .7);
  }
  g.setAttribute('color', new T.BufferAttribute(renk, 3)); g.computeVertexNormals(); return _bean = g;
}
function cekirdekler(yerler, tohum = 1, boy = .17) {
  const r = rastgele(tohum), m = new T.InstancedMesh(cekirdekGeo(), mat('#ffffff', .42, { vertexColors: true, clearcoat: .35, clearcoatRoughness: .4, bumpMap: puruz(), bumpScale: .6 }), yerler.length), o = new T.Object3D(), c = new T.Color();
  yerler.forEach((y, i) => { o.position.set(y[0], y[1], y[2]); const e = y[3] ?? .35; o.rotation.set((r() < .4 ? Math.PI : 0) + (r() - .5) * e * 2, r() * 6.283, (r() - .5) * e * 2, 'YXZ'); o.scale.setScalar(boy * (.88 + r() * .24)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHSL(.052 + r() * .018, .5, .036 + r() * .03)); });
  m.castShadow = m.receiveShadow = true; return m;
}
function sacilmis(adet, tohum, uygun, x0, x1, z0, z1, ara = .3) {
  const r = rastgele(tohum), l = []; for (let k = 0; k < adet * 60 && l.length < adet; k++) { const x = kar(x0, x1, r()), z = kar(z0, z1, r()); if (uygun(x, z) && l.every(p => (p[0] - x) ** 2 + (p[2] - z) ** 2 > ara * ara)) l.push([x, .1, z, .3]); } return l;
}
function profil(p) { const l = p.getPoints(40); return y => { for (let i = 1; i < l.length; i++) if ((l[i - 1].y - y) * (l[i].y - y) <= 0 && l[i].y !== l[i - 1].y) return kar(l[i - 1].x, l[i].x, (y - l[i - 1].y) / (l[i].y - l[i - 1].y)); return l[l.length - 1].x; }; }
function kulp(a, b, dis, kal = .1, m) {
  const c = new T.CatmullRomCurve3([[a[0] - .06, a[1]], [a[0] + dis * .62, a[1] + .04], [Math.max(a[0], b[0]) + dis, kar(b[1], a[1], .58)], [b[0] + dis * .62, kar(b[1], a[1], .13)], [b[0] - .06, b[1]]].map(p => new T.Vector3(p[0], p[1], 0)), false, 'centripetal');
  const g = new T.TubeGeometry(c, 64, kal, 20); g.scale(1, 1, 1.35); return agi(g, m);
}
function fincan({ R = 1, H = 1.15, ayak = .52, kal = .065, govde, serit, sivi = 'krema', dolu = .86, kulplu = true }) {
  const G = new T.Group(), m = govde || mat(RENK.krem, .22, { clearcoat: 1, clearcoatRoughness: .08 });
  const dis = yol(p => { p.moveTo(ayak, .05); p.bezierCurveTo(R * .92, .07, R * .97, H * .42, R, H); }), ic = yol(p => { p.moveTo(R - kal, H); p.bezierCurveTo(R * .97 - kal, H * .46, R * .86, kal + .08, .001, kal + .08); });
  const tam = yol(p => { p.moveTo(.001, .02); p.lineTo(ayak - .07, .02); p.lineTo(ayak - .05, 0); p.lineTo(ayak - .01, 0); p.lineTo(ayak, .05); p.bezierCurveTo(R * .92, .07, R * .97, H * .42, R, H); p.absarc(R - kal / 2, H, kal / 2, 0, Math.PI, false); p.bezierCurveTo(R * .97 - kal, H * .46, R * .86, kal + .08, .001, kal + .08); });
  G.add(agi(torna(tam, 28, 128), m));
  const rd = profil(dis), ri = profil(ic), y = H * dolu;
  if (serit) { const l = []; for (let i = 0; i <= 12; i++) { const h = H * kar(.6, .74, i / 12); l.push(new T.Vector2(rd(h) + .004, h)); } G.add(agi(new T.LatheGeometry(l, 128), mat(serit, .3, { clearcoat: 1, clearcoatRoughness: .1 }), false)); }
  const s = agi(new T.CircleGeometry(ri(y) + .012, 96), mat('#ffffff', sivi === 'sade' ? .06 : .38, { map: kahveYuzu(sivi), clearcoat: sivi === 'sade' ? 1 : .35, clearcoatRoughness: .2 }), false); s.rotation.x = -Math.PI / 2; s.position.y = y; G.add(s);
  if (kulplu) G.add(kulp([rd(H * .84), H * .84], [rd(H * .3), H * .3], R * .42, R * .085, m));
  G.userData.yuz = y; return G;
}
function tabak(R = 1.75, m) {
  const p = yol(p => { p.moveTo(.001, .05); p.lineTo(R * .42, .05); p.lineTo(R * .45, 0); p.lineTo(R * .5, 0); p.bezierCurveTo(R * .62, .04, R * .85, .12, R * .985, .24); p.absarc(R * .985, .265, .025, -Math.PI / 2, Math.PI / 2, false); p.bezierCurveTo(R * .82, .2, R * .6, .11, R * .42, .1); p.lineTo(.001, .1); });
  return agi(torna(p, 28, 128), m || mat(RENK.krem, .22, { clearcoat: 1, clearcoatRoughness: .08 }));
}
function kasik() {
  const G = new T.Group(), m = mat('#d8d4c8', .2, { metalness: 1 });
  const bas = new T.SphereGeometry(.24, 40, 24, 0, 6.2832, Math.PI / 2, Math.PI / 2); bas.scale(1.35, .42, .92); const b = agi(bas, mat('#d8d4c8', .2, { metalness: 1, side: T.DoubleSide })); b.position.y = .1; G.add(b);
  const sap = new T.TubeGeometry(new T.CatmullRomCurve3([[.3, .09, 0], [.52, .15, 0], [1, .2, 0], [1.75, .15, 0]].map(a => new T.Vector3(...a))), 48, .045, 12); sap.scale(1, .8, 1.25); G.add(agi(sap, m)); return G;
}
function emaye(renk = '#5a5f42', R = .86, H = 1.5) {
  const G = new T.Group(), k = .045, m = mat(renk, .28, { clearcoat: 1, clearcoatRoughness: .12, bumpMap: puruz(), bumpScale: .25 });
  const p = yol(p => { p.moveTo(.001, .03); p.lineTo(R - .1, .03); p.lineTo(R - .08, 0); p.quadraticCurveTo(R, 0, R, .1); p.lineTo(R, H); p.lineTo(R - k, H); p.lineTo(R - k, .1); p.lineTo(.001, .08); });
  G.add(agi(torna(p, 16, 128), m));
  const kenar = agi(new T.TorusGeometry(R - k / 2, .042, 16, 128), mat(RENK.kum, .3, { clearcoat: 1 })); kenar.rotation.x = Math.PI / 2; kenar.position.y = H; G.add(kenar);
  const s = agi(new T.CircleGeometry(R - k, 96), mat('#ffffff', .12, { map: kahveYuzu('sade'), specularIntensity: .6 }), false); s.rotation.x = -Math.PI / 2; s.position.y = H * .86; G.add(s);
  G.add(kulp([R, H * .82], [R, H * .22], .5, .075, m));
  const isaret = tuval(512, 512, g => { g.fillStyle = RENK.kum; g.scale(16, 16); g.fill(new Path2D('M7 15l9-7 9 7v4l-9-7-9 7zM7 23l9-7 9 7v4l-9-7-9 7z')); }); // sitenin kendi logosu
  const e = agi(new T.CylinderGeometry(R + .004, R + .004, .9, 48, 1, true, -.5, 1.0), mat('#ffffff', .4, { map: isaret, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }), false); e.position.y = H * .47; G.add(e);
  G.userData.yuz = H * .86; return G;
}
const cam = (ek = {}) => mat('#ffffff', .03, { transmission: 1, thickness: .12, ior: 1.45, attenuationColor: new T.Color('#e8f0e0'), attenuationDistance: 6, ...ek });

/* ---------- duman ve ateş ---------- */
const GLSL = `float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}`;
const VS = `varying vec2 v;uniform float en;uniform float boy;void main(){v=uv;vec4 m=modelMatrix*vec4(0.,0.,0.,1.);vec3 sag=normalize(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]));vec3 p=m.xyz+sag*position.x*en+vec3(0.,(position.y+.5)*boy,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
function duman(en, boy, guc = .5, tohum = 0) {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, en: { value: en }, boy: { value: boy }, g: { value: guc }, s: { value: tohum } }, vertexShader: VS,
    fragmentShader: `varying vec2 v;uniform float t,g,s;${GLSL}void main(){vec2 p=v;float y=p.y;p.x+=(fbm(vec2(y*2.2-t*.22+s,s))-.5)*.62*y+.08*sin(y*7.-t*.7+s);float x=(p.x-.5)*2.;
    float a=exp(-pow((x+.24)/(.07+.15*y),2.))*.8+exp(-pow((x-.2)/(.06+.18*y),2.))*.7;a*=.35+1.1*fbm(vec2(p.x*5.+s,y*3.4-t*.4));a*=smoothstep(0.,.16,y)*pow(1.-y,1.5)*smoothstep(1.,.65,abs(v.x-.5)*2.);gl_FragColor=vec4(vec3(.93,.92,.87),a*g);}` });
  const o = new T.Mesh(new T.PlaneGeometry(1, 1), m); o.frustumCulled = false; o.userData.canli = t => { m.uniforms.t.value = t; }; return o;
}
function alev(en, boy, tohum) {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, en: { value: en }, boy: { value: boy }, s: { value: tohum } }, vertexShader: VS,
    fragmentShader: `varying vec2 v;uniform float t,s;${GLSL}void main(){float y=v.y,x=(v.x-.5)*2.;x+=(fbm(vec2(v.x*2.4+s,y*1.9-t*1.5+s))-.5)*1.3*y;float f=fbm(vec2(x*2.6+s*3.,y*2.3-t*2.1));
    float w=.78*pow(1.-y,.72)*smoothstep(-.08,.16,y);float d=w-abs(x)-(1.-f)*.62*y;float a=smoothstep(0.,.2,d);float c=smoothstep(.04,.62,d*(1.35-y));
    vec3 k=mix(vec3(1.5,.16,.015),vec3(2.4,.72,.08),c);k=mix(k,vec3(3.,1.75,.55),smoothstep(.45,1.,c));gl_FragColor=vec4(k*a,a);}` });
  const o = new T.Mesh(new T.PlaneGeometry(1, 1), m); o.frustumCulled = false; o.userData.canli = t => { m.uniforms.t.value = t; }; return o;
}

/* ---------- ortam ışığı ve zemin ---------- */
function ortam(renderer, tur) {
  const s = new T.Scene(), ek = (w, h, x, y, z, renk, g) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(renk).multiplyScalar(g), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  if (tur === 'dag') { s.background = new T.Color('#9db4c4'); ek(30, 8, 0, -6, 0, '#4a4a3c', 1); ek(8, 8, 9, 7, 4, '#ffe2b4', 9); ek(20, 6, 0, 3, -10, '#ffe9cf', 1.6); }
  else if (tur === 'gece') { s.background = new T.Color('#0f1626'); ek(18, 5, 0, 1.5, -9, '#d0713c', .9); ek(4, 4, -5, -1, 3, '#ff8a3a', 3); }
  else { s.background = new T.Color('#1b1c14'); ek(5, 5, -5, 7, 3, '#fff1d8', 9); ek(1.6, 7, 8, 3, 1, '#ffd9a0', 6); ek(7, 2, 0, 3, -9, '#c9d6b8', 2.2); ek(20, 20, 0, -8, 0, '#2a1d12', 1); }
  const p = new T.PMREMGenerator(renderer), e = p.fromScene(s, .03).texture; p.dispose(); return e;
}
function masa(koyu, acik, tekrar = 2.2) { const t = ahsap(koyu, acik); t.repeat.set(tekrar * .6, tekrar); const m = agi(new T.PlaneGeometry(60, 40), mat('#ffffff', .5, { map: t, bumpMap: t, bumpScale: 1.2, clearcoat: .25, clearcoatRoughness: .45 })); t.repeat.set(5 * tekrar * .5, 3.4 * tekrar * .5); m.rotation.x = -Math.PI / 2; m.castShadow = false; return m; }
function duvar(renk, z = -9) { // yumuşak ışık havuzlu, hafif sıvalı arka duvar
  const n = gurultu(8), c = new T.Color(renk).convertLinearToSRGB(); const t = pikselTuval(512, 256, (u, v) => { const l = .32 + .95 * Math.exp(-(((u - .56) / .2) ** 2) - ((v - .66) / .3) ** 2) + (n(u * 14, v * 8, 5) - .5) * .16; return [c.r * 255 * l, c.g * 255 * l, c.b * 255 * l]; });
  const m = new T.Mesh(new T.PlaneGeometry(56, 28), new T.MeshStandardMaterial({ map: t, roughness: .95 })); m.position.set(0, 8, z); m.receiveShadow = true; return m;
}
function gokKubbe(duraklar, yildiz) {
  const r = rastgele(5), t = tuval(1024, 512, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h / 2); duraklar.forEach(([o, c]) => l.addColorStop(o, c)); g.fillStyle = l; g.fillRect(0, 0, w, h); if (yildiz) for (let i = 0; i < 700; i++) { const y = r() * h * .4; g.fillStyle = `rgba(255,245,225,${(1 - y / (h * .42)) * (.25 + r() * .75)})`; const b = r() < .08 ? 1.5 : .8; g.fillRect(r() * w, y, b, b); } });
  return new T.Mesh(new T.SphereGeometry(180, 48, 32), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false }));
}
function daglar(tohum, z, yuk, en, kar_, ot, tas, karRenk) {
  const n = gurultu(tohum), g = new T.PlaneGeometry(en, 60, 260, 100); g.rotateX(-Math.PI / 2); const p = g.attributes.position, renk = new Float32Array(p.count * 3);
  const sirt = (x, y) => { let s = 0, a = .55, f = 1; for (let i = 0; i < 6; i++) { const v = 1 - Math.abs(n(x * f + i * 13, y * f + i * 7, 1) * 2 - 1); s += a * v * v; a *= .47; f *= 2.05; } return s; };
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getZ(i), k = Math.sin(Math.PI * Math.min(1, Math.max(0, (y + 30) / 60))); p.setY(i, (sirt(x / 26 + 40, y / 26 + 40) ** 1.35) * yuk * k); }
  g.computeVertexNormals(); const N = g.attributes.normal, c = new T.Color(), A = new T.Color(ot), B = new T.Color(tas), K = new T.Color(karRenk);
  for (let i = 0; i < p.count; i++) { const h = p.getY(i) / yuk, e = N.getY(i), q = n(p.getX(i) / 3, p.getZ(i) / 3, 4) - .5; c.copy(A).lerp(B, yumusak(.18, .42, h + q * .3)); c.lerp(K, yumusak(kar_ - .05, kar_ + .07, h + q * .28) * yumusak(.32, .56, e + q * .2)); renk.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(renk, 3)); const m = agi(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 }), false); m.position.set(0, -3.4, z); return m;
}
function tas(r0, tohum, renk = '#6d6a5e') { const n = gurultu(tohum), g = new T.SphereGeometry(1, 128, 80), p = g.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = .78 + .42 * n(v.x * 1.3 + 9 + v.z * .8, v.y * 1.3 + 9 - v.z * .6, 2) + .09 * n(v.x * 6 + 30 + v.z * 4, v.y * 6 + 30 + v.z * 3, 4); v.multiplyScalar(k * r0); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return agi(g, mat(renk, .92, { bumpMap: puruz(), bumpScale: 3 })); }
function zeminAraz(tohum, renk1, renk2, yuk = .35, boy = 60) { const n = gurultu(tohum), g = new T.PlaneGeometry(boy, boy, 220, 220); g.rotateX(-Math.PI / 2); const p = g.attributes.position, renk = new Float32Array(p.count * 3), c = new T.Color(), A = new T.Color(renk1), B = new T.Color(renk2); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z); p.setY(i, (n(x * .4 + 50, z * .4 + 50, 5) - .5) * yuk * yumusak(1, 5, d) + (n(x * 3 + 50, z * 3 + 50, 3) - .5) * .06); c.copy(A).lerp(B, n(x * 1.1 + 80, z * 1.1 + 80, 5) ** 1.4); renk.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(renk, 3)); g.computeVertexNormals(); return agi(g, mat('#ffffff', 1, { vertexColors: true, bumpMap: puruz(), bumpScale: 4 })); }

/* ---------- sahneler ---------- */
const studyo = { ortam: 'studyo', anahtar: { yer: [-5, 8.5, 4.5], renk: '#ffe6c2', guc: 3.4, r: 1.7 }, gok: { renk: '#cfd8c2', guc: 1.1 }, cevre: .5, pozlama: 1.08 };
const S = {
  kupa(s) { // ana sayfa: tabaklı fincan, havada süzülen çekirdekler, saydam zemin
    const G = new T.Group(), t = tabak(1.85), f = fincan({ sivi: 'yaprak', serit: '#4a4f36' }); f.position.y = .1; f.rotation.y = -.55; const k = kasik(); k.position.set(-.35, .14, 1.32); k.rotation.y = .32; k.rotation.z = .03; G.add(t, f, k); G.position.y = -.55; s.add(G);
    const r = rastgele(9), c = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + r() * .3, u = 2 + r() * .32; c.push([Math.cos(a) * u, -.55 + r() * 2.5, Math.sin(a) * u, 3]); } const b = cekirdekler(c, 4, .17); s.add(b);
    const d = duman(1.5, 2.1, .42, 3); d.position.y = .5; s.add(d);
    return { ...studyo, bakis: [0, .12, 0], goz: [0, 4.1, 6.6], fov: 39, saydam: true, canli: [d, { userData: { canli: x => { b.rotation.y = x * .12; b.position.y = Math.sin(x * .7) * .07; } } }] };
  },
  filtre(s) {
    s.add(masa('#2a1a0e', '#8a5a30'), duvar('#77795c')); const k = emaye(); k.rotation.y = .5; k.position.set(.55, 0, .4); s.add(k);
    const kav = new T.Group(), R = .92, H = 2.05; kav.add(agi(torna(yol(p => { p.moveTo(.001, 0); p.lineTo(R - .12, 0); p.quadraticCurveTo(R, 0, R, .14); p.lineTo(R, H * .82); p.quadraticCurveTo(R, H * .93, R * .84, H * .95); p.lineTo(R * .84, H); p.lineTo(R * .79, H); p.lineTo(R * .79, H * .93); p.quadraticCurveTo(R - .05, H * .91, R - .05, H * .8); p.lineTo(R - .05, .14); p.lineTo(.001, .07); }), 16, 96), cam(), false));
    const kapak = agi(torna(yol(p => { p.moveTo(.001, 0); p.lineTo(R * .77, 0); p.lineTo(R * .8, .1); p.lineTo(R * .9, .1); p.quadraticCurveTo(R * .94, .1, R * .94, .16); p.lineTo(R * .94, .32); p.quadraticCurveTo(R * .94, .37, R * .88, .37); p.lineTo(.001, .37); }), 12, 96), mat('#b98a55', .7, { bumpMap: puruz(), bumpScale: 3 })); kapak.position.y = H * .955; kav.add(kapak);
    const r = rastgele(6), c = []; for (let y = 0; y < 13; y++) for (let i = 0; i < 24; i++) { const a = r() * 6.283, u = (R - .24) * Math.sqrt(i < 15 ? .82 + r() * .18 : r()); c.push([Math.cos(a) * u, .18 + y * .115, Math.sin(a) * u, 1.4]); } kav.add(cekirdekler(c, 7, .16)); kav.position.set(-1.75, 0, -.85); s.add(kav);
    const uz = (x, z) => Math.hypot(x - .55, z - .4) > 1.15 && Math.hypot(x + 1.75, z + .85) > 1.2 && Math.hypot(x - 1.55, z - .1) > .5; s.add(cekirdekler(sacilmis(26, 12, uz, -2.8, 3, -.4, 2.6), 8));
    const d = duman(1.5, 2.2, .5, 1); d.position.set(.55, 1.3, .4); s.add(d); return { ...studyo, bakis: [-.45, .98, 0], goz: [1.1, 3.1, 8.1], fov: 31, canli: [d], odak: .07 };
  },
  cappuccino(s) { return ustten(s, 'kalp', '#50563c', 5, .35); },
  latte(s) { return ustten(s, 'yaprak', '#8a8062', 14, -.4); },
  espresso(s) {
    s.add(masa('#1a0f08', '#5f3a1e'), duvar('#7d705a')); const t = tabak(1.45), f = fincan({ R: .78, H: .98, ayak: .42, serit: '#4a4f36', sivi: 'krema', dolu: .8 }); f.position.y = .1; f.rotation.y = -.35; s.add(t, f);
    const seker = tuval(64, 64, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); }); for (const [x, z, a] of [[-1.85, .75, .4], [-2.2, .3, 1.1]]) { const k = agi(new T.BoxGeometry(.4, .4, .4, 1, 1, 1), mat('#e9dcc0', .9, { map: seker, bumpMap: puruz(), bumpScale: 5 })); k.position.set(x, .2, z); k.rotation.y = a; s.add(k); }
    const kk = kasik(); kk.scale.setScalar(.72); kk.position.set(-.35, .15, 1.06); kk.rotation.y = .2; s.add(kk);
    s.add(cekirdekler(sacilmis(30, 31, (x, z) => Math.hypot(x, z) > 1.75 && Math.hypot(x + 2.3, z - .25) > .6, -3.6, 3.6, -2.2, 2.6), 9)); const d = duman(1.2, 1.9, .5, 6); d.position.set(0, .85, 0); s.add(d);
    return { ...studyo, bakis: [0, .62, 0], goz: [.8, 3.7, 6.1], fov: 30, canli: [d], odak: .06 };
  },
  cekirdek(s) {
    const r = rastgele(17), c = [], yuks = (x, z) => .95 * Math.exp(-((x - .5) ** 2 + (z + .3) ** 2) / 3.2); for (let i = 0; i < 2600; i++) { const x = kar(-5, 5, r()), z = kar(-4, 3.4, r()); c.push([x, yuks(x, z) + r() * .3 - .1, z, 1.3]); } s.add(cekirdekler(c, 18, .2));
    const z = agi(new T.PlaneGeometry(30, 30), mat('#0d0704', 1)); z.rotation.x = -Math.PI / 2; z.position.y = -.12; s.add(z);
    const kep = new T.Group(), m = mat('#b88a4c', .28, { metalness: 1, side: T.DoubleSide }), b = new T.SphereGeometry(.85, 64, 32, 0, 6.2832, Math.PI / 2, Math.PI / 2); b.scale(1.2, .72, 1); kep.add(agi(b, m)); const kn = agi(new T.TorusGeometry(.85, .03, 12, 96), m); kn.rotation.x = Math.PI / 2; kn.scale.x = 1.2; kep.add(kn);
    const sp = agi(new T.CapsuleGeometry(.1, 1.7, 12, 24), mat('#3f2413', .5, { clearcoat: .5 })); sp.rotation.z = Math.PI / 2 + .16; sp.position.set(2, .16, 0); kep.add(sp); const ic = []; for (let i = 0; i < 90; i++) { const a = r() * 6.283, u = Math.sqrt(r()) * .72; ic.push([Math.cos(a) * u * 1.15, -.12 + (1 - u) * .3 + r() * .1, Math.sin(a) * u, 1.1]); } kep.add(cekirdekler(ic, 19, .19)); kep.position.set(.25, 1.28, .35); kep.rotation.set(.12, .55, .05); s.add(kep);
    return { ...studyo, anahtar: { ...studyo.anahtar, guc: 4.2 }, bakis: [.35, .75, .1], goz: [-.6, 4.5, 5.6], fov: 34, canli: [], odak: .1, pozlama: 1.25 };
  },
  demleme(s) {
    s.add(masa('#2a1a0e', '#8a5a30'), duvar('#77795c')); const G = new T.Group(), R = 1.12;
    G.add(agi(torna(yol(p => { p.moveTo(.001, 0); p.lineTo(R - .16, 0); p.quadraticCurveTo(R, 0, R, .18); p.bezierCurveTo(R, .75, .66, 1.1, .64, 1.5); p.lineTo(.7, 1.6); p.lineTo(.65, 1.6); p.lineTo(.59, 1.5); p.bezierCurveTo(.61, 1.08, R - .05, .74, R - .05, .18); p.lineTo(.001, .07); }), 28, 128), cam(), false));
    G.add(agi(torna(yol(p => { p.moveTo(.001, .075); p.lineTo(R - .1, .09); p.quadraticCurveTo(R - .06, .12, R - .065, .2); p.bezierCurveTo(R - .07, .45, .95, .62, .9, .72); p.lineTo(.001, .72); }), 20, 96), mat('#2b1006', .16, { specularIntensity: .5 })));
    G.add(kulp([.72, 1.42], [1.04, .45], .52, .06, cam({ thickness: .3 })));
    const ser = mat(RENK.krem, .22, { clearcoat: 1, clearcoatRoughness: .08 }), y0 = 1.6; const h = agi(torna(yol(p => { p.moveTo(.25, 0); p.lineTo(.92, 0); p.quadraticCurveTo(.98, 0, .98, .05); p.quadraticCurveTo(.98, .1, .92, .1); p.lineTo(.36, .12); p.lineTo(1.2, 1.25); p.absarc(1.165, 1.27, .035, 0, Math.PI, false); p.lineTo(.27, .16); p.lineTo(.25, 0); }), 14, 128), ser); h.position.y = y0; G.add(h);
    const kul = kulp([1.0, 1.02], [.62, .42], .4, .07, ser); kul.position.y = y0; kul.rotation.y = -.25; G.add(kul);
    const kag = agi(new T.CylinderGeometry(1.3, .26, 1.32, 96, 1, true), mat('#e9dcc2', .95, { side: T.DoubleSide, bumpMap: puruz(), bumpScale: 2 })); kag.position.y = y0 + .8; G.add(kag);
    const top_ = agi(new T.CircleGeometry(1.02, 64), mat('#ffffff', .25, { map: kahveYuzu('krema'), color: '#9c7a5c', bumpMap: puruz(), bumpScale: 4, clearcoat: .6 }), false); top_.rotation.x = -Math.PI / 2; top_.position.y = y0 + 1.1; G.add(top_);
    const dam = agi(new T.CylinderGeometry(.022, .03, .86, 16), mat('#3a1708', .1, { clearcoat: 1 }), false); dam.position.y = 1.17; G.add(dam); G.position.set(-.35, 0, 0); s.add(G);
    const cel = mat('#54593d', .32, { metalness: .35, clearcoat: 1, clearcoatRoughness: .15 }), C = new T.Group(); C.add(agi(torna(yol(p => { p.moveTo(.001, 0); p.lineTo(.95, 0); p.quadraticCurveTo(1.05, 0, 1.04, .12); p.lineTo(.74, 1.25); p.quadraticCurveTo(.72, 1.33, .62, 1.34); p.lineTo(.001, 1.42); }), 18, 96), cel)); const tp = agi(new T.SphereGeometry(.12, 32, 24), mat('#2a180c', .5)); tp.position.y = 1.52; C.add(tp);
    const boru = new T.CatmullRomCurve3([[-.9, .3, 0], [-1.35, .38, 0], [-1.5, .8, 0], [-1.62, 1.3, 0], [-1.95, 1.52, 0], [-2.2, 1.44, 0]].map(a => new T.Vector3(...a))); C.add(agi(new T.TubeGeometry(boru, 80, .085, 20), cel)); C.add(kulp([.8, 1.15], [.98, .3], .75, .085, mat('#2a180c', .5)));
    C.position.set(1.72, 3.0, 0); C.rotation.z = .16; s.add(C); C.updateMatrixWorld(true); const uc = new T.Vector3(-2.2, 1.44, 0).applyMatrix4(C.matrixWorld), alt = y0 + 1.1, su = new T.CatmullRomCurve3([uc, new T.Vector3(uc.x - .1, uc.y - .12, 0), new T.Vector3(uc.x - .15, kar(uc.y, alt, .5), 0), new T.Vector3(uc.x - .16, alt, 0)]); s.add(agi(new T.TubeGeometry(su, 48, .032, 14), mat('#eef4f2', .04, { transparent: true, opacity: .6, clearcoat: 1 }), false));
    s.add(cekirdekler(sacilmis(26, 41, (x, z) => Math.hypot(x + .35, z) > 1.45 && Math.hypot(x - 1.4, z) > .5, -3.8, 3.8, -1, 2.5), 10)); const d = duman(1.8, 1.9, .4, 8); d.position.set(-.35, y0 + 1.15, 0); s.add(d);
    return { ...studyo, bakis: [.3, 2.15, 0], goz: [-.9, 3.9, 10.6], fov: 33, canli: [d], odak: .07 };
  },
  dag(s) {
    s.add(gokKubbe([[0, '#4d7da6'], [.6, '#a9c3d1'], [.95, '#f0dfc0'], [1, '#f0dfc0']])); s.fog = new T.Fog('#bccad0', 26, 230); s.add(daglar(33, -88, 40, 210, .4, '#4d5a3c', '#6f7377', '#f6f4ee'), daglar(52, -46, 13, 170, 2, '#36452a', '#4d5a38', '#ffffff'));
    const ot = zeminAraz(71, '#3f4d22', '#7d7a45', 1.4, 70); ot.position.set(0, -3.2, -16); s.add(ot);
    const kaya = tas(1, 5, '#7d786a'), kp = kaya.geometry.attributes.position, kn = gurultu(12); for (let i = 0; i < kp.count; i++) { let x = kp.getX(i) * 5, y = kp.getY(i) * 3.4, z = kp.getZ(i) * 3.1; const ust = 1.5 + (kn(x * 1.5 + 20, z * 1.5 + 20, 4) - .5) * .09; if (y > ust) y = ust + (y - ust) * .02; kp.setXYZ(i, x, y, z); } kaya.geometry.computeVertexNormals(); kaya.position.set(.1, -1.52, 0); s.add(kaya);
    const k = emaye(); k.rotation.y = .35; k.position.set(-.75, 0, .55); s.add(k); const p = moka(); p.position.set(1.35, 0, .05); p.rotation.y = 2.75; s.add(p); s.add(cekirdekler(sacilmis(12, 61, (x, z) => Math.hypot(x + .75, z - .55) > 1.15 && Math.hypot(x - 1.35, z) > 1.05 && Math.hypot(x - .3, z - .3) > .6, -2.4, 2.8, .2, 1.8), 12)); const d = duman(1.5, 2.3, .5, 2); d.position.set(-.75, 1.3, .55); s.add(d);
    return { ortam: 'dag', anahtar: { yer: [7, 7, 5], renk: '#ffe0b0', guc: 5.2, r: .5 }, gok: { renk: '#b8d0e4', guc: 1.1 }, cevre: .5, pozlama: .82, bakis: [.1, 1.5, 0], goz: [-.6, 2.25, 8.6], fov: 36, canli: [d], odak: .035 };
  },
  ates(s) {
    s.add(gokKubbe([[0, '#070b18'], [.45, '#182036'], [.78, '#59385a'], [.95, '#d8763f'], [1, '#f0a050']], true)); s.fog = new T.Fog('#3b2a38', 20, 130); s.add(daglar(91, -62, 19, 190, 9, '#12141a', '#1b1a22', '#ffffff')); s.add(zeminAraz(23, '#2b2a1a', '#5d5136', .7));
    const r = rastgele(27); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, t = tas(.36 + r() * .12, 100 + i, '#6a665c'); t.position.set(Math.cos(a) * 1.5, .12, Math.sin(a) * 1.5); t.rotation.set(r() * 6, r() * 6, 0); s.add(t); }
    const n = gurultu(44), kabuk = pikselTuval(512, 256, (u, v) => { const a = n(u * 40, v * 5, 5), l = .25 + a * a * 1.1; return [110 * l, 74 * l, 48 * l]; }), oz = tuval(256, 256, g => { g.translate(128, 128); for (let i = 128; i > 0; i -= 6) { g.fillStyle = i % 12 < 6 ? '#b98650' : '#9c6b3b'; g.beginPath(); g.arc(0, 0, i, 0, 7); g.fill(); } });
    const mk = mat('#ffffff', .95, { map: kabuk, bumpMap: kabuk, bumpScale: 6 }), mo = mat('#ffffff', .85, { map: oz }), kutuk = (b, u) => agi(new T.CylinderGeometry(b, b * 1.06, u, 28, 1), [mk, mo, mo]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + .3, k = kutuk(.14, 1.6), g = new T.Group(); k.position.set(0, .42, .58); k.rotation.x = -.98; g.rotation.y = a; g.add(k); s.add(g); }
    const kor = agi(new T.SphereGeometry(.75, 48, 16, 0, 6.2832, 0, 1.57), new T.MeshStandardMaterial({ color: '#120804', roughness: 1, emissive: '#ff5a14', emissiveIntensity: 2.4, emissiveMap: pikselTuval(256, 256, (u, v) => { const a = 255 * yumusak(.5, .72, n(u * 26, v * 14, 4)); return [a, a, a]; }) }), false); kor.scale.y = .28; kor.position.y = .03; s.add(kor);
    const al = [alev(2.5, 3.5, 1), alev(2.0, 2.8, 4), alev(1.6, 2.2, 7)]; al[0].position.set(0, .12, -.15); al[1].position.set(-.22, .1, .12); al[2].position.set(.3, .08, .28); s.add(...al);
    const kv = []; for (let i = 0; i < 46; i++) { const h = r() ** .7; kv.push((r() - .5) * 1.5 * (.4 + h), .8 + h * 4, (r() - .5) * 1.2); } const kg = new T.BufferGeometry(); kg.setAttribute('position', new T.Float32BufferAttribute(kv, 3)); const kvl = new T.Points(kg, new T.PointsMaterial({ color: new T.Color(4, 1.5, .4), size: .035, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.add(kvl); const y0 = Float32Array.from(kv);
    const ot = kutuk(.42, 3); ot.rotation.set(0, .42, Math.PI / 2); ot.position.set(3.3, .4, .15); s.add(ot); const k = emaye(); k.scale.setScalar(.5); k.position.set(2.75, .82, .3); k.rotation.y = -.25; s.add(k); const d = duman(.8, 1.3, .3, 5); d.position.set(2.75, 1.45, .3); s.add(d);
    // haki çadır
    const cg = new T.BufferGeometry(), cv = [[-1.9, 0, 1.6], [1.9, 0, 1.6], [0, 2.5, 1.6], [-1.9, 0, -2], [1.9, 0, -2], [0, 2.5, -2]], cu = [0, 2, 5, 0, 5, 3, 1, 4, 5, 1, 5, 2, 3, 5, 4].flatMap(i => cv[i]); cg.setAttribute('position', new T.Float32BufferAttribute(cu, 3)); cg.computeVertexNormals(); const cad = new T.Group(); cad.add(agi(cg, mat('#5d6242', .95, { side: T.DoubleSide })));
    const kapi = y => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute([y * 1.9, 0, 1.6, 0, 2.5, 1.6, y * .75, 0, 1.75], 3)); q.computeVertexNormals(); return agi(q, mat('#6c7050', .95, { side: T.DoubleSide })); }; cad.add(kapi(1), kapi(-1)); cad.position.set(-4.1, 0, -3.6); cad.rotation.y = .75; cad.scale.setScalar(1.15); s.add(cad);
    const pl = new T.PointLight('#ff8a3c', 38, 0, 1.75); pl.position.set(0, 1.9, .5); pl.castShadow = true; pl.shadow.mapSize.set(1024, 1024); pl.shadow.bias = -.004; pl.shadow.normalBias = .03; pl.shadow.radius = 4; s.add(pl);
    const oynat = { userData: { canli: t => { pl.intensity = 38 * (.9 + .1 * Math.sin(t * 9) + .07 * Math.sin(t * 23.7)); const a = kg.attributes.position; for (let i = 0; i < a.count; i++) { const h = (y0[i * 3 + 1] + t * (.7 + (i % 5) * .16)) % 4.6; a.setXYZ(i, y0[i * 3] + Math.sin(t * 1.4 + i) * .1 * h, .4 + h, y0[i * 3 + 2]); } a.needsUpdate = true; } } };
    return { ortam: 'gece', anahtar: { yer: [-4, 5, -7], renk: '#8fa0d8', guc: .7, r: .8 }, gok: { renk: '#6a6f98', guc: .5 }, cevre: .4, pozlama: 1.15, bakis: [.35, 1.45, -.3], goz: [.7, 2.25, 9.2], fov: 36, canli: [...al, d, oynat], nokta: pl, odak: .03 };
  }
};
function moka() { // sekiz köşeli ocak cezvesi
  const G = new T.Group(), m = mat('#d9cdb8', .34, { metalness: .85, flatShading: true }), k = mat('#1d1c18', .45), c = (a, b, h, y) => { const o = agi(new T.CylinderGeometry(a, b, h, 8, 1), m); o.position.y = y + h / 2; G.add(o); };
  c(.62, .84, 1.0, 0); c(.68, .68, .13, 1.0); c(.8, .58, 1.05, 1.13); c(.12, .82, .22, 2.18); const t = agi(new T.SphereGeometry(.11, 24, 16), k); t.position.y = 2.5; G.add(t);
  const ag = agi(new T.ConeGeometry(.26, .5, 4, 1), m); ag.rotation.set(0, Math.PI / 4, 0); ag.scale.set(1, -1, 1); ag.position.set(.74, 1.94, 0); G.add(ag);
  const kl = agi(new T.TubeGeometry(new T.CatmullRomCurve3([[-.7, 2.05, 0], [-1.12, 2.08, 0], [-1.2, 1.7, 0], [-1.12, 1.05, 0]].map(a => new T.Vector3(...a))), 40, .085, 14), k); G.add(kl); return G;
}
function ustten(s, desen, bez, tohum, don) {
  s.add(masa('#241509', '#7a4e2a')); const n = gurultu(tohum), c = new T.Color(bez).convertLinearToSRGB(); const doku = pikselTuval(512, 512, (u, v) => { const l = .62 + .3 * Math.abs(Math.sin(u * 402) * Math.sin(v * 402)) + (n(u * 8, v * 8, 4) - .5) * .3, k = (u < .06 || u > .94 || v < .06 || v > .94) && !(u < .035 || u > .965 || v < .035 || v > .965) ? 1.7 : 1; return [c.r * 255 * l * k, c.g * 255 * l * k, c.b * 255 * l * k]; });
  const g = new T.PlaneGeometry(5.2, 5.2, 90, 90), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .02 + .07 * n(p.getX(i) * .9 + 9, p.getY(i) * .9 + 9, 3)); g.computeVertexNormals(); const b = agi(g, mat('#ffffff', 1, { map: doku, bumpMap: doku, bumpScale: 2, side: T.DoubleSide })); b.rotation.set(-Math.PI / 2, 0, don); s.add(b);
  const t = tabak(1.85), f = fincan({ R: 1.12, H: 1.05, sivi: desen, dolu: .9 }); t.position.y = .07; f.position.y = .17; f.rotation.y = -.5; s.add(t, f); const k = kasik(); k.position.set(-.55, .24, 1.35); k.rotation.y = .3; s.add(k);
  s.add(cekirdekler(sacilmis(30, tohum + 3, (x, z) => Math.hypot(x, z) > 2.2, -4.2, 4.2, -3.2, 3), tohum)); const d = duman(1.6, 1.7, .22, tohum); d.position.y = 1.15; s.add(d);
  return { ...studyo, bakis: [0, .35, .05], goz: [0, 7.6, 4.6], fov: 32, canli: [d], odak: .07 };
}
export const SAHNELER = Object.keys(S);

export function kur(ad, renderer, { canli = true } = {}) {
  const scene = new T.Scene(), a = S[ad](scene); scene.environment = ortam(renderer, a.ortam); scene.environmentIntensity = canli ? a.cevre * 1.15 : a.cevre;
  const L = (o, boy) => { const l = new T.DirectionalLight(o.renk, o.guc); l.castShadow = true; l.shadow.mapSize.set(boy, boy); const c = l.shadow.camera, b = ad === 'cekirdek' ? 7 : 6; c.left = c.bottom = -b; c.right = c.top = b; c.near = .5; c.far = 40; l.shadow.bias = -.0006; l.shadow.normalBias = .035; scene.add(l, l.target); return l; };
  const key = L(a.anahtar, 2048); key.position.set(...a.anahtar.yer); key.shadow.radius = 5; let gok = null;
  if (canli) scene.add(new T.HemisphereLight(a.gok.renk, '#3a2a1a', a.gok.guc * 1.1)); else gok = L({ renk: a.gok.renk, guc: a.gok.guc * 1.9 }, 1024);
  const camera = new T.PerspectiveCamera(a.fov, 1, .1, 400); camera.position.set(...a.goz); camera.lookAt(...a.bakis);
  return { scene, camera, a, key, gok, bakis: new T.Vector3(...a.bakis), oynat: t => a.canli.forEach(o => o.userData.canli(t)), bitir() { scene.traverse(o => { if (o.geometry && o.geometry !== _bean) o.geometry.dispose(); [].concat(o.material || []).forEach(m => { for (const k in m) if (m[k]?.isTexture && m[k] !== _puruz) m[k].dispose(); m.dispose(); }); }); scene.environment.dispose(); } };
}
