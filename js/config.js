/* =====================================================================
   MAĞAZA AYARLARI
   ---------------------------------------------------------------------
   Yeni bir mağaza açarken çoğu zaman SADECE bu dosyayı düzenlemen yeter.
   İsim, renkler, kargo ücreti, kuponlar, iletişim bilgileri burada.
   ===================================================================== */

const STORE_CONFIG = {
  // --- Kimlik ---------------------------------------------------------
  id: "magaza",                 // localStorage anahtarlarının ön eki (her mağazada farklı yap)
  name: "Mağaza Adı",
  slogan: "Aradığın her şey, tek tıkla kapında.",
  logoEmoji: "🛍️",              // logo resmi yoksa bu emoji kullanılır
  logoUrl: "",                  // örn: "img/logo.png" (boş bırakılırsa emoji + isim gösterilir)

  // --- Tema --------------------------------------------------------------
  //   Yumuşak, göz yormayan tonlar önerilir. Örnek paletler:
  //   Lacivert: #3d5a80 / #2c4363   Yeşil: #3f6f5f / #2e5246   Bordo: #8a4b55 / #6b3640
  theme: {
    primary: "#3d5a80",         // butonlar, vurgular
    primaryDark: "#2c4363",     // buton üzerine gelince
    accent: "#d9734e",          // indirim etiketi, sepet sayacı
    defaultMode: "auto",        // "auto" (cihaz ayarını izler) | "light" | "dark"
  },

  // --- Para / bölge ----------------------------------------------------
  locale: "tr-TR",
  currency: "TRY",
  pricesIncludeTax: true,       // fiyatlar KDV dahil mi?
  taxRate: 0.20,                // KDV oranı (sadece bilgi amaçlı gösterilir)

  // --- Kargo ------------------------------------------------------------
  shipping: {
    methods: [
      { id: "standart", name: "Standart Kargo", desc: "2-4 iş günü", fee: 49.90 },
      { id: "hizli",    name: "Hızlı Kargo",    desc: "Ertesi gün teslim", fee: 99.90 },
    ],
    freeThreshold: 750,         // bu tutar ve üstü standart kargo ücretsiz (0 = kapalı)
  },

  // --- Ödeme yöntemleri ---------------------------------------------------
  payment: {
    card: true,                 // kredi / banka kartı
    transfer: true,             // havale / EFT
    cashOnDelivery: true,       // kapıda ödeme
    cashOnDeliveryFee: 19.90,
    installments: [1, 2, 3, 6, 9], // taksit seçenekleri
    bankInfo: {
      bank: "Örnek Bank",
      holder: "Mağaza Adı Ltd. Şti.",
      iban: "TR00 0000 0000 0000 0000 0000 00",
    },
  },

  // --- Kuponlar -----------------------------------------------------------
  //   type: "percent" → yüzde indirim, "fixed" → sabit TL, "shipping" → ücretsiz kargo
  coupons: {
    HOSGELDIN10: { type: "percent", value: 10, minTotal: 0,   desc: "%10 hoş geldin indirimi" },
    YUZTL:       { type: "fixed",   value: 100, minTotal: 500, desc: "500 TL üzeri 100 TL indirim" },
    KARGOBEDAVA: { type: "shipping", value: 0, minTotal: 0,   desc: "Ücretsiz kargo" },
  },

  // --- İletişim -----------------------------------------------------------
  contact: {
    email: "destek@magaza.com",
    phone: "0850 000 00 00",
    address: "Örnek Mah. Örnek Cad. No:1, İstanbul",
    workingHours: "Hafta içi 09:00 - 18:00",
  },
  social: {
    instagram: "https://instagram.com/",
    x: "https://x.com/",
    facebook: "https://facebook.com/",
    youtube: "",
  },

  // --- Yönetici (DEMO) ---------------------------------------------------
  // Gerçek yayında yönetici girişi mutlaka sunucu tarafında yapılmalı.
  demoAdmin: { email: "admin@magaza.com", password: "admin123", name: "Yönetici" },
};
