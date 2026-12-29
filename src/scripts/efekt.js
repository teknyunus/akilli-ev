// Ekran uzayi efektleri: ambient occlusion, screen space reflection, motion blur.
// Sahne bir kez cizilir; renk + derinlikten ucu de burada hesaplanir.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const ORTAK = `
  precision highp float; varying vec2 vUv;
  uniform sampler2D tRenk, tDerin; uniform mat4 uP, uPi; uniform vec2 uPx;
  vec3 yer(vec2 uv) { vec4 p = uPi * vec4(vec3(uv, textureLod(tDerin, uv, 0.).r) * 2. - 1., 1.); return p.xyz / p.w; }
  vec3 yon(vec2 uv, vec3 c) { // derinlikten yuzey yonu
    vec3 l = c - yer(uv - vec2(uPx.x, 0.)), r = yer(uv + vec2(uPx.x, 0.)) - c, b = c - yer(uv - vec2(0., uPx.y)), t = yer(uv + vec2(0., uPx.y)) - c;
    return normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(b.z) < abs(t.z) ? b : t));
  }`;
const KOSE = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

const AO = `${ORTAK}
  void main() {
    if (texture2D(tDerin, vUv).r > .99999) { gl_FragColor = vec4(1., 400., 0., 1.); return; }
    vec3 c = yer(vUv), n = yon(vUv, c); float R = min(.9, .3 * -c.z / uP[1][1]), top = 0.; // yakinda yaricap kuculur, koseler islenmis gibi kararmaz
    vec2 q = mod(floor(gl_FragCoord.xy), 4.); float aci = (q.x + q.y * 4.) / 16. * 6.2832;
    float ekran = min(R * uP[1][1] * .5 / -c.z, .22), oran = uPx.x / uPx.y;
    for (int i = 0; i < AO_N; i++) { // yakin yuzeyler isigi ne kadar kapatiyor
      float a = (float(i) + .5) / float(AO_N), t = aci + a * 6.2832 * 5.;
      vec3 v = yer(vUv + vec2(cos(t) * oran, sin(t)) * a * ekran) - c;
      float vv = dot(v, v), f = max(R * R - vv, 0.);
      top += f * f * f * max((dot(v, n) - .015 + c.z * .0012) / (vv + .05), 0.);
    }
    float ao = max(0., 1. - top * 3.4 / (pow(R, 6.) * float(AO_N)));
    gl_FragColor = vec4(mix(ao, 1., smoothstep(45., 90., -c.z)), -c.z, 0., 1.);
  }`;

const BIRLESTIR = `${ORTAK}
  uniform sampler2D tAO; uniform vec2 uAoPx; uniform float uAo, uSsr, uT, uYagmur, uSisYakin, uSisUzak; uniform mat4 uKam; uniform vec3 uUst, uAlt;
  float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float gur(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
  vec2 halka(vec2 p) { // yagmur damlasinin actigi halkalar
    vec2 t = vec2(0.);
    for (int k = 0; k < 2; k++) { vec2 pp = p * (1.6 + float(k)) + float(k) * 7.3, i = floor(pp), f = fract(pp) - .5; float s = h(i + float(k)), z = fract(uT * .9 + s); vec2 d = f - (vec2(h(i + 3.1), h(i + 8.7)) - .5) * .5; float r = length(d); t += d / (r + .01) * sin((r - z * .45) * 45.) * smoothstep(.07, 0., abs(r - z * .45)) * (1. - z); }
    return t;
  }
  void main() {
    vec4 ham = texture2D(tRenk, vUv); vec3 renk = ham.rgb; float yan = clamp(1. - ham.a, 0., 1.), d = texture2D(tDerin, vUv).r;
    if (d < .99999) {
      vec3 c = yer(vUv);
      if (uAo > 0.) { // 4x4 kenar koruyan yumusatma
        float t = 0., w = 0.;
        for (int x = 0; x < 4; x++) for (int y = 0; y < 4; y++) { vec2 s = texture2D(tAO, vUv + (vec2(float(x), float(y)) - 1.5) * uAoPx).rg; float k = max(1e-3, 1. - abs(s.g + c.z) * 2.5); t += s.r * k; w += k; }
        renk *= mix(1., t / w, uAo);
      }
      if (yan > .02 && uSsr > 0.) {
        bool su = yan > .6; vec3 n = yon(vUv, c), V = normalize(c), dunya = (uKam * vec4(c, 1.)).xyz; vec2 e = vec2(0.);
        if (su) { vec2 p = dunya.xz * .9 + vec2(uT * .25, uT * .18); e = (vec2(gur(p + .1) - gur(p - .1), gur(p + 9.1) - gur(p + 8.9)) * .22 + (vec2(gur(p * 3.1), gur(p * 3.1 + 5.)) - .5) * .035) * smoothstep(70., 5., -c.z); }
        if (uYagmur > .05) e += halka(dunya.xz) * (su ? .12 : .07) * uYagmur * smoothstep(40., 8., -c.z);
        if (su || uYagmur > .05 && yan > .25) n = normalize((vec4(normalize(vec3(e.x, 1., e.y)), 0.) * uKam).xyz);
        vec3 R = reflect(V, n), bul = vec3(0.); float var = 0., t = .12 + h(gl_FragCoord.xy) * .12, once = 0.; vec2 uv = vUv;
        if (dot(R, n) > 0.) for (int i = 0; i < SSR_N; i++) { // isini derinlik haritasinda adim adim ilerlet
          vec3 p = c + n * .03 + R * t; vec4 k = uP * vec4(p, 1.); uv = k.xy / k.w * .5 + .5;
          if (k.w <= 0. || uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) break;
          float z = yer(uv).z;
          if (p.z < z - .01) {
            if (z - p.z < .5 + t * .14) {
              float a = once, b = t;
              for (int j = 0; j < 5; j++) { float o = (a + b) * .5; vec3 q = c + n * .03 + R * o; vec4 kk = uP * vec4(q, 1.); vec2 u2 = kk.xy / kk.w * .5 + .5; if (q.z < yer(u2).z) { b = o; uv = u2; } else a = o; }
              bul = min(textureLod(tRenk, uv, 0.).rgb, 4.); vec2 kn = smoothstep(vec2(0.), vec2(.08), uv) * smoothstep(vec2(0.), vec2(.08), 1. - uv); var = kn.x * kn.y; break;
            }
          }
          once = t; t *= SSR_K; t += .04;
        }
        vec3 Rw = (uKam * vec4(R, 0.)).xyz, gok = mix(uAlt, uUst, smoothstep(0., .45, Rw.y));
        float fr = mix(su ? .1 : .25, 1., pow(1. - clamp(dot(-V, n), 0., 1.), su ? 3.5 : 2.)), g = yan * fr * uSsr * (1. - smoothstep(uSisYakin, uSisUzak, -c.z));
        renk = yan > .3 ? mix(renk, mix(gok, bul, var), g) : mix(renk, bul, g * var);
      }
    }
    gl_FragColor = vec4(renk, 1.);
  }`;

const SON = `precision highp float; varying vec2 vUv; uniform sampler2D tSon, tDerin; uniform mat4 uVPi, uOnceVP; uniform float uMb;
  void main() {
    vec3 c = texture2D(tSon, vUv).rgb;
    if (uMb > 0.) { // kamera hizi: bu nokta onceki karede ekranin neresindeydi
      vec4 w = uVPi * vec4(vec3(vUv, texture2D(tDerin, vUv).r) * 2. - 1., 1.); w /= w.w; vec4 o = uOnceVP * w;
      if (o.w > 0.) {
        vec2 v = (vUv - (o.xy / o.w * .5 + .5)) * uMb; float u = length(v); v *= min(1., .035 / max(u, 1e-5));
        if (u > .0008) { float j = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) - .5; for (int i = 1; i < 9; i++) c += textureLod(tSon, vUv - v * ((float(i) + j) / 9. - .5), 0.).rgb; c /= 9.; }
      }
    }
    gl_FragColor = vec4(c, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    vec3 q = gl_FragColor.rgb; q = mix(q, q * q * (3. - 2. * q), .65); gl_FragColor.rgb = mix(vec3(dot(q, vec3(.299, .587, .114))), q, 1.2); // hafif kontrast
  }`;

export function efektKur(cizici, sahne, kamera, { gokUst, gokAlt }) {
  const hedef = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
  const aoH = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }), sonH = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  const U = { tRenk: { value: hedef.texture }, tDerin: { value: hedef.depthTexture }, uP: { value: kamera.projectionMatrix }, uPi: { value: kamera.projectionMatrixInverse }, uPx: { value: new THREE.Vector2() } };
  const mal = (fragmentShader, uniforms, defines = {}) => new THREE.ShaderMaterial({ vertexShader: KOSE, fragmentShader, uniforms, defines, depthTest: false, depthWrite: false });
  const aoM = mal(AO, { ...U }, { AO_N: 14 });
  const birM = mal(BIRLESTIR, { ...U, tAO: { value: aoH.texture }, uAoPx: { value: new THREE.Vector2() }, uAo: { value: 1 }, uSsr: { value: 1 }, uT: { value: 0 }, uYagmur: { value: 0 }, uSisYakin: { value: 60 }, uSisUzak: { value: 170 }, uKam: { value: kamera.matrixWorld }, uUst: { value: gokUst }, uAlt: { value: gokAlt } }, { SSR_N: 34, SSR_K: '1.14' });
  const VP = new THREE.Matrix4(), sonM = mal(SON, { tSon: { value: sonH.texture }, tDerin: U.tDerin, uVPi: { value: new THREE.Matrix4() }, uOnceVP: { value: new THREE.Matrix4() }, uMb: { value: 0 } });
  const kare = new FullScreenQuad(), ciz = (m, h) => { kare.material = m; cizici.setRenderTarget(h); kare.render(cizici); };
  const acik = { ao: true, ssr: true, blur: true }; let ilk = true;

  return {
    acik,
    kalite(k) { // 2: tam, 1: orta, 0: hafif
      aoM.defines.AO_N = k > 1 ? 14 : 8; birM.defines.SSR_N = k > 1 ? 34 : 18; birM.defines.SSR_K = k > 1 ? '1.14' : '1.3'; aoM.needsUpdate = birM.needsUpdate = true;
      const s = k > 1 ? 4 : k ? 2 : 0; if (hedef.samples !== s) { hedef.samples = s; hedef.dispose(); }
    },
    boyut(w, h) {
      hedef.setSize(w, h); sonH.setSize(w, h); const aw = Math.ceil(w / 2), ah = Math.ceil(h / 2); aoH.setSize(aw, ah);
      U.uPx.value.set(1 / w, 1 / h); birM.uniforms.uAoPx.value.set(1 / aw, 1 / ah);
    },
    ciz(dt, z, yagmur, blurIzin) {
      cizici.setRenderTarget(hedef); cizici.render(sahne, kamera);
      const b = birM.uniforms; b.uAo.value = acik.ao ? 1 : 0; b.uSsr.value = acik.ssr ? 1 : 0; b.uT.value = z % 1000; b.uYagmur.value = yagmur; b.uSisYakin.value = sahne.fog.near; b.uSisUzak.value = sahne.fog.far;
      if (acik.ao) ciz(aoM, aoH);
      ciz(birM, sonH);
      VP.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse); if (ilk) sonM.uniforms.uOnceVP.value.copy(VP);
      sonM.uniforms.uVPi.value.copy(VP).invert(); sonM.uniforms.uMb.value = acik.blur && blurIzin ? Math.min(1, 0.012 / dt) : 0;
      ciz(sonM, null); sonM.uniforms.uOnceVP.value.copy(VP); ilk = false;
    },
    kapat() { for (const h of [hedef, aoH, sonH]) h.dispose(); for (const m of [aoM, birM, sonM]) m.dispose(); kare.dispose(); },
  };
}
