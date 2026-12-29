// Basilabilen seyler: duvar anahtarlari, lamba tuslari, televizyon, bilgisayar, ocak, kapilar.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function cihazKur({ zemin, ust, KAT }) {
  const F = 0.12, U = KAT + 0.06, m = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, ...o });
  const beyaz = m(0xf4f2ec), siyah = m(0x202221), liste = [], canli = [];
  const parca = (g, geo, mal, x, y, z) => { const n = new THREE.Mesh(geo, mal); n.position.set(x, y, z); n.castShadow = true; g.add(n); return n; };
  const ekle = (o) => liste.push({ noktalar: o.noktalar.map((p) => new THREE.Vector3(...p)), ...o, dunya: o.noktalar.map((p) => new THREE.Vector3(...p)) });

  // Duvar anahtarlari: [oda, x, y, z, baktigi yon]
  const plaka = new RoundedBoxGeometry(0.13, 0.19, 0.018, 3, 0.008), tus = new RoundedBoxGeometry(0.075, 0.115, 0.018, 3, 0.006), isikGeo = new THREE.SphereGeometry(0.009, 10, 8);
  for (const [oda, x, y, z, ry] of [['salon', 1.28, 1.3, -1.415, 0], ['antre', 1.05, 1.3, -4.885, 0], ['mutfak', -5.45, 1.3, -3.885, 0], ['calisma', 5.5, 1.3, -3.885, 0], ['garaj', 16.9, 1.3, -4.115, Math.PI], ['yatak', -0.62, KAT + 1.25, -2.415, 0], ['banyo', 2.1, KAT + 1.25, -2.415, 0], ['hol', 1.55, KAT + 1.25, -4.885, 0]]) {
    const kat = y > KAT ? 1 : 0, g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; (kat ? ust : zemin).add(g);
    parca(g, plaka, beyaz, 0, 0, 0); const t = parca(g, tus, beyaz, 0, 0.012, 0.014), i = parca(g, isikGeo, m(0xffb050, { emissive: 0xffa030 }), 0, -0.075, 0.012);
    ekle({ id: 'anahtar-' + oda, tur: 'anahtar', oda, kat, noktalar: [[x, y, z]], boy: 0.16 });
    canli.push((d) => { const a = d('anahtar-' + oda); t.rotation.x += ((a ? 0.2 : -0.2) - t.rotation.x) * 0.35; i.material.emissiveIntensity = a ? 0.1 : 3; }); // sonukken minik isik yolu gosterir
  }

  // Lamba tuslari: govdenin altinda, basilinca yanar. yer: isigin ciktigi nokta
  const dugme = new THREE.CylinderGeometry(0.022, 0.022, 0.02, 20), halka = new THREE.TorusGeometry(0.026, 0.004, 8, 24).rotateX(Math.PI / 2), yer = {};
  for (const [oda, kat, tuslar, isik] of [
    ['salon', 0, [[-4.45, F + 0.03, -0.64]], [-4.45, F + 1.5, -0.75]], ['mutfak', 0, [[-7.05, F + 0.925, 1.35]], [-7.15, F + 1.25, 1.35]], ['calisma', 0, [[9.33, F + 0.755, 0.65]], [9.45, F + 1.2, 0.65]], ['antre', 0, [[-4.6, F + 0.02, -1.7]], [-4.6, F + 1.47, -1.8]],
    ['yatak', 1, [[-4.5, U + 0.49, -0.36], [-4.5, U + 0.49, 2.16]], [-4.5, U + 0.85, 0.9]], ['banyo', 1, [[4.8, U + 1.28, -0.54]], [4.7, U + 1.7, -1.1]], ['hol', 1, [[4.38, U + 0.76, -4.4]], [4.4, U + 1.1, -4.4]],
  ]) {
    const g = kat ? ust : zemin, mal = m(0xffd9a0, { emissive: 0xffa030 }); yer[oda] = new THREE.Vector3(...isik);
    for (const [x, y, z] of tuslar) { const b = parca(g, dugme, siyah, x, y, z); parca(g, halka, mal, x, y + 0.008, z); canli.push((d) => { b.scale.y += ((d('lamba-' + oda) ? 0.45 : 1) - b.scale.y) * 0.35; }); }
    canli.push((d) => { mal.emissiveIntensity = d('lamba-' + oda) ? 0.3 : 2.4; });
    ekle({ id: 'lamba-' + oda, tur: 'lamba', oda, kat, noktalar: [...tuslar, ...(oda === 'yatak' ? [[-4.63, U + 0.77, -0.36], [-4.63, U + 0.77, 2.16]] : [isik])], boy: 0.16 });
  }

  // Ekranlar: goruntu burada cizilir, hazir resim kullanilmaz
  const tuval = (w, h, ciz) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const manzara = tuval(512, 288, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#24506b'); g.addColorStop(0.55, '#e8b27a'); g.addColorStop(0.56, '#2f6f80'); g.addColorStop(1, '#12333f'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe9b8'; c.beginPath(); c.arc(w * 0.68, h * 0.42, 22, 0, 7); c.fill(); for (const [r, a, b] of [['#3d5560', 0.42, 40], ['#22383f', 0.5, 26]]) { c.fillStyle = r; c.beginPath(); c.moveTo(0, h * 0.56); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * a - Math.sin(x * 0.021 + b) * b * 0.6 - Math.sin(x * 0.05) * 8 + 26); c.lineTo(w, h * 0.56); c.fill(); } c.fillStyle = '#ffe9b855'; for (let i = 0; i < 9; i++) c.fillRect(w * 0.68 - 30 + i * 2, h * 0.6 + i * 12, 60 - i * 4, 3); });
  const editor = tuval(512, 288, (c, w, h) => { c.fillStyle = '#171d19'; c.fillRect(0, 0, w, h); c.fillStyle = '#222b25'; c.fillRect(0, 0, 90, h); for (let i = 0; i < 15; i++) { const x = 112 + (i % 4) * 18, u = 60 + ((i * 53) % 170); c.fillStyle = ['#ffd84a', '#9fc3a4', '#e9ebe6', '#d98f6a'][i % 4]; c.fillRect(x, 22 + i * 17, u * 0.4, 6); c.fillStyle = '#7c8479'; c.fillRect(x + u * 0.4 + 8, 22 + i * 17, u * 0.6, 6); } });
  const ekran = (id, oda, w, h, t, x, y, z) => { const mal = new THREE.MeshStandardMaterial({ color: 0, roughness: 0.25, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0 }), n = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mal); n.position.set(x, y, z); n.rotation.y = -Math.PI / 2; zemin.add(n); let g = 0; canli.push((d, dt) => { g += ((d(id) ? 1 : 0) - g) * (1 - Math.exp(-dt * 9)); mal.emissiveIntensity = g * 0.95; n.visible = g > 0.01; }); ekle({ id, tur: 'cihaz', oda, kat: 0, noktalar: [[x, y, z]], boy: h * 0.6 }); };
  ekran('tv', 'salon', 1.82, 1.03, manzara, 4.775, F + 1.255, 1.35); ekran('bilgisayar', 'calisma', 0.79, 0.45, editor, 9.52, F + 1.17, 1.4);

  // Ocak gozleri
  { const mal = m(0x2a1410, { emissive: 0xff3a10, emissiveIntensity: 0 }); for (const [x, z, r] of [[-9.68, 2.15, 0.1], [-9.45, 1.85, 0.1]]) for (const k of [1, 0.68, 0.36]) parca(zemin, new THREE.TorusGeometry(r * k, 0.007, 6, 32).rotateX(Math.PI / 2), mal, x, F + 0.908, z); let g = 0; canli.push((d, dt) => { g += ((d('ocak') ? 1 : 0) - g) * (1 - Math.exp(-dt * 1.8)); mal.emissiveIntensity = g * 3; }); ekle({ id: 'ocak', tur: 'cihaz', oda: 'mutfak', kat: 0, noktalar: [[-9.56, F + 0.91, 2]], boy: 0.26 }); }
  { const celik = m(0xa9adae, { roughness: 0.38, metalness: 0.85 }), krom = m(0xc6c9ca, { roughness: 0.22, metalness: 0.95 }), g = new THREE.Group(); g.position.set(-9.5, F, -2.95); g.rotation.y = Math.PI / 2; zemin.add(g);
    const isik = m(0xffffff, { emissive: 0xfff1d8, emissiveIntensity: 0 }); parca(g, new THREE.BoxGeometry(0.7, 0.02, 0.05), isik, 0, 1.965, 0.2); const l = new THREE.PointLight(0xfff0d8, 0, 2.6, 1.6); l.position.set(0, 1.6, 0.45); g.add(l);
    const kanat = [-1, 1].map((s) => { const k = new THREE.Group(); k.position.set(s * 0.455, 0.8, 0.335); g.add(k); parca(k, new RoundedBoxGeometry(0.445, 1.2, 0.03, 2, 0.01), celik, -s * 0.2235, 0.6, 0.015); parca(k, new THREE.CylinderGeometry(0.011, 0.011, 0.75, 12), krom, -s * 0.41, 0.58, 0.055); return k; });
    let a = 0; canli.push((d, dt) => { a += ((d('dolap') ? 1 : 0) - a) * (1 - Math.exp(-dt * 5)); kanat[1].rotation.y = a * 1.75; kanat[0].rotation.y = -a * 1.75; isik.emissiveIntensity = a * 3; l.intensity = a * 1.5; });
    ekle({ id: 'dolap', tur: 'cihaz', oda: 'mutfak', kat: 0, noktalar: [[-9.15, F + 1.3, -2.95]], boy: 0.55 }); }
  ekle({ id: 'kapi', tur: 'cihaz', oda: 'antre', kat: 0, dis: 1, noktalar: [[0, 1.2, -5]], boy: 0.6 }); ekle({ id: 'garajKapi', tur: 'cihaz', oda: 'garaj', kat: 0, dis: 1, noktalar: [[14.5, 1.4, -10]], boy: 1.1 });

  return { liste, yer, guncelle: (dt, d) => canli.forEach((f) => f(d, dt)) };
}
