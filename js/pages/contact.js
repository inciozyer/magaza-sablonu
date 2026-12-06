// İletişim sayfası
window.page = async () => {
  const { $, esc, toast, error, formData } = UI;
  const C = STORE_CONFIG.contact;
  const user = await API.currentUser();
  $("#app").innerHTML = `
    <h1>İletişim</h1>
    <div class="cart-layout">
      <form class="card panel" id="contactForm">
        <div class="grid-2">
          <div class="field"><label>Ad Soyad *</label><input name="name" value="${esc(user?.name || "")}" required></div>
          <div class="field"><label>E-posta *</label><input name="email" type="email" value="${esc(user?.email || "")}" required></div>
        </div>
        <div class="field"><label>Konu</label><select name="subject">
          <option>Sipariş hakkında</option><option>İade / Değişim</option><option>Ürün bilgisi</option><option>Öneri / Şikayet</option><option>Diğer</option></select></div>
        <div class="field"><label>Mesajın *</label><textarea name="message" rows="5" required></textarea></div>
        <button class="btn btn-primary">Gönder</button>
      </form>
      <aside class="card summary">
        <h3>Bize Ulaşın</h3>
        <p>📍 ${esc(C.address)}</p><p>📞 ${esc(C.phone)}</p><p>✉️ ${esc(C.email)}</p><p>🕘 ${esc(C.workingHours)}</p>
      </aside>
    </div>`;
  $("#contactForm").onsubmit = async (e) => {
    e.preventDefault();
    try { await API.sendMessage(formData(e.target)); e.target.message.value = ""; toast("Mesajın iletildi, en kısa sürede dönüş yapacağız."); }
    catch (err) { error(err); }
  };
};
