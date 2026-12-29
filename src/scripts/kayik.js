// Ahsap sandal: govde kesitlerden orulur, icinde oturaklar ve kurekler var.
import * as THREE from 'three';

export function kayikKur(ekle, g, M) {
  const BOY = 3.9, yum = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
  const en = (t) => 0.76 * Math.pow(Math.max(0, 1 - Math.pow(t, 2.7)), 0.72) * (0.7 + 0.3 * yum(0, 0.4, t));
  const kupeste = (t) => 0.66 + 0.32 * Math.pow(t, 2.4) + 0.08 * (1 - t) ** 2, omurga = (t) => 0.42 * Math.pow(t, 7);
  // t: kictan basa, u: sancaktan iskeleye. ic: ic yuzey biraz dar ve yukarida
  const nokta = (t, u, ic) => {
    const a = (Math.abs(u) * Math.PI) / 2, kaplama = ic ? 0.93 : 1 + 0.03 * ((Math.abs(u) * 6) % 1), k = omurga(t), s = kupeste(t), o = Math.pow(1 - Math.cos(a), 0.9);
    return [Math.sign(u) * en(t) * Math.pow(Math.sin(a), 0.78) * kaplama, (ic ? 0.05 : 0) + k + (s - k) * o, (t - 0.5) * BOY + 0.34 * Math.pow(t, 4) * o];
  };
  const yuzey = (ic) => {
    const T = 34, U = 72, v = [], uv = [], ix = [];
    for (let i = 0; i <= T; i++) for (let j = 0; j <= U; j++) { v.push(...nokta(i / T, (j / U) * 2 - 1, ic)); uv.push(j / U, i / T); }
    for (let i = 0; i < T; i++) for (let j = 0; j < U; j++) { const a = i * (U + 1) + j, b = a + U + 1; ic ? ix.push(a, b, a + 1, a + 1, b, b + 1) : ix.push(a, a + 1, b, a + 1, b + 1, b); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ix); geo.computeVertexNormals(); return geo;
  };
  ekle(g, M.koyuAhsap, yuzey(false)); ekle(g, M.ahsap, yuzey(true));
  // Kic aynasi
  { const s = new THREE.Shape(); for (let j = 0; j <= 30; j++) { const [x, y] = nokta(0, (j / 30) * 2 - 1, false); j ? s.lineTo(x, y) : s.moveTo(x, y); } ekle(g, M.koyuAhsap, new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }).translate(0, 0, -BOY / 2 - 0.02)); }
  const boru = (mal, n, r, k = 8) => ekle(g, mal, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n.map((p) => new THREE.Vector3(...p))), 48, r, k));
  const kenar = (u) => Array.from({ length: 22 }, (_, i) => nokta(i / 21, u, false)); boru(M.ahsap, kenar(1), 0.034); boru(M.ahsap, kenar(-1), 0.034); // kupeste
  boru(M.ahsap, Array.from({ length: 12 }, (_, i) => { const [x, y, z] = nokta(0.999, i / 11, false); return [0, y, z + 0.02]; }), 0.036); // bas bodoslama
  const kutu = (mal, w, h, l, x, y, z) => ekle(g, mal, new THREE.BoxGeometry(w, h, l).translate(x, y + h / 2, z));
  for (let i = -3; i <= 3; i++) kutu(M.ahsap, 0.125, 0.025, 2.75 - Math.abs(i) * 0.28, i * 0.135, 0.36, -0.25 - Math.abs(i) * 0.05); // taban tahtalari
  for (const t of [0.13, 0.42, 0.7]) kutu(M.ahsap, en(t) * 1.86, 0.045, 0.3, 0, 0.55, (t - 0.5) * BOY); // oturaklar
  for (const t of [0.2, 0.32, 0.55, 0.8]) boru(M.koyuAhsap, Array.from({ length: 15 }, (_, i) => { const [x, y, z] = nokta(t, (i / 14) * 1.9 - 0.95, true); return [x * 0.985, y + 0.012, z]; }), 0.02, 6); // kaburgalar
  for (const s of [-1, 1]) { // kurek ve iskarmoz
    const x = s * 0.3, eg = s * 0.1; ekle(g, M.ahsap, new THREE.CylinderGeometry(0.021, 0.025, 2.1, 12).rotateX(Math.PI / 2).rotateY(eg).translate(x, 0.63, 0.05));
    ekle(g, M.ahsap, new THREE.SphereGeometry(1, 16, 10).scale(0.085, 0.014, 0.32).translate(0, 0, 1.25).rotateY(eg).translate(x, 0.63, 0.05));
    const [kx, ky, kz] = nokta(0.5, s, false); ekle(g, M.metal, new THREE.TorusGeometry(0.045, 0.009, 8, 18, Math.PI * 1.5).rotateZ(-Math.PI / 4 + Math.PI).translate(kx, ky + 0.08, kz));
  }
  for (let i = 0; i < 4; i++) ekle(g, M.beyaz, new THREE.TorusGeometry(0.13 - i * 0.012, 0.014, 6, 26).rotateX(Math.PI / 2).translate(0, 0.4 + i * 0.024, 1.18)); // halat rodasi
  boru(M.beyaz, [[0, 0.98, 2.22], [-0.35, 0.72, 2.55], [-0.85, 0.7, 3.05], [-1.36, 0.98, 3.48]], 0.014, 6); // iskeleye bagli halat
}
