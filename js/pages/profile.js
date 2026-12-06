// Hesabım: bilgiler, siparişler, adresler, favoriler, şifre
window.page = async () => {
  const { $, $$, esc, money, date, productCard, productImage, addressFields, addressText, statusBadge, toast, error, formData } = UI;
  let user = await UI.requireLogin();

  const SECTIONS = {
    siparisler: "Siparişlerim",
    favoriler: "Favorilerim",
    adresler: "Adreslerim",
    bilgiler: "Üyelik Bilgilerim",
    sifre: "Şifre Değiştir",
  };

  $("#app").innerHTML = `
    <div class="account">
      <aside class="card account-nav">
        <div style="padding:10px 12px"><b>${esc(user.name)}</b><div class="small muted">${esc(user.email)}</div></div>
        ${Object.entries(SECTIONS).map(([k, v]) => `<a href="#${k}" data-s="${k}">${v}</a>`).join("")}
        ${user.role === "admin" ? `<a href="admin.html">Yönetim Paneli</a>` : ""}
        <button id="logout" style="color:var(--danger)">Çıkış Yap</button>
      </aside>
      <section id="content"></section>
    </div>`;

  $("#logout").onclick = async () => { await API.logout(); toast("Çıkış yapıldı", "info"); location.href = "index.html"; };

  const views = {
    async siparisler() {
      const orders = await API.getMyOrders();
      return `<h2>Siparişlerim</h2>` + (orders.length ? orders.map((o) => `
        <div class="card order-card">
          <div class="order-head">
            <div><b>#${esc(o.id)}</b><div class="small muted">${date(o.createdAt)}</div></div>
            <div>${statusBadge(o.status)}</div>
            <div><b>${money(o.amounts.total)}</b><div class="small muted">${o.items.reduce((s, i) => s + i.qty, 0)} ürün</div></div>
            <a href="siparis.html?id=${encodeURIComponent(o.id)}" class="btn btn-sm">Detay</a>
          </div>
          <div class="order-items">${o.items.map((i) => productImage(i, "xs")).join("")}</div>
        </div>`).join("")
        : `<div class="empty card"><div class="big">📦</div><p class="muted">Henüz siparişin yok.</p><a href="urunler.html" class="btn btn-primary">Alışverişe Başla</a></div>`);
    },
    async favoriler() {
      const ids = await API.getFavorites();
      const all = await API.getProducts();
      const list = all.filter((p) => ids.includes(p.id));
      return `<h2>Favorilerim</h2>` + (list.length ? `<div class="product-grid">${list.map((p) => productCard(p, ids)).join("")}</div>`
        : `<div class="empty card"><div class="big">♡</div><p class="muted">Favori listen boş. Ürünlerdeki ♡ ikonuna tıklayarak ekleyebilirsin.</p></div>`);
    },
    async adresler() {
      return `<div class="row between"><h2>Adreslerim</h2><button class="btn btn-primary btn-sm" id="addAddr">+ Yeni Adres</button></div>
        <div class="address-grid mt">${user.addresses.map((a) => `
          <div class="card address-card"><div class="small">${addressText(a)}</div>
            <div class="row mt"><button class="btn btn-sm" data-edit="${a.id}">Düzenle</button><button class="btn btn-sm btn-danger" data-del="${a.id}">Sil</button></div></div>`).join("")
          || `<p class="muted">Kayıtlı adresin yok.</p>`}</div>
        <dialog id="addrDialog"><form id="addrForm" method="dialog"><h3 id="addrTitle">Yeni Adres</h3><input type="hidden" name="id">
          <div id="addrFields"></div>
          <div class="row"><button class="btn btn-primary" value="save">Kaydet</button><button type="button" class="btn" id="closeAddr">Vazgeç</button></div></form></dialog>`;
    },
    async bilgiler() {
      return `<h2>Üyelik Bilgilerim</h2><form class="card panel" id="infoForm" style="max-width:520px">
        <div class="field"><label>Ad Soyad</label><input name="name" value="${esc(user.name)}" required></div>
        <div class="field"><label>E-posta</label><input name="email" type="email" value="${esc(user.email)}" required></div>
        <div class="field"><label>Telefon</label><input name="phone" type="tel" value="${esc(user.phone)}"></div>
        <p class="small muted">Üyelik tarihi: ${date(user.createdAt)}</p>
        <button class="btn btn-primary">Kaydet</button></form>`;
    },
    async sifre() {
      return `<h2>Şifre Değiştir</h2><form class="card panel" id="passForm" style="max-width:520px">
        <div class="field"><label>Mevcut Şifre</label><input name="old" type="password" autocomplete="current-password" required></div>
        <div class="field"><label>Yeni Şifre</label><input name="new1" type="password" autocomplete="new-password" minlength="6" required></div>
        <div class="field"><label>Yeni Şifre (tekrar)</label><input name="new2" type="password" autocomplete="new-password" required></div>
        <button class="btn btn-primary">Şifreyi Güncelle</button></form>`;
    },
  };

  async function show() {
    const key = SECTIONS[location.hash.slice(1)] ? location.hash.slice(1) : "siparisler";
    $$(".account-nav a[data-s]").forEach((a) => a.classList.toggle("active", a.dataset.s === key));
    $("#content").innerHTML = await views[key]();
    bind(key);
  }

  function bind(key) {
    if (key === "adresler") {
      const dlg = $("#addrDialog");
      const open = (a = {}) => {
        $("#addrTitle").textContent = a.id ? "Adresi Düzenle" : "Yeni Adres";
        $("#addrFields").innerHTML = addressFields(a.id ? a : { fullName: user.name, phone: user.phone });
        $("#addrForm").id.value = a.id || "";
        dlg.showModal();
      };
      $("#addAddr").onclick = () => open();
      $("#closeAddr").onclick = () => dlg.close();
      $$("[data-edit]").forEach((b) => b.onclick = () => open(user.addresses.find((a) => a.id === b.dataset.edit)));
      $$("[data-del]").forEach((b) => b.onclick = async () => {
        if (!confirm("Bu adres silinsin mi?")) return;
        await API.deleteAddress(b.dataset.del); user = await API.currentUser(); toast("Adres silindi", "info"); show();
      });
      $("#addrForm").onsubmit = async (e) => {
        e.preventDefault();
        const d = formData(e.target); if (!d.id) delete d.id;
        try { await API.saveAddress(d); user = await API.currentUser(); dlg.close(); toast("Adres kaydedildi"); show(); }
        catch (err) { error(err); }
      };
    }
    if (key === "bilgiler") $("#infoForm").onsubmit = async (e) => {
      e.preventDefault();
      try { user = await API.updateProfile(formData(e.target)); toast("Bilgilerin güncellendi"); UI.renderHeader(); }
      catch (err) { error(err); }
    };
    if (key === "sifre") $("#passForm").onsubmit = async (e) => {
      e.preventDefault();
      const d = formData(e.target);
      if (d.new1 !== d.new2) return error(new Error("Yeni şifreler eşleşmiyor."));
      try { await API.changePassword(d.old, d.new1); e.target.reset(); toast("Şifren güncellendi"); }
      catch (err) { error(err); }
    };
  }

  document.addEventListener("favorites-changed", () => { if (location.hash === "#favoriler") show(); });
  window.addEventListener("hashchange", show);
  await show();
};
