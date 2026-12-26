# Dik

Kişisel postür egzersizi. Bozukluğunu seçersin, cetvelsiz birkaç ev testi yaparsın, sekiz hareketlik tek bir program kurulur. Her seans üç boyutlu omurganın bir parçasını yerine oturtur.

- Mağazasız kurulur: [siteyi](https://tahasenol.github.io/postur-app/) telefonda aç, paylaş ya da menü tuşundan "Ana Ekrana Ekle".
- Kayıtlar yalnızca kullanan kişinin telefonunda durur. Ayarlar'dan yedek alınır ve geri yüklenir.
- İlk açılıştan sonra internetsiz çalışır.
- `main` dalına gönderilen her değişiklik kendiliğinden yayımlanır.

Bu uygulama muayenenin yerini tutmaz. Ev testleri klinik ölçüm değildir.

## Dosyalar

`app.js` ekranlar ve kayıt, `program.js` hareketler, sorular ve program seçimi, `sahne.js` üç boyutlu çizim, `iskelet.js` duruş hesabı, `makale.js` makale listesi ve PubMed aramaları, `belge.js` takvim, yedek ve hekim özeti, `telefon.js` kurulum ve bildirim, `sw.js` çevrimdışı dosyalar, `ses.js` sesler (dosya kullanmaz, hesaplanır), `cam.js` alt menü, `cek.js` aşağı çekme ve sol üstteki çekme ipi, `sayfala.js` takvimi parmakla kaydırma, `uret/` beden modelini ve simgeyi üreten dosyalar (siteye konmaz).

Yeni bir `.js` dosyası eklenince `sw.js` içindeki listeye de yazılır, yoksa çevrimdışı açılmaz.

Simge `NODE_PATH=$(npm root -g) node uret/simge.mjs` ile yeniden üretilir (Playwright gerekir). Aynı omur çizimi çekme ipinde de kullanılır.

Yeni makale `makale.js` içindeki `MAKALE` listesine eklenir. Künye PubMed kaydından alınır, özet cümlesi makalenin özetindeki sayıları aşmaz.

## Hatırlatma sunucusu

`sunucu/` klasörü ücretsiz bir Cloudflare Worker'dır. Cloudflare panelinde Workers bölümünden bu depo bağlanır, kök klasör `sunucu` seçilir. Çıkan adres `telefon.js` içindeki `SUNUCU` değeriyle aynı olmalıdır. Sunucu yanıt verince Ayarlar'da "Bildirim gönder" kendiliğinden görünür.

Sunucuda yalnızca telefonun bildirim adresi ve önümüzdeki iki haftanın hatırlatma saatleri durur. Duruş, ağrı, test ve seans kayıtları gönderilmez. Bildirim kapatılınca kayıt silinir.

## Kaynaklar

three.js (MIT), Inter Tight ve IBM Plex Mono (OFL). Beden modeli MakeHuman (CC0) üzerinden üretildi, ayrıntı `doku/KAYNAK.txt` içinde. Egzersiz süreleri ve dozlarının dayandığı çalışmalar uygulamada Program, Yol haritası, Kaynakları gör bölümündedir.
