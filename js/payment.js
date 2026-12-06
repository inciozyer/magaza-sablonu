/* =====================================================================
   ÖDEME SAĞLAYICI (DEMO)
   ---------------------------------------------------------------------
   Şu an ödeme SİMÜLE edilir; gerçek para çekilmez, kart numarası hiçbir
   yere kaydedilmez (sadece son 4 hane siparişe yazılır).

   Test kartları:
     4242 4242 4242 4242  → başarılı
     4000 0000 0000 0002  → banka reddi (hata senaryosunu test etmek için)
     Son kullanma: gelecekte herhangi bir tarih, CVV: herhangi 3 hane

   GERÇEK ÖDEMEYE GEÇİŞ (iyzico, PayTR, Stripe vb.):
   Kart bilgisi asla kendi sunucunda saklanmaz ve ödeme isteği gizli
   API anahtarıyla SUNUCU tarafından yapılır. Tipik akış:
     1) Ön yüz → kendi sunucuna "ödeme başlat" isteği (sepet tutarı sunucuda hesaplanır)
     2) Sunucu → ödeme sağlayıcısından ödeme formu / token alır
     3) Kullanıcı sağlayıcının güvenli formunda (3D Secure) ödemeyi tamamlar
     4) Sağlayıcı → sunucuna sonucu bildirir (callback/webhook), sipariş onaylanır
   Bu dosyadaki `pay()` fonksiyonunu o akışla değiştirmen yeterli.
   ===================================================================== */

const Payment = (() => {
  const digits = (s) => (s || "").replace(/\D/g, "");

  function luhn(num) {
    let sum = 0, alt = false;
    for (let i = num.length - 1; i >= 0; i--) {
      let n = +num[i];
      if (alt) { n *= 2; if (n > 9) n -= 9; }
      sum += n; alt = !alt;
    }
    return num.length >= 13 && sum % 10 === 0;
  }

  function brand(num) {
    num = digits(num);
    if (/^4/.test(num)) return "Visa";
    if (/^(5[1-5]|2[2-7])/.test(num)) return "Mastercard";
    if (/^3[47]/.test(num)) return "Amex";
    if (/^9792/.test(num)) return "Troy";
    return "";
  }

  /** Kart formunu doğrular; hata mesajlarını { alan: mesaj } olarak döndürür. */
  function validateCard({ holder, number, expiry, cvv }) {
    const e = {};
    const num = digits(number);
    if (!holder || holder.trim().length < 3) e.holder = "Kart üzerindeki ismi gir.";
    if (!luhn(num)) e.number = "Kart numarası geçersiz.";
    const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(expiry || "");
    if (!m || +m[1] < 1 || +m[1] > 12) e.expiry = "AA/YY biçiminde gir.";
    else {
      const exp = new Date(2000 + +m[2], +m[1], 0, 23, 59);
      if (exp < new Date()) e.expiry = "Kartın son kullanma tarihi geçmiş.";
    }
    if (!/^\d{3,4}$/.test(digits(cvv))) e.cvv = "CVV 3 veya 4 haneli olmalı.";
    return e;
  }

  /** Ödemeyi simüle eder. Gerçek entegrasyonda burası sunucuya istek atar. */
  async function pay({ method, amount, card, installment = 1 }) {
    await new Promise((r) => setTimeout(r, 900)); // banka bekleme simülasyonu
    if (method !== "card") return { ok: true, transactionId: null };
    const num = digits(card.number);
    if (num === "4000000000000002") throw new Error("Ödeme bankanız tarafından reddedildi. Lütfen başka bir kart deneyin.");
    return { ok: true, transactionId: "TX" + Date.now(), cardLast4: num.slice(-4), installment, amount };
  }

  return { validateCard, pay, brand, digits };
})();
