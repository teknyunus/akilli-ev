import { kurallariOku, kurallariYaz } from './kurallar.js';
const $ = (s) => document.querySelector(s), m = JSON.parse($('#metin').textContent), c = m.cumle; let liste = kurallariOku();
const eksi = (n) => String(n).replace('-', '−'), saatYaz = (n) => `${String(n).padStart(2, '0')}${m.dil === 'tr' ? '.' : ':'}00`;
const cumle = (r) => { const a = r.tip === 'hava' ? c.hava[r.deger] : c[r.tip].replace('{}', r.tip === 'saat' ? saatYaz(r.deger) : eksi(r.deger)), b = r.is === 'kombi' ? c.kombi.replace('{}', r.isDeger) : c[r.is][r.isDeger]; return `${a}${m.dil === 'en' ? ',' : ''} ${b}`; };
const secenek = (el, l, sec) => el.replaceChildren(...l.map(([v, a]) => new Option(a, v, false, String(v) === String(sec))));
const dizi = (a, b, adim) => Array.from({ length: Math.floor((b - a) / adim) + 1 }, (_, i) => a + i * adim);
const secili = () => ({ tip: $('#tip').value, deger: $('#deger').value, is: $('#is').value, isDeger: $('#isDeger').value, acik: true });
// Kurali 3D evde denemek icin kosula uyan bir adres
const adres = (r) => { const p = { saat: 19.75, hava: 'gunesli', derece: 14 }; if (r.tip === 'hava') Object.assign(p, { hava: r.deger, derece: { karli: -4, yagmurlu: 9, gunesli: 24 }[r.deger] }); if (r.tip === 'alt') Object.assign(p, { derece: +r.deger, hava: r.deger <= 0 ? 'karli' : 'gunesli' }); if (r.tip === 'ust') Object.assign(p, { derece: +r.deger, hava: 'gunesli', saat: 14 }); if (r.tip === 'saat') p.saat = Math.min(23.75, +r.deger + 0.25); return `${m.ev}?${new URLSearchParams(p)}`; };
function goster() { const r = secili(); $('#onizleme').textContent = cumle(r) + '.'; const h = r.tip === 'hava' ? r.deger : r.tip === 'alt' && r.deger <= 0 ? 'karli' : r.tip === 'saat' ? 'karli' : 'gunesli'; document.querySelectorAll('.ev img').forEach((i) => i.classList.toggle('on', i.classList.contains('hava-' + h))); }
$('#tip').addEventListener('change', (e) => { const t = e.target.value; if (t === 'hava') secenek($('#deger'), Object.entries(m.havalar).reverse()); else if (t === 'saat') secenek($('#deger'), dizi(0, 23, 1).map((s) => [s, saatYaz(s)]), 22); else secenek($('#deger'), dizi(-10, 35, 5).map((d) => [d, eksi(d) + '°']), t === 'alt' ? 0 : 30); });
$('#is').addEventListener('change', (e) => secenek($('#isDeger'), e.target.value === 'kombi' ? dizi(17, 25, 1).map((d) => [d, d + '°']) : Object.entries(m.isDegerler[e.target.value]), 23));
$('#kur').addEventListener('change', goster);
const ayni = (a, b) => ['tip', 'deger', 'is', 'isDeger'].every((k) => String(a[k]) === String(b[k]));
function kaydet(mesaj) { $('.bildir').textContent = kurallariYaz(liste) ? mesaj : m.yazilmadi; ciz(); }
$('#kur').addEventListener('submit', (e) => { e.preventDefault(); const r = secili(); if (liste.some((x) => ayni(x, r))) { $('.bildir').textContent = m.dolu; return; } liste.push(r); kaydet(m.eklendi); });
function ciz() {
  $('.bos').hidden = liste.length > 0;
  $('#kurallar').replaceChildren(...liste.map((r, i) => {
    const li = document.createElement('li'), k = document.createElement('input'), s = document.createElement('span'), a = document.createElement('a'), b = document.createElement('button'); s.textContent = cumle(r);
    k.type = 'checkbox'; k.setAttribute('role', 'switch'); k.checked = r.acik; k.setAttribute('aria-label', `${m.acikKapali}: ${s.textContent}`); k.addEventListener('change', () => { r.acik = k.checked; kurallariYaz(liste); });
    a.href = adres(r); a.textContent = m.dene; a.setAttribute('aria-label', `${m.dene}: ${s.textContent}`); b.type = 'button'; b.textContent = m.sil; b.setAttribute('aria-label', `${m.sil}: ${s.textContent}`); b.addEventListener('click', () => { liste.splice(i, 1); kaydet(m.silindi); $('#tip').focus(); });
    li.append(k, s, a, b); return li;
  }));
}
goster(); ciz();
