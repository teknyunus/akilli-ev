// Procedural noise ile uretilen yuzey dokulari. Hazir gorsel yok: her doku
// acilista hesaplanir, ondan normal map (kabartma) ve roughness map (matlik) cikar.
import * as THREE from 'three';

const BOY = { ahsap: 512, mermer: 512 }; // yakindan bakilan dokular daha ayrintili

// Kenarlari birbirine uyan (dosenebilir) gurultu
function gurultu(px, py, tohum) {
  const h = (x, y) => { const s = Math.sin(((x % px) + px) % px * 127.1 + ((y % py) + py) % py * 311.7 + tohum * 74.7) * 43758.5453; return s - Math.floor(s); };
  return (u, v) => {
    const x = u * px, y = v * py, xi = Math.floor(x), yi = Math.floor(y), a = x - xi, b = y - yi, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b);
    return (h(xi, yi) * (1 - s) + h(xi + 1, yi) * s) * (1 - t) + (h(xi, yi + 1) * (1 - s) + h(xi + 1, yi + 1) * s) * t;
  };
}
// Katman katman gurultu (fBm)
function fbm(px, py, kat, tohum) {
  const k = Array.from({ length: kat }, (_, i) => gurultu(px * 2 ** i, py * 2 ** i, tohum + i));
  return (u, v) => { let t = 0, a = 0.5, top = 0; for (const f of k) { t += f(u, v) * a; top += a; a *= 0.5; } return t / top; };
}
const yumusak = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Her doku: yukseklik (0-1) ve matlik carpani (0-1)
const TARIF = {
  siva: () => { const a = fbm(12, 12, 4, 1), b = fbm(3, 3, 2, 9); return (u, v) => { const h = a(u, v) * 0.7 + b(u, v) * 0.3; return [h, 0.8 + h * 0.2]; }; },
  ahsap: () => {
    const damar = fbm(3, 40, 3, 4), dalga = fbm(2, 4, 2, 7), ton = gurultu(2, 8, 21);
    return (u, v) => { const t = v * 8, i = Math.floor(t), f = t - i, ara = yumusak(0, 0.05, Math.min(f, 1 - f)), h = damar(u, (v + dalga(u, v) * 0.03) % 1) * 0.5 + ton((i % 2) / 2 + 0.1, (i + 0.01) / 8) * 0.5; return [h * ara, 0.55 + h * 0.35 + (1 - ara) * 0.1]; };
  },
  tas: () => {
    const yuz = fbm(10, 10, 4, 3), ton = gurultu(4, 4, 31);
    return (u, v) => { const y = v * 4, j = Math.floor(y), x = u * 4 + (j % 2) * 0.5, i = Math.floor(x) % 4, fx = x - Math.floor(x), fy = y - j, ara = yumusak(0.01, 0.07, Math.min(fx, 1 - fx, fy, 1 - fy)), h = 0.45 + yuz(u, v) * 0.3 + ton(i / 4, j / 4) * 0.25; return [h * ara, 0.7 + yuz(u, v) * 0.3]; };
  },
  kiremit: () => {
    const kir = fbm(8, 8, 3, 6), ton = gurultu(8, 6, 41);
    return (u, v) => { const y = v * 6, j = Math.floor(y), fy = y - j, x = u * 8 + (j % 2) * 0.5, i = Math.floor(x) % 8, fx = x - Math.floor(x), h = (1 - fy) * 0.55 + Math.sin(fx * Math.PI) * 0.25 + kir(u, v) * 0.1 + ton(i / 8, j / 6) * 0.1; return [h, 0.55 + kir(u, v) * 0.45]; };
  },
  toprak: () => { const a = fbm(16, 16, 4, 5), b = fbm(4, 4, 3, 15); return (u, v) => { const h = a(u, v) * 0.55 + b(u, v) * 0.45; return [h, 0.85 + h * 0.15]; }; },
  kumas: () => { const a = fbm(10, 10, 2, 12); return (u, v) => { const x = u * 40, y = v * 40, c = (Math.floor(x) + Math.floor(y)) % 2, p = c ? Math.sin((x % 1) * Math.PI) : Math.sin((y % 1) * Math.PI); return [0.25 + p * 0.45 + a(u, v) * 0.3, 0.9]; }; },
  mermer: () => { const a = fbm(3, 3, 5, 17), b = fbm(5, 5, 4, 27); return (u, v) => { const s = Math.abs(a(u, v) - 0.5) * 2, h = yumusak(0, 0.09, s) * 0.6 + yumusak(0, 0.2, Math.abs(b(u, v) - 0.5) * 2) * 0.4; return [h, 0.9]; }; },
  metal: () => { const a = fbm(2, 90, 2, 8); return (u, v) => { const h = a(u, v); return [h, 0.6 + h * 0.4]; }; },
};
const hazir = {};
function dokuUret(ad, siddet) {
  if (hazir[ad]) return hazir[ad];
  const N = BOY[ad] ?? 256, f = TARIF[ad](), H = new Float32Array(N * N), mat = new Uint8Array(N * N * 4), nor = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, [h, r] = f(x / N, y / N); H[i] = h; mat.set([255, Math.min(255, r * 255), Math.min(255, h * 255), 255], i * 4); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { // yuksekligin egiminden kabartma yonu
    const g = (a, b) => H[((y + b + N) % N) * N + ((x + a + N) % N)], dx = (g(-1, 0) - g(1, 0)) * siddet, dy = (g(0, -1) - g(0, 1)) * siddet, u = Math.hypot(dx, dy, 1);
    nor.set([(dx / u) * 127 + 128, (dy / u) * 127 + 128, (1 / u) * 127 + 128, 255], (y * N + x) * 4);
  }
  const doku = (d) => { const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
  return (hazir[ad] = { nor: doku(nor), mat: doku(mat) });
}

// Butun yuzeylerin ortak ayarlari: hava buradan islenir
export const ortak = { uKar: { value: 0 }, uIslak: { value: 0 }, uNoise: { value: 1 }, uMat: { value: 1 } };
const giyinen = [];
export const kabartmaAc = (a) => giyinen.forEach((g) => g.mal.normalScale.setScalar(a ? g.n : 0));

/** tip: doku adi, m: kac metrede bir tekrar, n: kabartma, k: renk oynamasi, kar: tutan kar, yan: yansima, islak: yagmurda parlar */
export function giydir(mal, { tip, m = 2, n = 0.6, k = 0.5, kar = 0, yan = 0, islak = 0, renk2 = null, duvar = false }) {
  const d = dokuUret(tip, 5);
  mal.normalMap = d.nor.clone(); mal.roughnessMap = d.mat.clone();
  for (const t of [mal.normalMap, mal.roughnessMap]) t.repeat.setScalar(1 / m);
  mal.normalScale.setScalar(n); giyinen.push({ mal, n });
  mal.onBeforeCompile = (g) => {
    Object.assign(g.uniforms, ortak, { uYer: { value: new THREE.Vector4(k, kar, yan, islak) }, uRenk2: { value: new THREE.Color(renk2 ?? 0) }, uIki: { value: renk2 === null ? 0 : 1 }, uDuvar: { value: duvar ? 1 : 0 } });
    g.vertexShader = 'varying vec3 vYer;\n' + g.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vYer = (modelMatrix * vec4(transformed, 1.)).xyz;');
    g.fragmentShader = 'varying vec3 vYer; uniform vec4 uYer; uniform vec3 uRenk2; uniform float uKar, uIslak, uNoise, uMat, uIki, uDuvar; float yanK;\n' + g.fragmentShader
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float yks = texelRoughness.b;
        diffuseColor.rgb = mix(diffuseColor.rgb * mix(1., .55 + .9 * yks, uYer.x * uNoise), mix(uRenk2, diffuseColor.rgb, smoothstep(.2, .85, yks)), uIki * uNoise);
        roughnessFactor = mix(roughness, roughnessFactor, uMat);
        vec3 dn = inverseTransformDirection(normal, viewMatrix);
        // evin ve garajin icine kar da yagmur da girmez
        bool ic = (abs(vYer.x) < 5.05 && vYer.z > -5.05 && vYer.z < 4.05 && vYer.y < 6.35) || (abs(vYer.x) > 4.95 && abs(vYer.x) < 10.05 && vYer.z > -4.05 && vYer.z < 4.65 && vYer.y < 4.35) || (vYer.x > 11.45 && vYer.x < 17.55 && vYer.z > -10.05 && vYer.z < -3.95 && vYer.y < 2.9);
        if (uDuvar > .5) { // cephe disarida yesil, iceride badana; kesit yuzeyi krokideki gibi koyu
          if (dn.y > .9) diffuseColor.rgb = vec3(.035, .04, .037); else if (ic) diffuseColor.rgb = vec3(.79, .765, .715) * (.96 + .08 * yks);
        }
        float acik = ic ? 0. : 1.;
        float karM = acik * uYer.y * smoothstep(.0, .35, uKar * (smoothstep(.1, .75, dn.y) * 1.25 + (yks - .5) * .5 * uNoise) - .3);
        float su = acik * uIslak * uYer.w * smoothstep(.3, .9, dn.y);
        diffuseColor.rgb = mix(diffuseColor.rgb * (1. - .4 * su), vec3(.86, .9, .94), karM);
        roughnessFactor = mix(mix(roughnessFactor, .2, su), .95, karM);
        yanK = max(uYer.z, su * (.35 + .3 * (1. - yks))) * (1. - karM);`)
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n gl_FragColor.a = 1. - yanK;'); // alfa kanali: yansima miktari
  };
}

// Parcalarin UV'si metre cinsinden yeniden hesaplanir; doku her yuzeyde ayni boyda gorunur
export function metreUV(geo) {
  const p = geo.attributes.position, uv = new Float32Array(p.count * 2), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), t = new THREE.Vector3(), s = new THREE.Vector3(), yuk = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    n.subVectors(b, a).cross(s.subVectors(c, a)).normalize();
    if (Math.abs(n.y) > 0.97 || !Number.isFinite(n.x)) { t.set(1, 0, 0); s.set(0, 0, -1); } else { t.crossVectors(yuk, n).normalize(); s.crossVectors(n, t); }
    [a, b, c].forEach((q, j) => { uv[(i + j) * 2] = q.dot(t); uv[(i + j) * 2 + 1] = q.dot(s); });
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}
