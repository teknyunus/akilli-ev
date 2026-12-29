// Evin beyni: kosullari alir, evin ne yapacagina karar verir.
// 3D sahne ve arayuz ayni sonucu kullanir; burada hic ekran kodu yoktur.

export const IC_ODALAR = ['salon', 'mutfak', 'antre', 'calisma', 'yatak', 'banyo', 'hol', 'merdiven', 'garaj'];

export function karanlikMi(saat, hava) {
  const kapali = hava !== 'gunesli';
  return saat < (kapali ? 8 : 7) || saat >= (kapali ? 17 : 18);
}

/**
 * @param {{saat:number, hava:'gunesli'|'yagmurlu'|'karli', derece:number, oda:string}} kosul
 */
export function kararVer({ saat, hava, derece, oda }, kurallar = []) {
  const karanlik = karanlikMi(saat, hava);
  const evde = IC_ODALAR.includes(oda) || oda === 'teras' || oda === 'bahce';

  // Isik: yalnizca icinde bulunulan oda yanar, cikinca soner
  const isiklar = {};
  for (const o of IC_ODALAR) isiklar[o] = karanlik && o === oda;

  // Kombi: disarisi sogudukca hedef artar, evde kimse yoksa 17 dereceye iner
  let kombi = null;
  if (derece <= 0) kombi = 23;
  else if (derece < 10) kombi = 20;
  else if (derece < 16) kombi = 19;
  if (kombi && !evde) kombi = 17;

  // Perde: aksam kapanir, sicak gunde gunesi keser
  const sicakGunes = hava === 'gunesli' && derece >= 28 && !karanlik;
  const perde = karanlik || sicakGunes ? 'kapali' : 'acik';
  const pencere = hava === 'gunesli' && derece >= 18 && derece < 28 && evde ? 'acik' : 'kapali';
  const klima = derece >= 28 && evde;

  // Gunes paneli uretimi (kW): gunesin yuksekligi x bulut etkisi
  const yukseklik = Math.max(0, Math.sin(((saat - 6) / 12) * Math.PI));
  const panel = +(5.2 * yukseklik * { gunesli: 1, yagmurlu: 0.18, karli: 0.08 }[hava]).toFixed(1);

  let baslik = 'sakin';
  if (!evde) baslik = 'evdeYok';
  else if (hava === 'karli') baslik = 'kar';
  else if (hava === 'yagmurlu') baslik = 'yagmur';
  else if (sicakGunes) baslik = 'sicak';
  else if (karanlik) baslik = 'aksam';

  const k = { karanlik, evde, isiklar, kombi, klima, perde, pencere, kilit: karanlik || !evde, panel, baslik };
  for (const r of kurallar) {
    if (!r.acik || !uyuyor(r, { saat, hava, derece })) continue;
    k.baslik = 'senin';
    if (r.is === 'kombi') k.kombi = +r.isDeger;
    if (r.is === 'perde') k.perde = r.isDeger;
    if (r.is === 'isik') for (const o of IC_ODALAR) k.isiklar[o] = r.isDeger === 'yak' && o !== 'merdiven';
    if (r.is === 'kapi') k.kilit = r.isDeger === 'kilitle';
  }
  return k;
}

export const uyuyor = (r, { saat, hava, derece }) => ({ hava: () => hava === r.deger, alt: () => derece <= +r.deger, ust: () => derece >= +r.deger, saat: () => saat >= +r.deger })[r.tip]();

// Kurallar yalnizca ziyaretcinin tarayicisinda saklanir
const ANAHTAR = 'hanece-kurallar';
export function kurallariOku() { try { const l = JSON.parse(localStorage.getItem(ANAHTAR)); return Array.isArray(l) ? l.filter((r) => ['hava', 'alt', 'ust', 'saat'].includes(r.tip)) : []; } catch { return []; } }
export function kurallariYaz(l) { try { localStorage.setItem(ANAHTAR, JSON.stringify(l)); return true; } catch { return false; } }
