// Evin ici: mobilyalar, merdiven ve evde yasayan kisi.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { giydir } from './dokular.js';

const F = 0.12; // zemin kat doseme ustu

export function esyaKur({ ekle, zemin, ust, KAT, M, lamba }) {
  const U = KAT + 0.06;
  const m = (renk, o = {}) => new THREE.MeshStandardMaterial({ color: renk, roughness: 0.8, ...o });
  const E = {
    kumas: m(0xc9c2b4), kumasKoyu: m(0x5f665d), yastik: m(0x7d8f74), hardal: m(0xb98a3a), hali: m(0xd8d0c0), mese: m(0xc8a47a, { roughness: 0.6 }), ceviz: m(0x7a5639, { roughness: 0.55 }), mermer: m(0xeeece7, { roughness: 0.22 }),
    dolap: m(0xe8e6df, { roughness: 0.5 }), yesilDolap: m(0x55675a, { roughness: 0.5 }), siyah: m(0x1c1d1d, { roughness: 0.45, metalness: 0.5 }), krom: m(0xc6c9ca, { roughness: 0.22, metalness: 0.95 }), celik: m(0xa9adae, { roughness: 0.38, metalness: 0.85 }),
    seramik: m(0xf5f4f0, { roughness: 0.12 }), ekran: m(0x07090b, { roughness: 0.12, metalness: 0.2 }), deri: m(0x6b4630, { roughness: 0.5 }), yaprak: m(0x4f6d40, { roughness: 0.55 }), toprak: m(0x3c2f26), saksi: m(0xb9a48d), ayna: m(0xdfe6e8, { roughness: 0.04, metalness: 1 }),
    carsaf: m(0xf1eee6), yorgan: m(0x8d9a90), kagit: m(0xefe9dc), kitap1: m(0x7c3f33), kitap2: m(0x33475a), kitap3: m(0xc7b083), kitap4: m(0x58604a), meyve: m(0xc06a2b), su: M.havuz,
  };
  for (const [ad, o] of Object.entries({
    kumas: { tip: 'kumas', m: 0.35, n: 0.7, k: 0.35 }, kumasKoyu: { tip: 'kumas', m: 0.35, n: 0.7, k: 0.35 }, yastik: { tip: 'kumas', m: 0.3, n: 0.8, k: 0.35 }, hardal: { tip: 'kumas', m: 0.3, n: 0.8, k: 0.35 }, carsaf: { tip: 'kumas', m: 0.5, n: 0.3, k: 0.1 }, yorgan: { tip: 'kumas', m: 0.5, n: 0.5, k: 0.2 },
    hali: { tip: 'toprak', m: 0.4, n: 1, k: 0.3 }, mese: { tip: 'ahsap', m: 1.3, n: 0.15, renk2: 0x97714d }, ceviz: { tip: 'ahsap', m: 1.3, n: 0.15, renk2: 0x452d1d }, mermer: { tip: 'mermer', m: 1.6, n: 0, renk2: 0x9c9a95, yan: 0.12 }, celik: { tip: 'metal', m: 0.8, n: 0.08, k: 0.1 }, deri: { tip: 'siva', m: 0.3, n: 0.4, k: 0.2 },
  })) giydir(E[ad], o);

  // Yerel eksende kurulan esya: on yuzu +z, sonra dondurulup yerine konur
  const kur = (g, X, Y, Z, ry = 0) => {
    const koy = (mal, geo) => ekle(g, mal, geo.rotateY(ry).translate(X, Y, Z));
    return {
      kutu: (mal, w, h, d, x, y, z, r = 0.015, rx = 0, rz = 0) => koy(mal, new RoundedBoxGeometry(w, h, d, r > 0.03 ? 4 : 2, Math.min(r, w / 2.02, h / 2.02, d / 2.02)).rotateX(rx).rotateZ(rz).translate(x, y + h / 2, z)),
      sil: (mal, r1, r2, h, x, y, z, n = 28, rx = 0, rz = 0) => koy(mal, new THREE.CylinderGeometry(r1, r2, h, n).rotateX(rx).rotateZ(rz).translate(x, y + h / 2, z)),
      top: (mal, r, x, y, z, sx = 1, sy = 1, sz = 1, ryy = 0) => koy(mal, new THREE.SphereGeometry(r, 20, 14).scale(sx, sy, sz).rotateY(ryy).translate(x, y, z)),
      geo: koy,
    };
  };

  function kanepe(g, X, Y, Z, ry, w, n, mal, yastiklar = true) {
    const o = kur(g, X, Y, Z, ry), ic = w - 0.36;
    for (const x of [-w / 2 + 0.12, w / 2 - 0.12]) for (const z of [-0.36, 0.36]) o.sil(E.ceviz, 0.022, 0.016, 0.14, x, 0, z, 12);
    o.kutu(mal, w, 0.2, 0.92, 0, 0.13, 0, 0.05);
    for (let i = 0; i < n; i++) { const x = -ic / 2 + (ic / n) * (i + 0.5); o.kutu(mal, ic / n - 0.015, 0.2, 0.7, x, 0.32, 0.1, 0.07); o.kutu(mal, ic / n - 0.03, 0.48, 0.22, x, 0.46, -0.24, 0.09, -0.16); }
    o.kutu(mal, w, 0.52, 0.16, 0, 0.3, -0.4, 0.06); for (const s of [-1, 1]) o.kutu(mal, 0.17, 0.46, 0.92, s * (w / 2 - 0.085), 0.18, 0, 0.07);
    if (yastiklar) { o.kutu(E.yastik, 0.44, 0.44, 0.15, -ic / 2 + 0.24, 0.5, -0.06, 0.07, -0.3, 0.12); o.kutu(E.hardal, 0.4, 0.4, 0.14, ic / 2 - 0.24, 0.5, -0.05, 0.065, -0.3, -0.15); }
  }
  function bitki(g, X, Y, Z, b = 1) {
    const o = kur(g, X, Y, Z); o.sil(E.saksi, 0.2 * b, 0.15 * b, 0.36 * b, 0, 0, 0); o.sil(E.toprak, 0.18 * b, 0.18 * b, 0.02, 0, 0.35 * b, 0);
    for (let i = 0; i < 16; i++) { const t = i * 2.4, u = (0.5 + (i % 5) * 0.16) * b, eg = 0.25 + (i % 4) * 0.2, p = new THREE.SphereGeometry(1, 10, 8).scale(0.075 * b, u / 2, 0.012).translate(0, u / 2, 0).rotateX(eg).rotateY(t).translate(0, 0.36 * b, 0); o.geo(E.yaprak, p); }
  }
  function kitaplar(o, x0, x1, y, z) { let x = x0, i = Math.round(x0 * 7 + y * 13) & 7; while (x < x1 - 0.05) { const w = 0.024 + ((i * 7) % 4) * 0.008, h = 0.2 + ((i * 5) % 5) * 0.018; o.kutu([E.kitap1, E.kagit, E.kitap2, E.kitap3, E.kitap4][(i * 3) % 5], w, h, 0.16, x + w / 2, y, z, 0.004); x += w + 0.003; i++; if (i % 11 === 0) x += 0.14; } }
  function tablo(g, X, Y, Z, ry, w, h, mal) { const o = kur(g, X, Y, Z, ry); o.kutu(E.siyah, w, h, 0.03, 0, 0, 0, 0.006); o.kutu(E.kagit, w - 0.05, h - 0.05, 0.012, 0, 0.025, 0.014, 0.002); o.kutu(mal, w * 0.45, h * 0.4, 0.006, -w * 0.08, h * 0.32, 0.021, 0.002); o.sil(E.hardal, h * 0.11, h * 0.11, 0.004, w * 0.16, h * 0.5, 0.022, 28, Math.PI / 2); }

  // ---------- Merdiven: mese basamak, beyaz rihtlar, siyah korkuluk ----------
  const BAS = Array.from({ length: 12 }, (_, i) => ({ x: -1.15 - i * 0.29, y: ((i + 1) * KAT) / 12 }));
  { const o = kur(zemin, 0, 0, 0);
    for (const b of BAS) { o.kutu(E.dolap, 0.298, b.y - 0.045, 1, b.x, 0, -4.38, 0.001); o.kutu(E.mese, 0.335, 0.045, 1.03, b.x + 0.022, b.y - 0.045, -4.38, 0.012); }
    const eg = Math.atan2(BAS[11].y - BAS[0].y, BAS[0].x - BAS[11].x), boy = Math.hypot(BAS[11].y - BAS[0].y, BAS[0].x - BAS[11].x) + 0.25;
    BAS.forEach((b, i) => { if (i % 2 === 0 || i === 11) o.sil(E.siyah, 0.011, 0.011, 0.9, b.x, b.y, -3.9, 10); });
    o.kutu(E.ceviz, boy, 0.045, 0.06, (BAS[0].x + BAS[11].x) / 2, (BAS[0].y + BAS[11].y) / 2 + 0.88, -3.9, 0.02, 0, -eg);
    const k = kur(ust, 0, U, 0); for (let i = 0; i <= 6; i++) k.sil(E.siyah, 0.011, 0.011, 0.95, -3.85 + i * 0.6, 0, -3.83, 10); k.kutu(E.ceviz, 3.65, 0.045, 0.06, -2.05, 0.95, -3.83, 0.02); }

  // ---------- Salon ----------
  kanepe(zemin, -4.32, F, 1.35, Math.PI / 2, 2.9, 3, E.kumas); kanepe(zemin, -2.5, F, 3.2, Math.PI, 0.98, 1, E.kumasKoyu, false);
  { const o = kur(zemin, -2.55, F, 1.35); o.kutu(E.hali, 3.1, 0.025, 2.9, 0.1, 0, -0.1, 0.01); o.sil(E.ceviz, 0.52, 0.5, 0.035, 0, 0.36, 0, 48); o.sil(E.mermer, 0.32, 0.32, 0.03, 0.5, 0.46, 0.38, 40); for (let i = 0; i < 3; i++) { const t = i * 2.09; o.sil(E.siyah, 0.014, 0.014, 0.36, Math.cos(t) * 0.38, 0, Math.sin(t) * 0.38, 10); } o.sil(E.siyah, 0.014, 0.014, 0.46, 0.5, 0, 0.38, 10); o.sil(E.siyah, 0.17, 0.17, 0.012, 0.5, 0.02, 0.38);
    o.kutu(E.kitap2, 0.24, 0.025, 0.17, -0.12, 0.396, 0.1, 0.004); o.kutu(E.kitap3, 0.2, 0.022, 0.15, -0.11, 0.422, 0.11, 0.004); o.sil(E.seramik, 0.045, 0.035, 0.08, 0.2, 0.396, -0.15); o.top(E.saksi, 0.07, 0.5, 0.56, 0.38, 1, 1.2, 1); }
  { const o = kur(zemin, 4.66, F, 1.35, -Math.PI / 2); o.kutu(E.mese, 2.6, 0.4, 0.4, 0, 0.12, 0, 0.01); for (let i = 0; i < 4; i++) o.kutu(E.mese, 0.62, 0.35, 0.02, -0.96 + i * 0.64, 0.145, 0.205, 0.004); o.kutu(E.siyah, 2.4, 0.12, 0.3, 0, 0, -0.03); o.kutu(E.siyah, 1.86, 1.07, 0.035, 0, 0.72, -0.15, 0.008); o.kutu(E.ekran, 1.82, 1.03, 0.01, 0, 0.74, -0.13, 0.002); o.kutu(E.siyah, 0.95, 0.06, 0.09, 0, 0.53, 0.02, 0.02); o.top(E.seramik, 0.08, -1.05, 0.66, 0.02, 1, 1.7, 1); }
  { const o = kur(zemin, -4.45, F, -0.75); o.sil(E.siyah, 0.15, 0.15, 0.02, 0, 0, 0); o.sil(E.siyah, 0.011, 0.011, 1.45, 0, 0.02, 0, 10); o.sil(lamba('salon'), 0.13, 0.2, 0.26, 0, 1.42, 0); }
  bitki(zemin, 4.4, F, 3.4, 1.25); bitki(zemin, -4.4, F, 3.5, 1); tablo(zemin, -2.7, 1.35, -1.41, 0, 1.1, 0.8, E.yastik); tablo(zemin, 2.8, 1.35, -1.41, 0, 0.75, 1, E.kitap1);
  { const o = kur(zemin, 2.7, F, 0.9); // yemek masasi
    o.kutu(E.mese, 0.95, 0.04, 1.9, 0, 0.71, 1, 0.015); for (const x of [-0.38, 0.38]) for (const z of [0.18, 1.82]) o.kutu(E.siyah, 0.04, 0.71, 0.04, x, 0, z, 0.006);
    for (const s of [-1, 1]) for (const z of [0.55, 1.45]) { o.kutu(E.kumasKoyu, 0.44, 0.06, 0.44, s * 0.6, 0.43, z, 0.025); o.kutu(E.kumasKoyu, 0.05, 0.36, 0.42, s * 0.82, 0.52, z, 0.022); for (const a of [-0.18, 0.18]) for (const b of [-0.18, 0.18]) o.sil(E.ceviz, 0.014, 0.011, 0.43, s * 0.6 + a, 0, z + b, 10); }
    o.sil(E.seramik, 0.16, 0.08, 0.08, 0, 0.75, 1); for (let i = 0; i < 4; i++) o.top(E.meyve, 0.045, Math.cos(i * 1.6) * 0.06, 0.84, 1 + Math.sin(i * 1.6) * 0.06); }

  // ---------- Mutfak ----------
  { const o = kur(zemin, -9.58, F, 0.6, Math.PI / 2); // tezgah: ondeki yuz +x'e bakar
    o.kutu(E.siyah, 5, 0.1, 0.52, 0, 0, -0.03); o.kutu(E.yesilDolap, 5, 0.76, 0.58, 0, 0.1, -0.02, 0.004); for (let i = 0; i < 8; i++) { o.kutu(E.yesilDolap, 0.61, 0.73, 0.02, -2.19 + i * 0.625, 0.115, 0.28, 0.004); o.kutu(E.krom, 0.16, 0.012, 0.022, -2.19 + i * 0.625, 0.76, 0.3, 0.005); }
    o.kutu(E.mermer, 5.04, 0.035, 0.63, 0, 0.86, 0, 0.006); o.kutu(E.celik, 0.62, 0.012, 0.4, 0.4, 0.89, 0.02, 0.005); o.kutu(E.siyah, 0.56, 0.008, 0.34, 0.4, 0.899, 0.02, 0.003); o.sil(E.krom, 0.014, 0.014, 0.3, 0.4, 0.89, -0.23, 12); o.geo(E.krom, new THREE.TorusGeometry(0.085, 0.012, 10, 20, Math.PI).rotateY(Math.PI / 2).translate(0.4, 1.19, -0.145));
    o.kutu(E.ekran, 0.6, 0.008, 0.5, -1.4, 0.895, 0, 0.004); for (const [x, z, r] of [[-1.55, -0.1, 0.1], [-1.25, -0.1, 0.075], [-1.55, 0.13, 0.075], [-1.25, 0.13, 0.1]]) o.geo(E.celik, new THREE.TorusGeometry(r, 0.0025, 6, 32).rotateX(Math.PI / 2).translate(x, 0.905, z));
    o.sil(E.celik, 0.1, 0.1, 0.13, -1.55, 0.905, -0.1); o.sil(E.siyah, 0.02, 0.02, 0.03, -1.55, 1.035, -0.1, 12); o.kutu(E.mese, 0.3, 0.02, 0.2, 1.4, 0.895, 0.05, 0.008); for (let i = 0; i < 3; i++) o.sil(E.seramik, 0.045, 0.045, 0.14 - i * 0.02, 1.9 + i * 0.12, 0.895, -0.15); }
  { const o = kur(zemin, -9.5, F, -2.95, Math.PI / 2); o.kutu(E.celik, 0.92, 0.77, 0.68, 0, 0.02, 0, 0.012); o.kutu(E.celik, 0.92, 1.24, 0.04, 0, 0.78, -0.32, 0.006); o.kutu(E.celik, 0.92, 0.04, 0.68, 0, 1.98, 0, 0.006); for (const s of [-1, 1]) o.kutu(E.celik, 0.04, 1.24, 0.68, s * 0.44, 0.78, 0, 0.006);
    o.kutu(E.seramik, 0.84, 1.2, 0.02, 0, 0.79, -0.29, 0.002); for (const y of [0.79, 1.1, 1.4, 1.7]) o.kutu(E.seramik, 0.84, 0.016, 0.52, 0, y, -0.03, 0.004);
    for (let i = 0; i < 4; i++) { o.sil([E.meyve, E.yaprak, E.kagit, E.hardal][i], 0.05, 0.05, 0.2, -0.3 + i * 0.19, 1.116, -0.05); o.top([E.meyve, E.yaprak][i % 2], 0.055, -0.28 + i * 0.18, 0.862, 0.02); } o.kutu(E.kagit, 0.26, 0.1, 0.2, -0.2, 1.416, 0, 0.02); o.kutu(E.hardal, 0.2, 0.07, 0.18, 0.15, 1.416, 0, 0.02); o.sil(E.carsaf, 0.045, 0.045, 0.2, 0.32, 1.416, 0); o.kutu(E.kitap1, 0.3, 0.12, 0.24, 0.1, 1.716, -0.02, 0.02); o.kutu(E.celik, 0.9, 0.72, 0.03, 0, 0.05, 0.35, 0.01); o.kutu(E.krom, 0.6, 0.018, 0.025, 0, 0.68, 0.385, 0.008); }
  { const o = kur(zemin, -7.15, F, 2.2, Math.PI / 2); o.kutu(E.mese, 2.3, 0.86, 0.8, 0, 0, -0.08, 0.008); o.kutu(E.mermer, 2.55, 0.045, 1.08, 0, 0.86, 0.04, 0.008); o.sil(E.saksi, 0.17, 0.09, 0.08, -0.5, 0.905, 0); for (let i = 0; i < 5; i++) o.top(E.meyve, 0.05, -0.5 + Math.cos(i * 1.3) * 0.08, 0.99, Math.sin(i * 1.3) * 0.08);
    for (const x of [-0.8, 0, 0.8]) { o.sil(E.deri, 0.19, 0.18, 0.07, x, 0.62, 0.85); for (let i = 0; i < 4; i++) { const t = i * 1.571 + 0.785; o.sil(E.siyah, 0.012, 0.012, 0.63, x + Math.cos(t) * 0.15, 0, 0.85 + Math.sin(t) * 0.15, 8); } o.geo(E.siyah, new THREE.TorusGeometry(0.15, 0.009, 8, 28).rotateX(Math.PI / 2).translate(x, 0.24, 0.85)); }
    o.sil(E.siyah, 0.06, 0.06, 0.015, 0.85, 0.905, 0); o.sil(E.siyah, 0.008, 0.008, 0.26, 0.85, 0.91, 0, 8); o.sil(lamba('mutfak'), 0.05, 0.1, 0.13, 0.85, 1.14, 0); }
  bitki(zemin, -5.5, F, 4, 0.9);

  // ---------- Calisma odasi ----------
  { const o = kur(zemin, 9.35, F, 1.4, -Math.PI / 2); o.kutu(E.ceviz, 2, 0.04, 0.78, 0, 0.7, 0.02, 0.012); for (const x of [-0.92, 0.92]) { o.kutu(E.siyah, 0.04, 0.7, 0.04, x, 0, -0.3, 0.005); o.kutu(E.siyah, 0.04, 0.7, 0.04, x, 0, 0.32, 0.005); } o.kutu(E.dolap, 0.42, 0.52, 0.6, 0.62, 0.16, 0, 0.01);
    o.kutu(E.siyah, 0.82, 0.48, 0.03, 0, 0.93, -0.2, 0.01); o.kutu(E.ekran, 0.79, 0.45, 0.008, 0, 0.945, -0.183, 0.002); o.kutu(E.celik, 0.05, 0.22, 0.03, 0, 0.74, -0.23); o.kutu(E.celik, 0.26, 0.012, 0.18, 0, 0.74, -0.2); o.kutu(E.dolap, 0.44, 0.015, 0.14, 0, 0.74, 0.17, 0.006); o.kutu(E.dolap, 0.06, 0.02, 0.1, 0.33, 0.74, 0.17, 0.009); o.sil(E.seramik, 0.04, 0.035, 0.09, -0.4, 0.74, 0.12);
    o.sil(E.siyah, 0.08, 0.08, 0.015, -0.75, 0.74, -0.1); o.sil(E.siyah, 0.009, 0.009, 0.4, -0.75, 0.75, -0.1, 8); o.sil(lamba('calisma'), 0.06, 0.11, 0.13, -0.75, 1.12, -0.1); }
  { const o = kur(zemin, 8.35, F, 1.4, Math.PI / 2); for (let i = 0; i < 5; i++) { const t = i * 1.257; o.kutu(E.siyah, 0.28, 0.025, 0.04, Math.cos(t) * 0.14, 0.05, 0, 0.01); o.sil(E.siyah, 0.028, 0.028, 0.05, Math.cos(t) * 0.27, 0, Math.sin(t) * 0.27, 12); } o.sil(E.krom, 0.025, 0.025, 0.36, 0, 0.06, 0, 14); o.kutu(E.deri, 0.5, 0.09, 0.5, 0, 0.41, 0, 0.04); o.kutu(E.deri, 0.46, 0.6, 0.08, 0, 0.54, -0.25, 0.038, -0.12); for (const s of [-1, 1]) o.kutu(E.siyah, 0.05, 0.03, 0.3, s * 0.29, 0.64, 0.02, 0.014); }
  { const o = kur(zemin, 7.6, F, -3.7); o.kutu(E.mese, 2.8, 0.03, 0.32, 0, 2.02, 0); o.kutu(E.dolap, 2.8, 2.05, 0.02, 0, 0, -0.15, 0.002); for (const x of [-1.39, -0.46, 0.46, 1.39]) o.kutu(E.mese, 0.03, 2.05, 0.32, x, 0, 0, 0.004); for (let i = 0; i < 5; i++) { o.kutu(E.mese, 2.78, 0.028, 0.32, 0, 0.05 + i * 0.4, 0, 0.004); if (i) for (const x of [-1.35, -0.42, 0.5]) kitaplar(o, x, x + 0.35 + ((i * 3 + x * 7) % 3) * 0.14, 0.078 + i * 0.4, 0.02); } }
  kanepe(zemin, 6, F, 3.6, Math.PI * 0.8, 0.95, 1, E.yastik, false); bitki(zemin, 9.3, F, 3.9, 1.1); kur(zemin, 7.4, F, 1.5).kutu(E.hali, 2.6, 0.02, 2.8, 0, 0, 0, 0.008); tablo(zemin, 5.12, 1.3, 1.2, Math.PI / 2, 1, 0.75, E.kitap2);

  // ---------- Antre ----------
  { const o = kur(zemin, 4.2, 1.35, -4.72); o.kutu(E.dolap, 0.44, 0.74, 0.33, 0, 0, 0, 0.03); o.kutu(E.ekran, 0.16, 0.06, 0.01, 0, 0.13, 0.165, 0.004); for (const x of [-0.12, -0.04, 0.04, 0.12]) o.sil(E.krom, 0.01, 0.01, 0.6, x, -0.6, -0.08, 10); o.sil(E.celik, 0.05, 0.05, 1, 0, 0.74, 0, 18); }
  { const o = kur(zemin, 2.55, F, -4.62); o.kutu(E.mese, 1.5, 0.05, 0.4, 0, 0.42, 0, 0.012); o.kutu(E.kumasKoyu, 1.44, 0.06, 0.37, 0, 0.47, 0, 0.028); for (const x of [-0.68, 0.68]) o.kutu(E.siyah, 0.04, 0.42, 0.34, x, 0, 0, 0.006); o.kutu(E.deri, 0.1, 0.09, 0.27, -0.3, 0, 0, 0.04); o.kutu(E.deri, 0.1, 0.09, 0.27, -0.17, 0, 0, 0.04); }
  { const o = kur(zemin, 4.86, F, -1.95, -Math.PI / 2); o.kutu(E.siyah, 0.6, 1.7, 0.03, 0, 0.15, 0, 0.01); o.kutu(E.ayna, 0.56, 1.66, 0.01, 0, 0.17, 0.014, 0.002); } kur(zemin, 0, F, -4.3).kutu(E.kumasKoyu, 1.2, 0.02, 0.7, 0, 0, 0, 0.008);
  { const o = kur(zemin, -4.6, F, -1.8); o.sil(E.siyah, 0.12, 0.12, 0.015, 0, 0, 0); o.sil(E.siyah, 0.01, 0.01, 1.4, 0, 0.01, 0, 8); o.top(lamba('antre'), 0.11, 0, 1.47, 0); }

  // ---------- Yatak odasi ----------
  { const o = kur(ust, -3.75, U, 0.9, Math.PI / 2); o.kutu(E.ceviz, 1.9, 0.22, 2.12, 0, 0.08, 0, 0.02); o.kutu(E.carsaf, 1.8, 0.24, 2.02, 0, 0.29, 0, 0.09); o.kutu(E.yorgan, 1.94, 0.12, 1.32, 0, 0.47, 0.38, 0.055); o.kutu(E.yorgan, 0.07, 0.3, 1.3, 0.94, 0.27, 0.38, 0.03); o.kutu(E.yorgan, 0.07, 0.3, 1.3, -0.94, 0.27, 0.38, 0.03); o.kutu(E.carsaf, 1.92, 0.05, 0.28, 0, 0.57, -0.2, 0.024);
    for (const s of [-1, 1]) { o.kutu(E.carsaf, 0.68, 0.17, 0.42, s * 0.44, 0.52, -0.7, 0.08, -0.25); o.kutu(E.yastik, 0.44, 0.15, 0.3, s * 0.42, 0.62, -0.5, 0.07, -0.55); } for (let i = 0; i < 4; i++) o.kutu(E.kumas, 0.49, 0.82, 0.09, -0.75 + i * 0.5, 0.3, -1.04, 0.035);
    for (const s of [-1, 1]) { o.kutu(E.ceviz, 0.46, 0.36, 0.38, s * 1.26, 0.12, -0.86, 0.015); o.kutu(E.krom, 0.1, 0.012, 0.02, s * 1.26, 0.3, -0.665, 0.004); o.sil(E.seramik, 0.055, 0.075, 0.18, s * 1.26, 0.48, -0.88); o.sil(lamba('yatak'), 0.09, 0.14, 0.18, s * 1.26, 0.68, -0.88); } }
  { const o = kur(ust, 0.62, U, 0.9, -Math.PI / 2); o.kutu(E.dolap, 3, 2.25, 0.56, 0, 0, 0, 0.008); for (let i = 0; i < 6; i++) { o.kutu(E.dolap, 0.488, 2.17, 0.02, -1.25 + i * 0.5, 0.05, 0.285, 0.004); o.sil(E.siyah, 0.008, 0.008, 0.4, -1.25 + i * 0.5 + (i % 2 ? -0.2 : 0.2), 0.95, 0.31, 8); } }
  kur(ust, -2.6, U, 0.9).kutu(E.hali, 2.6, 0.02, 3, 0, 0, 0, 0.008); bitki(ust, -4.4, U, 3.4, 1); tablo(ust, -3.7, U + 1.2, -2.41, 0, 0.9, 0.7, E.hardal);
  // ---------- Banyo ----------
  { kur(ust, 3, U, 0.75).kutu(M.seramik, 3.84, 0.015, 6.4, 0, 0, 0, 0.002);
    const o = kur(ust, 4.2, U, 2.6, -Math.PI / 2); const dis = new THREE.CylinderGeometry(0.5, 0.42, 0.56, 48, 1, true).scale(1.75, 1, 0.82).translate(0, 0.3, 0), ic = new THREE.CylinderGeometry(0.46, 0.36, 0.44, 48, 1, true).scale(-1.75, 1, 0.82).translate(0, 0.36, 0); o.geo(E.seramik, dis); o.geo(E.seramik, ic); o.geo(E.seramik, new THREE.TorusGeometry(0.48, 0.022, 12, 56).rotateX(Math.PI / 2).scale(1.75, 1, 0.82).translate(0, 0.58, 0)); o.geo(E.su, new THREE.CylinderGeometry(0.44, 0.44, 0.01, 48).scale(1.75, 1, 0.82).translate(0, 0.46, 0)); o.sil(E.krom, 0.016, 0.016, 0.85, 0.7, 0, -0.5, 12); o.kutu(E.krom, 0.03, 0.03, 0.2, 0.7, 0.84, -0.41, 0.01);
    const v = kur(ust, 4.6, U, -1.1, -Math.PI / 2); v.kutu(E.mese, 1.4, 0.46, 0.48, 0, 0.34, 0, 0.01); v.kutu(E.mermer, 1.44, 0.035, 0.5, 0, 0.8, 0, 0.006); v.sil(E.seramik, 0.2, 0.15, 0.12, 0, 0.835, 0.02, 40); v.sil(E.krom, 0.013, 0.013, 0.24, 0, 0.835, -0.2, 12); v.kutu(E.krom, 0.02, 0.02, 0.14, 0, 1.06, -0.14, 0.008); v.sil(E.siyah, 0.42, 0.42, 0.025, 0, 1.2, -0.24, 56, Math.PI / 2); v.sil(E.ayna, 0.4, 0.4, 0.01, 0, 1.22, -0.222, 56, Math.PI / 2); v.kutu(lamba('banyo'), 0.05, 0.4, 0.05, 0.56, 1.42, -0.22, 0.02); v.kutu(lamba('banyo'), 0.05, 0.4, 0.05, -0.56, 1.42, -0.22, 0.02);
    const t = kur(ust, 1.45, U, 1.2, Math.PI / 2); t.kutu(E.seramik, 0.36, 0.38, 0.16, 0, 0.42, -0.24, 0.03); t.top(E.seramik, 0.2, 0, 0.3, 0.05, 0.95, 0.7, 1.3); t.kutu(E.seramik, 0.24, 0.3, 0.34, 0, 0, 0, 0.06); t.sil(E.seramik, 0.19, 0.19, 0.03, 0, 0.42, 0.06, 36); kur(ust, 2.9, U + 0.01, 2.5).kutu(E.carsaf, 0.7, 0.025, 1.1, 0, 0, 0, 0.012); }
  bitki(ust, 1.6, U, 3.4, 0.8);
  { const o = kur(ust, 4.3, U, -4.5); o.kutu(E.mese, 1, 0.75, 0.34, 0, 0, 0, 0.01); o.sil(E.seramik, 0.06, 0.09, 0.2, 0.2, 0.75, 0); o.sil(lamba('hol'), 0.09, 0.14, 0.18, 0.2, 0.95, 0); }

  return { BAS };
}

// ---------- Basamak alti aydinlatma: her basamagin kendi seridi ve isik huzmesi ----------
export function basamakIsigi(ust, BAS) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#fff'); g.addColorStop(0.25, '#777'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 4, 64);
  const n = BAS.length, h = BAS[0].y, serit = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.012, 0.96), new THREE.MeshBasicMaterial(), n);
  const huzmeM = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
  const riht = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.98, h - 0.05).rotateY(Math.PI / 2), huzmeM, n), taban = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.98, 0.27).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2), huzmeM, n), mt = new THREE.Matrix4(), renk = new THREE.Color();
  BAS.forEach((b, i) => { serit.setMatrixAt(i, mt.makeTranslation(b.x + 0.165, b.y - 0.052, -4.38)); riht.setMatrixAt(i, mt.makeTranslation(b.x + 0.153, b.y - 0.05 - (h - 0.05) / 2, -4.38)); taban.setMatrixAt(i, mt.makeTranslation(b.x + 0.28, b.y - h + (i ? 0.004 : 0.128), -4.38)); });
  for (const o of [serit, riht, taban]) { o.frustumCulled = false; for (let i = 0; i < n; i++) o.setColorAt(i, renk.setScalar(0)); ust.add(o); }
  const isik = new THREE.PointLight(0xffb566, 0, 4, 1.6); ust.add(isik);
  const guc = new Float32Array(n);
  return (dt, p, acik) => { // p: insanin yeri
    const uzerinde = p.z < -3.8 && p.x < 0.2 && p.y < BAS[n - 1].y + 0.05; let top = 0;
    for (let i = 0; i < n; i++) {
      const hed = acik && uzerinde && Math.abs(BAS[i].x - p.x) < 0.95 ? 1 : 0; guc[i] += (hed - guc[i]) * (1 - Math.exp(-dt * (hed ? 14 : 1.3))); top = Math.max(top, guc[i]);
      serit.setColorAt(i, renk.setRGB(4.5, 2.9, 1.5).multiplyScalar(guc[i]).addScalar(0.02)); riht.setColorAt(i, renk.setRGB(2.4, 1.45, 0.66).multiplyScalar(guc[i])); taban.setColorAt(i, renk.setRGB(2, 1.2, 0.55).multiplyScalar(guc[i]));
    }
    for (const o of [serit, riht, taban]) o.instanceColor.needsUpdate = true;
    if (uzerinde) isik.position.set(p.x + 0.25, p.y + 0.15, -4.1); isik.intensity = top * 2.4;
  };
}

// ---------- Evde yasayan kisi: eklemli, yurur, oturur, uzanir ----------
export function insanKur(sahne) {
  const insan = new THREE.Group(), govde = new THREE.Group(); insan.add(govde); sahne.add(insan);
  const m = (c, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), ten = m(0xc99474, 0.55), sac = m(0x2b1f18, 0.6), kazak = m(0xc39a45, 0.95), pantolon = m(0x34405a, 0.9), ayak = m(0xe9e6df, 0.6), goz = m(0x1a1411, 0.2);
  giydir(kazak, { tip: 'kumas', m: 0.09, n: 0.9, k: 0.35 }); giydir(pantolon, { tip: 'kumas', m: 0.12, n: 0.4, k: 0.25 });
  const p = (ust, mal, geo, x = 0, y = 0, z = 0) => { const n = new THREE.Mesh(geo, mal); n.position.set(x, y, z); n.castShadow = n.receiveShadow = true; ust.add(n); return n; };
  const gr = (ust, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); ust.add(g); return g; };
  const profil = (n) => new THREE.LatheGeometry(n.map(([r, y]) => new THREE.Vector2(r, y)), 28);
  p(govde, kazak, profil([[0.001, 0.86], [0.15, 0.87], [0.165, 0.95], [0.155, 1.06], [0.175, 1.22], [0.19, 1.34], [0.165, 1.42], [0.09, 1.47], [0.062, 1.49], [0.06, 1.51]]).scale(1.08, 1, 0.72)); p(govde, pantolon, profil([[0.001, 0.8], [0.13, 0.8], [0.162, 0.86], [0.155, 0.95]]).scale(1.08, 1, 0.76));
  p(govde, ten, new THREE.CylinderGeometry(0.048, 0.055, 0.12, 18), 0, 1.53, 0);
  const bas = gr(govde, 0, 1.57, 0.01); p(bas, ten, new THREE.SphereGeometry(0.1, 28, 22).scale(0.88, 1.18, 1), 0, 0.1, 0); p(bas, sac, new THREE.SphereGeometry(0.106, 28, 18, 0, 6.3, 0, 1.55).scale(0.92, 1.18, 1.03), 0, 0.115, -0.012).rotation.x = -0.42; p(bas, sac, new THREE.SphereGeometry(0.1, 20, 14).scale(0.88, 0.95, 0.7), 0, 0.1, -0.035);
  p(bas, ten, new THREE.SphereGeometry(0.016, 12, 10).scale(0.8, 1.4, 1.1), 0, 0.085, 0.098); for (const s of [-1, 1]) { p(bas, ten, new THREE.SphereGeometry(0.02, 12, 10).scale(0.5, 1.2, 0.9), s * 0.088, 0.09, 0); p(bas, goz, new THREE.SphereGeometry(0.0085, 10, 8), s * 0.032, 0.112, 0.09); p(bas, sac, new THREE.BoxGeometry(0.03, 0.005, 0.008), s * 0.033, 0.133, 0.093); }
  const uzuv = (x, y, r1, r2, l1, l2, ust1, alt1) => { const a = gr(govde, x, y, 0); p(a, ust1, new THREE.CapsuleGeometry(1, 1, 6, 16).scale(r1, l1 / 3 + 0.02, r1), 0, -l1 / 2, 0); const b = gr(a, 0, -l1, 0); p(b, alt1, new THREE.CapsuleGeometry(1, 1, 6, 16).scale(r2, l2 / 3 + 0.02, r2), 0, -l2 / 2, 0); return { a, b }; };
  const bacak = [-1, 1].map((s) => { const u = uzuv(s * 0.085, 0.87, 0.078, 0.056, 0.41, 0.4, pantolon, pantolon); p(u.b, ayak, new THREE.CapsuleGeometry(0.042, 0.15, 6, 14).rotateX(Math.PI / 2).scale(1, 0.85, 1), 0, -0.415, 0.055); return u; });
  const kol = [-1, 1].map((s) => { const u = uzuv(s * 0.215, 1.385, 0.05, 0.04, 0.27, 0.25, kazak, kazak); u.a.rotation.z = s * 0.09; p(u.b, ten, new THREE.SphereGeometry(0.038, 14, 12).scale(0.7, 1.3, 1), 0, -0.29, 0); return u; });

  // Eline aldiklari: sag elde sigara ya da elma
  const sigara = gr(kol[0].b, 0.012, -0.335, 0.02); p(sigara, m(0xf4f1ea), new THREE.CylinderGeometry(0.0055, 0.0055, 0.08, 10).rotateX(Math.PI / 2), 0, 0, 0.03); const korM = new THREE.MeshStandardMaterial({ color: 0x401208, emissive: 0xff5a1c, emissiveIntensity: 2 }), kor = p(sigara, korM, new THREE.SphereGeometry(0.0075, 10, 8), 0, 0, 0.071), alev = p(sigara, new THREE.MeshBasicMaterial({ color: 0xffc35a }), new THREE.SphereGeometry(0.012, 10, 8).scale(1, 2, 1), 0, 0.012, 0.085);
  const elma = p(kol[0].b, m(0xb8382c, 0.35), new THREE.SphereGeometry(0.042, 18, 14), 0.02, -0.335, 0.035); sigara.visible = elma.visible = false;
  const dc = document.createElement('canvas'); dc.width = dc.height = 64; { const c = dc.getContext('2d'), g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, '#fff9'); g.addColorStop(1, '#fff0'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }
  const dt0 = new THREE.CanvasTexture(dc), duman = Array.from({ length: 22 }, () => { const n = new THREE.Sprite(new THREE.SpriteMaterial({ map: dt0, color: 0xdfe3e4, transparent: true, opacity: 0, depthWrite: false })); n.visible = false; sahne.add(n); return { n, o: 9, v: new THREE.Vector3(), guc: 0 }; });
  let siraDuman = 0, sayac = 0; const uc = new THREE.Vector3();
  const tuttur = (kaynak, ileri, guc) => { const s = duman[siraDuman = (siraDuman + 1) % duman.length]; kaynak.getWorldPosition(s.n.position); s.v.set(Math.sin(insan.rotation.y) * ileri + 0.04, 0.16 + Math.random() * 0.06, Math.cos(insan.rotation.y) * ileri); s.o = 0; s.guc = guc; s.n.visible = true; };

  // Vardigi yerde ne yapar: yer [x, z], y: kalcanin inecegi yukseklik farki, aci: baktigi yon
  const SAG = Math.PI / 2, POZ = {
    salon: { yer: [-4.2, 1.35], y: -0.28, aci: SAG, tip: 'otur' }, calisma: { yer: [8.35, 1.4], y: -0.31, aci: SAG, tip: 'otur', yaz: 1 }, yatak: { yer: [-2.98, 1.3], y: 0.72, aci: SAG, tip: 'yat' },
    dolap: { yer: [-8.45, -2.85], y: 0, aci: -SAG, tip: 'ye' }, kiyi: { yer: [15, 30.7], y: 0, aci: 0, tip: 'sigara' }, sezlong: { yer: [13.35, 8.1], y: 0.54, aci: -SAG, tip: 'yat', gunes: 1 }, havuz: { yer: [4.7, 9.4], y: 0.1, aci: SAG, tip: 'yuz' },
  };
  let w = 0, poz = null, bek = 0, faz = 0; const kay = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), yumusa = THREE.MathUtils.smoothstep;
  return {
    insan, bas,
    mesgul: () => w > 0.06, // oturuyorsa once kalkar
    dolapAcik: () => poz?.tip === 'ye' && w > 0.5 && bek > 0.7 && bek < 3.6,
    guncelle(dt, z, yuruyor, gidecek, oda) {
      const y = gidecek ? null : POZ[oda]; bek = y ? bek + dt : 0; let hed = y && bek > 0.35 ? 1 : 0; if (hed && poz !== y) { poz = y; faz = 0; }
      if (poz?.tip === 'yuz' && w > 0.05) { if (hed) faz += dt * 0.32; else { const f = Math.round(faz / (2 * Math.PI)) * 2 * Math.PI - faz; faz += THREE.MathUtils.clamp(f, -dt, dt); if (Math.abs(f) > 0.08) hed = 1; } } // cikmadan once kenara yuzer
      w += (hed - w) * (1 - Math.exp(-dt * (hed ? 3.2 : 6))); if (w < 0.004 && !hed) w = 0;
      const tip = w > 0 ? poz?.tip : null, e = w * w * (3 - 2 * w), f = z * 7.6, s = yuruyor ? 1 : 0, P = (a) => (tip === a ? e : 0), otur = P('otur'), yat = P('yat'), yuz = P('yuz'), ye = P('ye'), sig = P('sigara');
      if (poz && w > 0.01) {
        const yon = tip === 'yuz' && Math.sin(faz) < 0 ? -SAG : poz.aci; let d = yon - insan.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); if (hed) insan.rotation.y += d * Math.min(1, dt * (tip === 'yuz' ? 2.2 : 5));
        const px = tip === 'yuz' ? 7.6 - 2.9 * Math.cos(faz) : poz.yer[0]; kay.set(px - insan.position.x, 0, poz.yer[1] - insan.position.z).applyAxisAngle(Y, -insan.rotation.y); if (tip === 'yuz') kay.z -= 0.85; kay.multiplyScalar(e); kay.y = poz.y * e + (tip === 'yuz' ? Math.sin(Math.PI * e) * 0.45 + Math.sin(z * 2.3) * 0.025 * e : 0);
      } else kay.set(0, 0, 0);
      govde.position.copy(kay); govde.position.y += s * Math.abs(Math.cos(f)) * 0.025; govde.rotation.x = -1.5708 * yat + 1.46 * yuz; govde.rotation.y = s * Math.sin(f) * 0.05; govde.rotation.z = yuz * Math.sin(z * 3.4) * 0.16;
      bacak.forEach((b, i) => { const q = f + i * Math.PI; b.a.rotation.x = s * -Math.sin(q) * 0.48 - 1.5 * otur + yuz * Math.sin(z * 9 + i * Math.PI) * 0.2; b.b.rotation.x = s * Math.max(0, Math.cos(q)) * 0.85 + 1.5 * otur + yuz * 0.15; });
      // Agza goturme: 6 saniyede bir nefes, yerken daha sik
      const tur = sig ? (bek % 6) / 6 : ((bek - 3.6) % 2.4) / 2.4, agiz = sig ? yumusa(tur, 0.05, 0.2) - yumusa(tur, 0.42, 0.56) : ye && bek > 3.6 && bek < 12 ? yumusa(tur, 0.1, 0.35) - yumusa(tur, 0.6, 0.85) : 0, uzan = ye ? yumusa(bek, 0.4, 1) - yumusa(bek, 2, 2.8) : 0;
      kol.forEach((k, i) => {
        const q = f + i * Math.PI, sag = i === 0 ? 1 : 0, tut = sag * (sig + (ye && bek > 2 && bek < 12 ? ye : 0)), kulac = z * 3.4 + i * Math.PI;
        k.a.rotation.x = s * Math.sin(q) * 0.42 - otur * (poz?.yaz ? 0.75 : 0.45) + (1 - s) * Math.sin(z * 1.4) * 0.015 - tut * (0.25 + agiz * 0.8) - ye * uzan * (sag ? 1.35 : 1.1) - yuz * (kulac % (2 * Math.PI)); k.a.rotation.z = (i ? 1 : -1) * (0.09 + (poz?.gunes ? yat * 0.5 : 0));
        k.b.rotation.x = -(0.16 + s * 0.25 + otur * (poz?.yaz ? 0.85 : 0.75) + tut * (0.75 + agiz * 1.5)) * (1 - yuz * 0.6) ; k.b.rotation.z = tut * agiz * 0.72;
      });
      bas.rotation.x = otur * 0.08 - yuz * 0.75 - agiz * 0.06; bas.rotation.y = (1 - s) * Math.sin(z * 0.5) * 0.18 * (1 - yat) * (1 - agiz);
      sigara.visible = sig > 0.6; alev.visible = bek < 2.2; korM.emissiveIntensity = 1.6 + agiz * 5; elma.visible = ye > 0.5 && bek > 1.7 && bek < 12; elma.scale.setScalar(1 - yumusa(bek, 4, 12) * 0.65);
      if (sig > 0.6 && bek > 1.5) { sayac += dt; if (sayac > 0.34) { sayac = 0; tuttur(kor, 0.02, 0.35); } if (tur > 0.5 && tur < 0.68 && Math.random() < dt * 16) tuttur(bas, 0.38, 0.6); }
      for (const o of duman) { if (!o.n.visible) continue; o.o += dt; o.n.position.addScaledVector(o.v, dt); o.v.multiplyScalar(1 - dt * 0.35); o.n.scale.setScalar(0.04 + o.o * 0.13); o.n.material.opacity = o.guc * Math.min(1, o.o * 5) * Math.max(0, 1 - o.o / 2.8); if (o.o > 2.8) o.n.visible = false; }
    },
  };
}
