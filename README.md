# Hanece: akıllı ev

Saate, havaya ve sıcaklığa göre karar veren bir evin tarayıcıda gezilen 3D hali. Web Tasarımının Temelleri dersi final projesi.

**Canlı site:** https://teknyunus.github.io/akilli-ev/

## Neler var

- Serbest gezilen 3D ev: yaklaşınca çatı açılır, uzaklaşınca kapanır
- Kendi günü olan Yunus: yemek yer, çalışır, yüzer, uyur; tıklanan yere gider
- Basılabilen anahtarlar, lambalar, ocak, televizyon, buzdolabı ve kapılar
- Kendi kuralını kurduğun Senaryolar sayfası (kurallar yalnızca tarayıcında saklanır)
- Kat planıyla gezilen Odalar sayfası, doğrulamalı iletişim formu, 404
- Türkçe ve İngilizce, klavye ile kullanım, azaltılmış hareket desteği

## Teknoloji

Astro, Three.js, düz CSS ve JavaScript. 3D model, dokular ve efektler kodla üretilir; hazır model kullanılmaz. Yazı tipi: Archivo (SIL OFL).

## Kurulum

```
npm install
npm run dev
```

Yayın sürümü için `npm run build`, çıktı `dist` klasörüne gelir.
