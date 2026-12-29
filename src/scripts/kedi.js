// Hurrem: British Shorthair. Esyalari, akilli mama ve su kabi, kendi gunu.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { giydir } from './dokular.js';

const F = 0.12;
// Yurume agina eklenen kedi noktalari
export const KEDI_NOKTA = { kIc: [0, -0.6, 0], kTahta: [4.02, -0.95, 0], kOrta: [0.5, 3.1, 0], kYatak: [1.9, 3.38, 0], kOyun: [0.7, 1.3, 0], kMama: [-5.94, -0.7, 0], kSu: [-5.94, -0.1, 0] };
export const KEDI_YOL = [['salonKapi', 'kIc'], ['kIc', 'kTahta'], ['kIc', 'kOyun'], ['kOyun', 'kOrta'], ['kOrta', 'kYatak'], ['mutfakKapi', 'kMama'], ['kMama', 'kSu']];

export function kediKur({ ekle, zemin, yolBul, NOKTA, bildir }) {
  const m = (c, r = 0.8, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...o });
  const ip = m(0xc9ae84, 0.95), pelus = m(0xb9b2a4, 0.95), ahsap = m(0xc8a47a, 0.6), minder = m(0xd9cdb8, 0.95), beyaz = m(0xf4f2ec, 0.35), koyu = m(0x23282a, 0.3), krom = m(0xc6c9ca, 0.25, { metalness: 0.9 });
  giydir(pelus, { tip: 'toprak', m: 0.25, n: 1, k: 0.3 }); giydir(minder, { tip: 'kumas', m: 0.2, n: 0.9, k: 0.3 });
  const koy = (mal, geo, x, y, z) => ekle(zemin, mal, geo.translate(x, y, z)), sil = (r, h, n = 28) => new THREE.CylinderGeometry(r, r, h, n);

  // Tirmalama agaci: ip sarili direkler, iki kat, sallanan top
  { const x = 4.52, z = -0.98; koy(pelus, new RoundedBoxGeometry(0.6, 0.06, 0.52, 3, 0.02), x, F + 0.03, z);
    for (const [dx, dz, h] of [[-0.13, 0.08, 0.85], [0.15, -0.08, 1.3]]) { koy(ahsap, sil(0.045, h), x + dx, F + 0.06 + h / 2, z + dz); for (let i = 0; i < h / 0.022; i++) koy(ip, new THREE.TorusGeometry(0.047, 0.012, 6, 20).rotateX(Math.PI / 2 + 0.06), x + dx, F + 0.07 + i * 0.022, z + dz); }
    koy(pelus, new RoundedBoxGeometry(0.4, 0.05, 0.36, 3, 0.02), x - 0.08, F + 0.94, z + 0.06); koy(pelus, sil(0.2, 0.05), x + 0.12, F + 1.39, z - 0.06); koy(pelus, new THREE.TorusGeometry(0.19, 0.035, 10, 32).rotateX(Math.PI / 2), x + 0.12, F + 1.44, z - 0.06);
    koy(ip, sil(0.003, 0.24, 6), x - 0.24, F + 0.79, z + 0.2); koy(m(0xb8382c), new THREE.SphereGeometry(0.03, 16, 12), x - 0.24, F + 0.65, z + 0.2); }
  // Yatak ve oyuncaklar
  koy(minder, new THREE.TorusGeometry(0.27, 0.085, 14, 44).rotateX(Math.PI / 2), 1.9, F + 0.09, 3.4); koy(pelus, sil(0.26, 0.07, 36), 1.9, F + 0.05, 3.4);
  koy(m(0x7a8d93), new THREE.SphereGeometry(0.03, 14, 10).scale(1, 0.75, 1.7), 1.2, F + 0.024, 0.4); // oyuncak fare
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 16), m(0xd9a441, 0.6)); top.position.set(0.95, F + 0.045, 1.5); top.castShadow = true; zemin.add(top);

  // Akilli mama ve su kabi (onleri -x)
  const kap = { mama: 40, su: 90, akan: 0 }, gr = (x, z) => { const g = new THREE.Group(); g.position.set(x, F, z); g.rotation.y = -Math.PI / 2; zemin.add(g); return g; };
  const p = (g, mal, geo, x = 0, y = 0, z = 0) => { const n = new THREE.Mesh(geo, mal); n.position.set(x, y, z); n.castShadow = n.receiveShadow = true; g.add(n); return n; };
  const mk = gr(-5.24, -0.7), led = m(0x9fe0b0, 0.4, { emissive: 0x4fd07a, emissiveIntensity: 2 }), yem = m(0x7a4a28, 0.9);
  p(mk, beyaz, new RoundedBoxGeometry(0.22, 0.2, 0.2, 4, 0.03), 0, 0.1, 0); p(mk, m(0x3a4043, 0.15, { transparent: true, opacity: 0.55 }), new RoundedBoxGeometry(0.2, 0.18, 0.18, 4, 0.03), 0, 0.28, 0); p(mk, yem, new RoundedBoxGeometry(0.17, 0.1, 0.15, 3, 0.02), 0, 0.25, 0); p(mk, koyu, new RoundedBoxGeometry(0.22, 0.03, 0.2, 3, 0.012), 0, 0.38, 0); p(mk, koyu, new THREE.BoxGeometry(0.07, 0.04, 0.01), 0, 0.14, 0.1); p(mk, led, new THREE.SphereGeometry(0.006, 10, 8), 0.06, 0.14, 0.101);
  const kase = (g, z) => { p(g, krom, new THREE.LatheGeometry([[0.001, 0.012], [0.07, 0.014], [0.095, 0.05], [0.1, 0.05], [0.082, 0], [0.001, 0]].map((a) => new THREE.Vector2(...a)), 36), 0, 0, z); };
  kase(mk, 0.2); const yigin = p(mk, yem, new THREE.SphereGeometry(0.08, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0, 0.014, 0.2), taneler = Array.from({ length: 14 }, () => { const n = p(mk, yem, new THREE.SphereGeometry(0.009, 8, 6)); n.visible = false; return n; });
  const sk = gr(-5.24, -0.1), suM = m(0x8fd0e0, 0.05, { transparent: true, opacity: 0.8 }); p(sk, beyaz, new THREE.CylinderGeometry(0.11, 0.12, 0.16, 36), 0, 0.08, 0.02); p(sk, krom, new THREE.CylinderGeometry(0.012, 0.012, 0.14, 12), 0, 0.22, -0.03); p(sk, krom, new THREE.CylinderGeometry(0.01, 0.01, 0.08, 12).rotateX(Math.PI / 2), 0, 0.285, 0.0); kase(sk, 0.2); const suYuzu = p(sk, suM, new THREE.CylinderGeometry(0.085, 0.07, 0.008, 30), 0, 0.03, 0.2), akis = p(sk, suM, new THREE.CylinderGeometry(0.006, 0.008, 1, 8), 0, 0.2, 0.17); p(sk, krom, new THREE.CylinderGeometry(0.01, 0.01, 0.14, 12).rotateX(Math.PI / 2), 0, 0.285, 0.1);
  function mamaVer(gram) { kap.mama = Math.min(90, kap.mama + gram); kap.akan = 1.6; if (is !== 'uyku') { sonrakiIs = 'kMama'; bekle = Math.min(bekle, 1.2); } bildir(kap); }
  function suVer() { kap.su = 100; bildir(kap); }

  // ---------- Hurrem ----------
  const kedi = new THREE.Group(), g = new THREE.Group(); kedi.add(g); kedi.scale.setScalar(1.35); zemin.add(kedi);
  const kurk = m(0x76818d, 0.95), acik = m(0x8d97a2, 0.95), bakir = m(0xc77a1e, 0.15, { emissive: 0x7a3f08, emissiveIntensity: 0.35 }), siyah = m(0x0c0d0e, 0.1), burun = m(0x59525a, 0.5), kulakIc = m(0xa98d90, 0.9); giydir(kurk, { tip: 'toprak', m: 0.12, n: 0.7, k: 0.2 });
  const kure = (r, a = 28, b = 20) => new THREE.SphereGeometry(r, a, b), G = (ust, x, y, z) => { const n = new THREE.Group(); n.position.set(x, y, z); ust.add(n); return n; };
  { const n = [[-0.215, 0.001], [-0.205, 0.045], [-0.18, 0.08], [-0.13, 0.108], [-0.06, 0.114], [0.02, 0.108], [0.09, 0.106], [0.14, 0.1], [0.185, 0.082], [0.215, 0.05], [0.228, 0.001]].map(([y, r]) => new THREE.Vector2(r, y)); p(g, kurk, new THREE.LatheGeometry(new THREE.SplineCurve(n).getPoints(44).map((v) => new THREE.Vector2(Math.max(0.0005, v.x), v.y)), 36).rotateX(Math.PI / 2).scale(0.98, 1, 1), 0, 0.2, 0); p(g, kurk, kure(1).scale(0.078, 0.085, 0.075), 0, 0.255, 0.155); }
  const bas = G(g, 0, 0.295, 0.19); p(bas, kurk, kure(1).scale(0.092, 0.08, 0.08), 0, 0.02, 0.02); for (const s of [-1, 1]) {
    p(bas, kurk, kure(0.045), s * 0.042, -0.005, 0.045); p(bas, acik, kure(0.021), s * 0.014, -0.014, 0.093); p(bas, bakir, kure(0.0185).scale(1, 1, 0.6), s * 0.037, 0.03, 0.083); p(bas, siyah, kure(0.0105).scale(0.85, 1.1, 0.5), s * 0.037, 0.03, 0.0925);
    const k = p(bas, kurk, new THREE.ConeGeometry(0.033, 0.052, 20).scale(1, 1, 0.55), s * 0.056, 0.1, 0.005); k.rotation.z = -s * 0.38; const ki = p(bas, kulakIc, new THREE.ConeGeometry(0.02, 0.034, 16).scale(1, 1, 0.4), s * 0.056, 0.096, 0.017); ki.rotation.z = -s * 0.38;
    for (const a of [-0.12, 0.06, 0.24]) { const b = p(bas, acik, new THREE.CylinderGeometry(0.0007, 0.0007, 0.075, 4).rotateZ(Math.PI / 2), s * 0.062, -0.012 + a * 0.05, 0.094); b.rotation.z = s * a; b.castShadow = false; } }
  p(bas, burun, kure(0.0085).scale(1.2, 0.8, 0.8), 0, 0.001, 0.109); p(bas, acik, kure(0.02), 0, -0.032, 0.08);
  const kapak = [-1, 1].map((s) => { const k = p(bas, kurk, kure(0.0205).scale(1, 1, 0.62), s * 0.037, 0.03, 0.083); k.visible = false; return k; });
  const ayak = [[-0.056, 0.115], [0.056, 0.115], [-0.062, -0.12], [0.062, -0.12]].map(([x, z]) => { const a = G(g, x, 0.165, z); p(a, kurk, new THREE.CapsuleGeometry(0.031, 0.1, 6, 14), 0, -0.075, 0); p(a, acik, kure(0.034).scale(1, 0.62, 1.25), 0, -0.143, 0.012); return a; });
  const kuyruk = []; { let u = G(g, 0, 0.225, -0.19); for (let i = 0; i < 6; i++) { kuyruk.push(u); p(u, kurk, new THREE.CapsuleGeometry(0.029 - i * 0.0015, 0.042, 5, 14).rotateX(Math.PI / 2), 0, 0, -0.024); u = G(u, 0, 0, -0.046); } }

  const POZ = { kMama: [Math.PI / 2, 'ye', 9], kSu: [Math.PI / 2, 'ic', 7], kTahta: [Math.PI / 2, 'tirmala', 8], kYatak: [-2.4, 'uyku', 20], kOyun: [0.9, 'oyun', 10], kOrta: [0, 'otur', 8] };
  let yer = 'kOyun', rota = [], is = 'oyun', bekle = 9, sonrakiIs = null, w = 0, sira = 0; { const [x, z, y] = NOKTA.kOyun; kedi.position.set(x, y + F, z); }
  function sec() {
    if (sonrakiIs) { const s = sonrakiIs; sonrakiIs = null; return s; }
    const l = ['kMama', 'kSu', 'kTahta', 'kYatak', 'kOyun', 'kOrta']; for (let i = 0; i < 6; i++) { const y = l[sira++ % 6]; if (y === yer || (y === 'kMama' && kap.mama < 4)) continue; return y; } return 'kOrta';
  }
  return {
    bas, kap, mamaVer, suVer, durum: () => (rota.length ? 'yol' : is),
    guncelle(dt, z, durgun) {
      // Kaplar
      if (kap.akan > 0) { kap.akan -= dt; } led.emissiveIntensity = kap.akan > 0 ? 2 + Math.sin(z * 20) * 2 : 1.5;
      taneler.forEach((n, i) => { n.visible = kap.akan > 0; const t = (z * 2.6 + i * 0.37) % 1; n.position.set(Math.sin(i * 9) * 0.03, 0.12 - t * 0.09, 0.11 + t * 0.08 + Math.cos(i * 5) * 0.02); });
      yigin.scale.set(0.55 + kap.mama / 200, Math.max(0.01, kap.mama / 85), 0.55 + kap.mama / 200); yigin.visible = kap.mama > 1; suYuzu.position.y = 0.016 + kap.su * 0.00028; suYuzu.scale.x = suYuzu.scale.z = 0.8 + kap.su * 0.0022; akis.position.y = (0.285 + suYuzu.position.y) / 2; akis.scale.y = 0.285 - suYuzu.position.y;
      if (kap.su < 30) suVer(); // su azalinca pompa kendisi tamamlar
      if (durgun) return;
      // Yurume
      let yuruyor = false; if (!rota.length && (bekle -= dt) <= 0) { const h = sec(); rota = yolBul(yer, h); rota.shift(); bekle = POZ[h][2]; }
      if (rota.length && w < 0.08) { let kalan = dt * 0.95; yuruyor = true; while (rota.length && kalan > 0) { const [x, zz, y] = NOKTA[rota[0]], f = new THREE.Vector3(x, y + F, zz).sub(kedi.position), u = f.length(); if (u > 0.03) { let a = Math.atan2(f.x, f.z) - kedi.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); kedi.rotation.y += a * Math.min(1, dt * 8); } if (u <= kalan) { kedi.position.add(f); kalan -= u; yer = rota.shift(); } else { kedi.position.addScaledVector(f, kalan / u); kalan = 0; } } }
      const v = !rota.length && POZ[yer]; if (v) is = v[1]; w += ((v ? 1 : 0) - w) * (1 - Math.exp(-dt * 4)); if (v) { let a = v[0] - kedi.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); kedi.rotation.y += a * Math.min(1, dt * 4); }
      if (v && w > 0.8) { const o = Math.floor(kap.mama / 5) + Math.floor(kap.su / 5) * 100; if (is === 'ye') { kap.mama = Math.max(0, kap.mama - dt * 4.5); if (kap.mama < 0.5) bekle = Math.min(bekle, 0.5); } if (is === 'ic') kap.su = Math.max(0, kap.su - dt * 3.5); if (o !== Math.floor(kap.mama / 5) + Math.floor(kap.su / 5) * 100) bildir(kap); }
      // Durus
      const P = (...a) => (a.includes(is) ? w : 0), ye = P('ye', 'ic'), tir = P('tirmala'), uyu = P('uyku'), otur = P('otur', 'oyun'), oyun = P('oyun'), f = z * 9, s = yuruyor ? 1 : 0;
      g.rotation.x = ye * 0.13 - tir * 1.02 - otur * 0.5; g.position.y = tir * 0.135 + otur * 0.035 - uyu * 0.095 + uyu * 0.03 + s * Math.abs(Math.sin(f)) * 0.006 + uyu * Math.sin(z * 1.6) * 0.003; g.position.z = tir * 0.03; g.rotation.z = uyu * 0.12;
      ayak.forEach((a, i) => { const on = i < 2, q = f + (i === 0 || i === 3 ? 0 : Math.PI); a.rotation.x = s * Math.sin(q) * 0.55 + (on ? -tir * (0.75 + Math.sin(z * 9 + i * Math.PI) * 0.32) + otur * 0.5 - uyu * 1.35 - oyun * (i === 0 ? Math.max(0, Math.sin(z * 2.4)) * 1.1 : 0) : tir * 1.02 - otur * 0.95 - uyu * 1.4) - ye * 0.13; a.position.y = 0.165 - uyu * 0.06 - (on ? 0 : otur * 0.05); });
      bas.rotation.x = ye * (0.85 + Math.sin(z * 7) * 0.08) + tir * 0.75 + otur * 0.5 + uyu * 0.35; bas.position.y = 0.295 - ye * 0.1 - uyu * 0.055; bas.position.z = 0.19 + ye * 0.03; bas.rotation.y = uyu * 0.7 + otur * Math.sin(z * 0.7) * 0.4; bas.rotation.z = uyu * 0.25;
      const kapali = uyu > 0.5 || z % 4.2 < 0.13; kapak.forEach((k) => (k.visible = kapali));
      kuyruk.forEach((k, i) => { k.rotation.y = (1 - uyu) * Math.sin(z * 1.8 - i * 0.6) * 0.17 + uyu * 0.52; k.rotation.x = (i ? 0.13 : 0.55) * (1 - uyu) * (1 - otur * 0.9) * (1 - tir) - (i ? 0 : uyu * 0.25) - (i ? 0 : tir * 0.9); });
      if (oyun > 0.5) { const t = z * 2.4; top.position.x = 1.02 + Math.max(0, Math.sin(t - 0.6)) * 0.22; top.position.z = 1.5 + Math.max(0, Math.sin(t - 0.6)) * 0.12; top.rotation.z = -top.position.x * 22; }
    },
  };
}
