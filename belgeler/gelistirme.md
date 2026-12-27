# Postür: geliştirme notları

`main` dalına gönderilen her değişiklik, sınamalar geçerse kendiliğinden yayımlanır. Öteki dallara gönderimde yalnız sınamalar çalışır (`.github/workflows/yayin.yml`).

Yayın sırasında `csp.mjs`, `index.html` içindeki güvenlik kuralına (CSP) satır içi betiklerin özetini yazar; sayfa yalnız kendi dosyalarını çalıştırır ve yalnız kuralda yazılı adreslere bağlanır. Uygulama yeni bir adrese bağlanacaksa kuraldaki `connect-src` listesine eklenir.

## Dosyalar

Uygulamanın eski adı Dik'ti. Tarayıcıdaki kayıt anahtarları (`dik1`, `dik-tur`, `dik-push`) ve takvim kimlikleri bilerek değişmedi, yoksa mevcut kayıtlar görünmez olurdu.

- `app.js`: ekranlar ve kayıt
- `program.js`: hareketler, sorular ve program seçimi
- `sahne.js`: üç boyutlu çizim
- `iskelet.js`: duruş hesabı
- `makale.js`: makale listesi ve PubMed aramaları
- `belge.js`: takvim, yedek ve hekim özeti
- `telefon.js`: kurulum ve bildirim
- `kurulum.js`: telefona ve tarayıcıya göre resimli kurulum adımları (telefonun tarayıcısından ilk gelen kişi turdan önce bunu görür)
- `sw.js`: çevrimdışı dosyalar
- `ses.js`: dokunma sesleri (dosya kullanmaz, hesaplanır) ve sesli yönlendirme
- `soz/`: sesli yönlendirme kayıtları; `ad-` hareketin adı, `yer-` başlangıç duruşu, ötekiler (`basla`, `dinlen`, `siradaki`, `taraf`, `bitti`) ortak sözler
- `tur.js`: ilk açılıştaki tanıtım turu (örnek kayıtlarla gezdirir, Ayarlar'dan yeniden izlenir)
- `cam.js`: alt menü
- `cek.js`: aşağı çekme ve sol üstteki çekme ipi
- `sayfala.js`: takvimi parmakla kaydırma
- `uret/`: beden modelini ve simgeyi üreten dosyalar (siteye konmaz)

Yeni bir `.js` dosyası eklenince `sw.js` içindeki listeye de yazılır, yoksa çevrimdışı açılmaz.

Model `node uret/yont.mjs`, `node uret/insan.mjs` ve son olarak `node uret/sadelestir.mjs <meshoptimizer yolu>` ile üretilir. Son adım kemikleri sadeleştirir, omuz ağırlığını ve yansıma haritasını (`uret/ortam.bin`, `uret/ortam.cjs` üretir) dosyaya koyar; telefon bunları hesaplamaz.

Sesli yönlendirme kayıtları Chatterbox Multilingual V3 (MIT lisanslı, ücretsiz, ekran kartı gerekmez) ile modelin hazır sesinden üretildi. `program.js` içindeki bir hareketin adı ya da `YER` metni değişince veya yeni hareket eklenince kaydı da yenilenir. Kısa sözler sık bozuk çıkar: her söz farklı tohumlarla birkaç kez üretilir (`cfg_weight` 0,3–0,7, `exaggeration` 0,4–0,5, `temperature` 0,6–0,8), konuşma tanımayla (Whisper large-v3-turbo) denetlenip metne en yakın olanı seçilir. Sonra baştaki ve sondaki sessizlik kırpılır, ses düzeyi eşitlenir, tek kanal 56 kbit/s mp3 yapılır. Eksik kaydı sınama yakalar.

Simge `NODE_PATH=$(npm root -g) node uret/simge.mjs` ile yeniden üretilir (Playwright gerekir). Aynı omur çizimi çekme ipinde de kullanılır.

Yeni makale `makale.js` içindeki `MAKALE` listesine eklenir. Künye PubMed kaydından alınır, özet cümlesi makalenin özetindeki sayıları aşmaz.

## Hareketler, dönemler ve öneriler

Yeni harekete `program.js` içinde `HAREKET` ve `YER` yanında `NASIL` (üç adım ve sık hata) da yazılır. `bsz` bantsız, `omz` omuz ağrılı kişinin kademe yazısıdır; ekranlar kademeyi hep `kademe()` ile alır. Kişiye uymayan hareketler `uymaz()`, hekim onayı gerektiren durumlar `riskli()` içindedir.

Bugünkü vakte göre seansı `vakit()` kurar: set başına süre kişinin kademesinde kalır, kısaltılan seans günün payı oranında sayılır (`az: 1`). `esler()` elle değiştirme seçeneklerini verir; seçim `cevap.degis` içinde durur ve yeni dönemde de geçerlidir.

`stil.css` içindeki yazı boyları `var(--y)` ile çarpılır, Büyük yazı ayarı bu değeri 1,2 yapar. Yeni yazı boyu da böyle yazılır.

Kayıttaki `don` dönemleri tutar: `{ t, kip: 'prog' ya da 'kor', kat, p }`. Liste boşsa kişi ilk programındadır. Omur sayısı yalnız son program döneminin seanslarından hesaplanır, seri ve takvim hepsini görür. `ara` verilen araları, `oner` son yanıtlanan öneri kartlarının zamanını tutar.

Bugün ekranında aynı anda tek öneri kartı çıkar, sırası `oneri()` içindeki sıradır.

Okunamayan kayıt `dik1-bozuk` anahtarına kopyalanır. Kaydın sürüm numarası (`v`) uygulamanınkinden büyükse üzerine yazılmaz.

## Tanıtım görselleri

`tanitim/` klasöründeki on görsel App Store ölçüsündedir (1320×2868), paylaşmak içindir ve siteye konmaz. Uygulamanın gerçek ekranlarından üretilir. Ekranlar değişince `node tanitim/gorsel.cjs` ile yenilenir (playwright ve pillow gerekir). Yalnız yazı ya da yerleşim değiştiyse `node tanitim/gorsel.cjs duzen` yeter. Aynı komut, bağlantı paylaşılınca görünen `simge/kapak.jpg` dosyasını da üretir.

## Hatırlatma sunucusu

`sunucu/` klasörü ücretsiz bir Cloudflare Worker'dır. Cloudflare panelinde Workers bölümünden bu depo bağlanır, kök klasör `sunucu` seçilir. Çıkan adres `telefon.js` içindeki `SUNUCU` değeriyle aynı olmalıdır. Sunucu yanıt verince Ayarlar'da "Bildirim gönder" kendiliğinden görünür.

Sunucuda yalnızca telefonun bildirim adresi ve önümüzdeki iki haftanın hatırlatma saatleri durur. Duruş, ağrı, test ve seans kayıtları gönderilmez. Bildirim kapatılınca kayıt silinir.

## Sınama

`node test/sinama.mjs` uygulamayı gerçek tarayıcıda uydurma kayıtlarla açar: sekme çakışması, yarım seansı sürdürme ve seans oranı, riskli belirti ve güvenlik sorusu, ağrı uyarısı, dönem geçişi, ara verme, yazılamayan ve bozuk kayıt, yedek süzgeci denetlenir. Kayıt biçimine ya da hesaba dokunan her değişiklikten sonra çalıştır.
