# 🛍️ Online Mağaza Şablonu

Kurulum gerektirmeyen, saf **HTML + CSS + JavaScript** ile yazılmış e-ticaret iskeleti.
Yeni bir mağaza için çoğu zaman sadece `js/config.js` dosyasını düzenlemen yeter.

## Çalıştırma (VS Code)

1. Klasörü VS Code ile aç (`Dosya > Klasör Aç`).
2. Eklentiler sekmesinde (Ctrl+Shift+X) **Live Server** ara ve kur.
3. `index.html` dosyasına sağ tıkla → **Open with Live Server**.

> İstersen `index.html` dosyasına çift tıklayarak da açabilirsin; Live Server ise kaydettikçe sayfayı otomatik yeniler.

## Hazır özellikler

| Alan | Özellikler |
|---|---|
| Vitrin | Ana sayfa, kategoriler, öne çıkanlar, fırsat ürünleri |
| Ürünler | Arama, kategori/fiyat/stok/indirim filtreleri, sıralama, ürün detayı, varyant (beden/numara), benzer ürünler |
| Sepet | Adet değiştirme, stok kontrolü, kupon kodu, ücretsiz kargo barı, KDV bilgisi |
| Ödeme | Adres seçme/ekleme, kargo seçimi, kart / havale / kapıda ödeme, taksit, kart doğrulama, sözleşme onayı |
| Üyelik | Kayıt, giriş, çıkış, profil düzenleme, şifre değiştirme, adres defteri, favoriler |
| Sipariş | Onay sayfası, sipariş geçmişi, durum takibi, kargo takip no, iptal, iade talebi |
| Yönetim | Satış özeti, ürün ekle/düzenle/sil, sipariş durumu güncelleme, iletişim mesajları |
| Tasarım | Sade ve göz yormayan renkler, açık/koyu tema (cihaz ayarını izler + elle değiştirilebilir), çizgi ikonlar |
| Mobil | Uygulama tarzı alt menü, ürün ve sepette ekranın altına sabit satın alma çubuğu, büyük dokunma alanları |
| Diğer | İletişim formu, Hakkımızda / SSS / Kargo / İade / KVKK / Sözleşme sayfaları |

**Demo yönetici:** `admin@magaza.com` / `admin123` (config.js içinden değiştir)
**Test kartı:** `4242 4242 4242 4242` (başarılı) · `4000 0000 0000 0002` (reddedilir)
**Örnek kuponlar:** `HOSGELDIN10`, `YUZTL`, `KARGOBEDAVA`

## Yeni mağaza açarken

| Ne değişecek? | Dosya |
|---|---|
| Mağaza adı, slogan, logo, renkler, varsayılan tema, kargo, kuponlar, iletişim, banka bilgisi | `js/config.js` |
| Kategoriler, başlangıç ürünleri, bilgi sayfası metinleri | `js/data.js` |
| Görseller / logo | `img/` klasörü (ürünlerde `image: "img/dosya.jpg"`) |
| Tasarım | `css/style.css` |

`config.js` içindeki `id` değerini her mağazada farklı yap; tarayıcıdaki veriler bu isimle ayrılır.

## Dosya yapısı

```
├── index.html, urunler.html, urun.html, sepet.html, odeme.html,
│   siparis.html, giris.html, profil.html, admin.html, iletisim.html, sayfa.html
├── css/style.css
├── img/
└── js/
    ├── config.js     ← mağaza ayarları
    ├── data.js       ← kategoriler, ürünler, sayfa metinleri
    ├── api.js        ← tüm veri işlemleri (sepet, üyelik, sipariş...)
    ├── payment.js    ← ödeme (şu an simülasyon)
    ├── ui.js         ← ortak header/footer, ürün kartı, bildirimler
    └── pages/        ← her sayfanın kendi kodu
```

## GitHub Pages ile ücretsiz yayınlama (demo olarak)

Site tamamen statik olduğu için GitHub Pages'te doğrudan çalışır:
GitHub'da depo → **Settings → Pages** → *Source*: `Deploy from a branch`, *Branch*: `main` / `(root)` → **Save**.
Birkaç dakika sonra site `https://KULLANICI-ADIN.github.io/DEPO-ADI/` adresinde açılır.

> Not: Giriş sayfasında demo yönetici bilgileri görünür. Bu demo içindir; gerçek kullanımdan önce kaldır.

## ⚠️ Gerçek yayına almadan önce

Bu şablon **sunucusuz demo** olarak çalışır: veriler ziyaretçinin kendi tarayıcısında (localStorage) tutulur.
Gerçek satış için şunlar gerekir:

1. **Sunucu + veritabanı** — `js/api.js` içindeki fonksiyonların içini `fetch("/api/...")` çağrılarıyla değiştir.
   Sayfalar sadece `API.xxx()` çağırdığı için başka bir şeye dokunmana gerek kalmaz.
   (Seçenekler: Node.js/Express + PostgreSQL, PHP + MySQL, Firebase, Supabase)
2. **Gerçek ödeme** — iyzico, PayTR veya Stripe. Ödeme isteği gizli anahtarla sunucudan yapılmalı, 3D Secure kullanılmalı.
   Ayrıntılar `js/payment.js` başındaki açıklamada.
3. **Güvenli üyelik** — şifreler sunucuda bcrypt/argon2 ile saklanmalı, yönetici girişi sunucuda doğrulanmalı.
4. **Fiyat ve stok kontrolü sunucuda** yapılmalı (tarayıcıdaki veri değiştirilebilir).
5. **Yasal metinler** — KVKK aydınlatma metni, mesafeli satış sözleşmesi, iade koşulları (`js/data.js` → `PAGES`).
6. **HTTPS** ve alan adı.
