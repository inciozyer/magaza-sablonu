/* =====================================================================
   ÖRNEK VERİLER
   ---------------------------------------------------------------------
   Kategoriler, başlangıç ürünleri ve bilgi sayfaları.
   Ürünler ilk açılışta tarayıcıya kopyalanır; sonrasında yönetim
   panelinden (admin.html) eklenip düzenlenebilir.
   "Örnek verileri sıfırla" butonu bu dosyadaki hâle geri döndürür.
   ===================================================================== */

const CATEGORIES = [
  { id: "giyim",      name: "Giyim",       emoji: "👕" },
  { id: "ayakkabi",   name: "Ayakkabı",    emoji: "👟" },
  { id: "elektronik", name: "Elektronik",  emoji: "🎧" },
  { id: "ev",         name: "Ev & Yaşam",  emoji: "🏠" },
  { id: "aksesuar",   name: "Aksesuar",    emoji: "⌚" },
];

/*  Ürün alanları:
    id, name, category, price, oldPrice (indirim öncesi, opsiyonel), stock,
    description, features[], image (URL, opsiyonel — boşsa otomatik görsel),
    emoji, color (otomatik görselin rengi), rating, reviewCount, featured,
    options: { name: "Beden", values: ["S","M"] }  (opsiyonel varyant)          */
const SEED_PRODUCTS = [
  { id: "p1", name: "Basic Pamuklu Tişört", category: "giyim", price: 249.90, oldPrice: 349.90, stock: 40,
    description: "%100 pamuklu, nefes alan kumaştan günlük kullanım için rahat kesim tişört.",
    features: ["%100 pamuk", "Regular fit", "30°C'de yıkanabilir"], emoji: "👕", color: "#6366f1",
    rating: 4.6, reviewCount: 128, featured: true, options: { name: "Beden", values: ["S", "M", "L", "XL"] } },
  { id: "p2", name: "Oversize Kapüşonlu Sweatshirt", category: "giyim", price: 599.90, stock: 18,
    description: "İçi şardonlu, yumuşak dokulu oversize sweatshirt.",
    features: ["Şardonlu iç yüzey", "Kanguru cep", "Unisex"], emoji: "🧥", color: "#0ea5e9",
    rating: 4.8, reviewCount: 64, featured: true, options: { name: "Beden", values: ["S", "M", "L", "XL"] } },
  { id: "p3", name: "Slim Fit Kot Pantolon", category: "giyim", price: 749.90, oldPrice: 899.90, stock: 25,
    description: "Esnek denim kumaştan, gün boyu konfor sunan slim fit kot.",
    features: ["Esnek kumaş", "5 cep", "Slim fit"], emoji: "👖", color: "#1e40af",
    rating: 4.4, reviewCount: 91, options: { name: "Beden", values: ["28", "30", "32", "34", "36"] } },
  { id: "p4", name: "Günlük Koşu Ayakkabısı", category: "ayakkabi", price: 1299.90, oldPrice: 1599.90, stock: 12,
    description: "Hafif taban ve file yüzeyiyle hem koşu hem günlük kullanım için.",
    features: ["Hafif EVA taban", "Nefes alan file", "Kaymaz dış taban"], emoji: "👟", color: "#ef4444",
    rating: 4.7, reviewCount: 203, featured: true, options: { name: "Numara", values: ["39", "40", "41", "42", "43", "44"] } },
  { id: "p5", name: "Deri Bot", category: "ayakkabi", price: 1899.90, stock: 6,
    description: "Hakiki deri, su itici yüzeyli kışlık bot.",
    features: ["Hakiki deri", "Su itici", "Termo taban"], emoji: "🥾", color: "#92400e",
    rating: 4.5, reviewCount: 37, options: { name: "Numara", values: ["40", "41", "42", "43"] } },
  { id: "p6", name: "Kablosuz Kulaklık", category: "elektronik", price: 1499.90, oldPrice: 1999.90, stock: 30,
    description: "Aktif gürültü engelleme ve 30 saat pil ömrü sunan kablosuz kulaklık.",
    features: ["ANC", "30 saat pil", "Bluetooth 5.3", "Hızlı şarj"], emoji: "🎧", color: "#111827",
    rating: 4.8, reviewCount: 412, featured: true },
  { id: "p7", name: "Akıllı Saat", category: "elektronik", price: 2499.90, stock: 15,
    description: "Nabız, uyku ve adım takibi yapan, 7 gün pil ömürlü akıllı saat.",
    features: ["AMOLED ekran", "7 gün pil", "Su geçirmez (5ATM)"], emoji: "⌚", color: "#7c3aed",
    rating: 4.3, reviewCount: 88, featured: true },
  { id: "p8", name: "Taşınabilir Hoparlör", category: "elektronik", price: 899.90, stock: 0,
    description: "Suya dayanıklı, güçlü baslı taşınabilir bluetooth hoparlör.",
    features: ["IPX7", "12 saat pil", "Stereo eşleştirme"], emoji: "🔊", color: "#059669",
    rating: 4.6, reviewCount: 150 },
  { id: "p9", name: "Seramik Kupa Seti (4'lü)", category: "ev", price: 349.90, stock: 50,
    description: "El yapımı görünümlü, bulaşık makinesinde yıkanabilir 4'lü kupa seti.",
    features: ["350 ml", "Bulaşık makinesine uygun", "Mikrodalgaya uygun"], emoji: "☕", color: "#d97706",
    rating: 4.9, reviewCount: 76, featured: true },
  { id: "p10", name: "Pamuklu Nevresim Takımı", category: "ev", price: 1199.90, oldPrice: 1399.90, stock: 9,
    description: "Çift kişilik, %100 pamuk saten nevresim takımı.",
    features: ["Çift kişilik", "Saten dokuma", "4 parça"], emoji: "🛏️", color: "#db2777",
    rating: 4.7, reviewCount: 54 },
  { id: "p11", name: "Deri Cüzdan", category: "aksesuar", price: 449.90, stock: 22,
    description: "Hakiki deri, RFID korumalı ince cüzdan.",
    features: ["Hakiki deri", "RFID koruma", "6 kart bölmesi"], emoji: "👛", color: "#78350f",
    rating: 4.5, reviewCount: 61 },
  { id: "p12", name: "Güneş Gözlüğü", category: "aksesuar", price: 699.90, oldPrice: 849.90, stock: 14,
    description: "UV400 korumalı, polarize camlı unisex güneş gözlüğü.",
    features: ["UV400", "Polarize", "Kılıf hediyeli"], emoji: "🕶️", color: "#0f766e",
    rating: 4.4, reviewCount: 45, featured: true },
];

/* Bilgi sayfaları → sayfa.html?s=<anahtar> */
const PAGES = {
  hakkimizda: {
    title: "Hakkımızda",
    body: `<p>${"{{name}}"} olarak amacımız müşterilerimize kaliteli ürünleri uygun fiyatla ulaştırmak.</p>
           <p>Bu metni <code>js/data.js</code> içindeki <code>PAGES</code> bölümünden düzenleyebilirsin.</p>`,
  },
  kargo: {
    title: "Kargo ve Teslimat",
    body: `<p>Siparişler 1-2 iş günü içinde kargoya verilir. {{freeShipping}}</p>
           <p>Kargo takip numarası siparişin kargoya verildiğinde Profil &gt; Siparişlerim bölümünde görünür.</p>`,
  },
  iade: {
    title: "İade ve Değişim",
    body: `<p>Ürünleri teslim aldığın tarihten itibaren 14 gün içinde iade edebilirsin.</p>
           <p>İade talebini Profil &gt; Siparişlerim bölümünden oluşturabilirsin.</p>`,
  },
  gizlilik: {
    title: "Gizlilik ve KVKK",
    body: `<p>Kişisel verileriniz 6698 sayılı KVKK kapsamında işlenir. Bu bölüme kendi aydınlatma metnini ekle.</p>`,
  },
  sozlesme: {
    title: "Mesafeli Satış Sözleşmesi",
    body: `<p>Bu bölüme mesafeli satış sözleşmesi metnini ekle. Ödeme sayfasında bu sayfaya bağlantı verilir.</p>`,
  },
  sss: {
    title: "Sıkça Sorulan Sorular",
    body: `<details><summary>Siparişim ne zaman gelir?</summary><p>Standart kargoda 2-4 iş günü.</p></details>
           <details><summary>Kapıda ödeme var mı?</summary><p>Evet, ödeme adımında seçebilirsin.</p></details>
           <details><summary>Siparişimi iptal edebilir miyim?</summary><p>Kargoya verilmeden önce Profil &gt; Siparişlerim bölümünden iptal edebilirsin.</p></details>`,
  },
};
