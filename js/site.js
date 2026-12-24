// Ordu Kafe sayfa davranışları: sipariş listesi, rezervasyon ve 3D görüntüleyici.
const $ = i => document.getElementById(i), hareketAz = matchMedia('(prefers-reduced-motion:reduce)').matches;
const tl = n => `${n} TL`;

/* ---------- sipariş listesi ---------- */
const kartlar = [...document.querySelectorAll('#menu article')].map(el => ({ el, ad: el.querySelector('h3').textContent, fiyat: +el.dataset.fiyat, id: el.dataset.sahne }));
let siparis = {};
try { siparis = JSON.parse(localStorage.getItem('ordukafe-siparis')) || {}; } catch { /* kayıt yoksa boş başla */ }
const adet = k => Math.min(20, Math.max(0, Math.floor(+siparis[k.id]) || 0));
const ozet = () => kartlar.filter(adet).map(k => `${adet(k)} ${k.ad}`).join(', ');
const toplam = () => kartlar.reduce((t, k) => t + adet(k) * k.fiyat, 0);
function siparisCiz() {
  for (const k of kartlar) { const n = adet(k); k.el.querySelector('output').textContent = n; k.el.querySelector('.eksi').disabled = !n; k.el.querySelector('.arti').disabled = n >= 20; }
  const v = toplam() > 0; $('siparis').hidden = !v; $('siparis-ozet').textContent = ozet(); $('siparis-toplam').textContent = tl(toplam());
  $('rez-siparis').textContent = v ? `Siparişin: ${ozet()} (${tl(toplam())})` : 'Menüden kahve eklersen siparişin de burada görünür.';
  try { localStorage.setItem('ordukafe-siparis', JSON.stringify(siparis)); } catch { /* gizli pencerede kaydetmeden devam */ }
}
for (const k of kartlar) for (const [s, f] of [['.eksi', -1], ['.arti', 1]]) k.el.querySelector(s).addEventListener('click', () => { siparis[k.id] = adet(k) + f; siparisCiz(); });
$('temizle').addEventListener('click', () => { siparis = {}; siparisCiz(); $('menu').querySelector('.arti').focus(); });
siparisCiz();

/* ---------- rezervasyon ---------- */
const iki = x => String(x).padStart(2, '0'), gun = d => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
function saatler() { // bugün seçiliyse geçmiş saatleri kapat
  const s = new Date(), bugun = $('tarih').value === gun(s); $('tarih').min = gun(s);
  for (const o of $('saat').options) o.disabled = bugun && parseInt(o.value) <= s.getHours();
  if ($('saat').selectedOptions[0]?.disabled) $('saat').value = [...$('saat').options].find(o => !o.disabled)?.value ?? '';
  $('tarih').setCustomValidity(bugun && !$('saat').value ? 'Bugün için saat kalmadı, başka bir gün seç.' : '');
  if (!$('saat').value && !bugun) $('saat').selectedIndex = 0;
}
$('tarih').addEventListener('change', saatler); saatler();
$('rez').addEventListener('submit', e => {
  e.preventDefault(); const t = $('tarih').value.split('-').reverse().join('.'), o = $('sonuc'); o.className = 'ok';
  o.textContent = `${$('ad').value.trim()}, ${t} saat ${$('saat').value}, ${$('kisi').value}.${toplam() ? ` Sipariş: ${ozet()}, ${tl(toplam())}.` : ''} Örnek rezervasyon tamam; gerçek bir kayıt yapılmadı.`;
});

/* ---------- 3D görüntüleyici ---------- */
let kutuphane; const yukle = () => kutuphane ??= Promise.all([import('three'), import('../kutuphane/OrbitControls.js'), import('./sahne.js')]);
async function goruntule(kap, ad, { yakinlas = true } = {}) {
  const [T, { OrbitControls }, { kur }] = await yukle();
  const r = new T.WebGLRenderer({ antialias: true, alpha: true }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping;
  const o = kur(ad, r), { camera, scene, a } = o, c = r.domElement; r.toneMappingExposure = a.pozlama;
  const k = new OrbitControls(camera, c); k.target.copy(o.bakis); k.enableDamping = true; k.enablePan = false; k.enableZoom = yakinlas; k.rotateSpeed = .7;
  const d = camera.position.distanceTo(k.target); k.minDistance = d * .55; k.maxDistance = d * 1.15; k.minPolarAngle = .15; k.maxPolarAngle = a.saydam ? 1.75 : 1.47;
  if (!a.saydam && !['cappuccino', 'latte'].includes(ad)) { const q = k.getAzimuthalAngle(); k.minAzimuthAngle = q - .85; k.maxAzimuthAngle = q + .85; }
  if (!yakinlas) c.style.touchAction = 'pan-y'; // telefonda sayfa kaydırması bozulmasın
  c.tabIndex = 0; c.setAttribute('role', 'img'); c.setAttribute('aria-label', '3D model. Ok tuşlarıyla ya da sürükleyerek döndür.');
  let bitti = false, gorunur = true, kirli = true, son = 0, surukle = false, t = 3.1, id = 0;
  const dondur = (x, y) => { const s = new T.Spherical().setFromVector3(camera.position.clone().sub(k.target)); s.theta = Math.min(k.maxAzimuthAngle, Math.max(k.minAzimuthAngle, s.theta + x)); s.phi = Math.min(k.maxPolarAngle, Math.max(k.minPolarAngle, s.phi + y)); camera.position.setFromSpherical(s).add(k.target); kirli = true; };
  c.addEventListener('keydown', e => { const y = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.09], ArrowDown: [0, .09] }[e.key]; if (y) { e.preventDefault(); dondur(...y); } });
  k.addEventListener('start', () => surukle = true); k.addEventListener('end', () => surukle = false); k.addEventListener('change', () => kirli = true);
  const boy = () => { const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h) return; r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.setSize(w, h); camera.aspect = w / h; camera.fov = a.fov * (w / h < 1 && !a.saydam ? Math.min(1.45, 1 / Math.sqrt(w / h)) : 1); camera.updateProjectionMatrix(); kirli = true; };
  const kare = z => { // boştayken saniyede en fazla 30 kare: pil ve ısınma için
    if (bitti) return; id = requestAnimationFrame(kare); if (!gorunur || document.hidden || (!surukle && z - son < 32)) return;
    const f = Math.min(.1, (z - son) / 1000); son = z; k.update(); if (hareketAz && !kirli) return; if (!hareketAz) t += f; o.oynat(t); r.render(scene, camera); kirli = false;
  };
  const ro = new ResizeObserver(boy), io = new IntersectionObserver(e => { gorunur = e.at(-1).isIntersecting; }); ro.observe(kap); io.observe(kap);
  boy(); o.oynat(t); await r.compileAsync(scene, camera); r.render(scene, camera); kap.append(c); id = requestAnimationFrame(kare); requestAnimationFrame(() => kap.classList.add('canli'));
  return { bitir() { bitti = true; cancelAnimationFrame(id); ro.disconnect(); io.disconnect(); k.dispose(); o.bitir(); r.dispose(); r.forceContextLoss(); c.remove(); kap.classList.remove('canli'); } };
}

const pencere = $('buyuk'), sahne = $('sahne'), durum = $('durum'); let acik = null, sira = 0;
document.querySelectorAll('[data-ac]').forEach(b => b.addEventListener('click', async () => {
  const no = ++sira, i = sahne.querySelector('img'), g = b.querySelector('img'); i.src = g.src; i.alt = g.alt; $('sahne-ad').textContent = b.dataset.ac; durum.textContent = '3D model hazırlanıyor…'; pencere.showModal();
  await new Promise(f => setTimeout(f, 60));
  try { const v = await goruntule(sahne, b.dataset.sahne); if (no !== sira) return v.bitir(); acik = v; durum.textContent = 'Sürükleyerek döndür, tekerlekle ya da iki parmakla yaklaş.'; }
  catch (e) { console.warn(e); if (no === sira) durum.textContent = 'Bu cihazda 3D açılamadı, resmi gösteriliyor.'; }
}));
pencere.addEventListener('close', () => { sira++; acik?.bitir(); acik = null; });
$('kapat').addEventListener('click', () => pencere.close()); pencere.addEventListener('click', e => { if (e.target === pencere) pencere.close(); });

const basla = () => goruntule($('fincan'), 'kupa', { yakinlas: false }).then(() => { $('ipucu').hidden = false; }).catch(e => console.warn(e)); // olmazsa hazır resim kalır
if (!navigator.connection?.saveData) addEventListener('load', () => setTimeout(basla, 300));
