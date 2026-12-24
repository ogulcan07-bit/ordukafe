# Ordu Kafe

Asker temalı kafe sitesi. Ders ödevi için hazırlanmıştır, hiçbir resmî kurumla bağlantısı yoktur.

Canlı site: https://ogulcan07-bit.github.io/ordukafe/

## Neler var?
- Ana sayfada döndürülebilen 3D fincan
- Menüdeki ve galerideki her görsel için 3D görüntüleyici
- Sipariş listesi ve toplam tutar (yalnızca ziyaretçinin tarayıcısında saklanır)
- Örnek rezervasyon formu (bilgiler hiçbir yere gönderilmez)

## Görseller ve telif
Bütün modeller, dokular ve resimler `js/sahne.js` içindeki koddan üretilir. Dışarıdan fotoğraf, doku ya da hazır 3D model kullanılmamıştır. Görseller ve bu sürümün kodu yapay zekâ (Claude Opus 5.6) ile hazırlanmıştır.

3D çizim için [three.js](https://threejs.org) kullanılır (MIT lisansı, `kutuphane/THREE-LICENSE.txt`). Yazı tipi: Manrope (SIL Open Font License), Google Fonts üzerinden.

## Resimleri yeniden üretmek
```
pip install playwright
python arac/gorsel_uret.py
```
Bilgisayarda Google Chrome kurulu olmalıdır.
