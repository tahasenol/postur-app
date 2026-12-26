# Postür

Kişisel postür egzersizi. Bozukluğunu seçersin, iki dakikada sekiz hareketlik tek bir program kurulur; ilk seanstan sonra cetvelsiz birkaç ev testiyle ince ayarlanır. Her seans üç boyutlu omurganın bir parçasını yerine oturtur.

![Postür tanıtım görselleri](tanitim/hepsi.jpg)

- Mağazasız kurulur: [siteyi](https://tahasenol.github.io/postur-app/) telefonda aç, kurulum adımları resimlerle çıkar.
- Kayıtlar yalnızca kullanan kişinin telefonunda durur. Ayarlar'dan yedek alınır ve geri yüklenir.
- İlk açılıştan sonra internetsiz çalışır.
- `main` dalına gönderilen her değişiklik kendiliğinden yayımlanır.

Bir gün, seansın en az %60'ı yapılınca tamamlanmış sayılır; yarım seanslar aynı gün içinde toplanır. Beş dakikalık kısa seans yalnız seriyi korur.

Bu uygulama muayenenin yerini tutmaz. Ev testleri klinik ölçüm değildir.

## Dosyalar

Uygulamanın eski adı Dik'ti. Tarayıcıdaki kayıt anahtarları (`dik1`, `dik-tur`, `dik-push`) ve takvim kimlikleri bilerek değişmedi, yoksa mevcut kayıtlar görünmez olurdu.

`app.js` ekranlar ve kayıt, `program.js` hareketler, sorular ve program seçimi, `sahne.js` üç boyutlu çizim, `iskelet.js` duruş hesabı, `makale.js` makale listesi ve PubMed aramaları, `belge.js` takvim, yedek ve hekim özeti, `telefon.js` kurulum ve bildirim, `kurulum.js` telefona ve tarayıcıya göre resimli kurulum adımları, `sw.js` çevrimdışı dosyalar, `ses.js` sesler (dosya kullanmaz, hesaplanır), `tur.js` ilk açılıştaki tanıtım turu (örnek kayıtlarla gezdirir, Ayarlar'dan yeniden izlenir), `cam.js` alt menü, `cek.js` aşağı çekme ve sol üstteki çekme ipi, `sayfala.js` takvimi parmakla kaydırma, `uret/` beden modelini ve simgeyi üreten dosyalar (siteye konmaz).

Yeni bir `.js` dosyası eklenince `sw.js` içindeki listeye de yazılır, yoksa çevrimdışı açılmaz.

Model `node uret/yont.mjs`, `node uret/insan.mjs` ve son olarak `node uret/sadelestir.mjs <meshoptimizer yolu>` ile üretilir. Son adım kemikleri sadeleştirir, omuz ağırlığını ve yansıma haritasını (`uret/ortam.bin`, `uret/ortam.cjs` üretir) dosyaya koyar; telefon bunları hesaplamaz.

Simge `NODE_PATH=$(npm root -g) node uret/simge.mjs` ile yeniden üretilir (Playwright gerekir). Aynı omur çizimi çekme ipinde de kullanılır.

Yeni makale `makale.js` içindeki `MAKALE` listesine eklenir. Künye PubMed kaydından alınır, özet cümlesi makalenin özetindeki sayıları aşmaz.

## Tanıtım görselleri

`tanitim/` klasöründeki on görsel App Store ölçüsündedir (1320×2868), paylaşmak içindir ve siteye konmaz. Uygulamanın gerçek ekranlarından üretilir. Ekranlar değişince `node tanitim/gorsel.cjs` ile yenilenir (playwright ve pillow gerekir). Yalnız yazı ya da yerleşim değiştiyse `node tanitim/gorsel.cjs duzen` yeter. Aynı komut, bağlantı paylaşılınca görünen `simge/kapak.jpg` dosyasını da üretir.

## Hatırlatma sunucusu

`sunucu/` klasörü ücretsiz bir Cloudflare Worker'dır. Cloudflare panelinde Workers bölümünden bu depo bağlanır, kök klasör `sunucu` seçilir. Çıkan adres `telefon.js` içindeki `SUNUCU` değeriyle aynı olmalıdır. Sunucu yanıt verince Ayarlar'da "Bildirim gönder" kendiliğinden görünür.

Sunucuda yalnızca telefonun bildirim adresi ve önümüzdeki iki haftanın hatırlatma saatleri durur. Duruş, ağrı, test ve seans kayıtları gönderilmez. Bildirim kapatılınca kayıt silinir.

## Kaynaklar

three.js (MIT), Inter Tight ve IBM Plex Mono (OFL). Beden modeli MakeHuman (CC0) üzerinden üretildi, ayrıntı `doku/KAYNAK.txt` içinde. Egzersiz süreleri ve dozlarının dayandığı çalışmalar uygulamada Program, Yol haritası, Kaynakları gör bölümündedir.
