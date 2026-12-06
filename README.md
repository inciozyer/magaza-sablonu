# 🛍️ Mağaza Şablonu

Kurulum gerektirmeyen, saf **HTML + CSS + JavaScript** ile yazılmış, sepetinden yönetim paneline kadar her şeyi hazır bir e-ticaret şablonu.
Yeni bir mağaza açmak için çoğu zaman sadece `js/config.js` dosyasını düzenlemen yeter.

![Ana sayfa](ekran-goruntuleri/01-ana-sayfa.png)

<p align="center">
  <img src="ekran-goruntuleri/m1-mobil-ana-sayfa.png" width="230" alt="Mobil ana sayfa">
  &nbsp;
  <img src="ekran-goruntuleri/m2-mobil-urun.png" width="230" alt="Mobil ürün sayfası">
  &nbsp;
  <img src="ekran-goruntuleri/m3-mobil-sepet.png" width="230" alt="Mobil sepet">
</p>

---

## ✨ Öne çıkanlar

- **Tam alışveriş akışı:** ürün → sepet → kupon → adres → kargo → ödeme → sipariş takibi
- **Mobil öncelikli:** uygulama tarzı alt menü, ekranın altına sabit "Sepete Ekle" ve "Sepeti Onayla" çubukları
- **Açık / koyu tema:** cihaz ayarını izler, tek tıkla değiştirilebilir
- **Yönetim paneli:** ürün ekle/düzenle/sil, sipariş durumu ve kargo takip numarası, gelen mesajlar
- **Tek dosyadan ayar:** mağaza adı, renkler, kargo ücreti, kuponlar, iletişim bilgileri `js/config.js` içinde
- **Bağımlılık yok:** npm, derleme ya da framework gerekmez; dosyayı aç, çalışsın

## 📸 Ekran görüntüleri

| Ürün listesi ve filtreler | Ürün detayı |
|---|---|
| ![Ürünler](ekran-goruntuleri/03-urunler.png) | ![Ürün detayı](ekran-goruntuleri/04-urun-detay.png) |

| Sepet ve kupon | Ödeme |
|---|---|
| ![Sepet](ekran-goruntuleri/05-sepet.png) | ![Ödeme](ekran-goruntuleri/06-odeme.png) |

| Sipariş onayı | Hesabım / Siparişlerim |
|---|---|
| ![Sipariş onayı](ekran-goruntuleri/07-siparis-onay.png) | ![Hesabım](ekran-goruntuleri/08-hesabim.png) |

| Yönetim paneli | Koyu tema |
|---|---|
| ![Yönetim paneli](ekran-goruntuleri/09-yonetim-paneli.png) | ![Koyu tema](ekran-goruntuleri/02-koyu-tema.png) |

## 🚀 Çalıştırma (VS Code)

1. Klasörü VS Code ile aç (`Dosya > Klasör Aç`).
2. Eklentiler sekmesinde (Ctrl+Shift+X) **Live Server** ara ve kur.
3. `index.html` dosyasına sağ tıkla → **Open with Live Server**.

> İstersen `index.html` dosyasına çift tıklayarak da açabilirsin; Live Server ise kaydettikçe sayfayı otomatik yeniler.

### Deneme bilgileri

| | |
|---|---|
| Demo yönetici | `admin@magaza.com` / `admin123` (`js/config.js` içinden değiştir) |
| Başarılı test kartı | `4242 4242 4242 4242` · herhangi bir ileri tarih · herhangi 3 haneli CVV |
| Reddedilen test kartı | `4000 0000 0000 0002` |
| Örnek kuponlar | `HOSGELDIN10` · `YUZTL` · `KARGOBEDAVA` |

## 🧩 Hazır özellikler

| Alan | Özellikler |
|---|---|
| Vitrin | Ana sayfa, kategoriler, öne çıkanlar, fırsat ürünleri |
| Ürünler | Arama, kategori/fiyat/stok/indirim filtreleri, sıralama, ürün detayı, varyant (beden/numara), benzer ürünler |
| Sepet | Adet değiştirme, stok kontrolü, kupon kodu, ücretsiz kargo çubuğu, KDV bilgisi |
| Ödeme | Adres seçme/ekleme, kargo seçimi, kart / havale / kapıda ödeme, taksit, kart doğrulama, sözleşme onayı |
| Üyelik | Kayıt, giriş, çıkış, profil düzenleme, şifre değiştirme, adres defteri, favoriler |
| Sipariş | Onay sayfası, sipariş geçmişi, durum takibi, kargo takip no, iptal, iade talebi |
| Yönetim | Satış özeti, ürün ekle/düzenle/sil, sipariş durumu güncelleme, iletişim mesajları |
| Tasarım | Sade ve göz yormayan renkler, açık/koyu tema, çizgi ikonlar |
| Mobil | Alt menü, sabit satın alma çubuğu, büyük dokunma alanları, iPhone'da yakınlaştırma yapmayan formlar |
| Diğer | İletişim formu, Hakkımızda / SSS / Kargo / İade / KVKK / Mesafeli Satış Sözleşmesi sayfaları |

## 🎨 Kendi mağazana uyarlama

| Ne değişecek? | Dosya |
|---|---|
| Mağaza adı, slogan, logo, renkler, varsayılan tema, kargo, kuponlar, iletişim, banka bilgisi | `js/config.js` |
| Kategoriler, başlangıç ürünleri, bilgi sayfası metinleri | `js/data.js` |
| Görseller / logo | `img/` klasörü (ürünlerde `image: "img/dosya.jpg"`) |
| Tasarım | `css/style.css` |

`config.js` içindeki `id` değerini her mağazada farklı yap; tarayıcıdaki veriler bu isimle ayrılır.

## 📁 Dosya yapısı

```
├── index.html, urunler.html, urun.html, sepet.html, odeme.html,
│   siparis.html, giris.html, profil.html, admin.html, iletisim.html, sayfa.html
├── css/style.css
├── img/                  ← ürün görselleri ve logo
├── ekran-goruntuleri/    ← bu README'deki görseller
└── js/
    ├── config.js         ← mağaza ayarları
    ├── data.js           ← kategoriler, ürünler, sayfa metinleri
    ├── api.js            ← tüm veri işlemleri (sepet, üyelik, sipariş...)
    ├── payment.js        ← ödeme (şu an simülasyon)
    ├── ui.js             ← ortak üst/alt menü, ürün kartı, tema, bildirimler
    └── pages/            ← her sayfanın kendi kodu
```

## 🌐 GitHub Pages ile ücretsiz yayınlama (demo olarak)

Site tamamen statik olduğu için GitHub Pages'te doğrudan çalışır:
depo → **Settings → Pages** → *Source*: `Deploy from a branch`, *Branch*: `main` / `(root)` → **Save**.
Birkaç dakika sonra site `https://KULLANICI-ADIN.github.io/DEPO-ADI/` adresinde açılır.

> Not: Giriş sayfasında demo yönetici bilgileri görünür. Bu demo içindir; gerçek kullanımdan önce kaldır.

## ⚠️ Gerçek satışa geçmeden önce

Bu şablon **sunucusuz bir demodur**: veriler ziyaretçinin kendi tarayıcısında (localStorage) tutulur, ödeme simüle edilir, gerçek para çekilmez.
Gerçek satış için şunlar gerekir:

1. **Sunucu + veritabanı** — `js/api.js` içindeki fonksiyonların içini `fetch("/api/...")` çağrılarıyla değiştir.
   Sayfalar sadece `API.xxx()` çağırdığı için başka bir şeye dokunmana gerek kalmaz.
   (Seçenekler: Node.js/Express + PostgreSQL, PHP + MySQL, Firebase, Supabase)
2. **Gerçek ödeme** — iyzico, PayTR veya banka sanal POS'u. Ödeme isteği gizli anahtarla sunucudan yapılmalı, 3D Secure kullanılmalı.
   Ayrıntılar `js/payment.js` başındaki açıklamada.
3. **Güvenli üyelik** — şifreler sunucuda bcrypt/argon2 ile saklanmalı, yönetici girişi sunucuda doğrulanmalı.
4. **Fiyat ve stok kontrolü sunucuda** yapılmalı (tarayıcıdaki veri değiştirilebilir).
5. **Yasal gereklilikler** — vergi kaydı, ETBİS kaydı, KVKK aydınlatma metni, mesafeli satış sözleşmesi, iade koşulları (`js/data.js` → `PAGES`).
6. **HTTPS** ve alan adı.
