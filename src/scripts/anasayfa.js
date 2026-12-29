// Ana sayfanin davranisi. 3D motoru sayfa acildiktan sonra ayrica yuklenir, once resim gorunur.
import { kararVer, kurallariOku } from './kurallar.js';
const $ = (s) => document.querySelector(s), m = JSON.parse($('#metin').textContent), kosul = { saat: 19.75, hava: 'karli', derece: -4, oda: 'salon' };
const q = new URLSearchParams(location.search), kurallar = kurallariOku(), sayi = (ad, a, b) => { const v = parseFloat(q.get(ad)); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : null; };
kosul.saat = sayi('saat', 0, 23.75) ?? kosul.saat; kosul.derece = Math.round(sayi('derece', -15, 40) ?? kosul.derece); if (q.get('hava') in m.havalar) kosul.hava = q.get('hava');
$('#saat').value = kosul.saat; $('#derece').value = kosul.derece;
const etiket = $('.etiket'), katlar = $('.katlar'), isimler = Object.fromEntries([...document.querySelectorAll('.yunus')].map((e) => [e.dataset.kim, e])), ipucu = $('.ipucu'); let ev = null;
const adi = (id) => (id.startsWith('anahtar-') ? m.isigi.replace('{}', m.yer[id.slice(8)]) : id.startsWith('lamba-') ? m.lamba : m.yer[id]);

function guncelle() {
  const k = kararVer(kosul, kurallar), s = Math.floor(kosul.saat), dk = Math.floor((kosul.saat - s) * 60 + 0.001), manset = m.manset[k.baslik].replace('{}', k.kombi ?? 19);
  if ($('h1').textContent !== manset) $('h1').textContent = manset;
  $('#saatYazi').textContent = $('#ozetSaat').textContent = `${String(s).padStart(2, '0')}${m.ondalik === ',' ? '.' : ':'}${String(dk).padStart(2, '0')}`;
  $('#dereceYazi').textContent = $('#ozetDerece').textContent = `${kosul.derece}°`.replace('-', '−'); $('#ozetHava').textContent = m.havalar[kosul.hava];
  ev?.ayarla(kosul, k);
  const yanan = ev ? ev.yananlar() : Object.keys(k.isiklar).filter((o) => k.isiklar[o]);
  $('#d-kombi').textContent = k.kombi ? `${k.kombi}°` : m.durum.kombi === 'Heating' ? 'Off' : m.kapali;
  $('#d-isik').textContent = yanan.length > 2 ? `${yanan.length} ${m.ondalik === ',' ? 'oda' : 'rooms'}` : yanan.map((o) => m.yer[o]).join(', ') || (kosul.oda === 'merdiven' && k.karanlik ? m.yer.merdiven : m.durum.kombi === 'Heating' ? 'Off' : m.kapali);
  $('#d-perde').textContent = k.perde === 'kapali' ? m.kapali : m.acik; $('#d-kapi').textContent = k.kilit ? m.kilitli : m.acik; $('#d-panel').textContent = `${String(k.panel).replace('.', m.ondalik)} kW`;
  document.querySelectorAll('#hava button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === kosul.hava)));
}
$('#saat').addEventListener('input', (e) => { kosul.saat = +e.target.value; guncelle(); }); $('#derece').addEventListener('input', (e) => { kosul.derece = +e.target.value; guncelle(); });
$('#hava').addEventListener('click', (e) => {
  const k = e.target.dataset.k; if (!k) return; kosul.hava = k;
  if (k === 'karli' && kosul.derece > 1) kosul.derece = -4; if (k === 'yagmurlu' && kosul.derece < 2) kosul.derece = 9; if (k === 'gunesli' && kosul.derece < 5) kosul.derece = 24;
  $('#derece').value = kosul.derece; guncelle();
});
$('.odalar').addEventListener('click', (e) => e.target.dataset.k && ev?.git(e.target.dataset.k)); $('.evdon').addEventListener('click', () => ev?.evDon()); katlar.addEventListener('click', (e) => e.target.dataset.kat && ev?.katSec(+e.target.dataset.kat));
guncelle();

// ---------- Hurrem'in kabi: ogun saatleri ve miktari tarayicida saklanir ----------
const KAP = 'hanece-kap', kapAyar = { ogun1: 8, ogun2: 19, gram: 40 }; try { const s = JSON.parse(localStorage.getItem(KAP)) ?? {}; for (const k in kapAyar) if (Number.isFinite(s[k])) kapAyar[k] = s[k]; } catch {}
function kapYaz(kap = ev?.kap ?? { mama: 40, su: 90 }) { $('#ozetMama').textContent = m.kedi.ozet.replace('{}', Math.round(kap.mama)); $('#suYazi').textContent = m.ondalik === ',' ? `%${Math.round(kap.su)}` : `${Math.round(kap.su)}%`; $('#gramYazi').textContent = `${kapAyar.gram} g`; }
function mamaVer() { ev?.mamaVer(kapAyar.gram); $('#mamaBildir').textContent = m.kedi.verildi.replace('{}', kapAyar.gram); }
for (const k of ['ogun1', 'ogun2', 'gram']) { $('#' + k).value = kapAyar[k]; $('#' + k).addEventListener('input', (e) => { kapAyar[k] = +e.target.value; try { localStorage.setItem(KAP, JSON.stringify(kapAyar)); } catch {} ev?.ogunSec(kapAyar.gram); kapYaz(); }); }
$('#mamaVer').addEventListener('click', mamaVer); kapYaz();
// Saat bir ogunu gecince kap kendiliginden doldurur (kaydirarak ya da zaman akarken)
let oncekiSaat = kosul.saat; const ogunBak = () => { const a = oncekiSaat, b = kosul.saat; oncekiSaat = b; if ([kapAyar.ogun1, kapAyar.ogun2].some((o) => (b >= a ? a < o && b >= o : a - b > 12 && (o > a || o <= b)))) mamaVer(); };
$('#saat').addEventListener('input', ogunBak);
let akan = 0; $('#akit').addEventListener('click', (e) => { // 1 saniye = 6 dakika
  if (akan) { clearInterval(akan); akan = 0; } else akan = setInterval(() => { kosul.saat = (kosul.saat + 0.02) % 24; $('#saat').value = kosul.saat; guncelle(); ogunBak(); }, 200);
  e.target.textContent = akan ? m.durdur : m.akit; e.target.setAttribute('aria-pressed', String(!!akan)); });

async function baslat() {
  try {
    const { evKur } = await import('./ev3d.js');
    ev = evKur($('canvas'), {
      azHareket: matchMedia('(prefers-reduced-motion: reduce)').matches,
      odaDegisti: (o) => { kosul.oda = o; guncelle(); }, cihazDegisti: () => guncelle(),
      gorunumDegisti: ({ yakin, kat, uzakta }) => { $('.evdon').hidden = !uzakta; katlar.hidden = !yakin; katlar.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.kat === kat))); ipucu.classList.add('gizli'); },
      kapDegisti: kapYaz,
      kisiYeri: (kim, x, y, gorunur, is) => { const yunus = isimler[kim]; yunus.style.opacity = gorunur ? 1 : 0; yunus.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`; if (yunus.dataset.is !== is) { yunus.dataset.is = is; yunus.lastElementChild.textContent = (kim === 'yunus' ? m.yaptigi : m.kediYapar)[is]; } },
      ustunde: (id, x, y, durum) => { etiket.hidden = !id; if (id) { etiket.textContent = adi(id) + (durum === undefined ? '' : ` · ${(durum ? m.acik : m.kapali).toLocaleLowerCase(document.documentElement.lang)}`); etiket.style.transform = `translate(${Math.min(x + 14, innerWidth - 150)}px, ${y + 16}px)`; } },
    });
    guncelle(); ev.ogunSec(kapAyar.gram); kapYaz(); const oda = q.get('oda'); if (oda && oda in m.yer) { ev.odayaBak(oda); ev.git(oda); }
    if (q.has('efektler')) { $('.efektler').hidden = false; $('.efektler').addEventListener('change', (e) => ev.efekt(e.target.value, e.target.checked)); }
    ipucu.textContent = matchMedia('(pointer: coarse)').matches ? m.ipucuDokun : m.ipucu; document.querySelector('.sahne').classList.add('hazir'); if (import.meta.env.DEV) window.ev = ev;
  } catch (h) { console.error(h); ipucu.textContent = m.olmadi; $('canvas').hidden = true; }
}
// Once sayfa cizilsin, 3D sonra gelsin
const sonra = () => ('requestIdleCallback' in window ? requestIdleCallback(baslat, { timeout: 1500 }) : setTimeout(baslat, 400));
// Telefonda 3D ilk dokunusta yuklenir: sayfa hazir gorselle hemen acilir, pil ve veri bosa gitmez. Kuraldan ya da odadan gelen baglanti beklemez.
if (matchMedia('(max-width: 767px)').matches && !location.search) {
  const sahne = document.querySelector('.sahne'), olaylar = ['pointerdown', 'keydown', 'input'];
  const ilk = () => { olaylar.forEach((o) => sahne.removeEventListener(o, ilk)); ipucu.textContent = m.yukleniyor; setTimeout(baslat, 60); };
  ipucu.textContent = m.dokunAc; olaylar.forEach((o) => sahne.addEventListener(o, ilk)); guncelle();
} else document.readyState === 'complete' ? sonra() : addEventListener('load', sonra, { once: true });
