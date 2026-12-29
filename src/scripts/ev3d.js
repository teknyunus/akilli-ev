// 3D ev: modeli kurar, kosullara gore boyar, insani odalar arasinda yurutur.
// Birim metre. x: sag, y: yukari, z: gol tarafi (+) / giris tarafi (-).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { giydir, metreUV, ortak, kabartmaAc } from './dokular.js';
import { efektKur } from './efekt.js';
import { esyaKur, basamakIsigi, insanKur } from './esya.js';
import { cihazKur } from './cihaz.js';
import { kayikKur } from './kayik.js';
import { ODALAR } from './plan.js';
import { kediKur, KEDI_NOKTA, KEDI_YOL } from './kedi.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const KAT = 3.2;

export { ODALAR };

// Yurume agi: [x, z, y]. Insan yalnizca bu noktalar arasindan gecer, duvardan gecmez.
const NOKTA = {
  disari: [0, -13, 0], kapi: [0, -6, 0], gecis: [0.3, -3.1, 0], antre: [2.7, -2.4, 0], merdivenAlt: [-0.8, -4.35, 0], merdivenUst: [-4.5, -4.35, KAT],
  holSol: [-4.4, -3.1, KAT], hol: [-1.5, -3.1, KAT], holSag: [3, -3.1, KAT], yatak: [-2.4, 2.2, KAT], banyo: [3.1, 2.3, KAT],
  salonKapi: [0, -1.5, 0], salon: [-3.4, 0.45, 0], mutfakKapi: [-5, -2.8, 0], mutfak: [-8.4, 0.3, 0], calismaKapi: [5, -2.8, 0], calisma: [7.7, 0.75, 0],
  terasKapi: [0, 4, 0], teras: [2.2, 6.2, 0], garajOnu: [14.5, -12, 0], garaj: [12.4, -7, 0],
  dolap: [-8.35, -2.8, 0], havuzKose: [2.2, 7.4, 0], havuz: [2.35, 9.4, 0], havuzUst: [12.8, 6.1, -0.1], sezlong: [12.8, 8.1, -0.1], yolBas: [13.3, 10.9, -0.1], yol1: [14.9, 12.3, -0.06], yol2: [15.2, 16.5, -0.06], yolSon: [14.9, 20.8, -0.1], iskele: [15, 23.6, -0.95], kiyi: [15, 30.2, -0.95], ...KEDI_NOKTA,
};
const YOLLAR = [['disari', 'kapi'], ['kapi', 'gecis'], ['gecis', 'antre'], ['gecis', 'merdivenAlt'], ['merdivenAlt', 'merdivenUst'], ['merdivenUst', 'holSol'], ['holSol', 'hol'],
  ['hol', 'yatak'], ['hol', 'holSag'], ['holSag', 'banyo'], ['gecis', 'salonKapi'], ['salonKapi', 'salon'], ['gecis', 'mutfakKapi'], ['mutfakKapi', 'mutfak'],
  ['gecis', 'calismaKapi'], ['calismaKapi', 'calisma'], ['salon', 'terasKapi'], ['terasKapi', 'teras'], ['disari', 'garajOnu'], ['garajOnu', 'garaj'], ['salonKapi', 'terasKapi'], ['mutfakKapi', 'dolap'], ['dolap', 'mutfak'], ['teras', 'havuzKose'], ['havuzKose', 'havuz'], ['teras', 'havuzUst'], ['havuzUst', 'sezlong'], ['sezlong', 'yolBas'], ['yolBas', 'yol1'], ['yol1', 'yol2'], ['yol2', 'yolSon'], ['yolSon', 'iskele'], ['iskele', 'kiyi'], ...KEDI_YOL];

function yolBul(bas, son) {
  const kuyruk = [[bas]], gorulen = new Set([bas]);
  while (kuyruk.length) {
    const yol = kuyruk.shift(), u = yol.at(-1);
    if (u === son) return yol;
    for (const [a, b] of YOLLAR) {
      const v = a === u ? b : b === u ? a : null;
      if (v && !gorulen.has(v)) { gorulen.add(v); kuyruk.push([...yol, v]); }
    }
  }
  return [bas];
}

export function evKur(kanvas, { azHareket = false, odaDegisti = () => {}, gorunumDegisti = () => {}, ustunde = () => {}, cihazDegisti = () => {}, kisiYeri = () => {}, kapDegisti = () => {} } = {}) {
  const cizici = new THREE.WebGLRenderer({ canvas: kanvas, antialias: false, powerPreference: 'high-performance' });
  // Kalite: telefonda ortadan baslar, cihaz yavas kalirsa kendiliginden duser
  let kalite = matchMedia('(pointer: coarse), (max-width: 900px)').matches ? 1 : 2;
  const oran = () => Math.min(devicePixelRatio, [1, 1.25, 1.5][kalite]);
  cizici.setPixelRatio(oran());
  cizici.shadowMap.enabled = true;
  cizici.shadowMap.type = THREE.PCFShadowMap;
  cizici.toneMapping = THREE.AgXToneMapping;
  const sahne = new THREE.Scene();
  { const p = new THREE.PMREMGenerator(cizici); sahne.environment = p.fromScene(new RoomEnvironment(), 0.04).texture; p.dispose(); }
  sahne.fog = new THREE.Fog(0x9cc7de, 60, 170);
  const kamera = new THREE.PerspectiveCamera(34, 1.32, 0.12, 400);

  // ---------- Malzemeler ----------
  const m = (renk, o = {}) => new THREE.MeshStandardMaterial({ color: renk, roughness: 0.85, flatShading: true, ...o });
  const M = {
    cephe: m(0x3f7359), ic: m(0xe9e4d8), cati: m(0x34383f, { roughness: 0.6 }), cerceve: m(0x1b1f1e, { roughness: 0.5 }), ahsap: m(0xc2a07a, { roughness: 0.62 }), koyuAhsap: m(0x6e4f36),
    tas: m(0xb9b1a2), kaya: m(0x85837c), cim: m(0x5d8f45), yol: m(0x8d8b85), seramik: m(0xd7dedd), beyaz: m(0xf3f1ea), kumas: m(0x4f7355), hardal: m(0xd9a441), kiremit: m(0xb5533a),
    lacivert: m(0x2c3d55), metal: m(0x9aa3a5, { roughness: 0.35, metalness: 0.6 }), ekran: m(0x10151a, { roughness: 0.2 }), yaprak: m(0x3f6b3a), camAgaci: m(0x24503a), sogut: m(0x86a04a), govde: m(0x5d4735),
    orman: m(0x35603a), tepe: m(0x3b6640), panel: m(0x16294a, { roughness: 0.25, metalness: 0.4 }), ates: m(0xc9431f, { emissive: 0xc9431f, emissiveIntensity: 0 }),
    lamba: m(0xffe2a8, { emissive: 0xffb95e, emissiveIntensity: 0 }), havuz: m(0x2f9bb5, { roughness: 0.15, emissive: 0x1f9fc4, emissiveIntensity: 0 }),
  };
  // Yuzey dokulari (procedural noise -> normal map + roughness map)
  const DOKU = {
    cephe: { tip: 'siva', m: 1.2, n: 0.3, k: 0.2, duvar: true }, ic: { tip: 'siva', m: 1.2, n: 0.12, k: 0.06, duvar: true }, cati: { tip: 'kiremit', m: 2.4, n: 0.9, k: 0.6, kar: 1 }, cerceve: { tip: 'metal', m: 1, n: 0.2, k: 0.2, kar: 0.8 },
    ahsap: { tip: 'ahsap', m: 1.7, n: 0.22, renk2: 0x8a6646, kar: 0.8, yan: 0.14 }, koyuAhsap: { tip: 'ahsap', m: 2, n: 0.5, k: 0.6, kar: 0.9, islak: 0.7 }, tas: { tip: 'tas', m: 3, n: 0.8, k: 0.5, kar: 0.95, islak: 1 }, kaya: { tip: 'siva', m: 1.5, n: 1.2, k: 0.6, kar: 0.95, islak: 0.6 },
    cim: { tip: 'toprak', m: 3.5, n: 0.8, k: 0.6, kar: 1 }, yol: { tip: 'toprak', m: 1.8, n: 0.6, k: 0.4, kar: 0.8, islak: 1 }, seramik: { tip: 'tas', m: 3.2, n: 0.2, k: 0.1, yan: 0.16 }, beyaz: { tip: 'siva', m: 1, n: 0.15, k: 0.1, kar: 0.9 }, kumas: { tip: 'toprak', m: 0.5, n: 0.5, k: 0.3, kar: 0.9 },
    metal: { tip: 'metal', m: 1, n: 0.3, k: 0.2, kar: 0.5 }, yaprak: { tip: 'toprak', m: 1.2, n: 1.2, k: 0.6, kar: 0.9 }, camAgaci: { tip: 'toprak', m: 1.2, n: 1.2, k: 0.6, kar: 0.9 }, sogut: { tip: 'ahsap', m: 1, n: 0.8, k: 0.5, kar: 0.8 }, govde: { tip: 'ahsap', m: 0.8, n: 1.2, k: 0.5 }, panel: { tip: 'metal', m: 1, n: 0.15, k: 0.1, kar: 0.55, islak: 0.6 },
  };
  for (const [ad, o] of Object.entries(DOKU)) giydir(M[ad], o);
  // Su ve havuz: alfa kanalina yansima miktari yazilir, efekt.js okur
  const yansitir = (mal, miktar, ek = () => {}) => { mal.onBeforeCompile = (g) => { ek(g); g.fragmentShader = g.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n gl_FragColor.a = ' + (1 - miktar).toFixed(2) + ';'); }; mal.customProgramCacheKey = () => 'yansitir' + miktar; };
  yansitir(M.havuz, 0.8);
  const LAMBA = {}, lamba = (o) => (LAMBA[o] ??= m(0xf3e6cf, { emissive: 0xffc98a, emissiveIntensity: 0, flatShading: false }));
  const CAM = {};
  for (const o of Object.keys(ODALAR)) CAM[o] = new THREE.MeshStandardMaterial({ color: 0xa9c8d2, transparent: true, opacity: 0.28, roughness: 0.08, metalness: 0.3, emissive: 0xffb45a, emissiveIntensity: 0, depthWrite: false });

  const PERDE = {}; // aksam isigi yanan odanin perdesi disaridan sicak parlar
  for (const o of Object.keys(ODALAR)) PERDE[o] = m(0xf1ead9, { side: THREE.DoubleSide, flatShading: false, emissive: 0xffa94d, emissiveIntensity: 0 });

  // ---------- Parca toplayici: ayni malzemeli parcalar tek modelde birlesir, cizim hizlanir ----------
  const kova = new Map();
  function ekle(grup, malzeme, geo) {
    const anahtar = grup.uuid + malzeme.uuid;
    if (!kova.has(anahtar)) kova.set(anahtar, { grup, malzeme, geo: [] });
    kova.get(anahtar).geo.push(geo.index ? geo.toNonIndexed() : geo);
  }
  // Kutu: x,z merkez, y taban
  const kutu = (g, mal, w, h, d, x, y, z, ry = 0) => ekle(g, mal, new THREE.BoxGeometry(w, h, d).rotateY(ry).translate(x, y + h / 2, z));
  const silindir = (g, mal, r1, r2, h, x, y, z, n = 10) => ekle(g, mal, new THREE.CylinderGeometry(r1, r2, h, n).translate(x, y + h / 2, z));
  const top = (g, mal, r, x, y, z, sy = 1, det = 1) => ekle(g, mal, new THREE.IcosahedronGeometry(r, det).scale(1, sy, 1).translate(x, y, z));
  function birlestir() {
    for (const { grup, malzeme, geo } of kova.values()) {
      const n = new THREE.Mesh(metreUV(mergeGeometries(geo)), malzeme);
      n.castShadow = n.receiveShadow = true;
      grup.add(n);
    }
    kova.clear();
  }
  const yeniGrup = (ust = sahne) => { const g = new THREE.Group(); ust.add(g); return g; };
  const cevre = yeniGrup(), zemin = yeniGrup(), kanat = yeniGrup(), ust = yeniGrup(), cati = yeniGrup(), garajCati = yeniGrup();

  // ---------- Duvar ve pencere ----------
  const perdeler = [];
  // e: duvarin uzandigi eksen, s: diger eksendeki yeri. ac: bosluklar {a,b,y0,y1,oda?,perde?,ic}
  function duvar(g, { e, s, a, b, y = 0, h = KAT, ac = [], mal = M.cephe, k = 0.2 }) {
    const parca = (u0, u1, y0, y1) => {
      if (u1 - u0 < 0.01 || y1 - y0 < 0.01) return;
      const u = (u0 + u1) / 2, l = u1 - u0;
      e === 'x' ? kutu(g, mal, l, y1 - y0, k, u, y + y0, s) : kutu(g, mal, k, y1 - y0, l, s, y + y0, u);
    };
    let i = a;
    for (const o of ac) {
      parca(i, o.a, 0, h); parca(o.a, o.b, 0, o.y0 ?? 0); parca(o.a, o.b, o.y1, h); i = o.b;
      if (o.oda) pencere(g, e, s, o, y);
    }
    parca(i, b, 0, h);
  }
  function perdeGeo(w, h, yon) { // kivrimli kumas
    const g = new THREE.PlaneGeometry(w, h, Math.round(w * 40), 1).translate((yon * w) / 2, h / 2, 0), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 34) * 0.028 + Math.sin(p.getX(i) * 13) * 0.012);
    g.computeVertexNormals(); return g;
  }
  function pencere(g, e, s, o, y) {
    const l = o.b - o.a, u = (o.a + o.b) / 2, h = o.y1 - o.y0, t = y + o.y0;
    const koy = (mal, w, hh, d, uu, yy) => (e === 'x' ? kutu(g, mal, w, hh, d, uu, yy, s) : kutu(g, mal, d, hh, w, s, yy, uu));
    koy(CAM[o.oda], l, h, 0.04, u, t);
    const n = Math.max(1, Math.round(l / 1.5));
    for (let i = 0; i <= n; i++) koy(M.cerceve, 0.08, h, 0.14, o.a + (l * i) / n, t);
    for (const yy of [t, t + h * 0.38, t + h - 0.08]) koy(M.cerceve, l, 0.08, 0.14, u, yy);
    if (!o.perde) return;
    for (const yon of [1, -1]) { // iki kanat, kenardan ortaya dogru acilir
      const p = new THREE.Mesh(perdeGeo(l / 2, h, yon), PERDE[o.oda]);
      const uu = yon > 0 ? o.a : o.b;
      e === 'x' ? p.position.set(uu, t, s + o.perde * 0.22) : p.position.set(s + o.perde * 0.22, t, uu);
      if (e === 'z') p.rotation.y = -Math.PI / 2;
      p.castShadow = true; g.add(p); perdeler.push(p);
    }
  }

  // ---------- Zemin kat ----------
  kutu(zemin, M.ahsap, 10, 0.12, 5.5, 0, 0, 1.25); kutu(zemin, M.tas, 10, 0.12, 3.5, 0, 0, -3.25);
  kutu(zemin, M.seramik, 5, 0.12, 8.6, -7.5, 0, 0.3); kutu(zemin, M.koyuAhsap, 5, 0.12, 8.6, 7.5, 0, 0.3);
  duvar(zemin, { e: 'x', s: 4, a: -5, b: 5, ac: [{ a: -4.6, b: -1, y0: 0.15, y1: 2.8, oda: 'salon', perde: -1 }, { a: -1, b: 1, y1: 2.8 }, { a: 1, b: 4.6, y0: 0.15, y1: 2.8, oda: 'salon', perde: -1 }] });
  duvar(zemin, { e: 'x', s: -5, a: -5, b: 5, ac: [{ a: -0.7, b: 0.7, y1: 2.4 }, { a: 1.5, b: 3.6, y0: 0.9, y1: 2.5, oda: 'antre' }] });
  duvar(zemin, { e: 'x', s: -1.5, a: -5, b: 5, mal: M.ic, k: 0.14, ac: [{ a: -1, b: 1, y1: 2.5 }] });
  for (const x of [-5, 5]) duvar(zemin, { e: 'z', s: x, a: -5, b: 4, mal: M.ic, ac: [{ a: -3.4, b: -2.2, y1: 2.4 }] });
  for (const [yon, oda] of [[-1, 'mutfak'], [1, 'calisma']]) {
    duvar(kanat, { e: 'x', s: 4.6, a: Math.min(5 * yon, 10 * yon), b: Math.max(5 * yon, 10 * yon), h: 4.4, ac: [{ a: 7.5 * yon - 1.75, b: 7.5 * yon + 1.75, y0: 0.3, y1: 4, oda, perde: -1 }] });
    duvar(kanat, { e: 'x', s: -4, a: Math.min(5 * yon, 10 * yon), b: Math.max(5 * yon, 10 * yon), h: 4.4, ac: [{ a: 7.5 * yon - 1.2, b: 7.5 * yon + 1.2, y0: 1, y1: 3, oda }] });
    duvar(kanat, { e: 'z', s: 10 * yon, a: -4, b: 4.6, h: 4.4, ac: [{ a: -1.4, b: 2, y0: 0.9, y1: 3.4, oda }] });
  }
  const { BAS } = esyaKur({ ekle, zemin, ust, KAT, M, lamba });
  const basamak = basamakIsigi(zemin, BAS), cihaz = cihazKur({ zemin, ust, KAT });
  const kedi = kediKur({ ekle, zemin, yolBul, NOKTA, bildir: (k) => kapDegisti(k) }); let ogun = 40;
  cihaz.liste.push(...[['mama', -0.7], ['su', -0.1]].map(([id, z]) => ({ id, tur: 'cihaz', oda: 'mutfak', kat: 0, boy: 0.24, dunya: [new THREE.Vector3(-5.3, 0.3, z)] })));
  // Elle basilanlar. Anahtar otomatigi gecersiz kilar; kisi odaya girip cikinca otomatige doner
  const elle = {}, acik = {};
  const odaYanik = (o) => elle[o] ?? !!hedef.karar?.isiklar[o];
  const durum = (id) => (id.startsWith('anahtar-') ? odaYanik(id.slice(8)) : id === 'dolap' ? !!acik.dolap || kisi.dolapAcik() : !!acik[id]);
  function bas(id) { if (id === 'mama') return kedi.mamaVer(ogun); if (id === 'su') return kedi.suVer(); if (id === 'dolap' && konum !== 'dolap' && !azHareket) return git('dolap'); if (id.startsWith('anahtar-')) { const o = id.slice(8); elle[o] = !odaYanik(o); } else acik[id] = !acik[id]; cihazDegisti(id, durum(id)); }
  const kombiIsik = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.012), M.ates); kombiIsik.position.set(4.05, 1.51, -4.55); zemin.add(kombiIsik);

  // ---------- Ust kat ----------
  kutu(ust, M.ahsap, 10, 0.18, 6.5, 0, KAT - 0.12, 0.75); kutu(ust, M.ahsap, 10, 0.18, 1.35, 0, KAT - 0.12, -3.17); kutu(ust, M.ahsap, 5.2, 0.18, 1.15, 2.4, KAT - 0.12, -4.42);
  duvar(ust, { e: 'x', s: 4, a: -5, b: 5, y: KAT, ac: [{ a: -4.6, b: 0.4, y0: 0.15, y1: 2.8, oda: 'yatak', perde: -1 }, { a: 1.4, b: 4.6, y0: 0.15, y1: 2.8, oda: 'banyo', perde: -1 }] });
  duvar(ust, { e: 'x', s: -5, a: -5, b: 5, y: KAT, ac: [{ a: -1.2, b: 1.2, y0: 0.6, y1: 2.6, oda: 'hol' }] });
  for (const x of [-5, 5]) duvar(ust, { e: 'z', s: x, a: -5, b: 4, y: KAT });
  duvar(ust, { e: 'x', s: -2.5, a: -5, b: 5, y: KAT, mal: M.ic, k: 0.14, ac: [{ a: -2.1, b: -0.9, y1: 2.4 }, { a: 2.4, b: 3.6, y1: 2.4 }] });
  duvar(ust, { e: 'z', s: 1, a: -2.5, b: 4, y: KAT, mal: M.ic, k: 0.14 });
  // Balkon
  kutu(ust, M.cerceve, 10, 0.35, 1.9, 0, KAT - 0.3, 5); for (let i = 0; i <= 10; i++) kutu(ust, M.cerceve, 0.05, 1, 0.05, -4.9 + i * 0.98, KAT + 0.05, 5.85); kutu(ust, M.cerceve, 9.9, 0.07, 0.07, 0, KAT + 1.05, 5.85);
  for (const x of [-4.8, 4.8]) kutu(zemin, M.cerceve, 0.22, KAT - 0.3, 0.22, x, 0, 5.75);

  // ---------- Kirma cati ----------
  function kirmaCati(x, y, z, w, d, h) {
    const a = w / 2, b = d / 2, r = Math.abs(a - b), A = a > b ? [-r, h, 0] : [0, h, -r], B = a > b ? [r, h, 0] : [0, h, r];
    const K = [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b]], v = [];
    const uc = (...n) => n.forEach((q) => v.push(...q));
    if (a > b) { uc(K[3], K[2], B, K[3], B, A); uc(K[1], K[0], A, K[1], A, B); uc(K[2], K[1], B); uc(K[0], K[3], A); }
    else { uc(K[3], K[2], B); uc(K[1], K[0], A); uc(K[2], K[1], A, K[2], A, B); uc(K[0], K[3], B, K[0], B, A); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((v.length / 3) * 2).fill(0), 2)); g.computeVertexNormals();
    ekle(cati, M.cati, g.translate(x, y + 0.2, z)); kutu(cati, M.cerceve, w, 0.22, d, x, y, z);
  }
  kirmaCati(0, KAT * 2, -0.5, 11.4, 10.4, 2.3); kirmaCati(-8.12, 4.4, 0.3, 6, 10, 1.6); kirmaCati(8.12, 4.4, 0.3, 6, 10, 1.6);

  // ---------- Giris ve gunes panelli garaj ----------
  kutu(cevre, M.tas, 4.4, 0.12, 2.6, 0, 0, -6.4); kutu(cati, M.cerceve, 4.6, 0.25, 2.8, 0, 2.9, -6.4); for (const x of [-2, 2]) kutu(zemin, M.koyuAhsap, 0.25, 2.9, 0.25, x, 0, -7.5);
  const kapi = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 0.1).translate(0.7, 1.2, 0), M.hardal); kapi.position.set(-0.7, 0, -5); kapi.castShadow = true; zemin.add(kapi);
  kutu(zemin, M.yol, 6, 0.1, 6, 14.5, 0, -7);
  duvar(zemin, { e: 'x', s: -4, a: 11.5, b: 17.5, h: 3 }); duvar(zemin, { e: 'z', s: 11.5, a: -10, b: -4, h: 3, ac: [{ a: -8, b: -6, y0: 1.2, y1: 2.4, oda: 'garaj' }] }); duvar(zemin, { e: 'z', s: 17.5, a: -10, b: -4, h: 3 });
  duvar(zemin, { e: 'x', s: -10, a: 11.5, b: 17.5, h: 3, ac: [{ a: 12.2, b: 16.8, y1: 2.6 }] });
  const garajKapi = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.6, 0.1).translate(0, 1.3, 0), M.beyaz); garajKapi.position.set(14.5, 0, -10); garajKapi.castShadow = true; zemin.add(garajKapi);
  const egim = 0.2, cg = yeniGrup(garajCati); cg.position.set(14.5, 3.55, -7); cg.rotation.x = egim;
  kutu(cg, M.cati, 7, 0.22, 7, 0, 0, 0);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { kutu(cg, M.metal, 1.56, 0.06, 1.96, -2.4 + i * 1.6, 0.26, -2 + j * 2); kutu(cg, M.panel, 1.46, 0.05, 1.86, -2.4 + i * 1.6, 0.3, -2 + j * 2); }
  // Egimli catinin altinda kalan bosluk: on alinlik ve iki yan ucgen
  kutu(garajCati, M.cephe, 6.2, 1.02, 0.2, 14.5, 3, -10);
  for (const x of [11.4, 17.4]) ekle(garajCati, M.cephe, new THREE.ExtrudeGeometry(new THREE.Shape([[10, 3], [10, 4.02], [4.7, 3]].map(([a, b]) => new THREE.Vector2(a, b))), { depth: 0.2, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x, 0, 0));
  // Araba ve sarj kutusu
  kutu(zemin, M.kiremit, 1.9, 0.6, 4.2, 15.3, 0.4, -7); kutu(zemin, M.ekran, 1.6, 0.55, 2.1, 15.3, 1, -6.8); for (const x of [14.4, 16.2]) for (const z of [-8.3, -5.6]) ekle(zemin, M.cerceve, new THREE.CylinderGeometry(0.36, 0.36, 0.22, 12).rotateZ(Math.PI / 2).translate(x, 0.42, z));
  kutu(zemin, M.beyaz, 0.12, 0.6, 0.4, 17.3, 1.2, -6);

  // ---------- Ada, su, havuz, iskele ----------
  const ADA = { x: 1, z: 4, rx: 26, rz: 21 };
  const kenar = (t, ek = 0) => { const dalga = 1 + 0.035 * Math.sin(t * 3 + 1) + 0.02 * Math.sin(t * 5); return [ADA.x + Math.cos(t) * (ADA.rx + ek) * dalga, ADA.z + Math.sin(t) * (ADA.rz + ek) * dalga]; };
  const sekil = new THREE.Shape(); for (let i = 0; i <= 90; i++) { const [x, z] = kenar((i / 90) * Math.PI * 2); i ? sekil.lineTo(x, -z) : sekil.moveTo(x, -z); }
  ekle(cevre, M.cim, new THREE.ExtrudeGeometry(sekil, { depth: 1.4, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -1.42, 0));
  let tohum = 11; const rs = () => { tohum = (tohum * 16807) % 2147483647; return tohum / 2147483647; };
  for (let i = 0; i < 130; i++) { const t = (i / 130) * Math.PI * 2, [x, z] = kenar(t, 0.1); if (x > 12.5 && x < 17.5 && z > 15) continue; if (Math.abs(x) < 3 && z < -10) continue; kutu(cevre, M.tas, 1.25, 1.5 + rs() * 0.15, 0.6, x, -1.25, z, -Math.atan2(Math.cos(t) * ADA.rz, -Math.sin(t) * ADA.rx)); const [kx, kz] = kenar(t + rs() * 0.04, 1 + rs()); top(cevre, M.kaya, 0.45 + rs() * 0.5, kx, -1.1, kz, 0.7, 0); }
  kutu(cevre, M.tas, 14.5, 0.1, 7.5, 2.6, 0, 7.8); // teras
  kutu(cevre, M.beyaz, 9.4, 0.22, 4.4, 7.6, 0, 9.4); kutu(cevre, M.havuz, 8.8, 0.04, 3.8, 7.6, 0.21, 9.4);
  for (let i = 0; i < 3; i++) { kutu(cevre, M.ahsap, 0.7, 0.3, 1.9, 14.2, 0.05, 6.6 + i * 1.5, Math.PI / 2); kutu(cevre, M.beyaz, 0.7, 0.08, 1.8, 14.2, 0.35, 6.6 + i * 1.5, Math.PI / 2); }
  kutu(cevre, M.koyuAhsap, 1.8, 0.7, 0.9, -2.8, 0.1, 7.2); for (const x of [-3.9, -1.7]) kutu(cevre, M.kumas, 0.7, 0.45, 0.8, x, 0.1, 7.2);
  for (let i = 0; i < 13; i++) kutu(cevre, M.tas, 0.95, 0.08, 0.6, 14.8 + Math.sin(i * 0.5) * 1.1, 0, 11.6 + i * 0.75, Math.sin(i) * 0.3);
  for (let i = 0; i < 4; i++) kutu(cevre, M.tas, 4, 0.3, 0.7, 15, -0.35 - i * 0.28, 21 + i * 0.6);
  for (let i = 0; i < 16; i++) kutu(cevre, M.koyuAhsap, 2, 0.12, 0.46, 15, -0.95, 23.6 + i * 0.5); for (const x of [14.1, 15.9]) for (const z of [24, 27.5, 31]) silindir(cevre, M.govde, 0.12, 0.12, 2.2, x, -2.4, z);
  const tekne = yeniGrup(cevre); kayikKur(ekle, tekne, M); tekne.position.set(17.25, -1.2, 27.5);
  // Yol ve ana karaya baglanti
  kutu(cevre, M.yol, 4, 0.08, 60, 0, 0, -38); kutu(cevre, M.cim, 9, 1.2, 50, 0, -1.25, -40); kutu(cevre, M.yol, 13, 0.08, 4.5, 8, 0, -12.3); kutu(cevre, M.yol, 5, 0.09, 2.6, 14.5, 0, -11);

  // Agaclar
  const cam = (x, z, b = 1) => { silindir(cevre, M.govde, 0.18 * b, 0.28 * b, 1.2 * b, x, 0, z, 6); for (let i = 0; i < 4; i++) ekle(cevre, M.camAgaci, new THREE.ConeGeometry((2 - i * 0.42) * b, 2.3 * b, 8).rotateY(i).translate(x, (1.9 + i * 1.35) * b, z)); };
  const agac = (x, z, b = 1) => { silindir(cevre, M.govde, 0.16 * b, 0.26 * b, 2.4 * b, x, 0, z, 6); top(cevre, M.yaprak, 1.6 * b, x, 3.4 * b, z, 1.15); top(cevre, M.yaprak, 1.15 * b, x + 0.9 * b, 2.8 * b, z + 0.5 * b); top(cevre, M.yaprak, 1.1 * b, x - 0.8 * b, 3 * b, z - 0.5 * b); };
  const sogut = (x, z, b = 1) => { silindir(cevre, M.govde, 0.25 * b, 0.42 * b, 3 * b, x, 0, z, 7); top(cevre, M.sogut, 2.3 * b, x, 4.5 * b, z, 0.6); for (let i = 0; i < 26; i++) { const t = i * 2.4, r = (1.2 + (i % 4) * 0.42) * b, l = (2 + rs() * 1.6) * b; ekle(cevre, M.sogut, new THREE.ConeGeometry(0.36 * b, l, 5).rotateX(Math.PI).translate(x + Math.cos(t) * r, 4.5 * b - l / 2, z + Math.sin(t) * r)); } };
  sogut(-20, 9, 1.15); sogut(23, 9, 1.15); for (const [x, z, b] of [[-15, -3, 1.2], [-18, -5, 1], [-12.5, -8, 1.3], [-8, -11, 1.1], [20.5, -4, 1.2], [21.5, 1, 1], [7, -13.5, 0.01], [-21, 0, 0.9]]) if (b > 0.1) cam(x, z, b);
  for (const [x, z, b] of [[-16, 3, 1], [-13.5, 0.5, 1.1], [18.5, 4.5, 0.9], [-5, -13, 0.9], [-15, 15, 0.75]]) agac(x, z, b);
  for (const [x, z] of [[-11, 5.6], [-4.8, 9.6], [2.4, 12], [5, 12.3], [9, 12.3], [12.6, 11.8], [-13, 16.5], [-12, 17], [18.6, 17], [19.5, 16], [-3, -8.5], [3, -8.5], [10.8, 5.6]]) { top(cevre, M.yaprak, 0.55, x, 0.35, z, 0.8); top(cevre, M.hardal, 0.28, x + 0.6, 0.18, z + 0.2, 0.8, 0); }
  const lambaYeri = [[-9.5, 20], [2, 22.6], [12.4, 19.6], [18, 19], [-2.6, -9.5], [2.6, -9.5], [2.6, -14], [-17, 12], [13.6, 13.2]];
  for (const [x, z] of lambaYeri) { silindir(cevre, M.cerceve, 0.07, 0.07, 0.8, x, 0, z, 6); silindir(cevre, M.lamba, 0.13, 0.13, 0.25, x, 0.8, z, 8); }

  // Uzaktaki tepeler ve orman
  for (const [x, z, r, sy] of [[-70, -95, 60, 0.22], [10, -110, 75, 0.24], [85, -95, 58, 0.2]]) ekle(cevre, M.tepe, new THREE.SphereGeometry(r, 18, 10).scale(1, sy, 0.6).translate(x, -3, z));
  const orman = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), M.orman, 620), mt = new THREE.Matrix4(), q0 = new THREE.Quaternion();
  for (let i = 0; i < 620; i++) { const x = -110 + rs() * 220, d = rs(); let z = -58 - d * 42; if (Math.abs(x) < 5) z = -90 - d * 10; const b = 2 + rs() * 2; mt.compose(new THREE.Vector3(x, d * 11 - 0.5, z), q0, new THREE.Vector3(b, b * 1.35, b)); orman.setMatrixAt(i, mt); }
  sahne.add(orman);

  // Su: dalga ekran kartinda hesaplanir
  const dalga = { value: 0 }, dalgaYer = { value: new THREE.Vector2() };
  const suMal = m(0x2b6675, { roughness: 0.28, metalness: 0.25 });
  yansitir(suMal, 0.95, (g) => { g.uniforms.uT = dalga; g.uniforms.uYer = dalgaYer; g.vertexShader = 'uniform float uT; uniform vec2 uYer;\n' + g.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position; vec2 yr = position.xz + uYer; transformed.y += sin(yr.x*.55+uT)*.09 + cos(yr.y*.7+uT*.8)*.09 + sin((yr.x+yr.y)*.3-uT*.6)*.1;'); });
  const su = new THREE.Mesh(new THREE.PlaneGeometry(320, 260, 130, 110).rotateX(-Math.PI / 2), suMal); su.position.set(0, -1.15, -10); su.receiveShadow = true; sahne.add(su);

  birlestir();

  // ---------- Isiklar ----------
  const gok = new THREE.HemisphereLight(0xffffff, 0x58684f, 1), gunes = new THREE.DirectionalLight(0xffffff, 2);
  gunes.castShadow = true; gunes.shadow.mapSize.set(2048, 2048); Object.assign(gunes.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 140 }); gunes.shadow.bias = -0.0006; gunes.shadow.normalBias = 0.05; gunes.shadow.radius = 3;
  sahne.add(gok, gunes, gunes.target);
  const odaIsik = {};
  for (const [ad, o] of Object.entries(ODALAR)) { const l = new THREE.PointLight(0xffc27a, 0, 11, 1.6); l.position.set((o.x[0] + o.x[1]) / 2, o.kat * KAT + 2.5, (o.z[0] + o.z[1]) / 2); (o.kat ? ust : zemin).add(l); odaIsik[ad] = l; }
  // Insanin bulundugu odanin tavan lambasi: gercek golge dusurur, odadan odaya tasinir
  const tavan = new THREE.SpotLight(0xffd3a1, 0, 14, 1.22, 0.9, 1.7); tavan.castShadow = true; tavan.shadow.mapSize.set(1024, 1024); tavan.shadow.camera.near = 0.2; tavan.shadow.bias = -0.0008; tavan.shadow.normalBias = 0.03; tavan.shadow.radius = 5; sahne.add(tavan, tavan.target);
  let tavanOda = 'salon', tavanGuc = 0;
  function tavanTasi(dt, k) {
    const yanan = Object.keys(ODALAR).filter(odaYanik), hed = yanan.includes(bulunan) ? bulunan : yanan.includes(tavanOda) ? tavanOda : (yanan[0] ?? null), ayni = hed === tavanOda; tavanGuc += ((ayni ? 1 : 0) - tavanGuc) * (1 - Math.exp(-dt * (ayni ? 4 : 11)));
    if (hed && !ayni && tavanGuc < 0.06) tavanOda = hed;
    const o = ODALAR[tavanOda], x = (o.x[0] + o.x[1]) / 2, z = (o.z[0] + o.z[1]) / 2; tavan.position.set(x, o.kat * KAT + 2.95, z); tavan.target.position.set(x, o.kat * KAT, z + 0.01);
    tavan.intensity = tavanGuc * 34 * (o.kat && simdi.ust > 0.3 ? 0 : 1);
  }
  const gokKubbe = new THREE.Mesh(new THREE.SphereGeometry(190, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ust: { value: new THREE.Color() }, alt: { value: new THREE.Color() } }, vertexShader: 'varying float h; void main(){ h=normalize(position).y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 ust; uniform vec3 alt; varying float h; void main(){ gl_FragColor=vec4(mix(alt,ust,smoothstep(0.,.45,h)),1.);\n#include <colorspace_fragment>\n}' }));
  sahne.add(gokKubbe);

  // ---------- Yagis ----------
  const KAR = 2600, YAGMUR = 1700, yagisYeri = new Float32Array(KAR * 3);
  for (let i = 0; i < KAR; i++) yagisYeri.set([-32 + rs() * 66, rs() * 26, -24 + rs() * 56], i * 3);
  const benek = document.createElement('canvas'); benek.width = benek.height = 32; { const c = benek.getContext('2d'); const y = c.createRadialGradient(16, 16, 3, 16, 16, 15); y.addColorStop(0, '#fff'); y.addColorStop(1, '#fff0'); c.fillStyle = y; c.fillRect(0, 0, 32, 32); }
  const karGeo = new THREE.BufferGeometry(); karGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(KAR * 3), 3));
  const kar = new THREE.Points(karGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.24, map: new THREE.CanvasTexture(benek), transparent: true, depthWrite: false }));
  kar.material.onBeforeCompile = (g) => { g.vertexShader = g.vertexShader.replace('gl_PointSize = size;', 'gl_PointSize = size * (.45 + fract(sin(float(gl_VertexID) * 12.98) * 437.5));').replace('#include <fog_vertex>', '#include <fog_vertex>\n gl_PointSize = min(gl_PointSize, 26.);'); };
  const yagmurGeo = new THREE.BufferGeometry(); yagmurGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(YAGMUR * 6), 3));
  const yagmur = new THREE.LineSegments(yagmurGeo, new THREE.LineBasicMaterial({ color: 0xd6e6ee, vertexColors: true, transparent: true, depthWrite: false }));
  { const r = new Float32Array(YAGMUR * 8); for (let i = 0; i < YAGMUR; i++) r.set([1, 1, 1, 0.75, 1, 1, 1, 0], i * 8); yagmurGeo.setAttribute('color', new THREE.BufferAttribute(r, 4)); }
  kar.frustumCulled = yagmur.frustumCulled = false; sahne.add(kar, yagmur);

  // ---------- Insan ----------
  const kisi = insanKur(sahne), insan = kisi.insan;
  let konum = 'salon', rota = []; { const [x, z, y] = NOKTA.salon; insan.position.set(x, y + 0.12, z); }

  // ---------- Serbest kamera ----------
  // Tekerlek/iki parmak: yaklas-uzaklas (imlecin oldugu yere). Surukle: don. Sag tus ya da iki parmak: kaydir.
  kanvas.style.touchAction = 'none';
  const K = { x: 2.2, y: 1.6, z: 3, yon: 0.324, egim: 0.266, uzak: 55 }, H = { ...K };
  const D = { canli: false, hiz: null }; // dokunma: parmak ekranda mi, birakinca kayma hizi (piksel/sn)
  let ilgi = true, uzakta = false, yakin = false, kat = 0, sonKat = 0;
  const carpan = () => THREE.MathUtils.clamp(1.3 / kamera.aspect, 1, 1.35), isin = new THREE.Raycaster();
  function gorunumAyarla(y) {
    if (y === yakin) return; yakin = y;
    if (y) H.egim = Math.max(H.egim, 0.72);
    gorunumDegisti({ yakin, kat, uzakta });
  }
  function katSec(k) { kat = k; gorunumDegisti({ yakin, kat, uzakta }); }
  const isinKur = (cx, cy) => { const r = kanvas.getBoundingClientRect(); isin.setFromCamera(new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, 1 - ((cy - r.top) / r.height) * 2), kamera); };
  function yaklas(oran, cx, cy, dokunma = false) {
    ilgi = false; const yeni = THREE.MathUtils.clamp(H.uzak * oran, 2.4, 75); let r = yeni / H.uzak; if (!dokunma && oran < 1 && r > 0.995) r = 0.88; H.uzak = yeni; // en yakindayken tekerlek ileri yurutur
    if (cx !== undefined) { // imlecin gosterdigi nokta ekranda yerinde kalir; ufka bakiyorsa o yone gider
      isinKur(cx, cy); const o = isin.ray.origin, d = isin.ray.direction, t = Math.min(d.y < -0.02 ? (H.y - o.y) / d.y : 1e9, yeni * carpan() * 1.9);
      H.x += (o.x + d.x * t - H.x) * (1 - r); H.z += (o.z + d.z * t - H.z) * (1 - r);
    }
    sinirla();
  }
  const odayaBak = (o) => { const r = ODALAR[o]; if (!r) return; D.hiz = null; D.canli = false; Object.assign(H, { x: (r.x[0] + r.x[1]) / 2, z: (r.z[0] + r.z[1]) / 2 + 0.6, yon: 0.4, egim: 0.85, uzak: 12 }); sinirla(); katSec(r.kat); };
  const evDon = () => { D.hiz = null; D.canli = false; Object.assign(H, { x: 2.2, z: 3, yon: 0.324, egim: 0.266, uzak: 55 }); sinirla(); };
  function sinirla() {
    H.x = THREE.MathUtils.clamp(H.x, -60, 62); H.z = THREE.MathUtils.clamp(H.z, -62, 66); H.egim = THREE.MathUtils.clamp(H.egim, 0.03, 1.5);
    const evde = H.x > -13 && H.x < 19 && H.z > -12 && H.z < 7.5; gorunumAyarla(evde && H.uzak < (yakin ? 36 : 31)); const u = Math.hypot(H.x - 2, H.z - 3) > 24; if (u !== uzakta) { uzakta = u; gorunumDegisti({ yakin, kat, uzakta }); }
  }
  const don = (dx, dy) => { ilgi = false; H.yon -= dx; H.egim += dy; sinirla(); };
  const kaydir = (dx, dy, taban = 0.3) => { ilgi = false; const o = (2 * K.uzak * carpan() * Math.tan((kamera.fov * Math.PI) / 360)) / kanvas.clientHeight, s = Math.sin(H.yon), c = Math.cos(H.yon); dy /= Math.max(taban, Math.sin(K.egim)); H.x -= (dx * c + dy * s) * o; H.z -= (dy * c - dx * s) * o; sinirla(); };
  function kameraKoy(dt) {
    H.y = yakin ? (kat ? KAT + 0.7 : 0.7) : 1.6; const e = azHareket || ilk ? 1 : 1 - Math.exp(-7 * dt);
    const ed = azHareket || ilk || !D.canli ? e : 1 - Math.exp(-22 * dt); // parmak degerken kamera geriden gelmez; egim ve kat gecisi yumusak kalir
    for (const a in K) K[a] += (H[a] - K[a]) * (a === 'egim' || a === 'y' ? e : ed);
    const u = K.uzak * carpan(), eg = Math.max(K.egim, Math.asin(THREE.MathUtils.clamp((0.5 - K.y) / u, -1, 1)));
    kamera.position.set(K.x + u * Math.sin(K.yon) * Math.cos(eg), K.y + u * Math.sin(eg), K.z + u * Math.cos(K.yon) * Math.cos(eg));
    kamera.lookAt(K.x, K.y, K.z); kamera.fov = kamera.aspect < 1 ? 50 : 35; kamera.updateProjectionMatrix();
    const y = 1 - Math.exp(-(azHareket || ilk ? 1e3 : 3.6) * dt); simdi.cati += ((yakin ? 1 : 0) - simdi.cati) * y; simdi.ust += ((yakin && !kat ? 1 : 0) - simdi.ust) * y;
  }
  function git(oda) { if (!NOKTA[oda]) return; emir = true; kalanIs = (IS[oda]?.[0] ?? 8) + 10; yolaCik(oda); if (kat !== (insan.position.y > KAT * 0.55 ? 1 : 0)) katSec(1 - kat); }
  function yolaCik(oda) {
    const bas = rota.length ? rota[0] : konum;
    rota = yolBul(bas, oda); if (!rota.length || oda === konum) return;
    if (azHareket) { const [x, z, y] = NOKTA[oda]; insan.position.set(x, y + 0.12, z); rota = []; konum = oda; }
  }

  // Odaya tiklama: insan oraya yurur
  const hacimler = Object.entries({ ...ODALAR, teras: { x: [-4.6, 5], z: [4.7, 7], kat: 0, dis: 1 }, disari: { x: [-2.6, 2.6], z: [-15, -7.6], kat: 0, dis: 1 }, havuz: { x: [2.9, 12.3], z: [7.2, 11.6], kat: 0, dis: 1 }, sezlong: { x: [13.2, 15.2], z: [6.2, 10], kat: 0, dis: 1 }, kiyi: { x: [14, 16], z: [21, 31.4], kat: 0, dis: 1 } }).map(([ad, o]) => { const n = new THREE.Mesh(new THREE.BoxGeometry(o.x[1] - o.x[0], 1, o.z[1] - o.z[0])); n.userData = { ad, ...o, x: (o.x[0] + o.x[1]) / 2, z: (o.z[0] + o.z[1]) / 2 }; return n; });
  const ekranda = new THREE.Vector3();
  function hangiCihaz(e) { // imlece en yakin basilabilir sey; kucukler icin en az 16 piksel pay
    const r = kanvas.getBoundingClientRect(), pay = e.pointerType === 'mouse' ? 15 : 24; let en = null, enU = 1e9;
    for (const c of cihaz.liste) {
      if (!(c.dis || (yakin && c.kat === kat)) || K.uzak > (c.dis ? 60 : 26)) continue;
      for (const n of c.dunya) {
        const u = kamera.position.distanceTo(n), p = ekranda.copy(n).project(kamera); if (p.z > 1) continue;
        const px = Math.hypot(((p.x + 1) / 2) * r.width + r.left - e.clientX, ((1 - p.y) / 2) * r.height + r.top - e.clientY), cap = Math.max(pay, (c.boy / u / Math.tan((kamera.fov * Math.PI) / 360)) * r.height * 0.5);
        if (px < cap && px / cap < enU && !(c.dis && !yakin && kamera.position.z > -5)) { enU = px / cap; en = c; }
      }
    }
    return en;
  }
  function hangiOda(e) {
    isinKur(e.clientX, e.clientY);
    const aday = hacimler.filter((h) => !yakin || h.userData.dis || h.userData.ad === 'garaj' || h.userData.kat === kat);
    for (const h of aday) { const u = h.userData, y = yakin || u.dis ? 0.1 : KAT; h.scale.y = y; h.position.set(u.x, u.kat * KAT + y / 2, u.z); h.updateMatrixWorld(); }
    return isin.intersectObjects(aday)[0]?.object.userData.ad;
  }
  const parmak = new Map(); let yol = 0, ikili = null;
  const cift = () => { const [a, b] = [...parmak.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, u: Math.hypot(a.x - b.x, a.y - b.y), aci: Math.atan2(b.y - a.y, b.x - a.x) }; };
  kanvas.addEventListener('wheel', (e) => { e.preventDefault(); const d = THREE.MathUtils.clamp(e.deltaY * (e.deltaMode ? 30 : 1), -160, 160); yaklas(Math.exp(d * (e.ctrlKey ? 0.008 : 0.0016)), e.clientX, e.clientY); ustunde(null); D.hiz = null; D.canli = false; }, { passive: false });
  kanvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Dokunma ayri islenir, fare yolu degismez. Tek parmak: gez (birakinca biraz kayar). Iki parmak: yaklas, kaydir, cevir; ikisi birlikte yukari-asagi: egim.
  const dokun = new Map(), ESIK = 10, TABAN = 0.5; let tut = null;
  const orta = () => { const l = [...dokun.values()].slice(0, 2), [a, b] = l; return b ? { n: 2, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, u: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), aci: Math.atan2(b.y - a.y, b.x - a.x) } : { n: 1, x: a.x, y: a.y }; };
  const acil = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  function dokunBasla(cok) { const o = orta(); tut = { ilk: o, son: o, kip: null, cevir: false, cok, vx: 0, vy: 0 }; }
  function dokunIsle(dt) { // karede bir kez: iki parmagin olaylari birlikte islenir, titreme olmaz
    if (!dokun.size) { if (D.hiz) { const h = D.hiz, a = Math.exp(-4.5 * dt); kaydir(h.x * dt, h.y * dt, TABAN); h.x *= a; h.y *= a; if (Math.hypot(h.x, h.y) < 15) D.hiz = null; } return; }
    const y = orta(), { ilk: b, son: s } = tut;
    if (!tut.kip) {
      const yol = Math.hypot(y.x - b.x, y.y - b.y);
      if (y.n === 1) { if (yol < ESIK) return; tut.kip = 'gez'; }
      else {
        const acilma = Math.abs(y.u - b.u), donme = Math.abs(acil(y.aci - b.aci)) * b.u * 0.5; if (Math.max(yol, acilma, donme) < ESIK) return;
        tut.kip = Math.abs(y.y - b.y) > 1.5 * Math.max(acilma, donme, Math.abs(y.x - b.x)) ? 'egim' : 'yaklas';
      }
      tut.cok ||= y.n === 2; tut.son = y; ustunde(null); return;
    }
    const dx = y.x - s.x, dy = y.y - s.y; tut.son = y;
    if (tut.kip === 'gez') { const k = 1 - Math.exp(-dt * 25); tut.vx += (dx / dt - tut.vx) * k; tut.vy += (dy / dt - tut.vy) * k; if (dx || dy) kaydir(dx, dy, TABAN); return; }
    if (tut.kip === 'egim') { don(0, dy * 0.005); return; }
    if (y.u !== s.u) yaklas(s.u / y.u, y.x, y.y, true);
    if (dx || dy) kaydir(dx, dy, TABAN);
    if (tut.cevir) don(-acil(y.aci - s.aci), 0); else if (Math.abs(acil(y.aci - b.aci)) > 0.16) tut.cevir = true; // kucuk bilek oynamasi evi dondurmez
  }
  function dokunBas(e) { kanvas.setPointerCapture(e.pointerId); if (dokun.size) dokunIsle(0.016); const cok = dokun.size > 0; dokun.set(e.pointerId, { x: e.clientX, y: e.clientY }); D.hiz = null; D.canli = true; dokunBasla(cok); }
  function dokunBirak(e) {
    if (!dokun.has(e.pointerId)) return; const p = dokun.get(e.pointerId); if (e.type === 'pointerup') { p.x = e.clientX; p.y = e.clientY; }
    const { kip, cok } = tut; if (dokun.size > 1) { dokunIsle(0.016); dokun.delete(e.pointerId); dokunBasla(true); return; } // kalan parmak sicratmaz, yeniden esigi gecmesi gerekir
    const uzaklik = Math.hypot(p.x - tut.ilk.x, p.y - tut.ilk.y); dokun.clear(); if (e.type !== 'pointerup') return;
    if (kip === 'gez') { if (!azHareket) { const v = Math.hypot(tut.vx, tut.vy), k = Math.min(1, 1800 / (v || 1)); if (v > 120) D.hiz = { x: tut.vx * k, y: tut.vy * k }; } }
    else if (!cok && uzaklik < ESIK) { const c = hangiCihaz(e); if (c) { bas(c.id); ustunde(null); } else { const o = hangiOda(e); if (o) git(o); } }
  }
  kanvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') return dokunBas(e); D.hiz = null; D.canli = false; kanvas.setPointerCapture(e.pointerId); parmak.set(e.pointerId, { x: e.clientX, y: e.clientY, sag: e.button > 0 || e.shiftKey || e.ctrlKey }); if (parmak.size === 1) yol = 0; ikili = parmak.size === 2 ? cift() : null; });
  kanvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') { const d = dokun.get(e.pointerId); if (d) { d.x = e.clientX; d.y = e.clientY; } return; }
    const p = parmak.get(e.pointerId);
    if (!p) { if (e.pointerType === 'mouse') { const c = hangiCihaz(e), o = c ? c.id : hangiOda(e); kanvas.style.cursor = o ? 'pointer' : 'grab'; ustunde(o ?? null, e.clientX, e.clientY, c && c.id !== 'mama' && c.id !== 'su' ? durum(c.id) : undefined); } return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; yol += Math.hypot(dx, dy); if (yol < 5) return;
    ustunde(null); kanvas.style.cursor = 'grabbing';
    if (parmak.size === 2) { const y = cift(); if (ikili) { let a = y.aci - ikili.aci; a = Math.atan2(Math.sin(a), Math.cos(a)); yaklas(ikili.u / Math.max(1, y.u), y.x, y.y); don(a, (y.y - ikili.y) * 0.004); } ikili = y; } else if (p.sag) don(dx * 0.0052, dy * 0.0042); else kaydir(dx, dy);
  });
  const birak = (e) => { if (e.pointerType === 'touch') return dokunBirak(e); if (parmak.delete(e.pointerId) && !parmak.size && yol < 5 && e.type === 'pointerup' && e.button !== 2) { const c = hangiCihaz(e); if (c) { bas(c.id); ustunde(e.pointerType === 'mouse' ? c.id : null, e.clientX, e.clientY, c.id === 'mama' || c.id === 'su' ? undefined : durum(c.id)); } else { const o = hangiOda(e); if (o) git(o); } } ikili = null; kanvas.style.cursor = 'grab'; };
  kanvas.addEventListener('pointerup', birak); kanvas.addEventListener('pointercancel', birak); kanvas.addEventListener('pointerleave', () => ustunde(null));
  kanvas.addEventListener('keydown', (e) => { const t = { ArrowLeft: () => (e.shiftKey ? don(0.14, 0) : kaydir(70, 0)), ArrowRight: () => (e.shiftKey ? don(-0.14, 0) : kaydir(-70, 0)), ArrowUp: () => (e.shiftKey ? don(0, 0.1) : kaydir(0, 45)), ArrowDown: () => (e.shiftKey ? don(0, -0.1) : kaydir(0, -45)), a: () => kaydir(70, 0), d: () => kaydir(-70, 0), w: () => kaydir(0, 45), s: () => kaydir(0, -45), q: () => don(0.14, 0), e: () => don(-0.14, 0), '+': () => yaklas(0.82), '-': () => yaklas(1.22) }[e.key]; if (t) { e.preventDefault(); t(); } });

  // ---------- Yunus'un gunu: kendi halinde dolasir, tiklanan yer once gelir ----------
  const IS = { dolap: [13, 'yemek'], salon: [15, 'tv'], calisma: [15, 'is'], kiyi: [20, 'mola'], sezlong: [17, 'gunes'], havuz: [22, 'yuzme'], yatak: [18, 'uyku'], banyo: [7, 'banyo'] }, ESYASI = { salon: 'tv', calisma: 'bilgisayar' };
  let kalanIs = 7, siraIs = 0, emir = false, varis = konum, actigi = null;
  function gunluk() {
    const s = hedef.saat, gece = s >= 22.5 || s < 6.5; if (gece) return ['yatak', 'dolap'];
    if (hedef.hava === 'yagmurlu') return ['dolap', 'calisma', 'banyo', 'salon'];
    if (hedef.hava === 'gunesli' && hedef.derece >= 20 && !hedef.karar?.karanlik) return ['dolap', 'kiyi', 'havuz', 'sezlong', 'calisma'];
    return ['dolap', 'kiyi', 'salon', 'calisma', 'banyo'];
  }
  function gunuYasa(dt) {
    if (azHareket) return; if (rota.length) { if (actigi && !kisi.mesgul()) { acik[actigi] = false; actigi = null; } varis = null; return; }
    if (varis !== konum) { varis = konum; const c = ESYASI[konum]; if (c && !acik[c]) { acik[c] = true; actigi = c; } }
    if ((kalanIs -= dt) > 0) return;
    const l = gunluk(); let y = l[siraIs++ % l.length]; if (y === konum) y = l[siraIs++ % l.length]; kalanIs = IS[y][0]; yolaCik(y); emir = false;
  }
  const bassin = new THREE.Vector3();
  const kedibasi = new THREE.Vector3();
  function kisiyiBildir() {
    kedi.bas.getWorldPosition(kedibasi); kedibasi.y += 0.26; const ku = kamera.position.distanceTo(kedibasi); kedibasi.project(kamera);
    kisiYeri('hurrem', ((kedibasi.x + 1) / 2) * kanvas.clientWidth, ((1 - kedibasi.y) / 2) * kanvas.clientHeight, yakin && !kat && simdi.cati > 0.5 && kedibasi.z < 1 && ku < 30, kedi.durum());
    // adinin ekrandaki yeri; catinin ya da gizli katin altindaysa yazmaz
    kisi.bas.getWorldPosition(bassin); bassin.y += 0.34; const u = kamera.position.distanceTo(bassin); bassin.project(kamera); const iceride = bulunan in ODALAR || bulunan === 'merdiven';
    kisiYeri('yunus', ((bassin.x + 1) / 2) * kanvas.clientWidth, ((1 - bassin.y) / 2) * kanvas.clientHeight, insan.visible && bassin.z < 1 && u < 95 && (!iceride || simdi.cati > 0.5), rota.length ? 'yol' : IS[konum]?.[1] ?? 'bos');
  }

  // Isigin izledigi yer: insan su an hangi odanin icinde
  let bulunan = 'salon';
  function neredeyim() {
    const p = insan.position, k = p.y > KAT * 0.55 ? 1 : 0; let o = Object.keys(ODALAR).find((a) => { const r = ODALAR[a]; return r.kat === k && p.x > r.x[0] && p.x < r.x[1] && p.z > r.z[0] && p.z < r.z[1]; });
    if (p.z < -3.8 && p.x < 0 && p.y > 0.2 && p.y < KAT + 0.05) o = 'merdiven'; // tavan isigi soner, basamaklar yanar
    o ??= p.z > 4 && p.z < 7.2 && p.x < 10 ? 'teras' : p.z > 4 ? 'bahce' : 'disari'; if (o !== bulunan) { delete elle[bulunan]; delete elle[o]; bulunan = o; odaDegisti(o); }
    if (k !== sonKat) { sonKat = k; if (kat !== k && emir) katSec(k); } // kendi gezerken bakilan kati degistirmez
  }

  // ---------- Kosullar -> goruntu ----------
  const GOK = [[0, 0x070d18, 0x16243a], [5.5, 0x14223a, 0x3b4560], [7, 0x6f93b5, 0xe8b08c], [9, 0x6ba6cf, 0xc4dfe9], [15, 0x5f9fcb, 0xcbe1e6], [17.3, 0x5d7fa8, 0xefb184], [18.6, 0x263654, 0x8a7a92], [20, 0x0d1626, 0x27364f], [24, 0x070d18, 0x16243a]].map(([t, a, b]) => [t, new THREE.Color(a), new THREE.Color(b)]);
  const beyaz = new THREE.Color(0xf4f7f8), gri = new THREE.Color(), KARLI = [[M.orman, 0.65], [M.tepe, 0.8]].map(([mal, k]) => ({ mal, k, asil: mal.color.clone() }));
  const simdi = { saat: 19.67, kar: 0, yagmur: 0, perde: 0, kapi: 0, garaj: 0, cati: 0, ust: 0, kombi: 0, oda: {} };
  let hedef = { saat: 19.67, hava: 'karli', karar: null }, ilk = true;
  simdi.lamba = {}; for (const o in ODALAR) simdi.oda[o] = simdi.lamba[o] = 0;

  const zincir = efektKur(cizici, sahne, kamera, { gokUst: gokKubbe.material.uniforms.ust.value, gokAlt: gokKubbe.material.uniforms.alt.value });
  zincir.kalite(kalite);
  const efektler = { noise: true, normal: true, roughness: true, ao: true, golge: true, yagmur: true, kar: true, ssr: true, blur: true };
  function efekt(ad, a) {
    efektler[ad] = a; if (ad in zincir.acik) zincir.acik[ad] = a;
    if (ad === 'normal') kabartmaAc(a); if (ad === 'noise') ortak.uNoise.value = +a; if (ad === 'roughness') ortak.uMat.value = +a;
  }
  function kaliteSec(k) { kalite = k; cizici.setPixelRatio(oran()); zincir.kalite(k); boyutla(); }

  function boya() {
    const s = simdi.saat, i = Math.max(1, GOK.findIndex((g) => g[0] >= s)), a = GOK[i - 1], b = GOK[i], t = (s - a[0]) / (b[0] - a[0]);
    const kapali = Math.max(simdi.kar, simdi.yagmur), yuk = Math.sin(((s - 6) / 12.5) * Math.PI), gunduz = THREE.MathUtils.smoothstep(yuk, -0.12, 0.35);
    const U = gokKubbe.material.uniforms; U.ust.value.lerpColors(a[1], b[1], t); U.alt.value.lerpColors(a[2], b[2], t);
    gri.setHex(0x9aa9b0).multiplyScalar(0.06 + gunduz * 0.94); U.ust.value.lerp(gri, kapali * 0.75); U.alt.value.lerp(gri, kapali * 0.7); sahne.fog.color.copy(U.alt.value);
    { const u = K.uzak * carpan(); sahne.fog.near = Math.max(34, u * 0.92) - kapali * 8; sahne.fog.far = Math.max(34, u * 0.92) + 72 - kapali * 16; } su.position.x = dalgaYer.value.x = K.x; su.position.z = dalgaYer.value.y = K.z; gokKubbe.position.copy(kamera.position);
    const aci = ((s - 6) / 12.5) * Math.PI; gunduz > 0.02 ? gunes.position.set(Math.cos(aci) * 45, Math.max(6, yuk * 50), 32) : gunes.position.set(-25, 38, 25);
    gunes.color.setHex(gunduz > 0.02 ? 0xfff1d6 : 0x9db8e8).lerp(gri.setHex(0xffa865), gunduz > 0.02 ? Math.max(0, 0.6 - yuk) : 0);
    gunes.intensity = gunduz > 0.02 ? gunduz * 3.2 * (1 - kapali * 0.7) : 0.5; gok.intensity = 0.34 + gunduz * 0.86; sahne.environmentIntensity = 0.06 + gunduz * 0.44; gok.color.copy(U.ust.value).lerp(beyaz, 0.55);
    for (const k of KARLI) k.mal.color.copy(k.asil).lerp(beyaz, simdi.kar * k.k);
    ortak.uKar.value = efektler.kar ? simdi.kar : 0; ortak.uIslak.value = efektler.yagmur ? simdi.yagmur : 0; gunes.shadow.radius = efektler.golge ? 3 + kapali * 5 : 0;
    suMal.color.setHex(0x2b6675).multiplyScalar(0.35 + gunduz * 0.65);
    const gece = 1 - gunduz; M.lamba.emissiveIntensity = gece * 3; M.havuz.emissiveIntensity = gece * 0.35;
    for (const o in ODALAR) { // tavan ve masa lambasi ayni isik kaynagini paylasir, yeri hangisi yaniyorsa oraya kayar
      const l = simdi.lamba[o], tv = simdi.oda[o], r = ODALAR[o], yakinTavan = o === tavanOda ? tavanGuc : 0; odaIsik[o].intensity = tv * (1.5 + gece * (simdi.cati > 0.5 ? 3.5 : 14)) * (1 + (1 - yakinTavan) * 2.2) + l * (1.6 + gece * 3.4);
      if (LAMBA[o]) { LAMBA[o].emissiveIntensity = l * 3.4; odaIsik[o].position.set((r.x[0] + r.x[1]) / 2, r.kat * KAT + 2.5, (r.z[0] + r.z[1]) / 2).lerp(cihaz.yer[o], l * (1 - tv)); } CAM[o].emissiveIntensity = simdi.oda[o] * (0.15 + gece * 0.75); PERDE[o].emissiveIntensity = simdi.oda[o] * gece * 0.75; CAM[o].opacity = 0.28 + simdi.oda[o] * 0.12; }
    M.ates.emissiveIntensity = simdi.kombi * 2.2; cizici.toneMappingExposure = 0.96 + gece * 0.34;
  }
  function yagisCiz(dt, z) {
    const ic = simdi.cati > 0.3, k = hedef.hava === 'karli', y = hedef.hava === 'yagmurlu'; kar.visible = simdi.kar > 0.05 && efektler.kar; yagmur.visible = simdi.yagmur > 0.05 && efektler.yagmur;
    if (!k && !y && !kar.visible && !yagmur.visible) return;
    const kp = karGeo.attributes.position, yp = yagmurGeo.attributes.position, hiz = kar.visible && !yagmur.visible ? 2.1 : 19;
    for (let i = 0; i < KAR; i++) {
      const j = i * 3; let x = yagisYeri[j], yy = (yagisYeri[j + 1] -= dt * hiz * (0.7 + (i % 7) * 0.09)), zz = yagisYeri[j + 2]; if (yy < -1) yy = yagisYeri[j + 1] = 26;
      const evde = (x > -11 && x < 11 && zz > -6 && zz < 5.5) || (x > 11 && x < 18 && zz > -10.5 && zz < -3.5); if (evde && (ic || yy < 7)) yy = -40;
      if (kar.visible) kp.setXYZ(i, x + Math.sin(z * 0.8 + i) * 0.5 + Math.sin(z * 0.23 + x * 0.15) * 1.4, yy, zz + Math.cos(z * 0.6 + i) * 0.4 + Math.sin(z * 0.17 + yy * 0.2) * 0.9);
      if (yagmur.visible && i < YAGMUR) { yp.setXYZ(i * 2, x, yy, zz); yp.setXYZ(i * 2 + 1, x + 0.08, yy + 0.55 + (i % 5) * 0.12, zz); }
    }
    kp.needsUpdate = kar.visible; yp.needsUpdate = yagmur.visible;
  }
  function yuru(dt, z) {
    gunuYasa(dt);
    const pz = insan.position, merdivende = pz.y > 0.2 && pz.y < KAT; let kalan = dt * (merdivende ? 1.15 : pz.z < -5.5 ? 4 : pz.z > 6 ? 2.6 : 2.1), yuruyor = false;
    while (rota.length && kalan > 0 && !kisi.mesgul()) {
      const [x, zz, y] = NOKTA[rota[0]], fark = new THREE.Vector3(x, y + 0.12, zz).sub(insan.position), u = fark.length(); yuruyor = true;
      if (u > 0.05) { const h = Math.atan2(fark.x, fark.z); let f = h - insan.rotation.y; f = Math.atan2(Math.sin(f), Math.cos(f)); insan.rotation.y += f * Math.min(1, dt * 10); }
      if (u <= kalan) { insan.position.add(fark); kalan -= u; konum = rota.shift(); } else { insan.position.addScaledVector(fark, kalan / u); kalan = 0; }
    }
    kisi.guncelle(dt, z, yuruyor, rota.length > 0, konum); neredeyim(); basamak(dt, insan.position, !!hedef.karar?.karanlik);
    // insan catinin altindayken disaridan camdan gorunur; ust kat kalkinca kaybolmasin diye katla birlikte gizlenir
    insan.visible = !(insan.position.y > KAT * 0.75 && simdi.ust > 0.2);
  }

  function kare(dt, z, cizdir = true) {
    const hizli = ilk || azHareket, yak = (a, b, h) => (hizli ? b : THREE.MathUtils.damp(a, b, h, dt)), k = hedef.karar;
    simdi.saat = yak(simdi.saat, hedef.saat, 4); simdi.kar = yak(simdi.kar, hedef.hava === 'karli' ? 1 : 0, 1.6); simdi.yagmur = yak(simdi.yagmur, hedef.hava === 'yagmurlu' ? 1 : 0, 2.5);
    if (k) { simdi.perde = yak(simdi.perde, k.perde === 'kapali' ? 1 : 0, 2.5); simdi.kombi = yak(simdi.kombi, k.kombi ? 1 : 0, 3); for (const o in ODALAR) { simdi.oda[o] = yak(simdi.oda[o], odaYanik(o) ? 1 : 0, 7); simdi.lamba[o] = yak(simdi.lamba[o], acik['lamba-' + o] ? 1 : 0, 9); } }
    cihaz.guncelle(dt, durum); kedi.guncelle(dt, z, azHareket);
    const p = insan.position; simdi.kapi = yak(simdi.kapi, acik.kapi || Math.hypot(p.x, p.z + 5) < 1.8 ? 1 : 0, 7); simdi.garaj = yak(simdi.garaj, acik.garajKapi || (p.x > 9 && p.z < -4) ? 1 : 0, 3);
    dokunIsle(dt); kameraKoy(dt); if (k) tavanTasi(dt, k);
    for (const n of perdeler) n.scale.x = 0.12 + simdi.perde * 0.88;
    kapi.rotation.y = simdi.kapi * 1.7; garajKapi.scale.y = 1 - simdi.garaj * 0.92; garajKapi.position.y = simdi.garaj * 2.4;
    cati.position.y = garajCati.position.y = simdi.cati * 22; cati.visible = garajCati.visible = simdi.cati < 0.9; ust.position.y = simdi.ust * 22; ust.visible = simdi.ust < 0.9; kanat.scale.y = 1 - simdi.cati * 0.35;
    tekne.position.y = -1.2 + Math.sin(z * 1.1) * 0.05; tekne.rotation.z = Math.sin(z * 0.9) * 0.02; dalga.value = z;
    yuru(dt, z); boya(); yagisCiz(dt, z); if (cizdir) zincir.ciz(dt, z, efektler.yagmur ? simdi.yagmur : 0, !azHareket); kisiyiBildir(); ilk = false;
  }

  // ---------- Boyut ve dongu: ekranda degilse calismaz ----------
  function boyutla() { const w = kanvas.clientWidth, h = kanvas.clientHeight; if (!w || !h) return; cizici.setSize(w, h, false); { const b = cizici.getDrawingBufferSize(new THREE.Vector2()); zincir.boyut(b.x, b.y); } kamera.aspect = w / h; kamera.updateProjectionMatrix(); }
  const izle = new ResizeObserver(boyutla); izle.observe(kanvas);
  boyutla();
  let son = 0, z = 0, yavas = 0, sayi = 0; const dongu = (t) => {
    const ham = (t - son) / 1000 || 0.016, dt = Math.min(0.05, Math.max(0.001, ham)); son = t;
    if (ham < 0.25 && ++sayi > 45) { yavas = yavas * 0.96 + ham * 0.04; if (yavas > 0.034 && kalite > 0) { kaliteSec(kalite - 1); sayi = yavas = 0; } } // 33 karenin altinda kaliteyi dusur
    z += dt; kare(dt, azHareket ? 0 : z); };
  const gorunur = new IntersectionObserver(([e]) => cizici.setAnimationLoop(e.isIntersecting ? dongu : null)); gorunur.observe(kanvas);

  return {
    ayarla(kosul, karar) { hedef = { saat: kosul.saat, hava: kosul.hava, derece: kosul.derece, karar }; },
    git, katSec, yaklas, don, kaydir, bakis: H, mamaVer: kedi.mamaVer, ogunSec: (g) => { ogun = g; }, kap: kedi.kap, kediDurum: kedi.durum, evDon, odayaBak, bas, durum, yananlar: () => Object.keys(ODALAR).filter((o) => odaYanik(o) || acik['lamba-' + o]), cihazlar: cihaz.liste, efekt, kaliteSec,
    ilerlet(sn) { for (let t = 0; t < sn; t += 0.05) { z += 0.05; kare(0.05, z, t + 0.16 > sn); } }, // yalnizca deneme ve ekran goruntusu icin
    bilgi: () => ({ konum, kalite, kareMs: Math.round(yavas * 1000), bulunan, kat, yakin, uzak: +K.uzak.toFixed(1), cizim: cizici.info.render.calls, ucgen: cizici.info.render.triangles }),
    kapat() { cizici.setAnimationLoop(null); izle.disconnect(); gorunur.disconnect(); zincir.kapat(); cizici.dispose(); },
  };
}
