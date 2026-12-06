// Yönetim paneli: özet, ürün yönetimi, sipariş yönetimi, mesajlar
window.page = async () => {
  const { $, $$, esc, money, date, productImage, statusBadge, toast, error, formData } = UI;
  const user = await UI.requireLogin();
  if (user.role !== "admin") {
    $("#app").innerHTML = `<div class="empty card"><div class="big">⛔</div><h2>Bu sayfaya erişim yetkin yok</h2><a href="index.html" class="btn btn-primary">Ana sayfa</a></div>`;
    return;
  }
  const cats = await API.getCategories();
  const catName = (id) => cats.find((c) => c.id === id)?.name || id;

  $("#app").innerHTML = `
    <div class="row between"><h1>Yönetim Paneli</h1><span class="muted small">Demo: veriler bu tarayıcıda saklanır</span></div>
    <div class="tabs">
      <button class="tab" data-t="ozet">Özet</button><button class="tab" data-t="urunler">Ürünler</button>
      <button class="tab" data-t="siparisler">Siparişler</button><button class="tab" data-t="mesajlar">Mesajlar</button>
    </div>
    <div id="view"></div>
    <dialog id="pDialog"><form id="pForm" method="dialog"></form></dialog>`;

  const views = {
    async ozet() {
      const s = await API.getStats();
      const orders = (await API.getAllOrders()).slice(0, 5);
      return `<div class="stat-grid">
          <div class="card stat"><span class="muted small">Toplam Ciro</span><b>${money(s.revenue)}</b></div>
          <div class="card stat"><span class="muted small">Sipariş</span><b>${s.orderCount}</b></div>
          <div class="card stat"><span class="muted small">Müşteri</span><b>${s.customerCount}</b></div>
          <div class="card stat"><span class="muted small">Mesaj</span><b>${s.messages.length}</b></div>
        </div>
        <div class="grid-2">
          <div class="card panel"><h3>Son Siparişler</h3>${orders.length ? orders.map((o) => `<div class="row between mb small">
            <span><b>#${esc(o.id)}</b> · ${esc(o.customer.name)}</span><span>${statusBadge(o.status)} ${money(o.amounts.total)}</span></div>`).join("") : `<p class="muted">Henüz sipariş yok.</p>`}</div>
          <div class="card panel"><h3>Stoğu Azalanlar</h3>${s.lowStock.length ? s.lowStock.map((p) => `<div class="row between mb small">
            <span>${esc(p.name)}</span><b style="color:${p.stock ? "var(--warn)" : "var(--danger)"}">${p.stock} adet</b></div>`).join("") : `<p class="muted">Sorun yok.</p>`}</div>
        </div>`;
    },
    async urunler() {
      const list = await API.getProducts();
      return `<div class="row between mb"><button class="btn btn-primary" id="newProduct">+ Yeni Ürün</button>
          <button class="btn btn-sm btn-danger" id="resetProducts">Örnek verileri sıfırla</button></div>
        <div class="card table-wrap"><table>
          <thead><tr><th></th><th>Ürün</th><th>Kategori</th><th>Fiyat</th><th>Stok</th><th></th></tr></thead>
          <tbody>${list.map((p) => `<tr>
            <td>${productImage(p, "xs")}</td>
            <td><a href="urun.html?id=${encodeURIComponent(p.id)}"><b>${esc(p.name)}</b></a>${p.featured ? ` <span class="badge">Öne çıkan</span>` : ""}</td>
            <td>${esc(catName(p.category))}</td>
            <td>${money(p.price)}${p.oldPrice ? `<br><s class="small muted">${money(p.oldPrice)}</s>` : ""}</td>
            <td>${p.stock <= 0 ? `<span class="badge badge-muted">Tükendi</span>` : p.stock}</td>
            <td><div class="row" style="flex-wrap:nowrap"><button class="btn btn-sm" data-edit="${esc(p.id)}">Düzenle</button><button class="btn btn-sm btn-danger" data-del="${esc(p.id)}">Sil</button></div></td>
          </tr>`).join("")}</tbody></table></div>`;
    },
    async siparisler() {
      const orders = await API.getAllOrders();
      if (!orders.length) return `<div class="empty card"><div class="big">🧾</div><p class="muted">Henüz sipariş yok.</p></div>`;
      return `<div class="card table-wrap"><table>
        <thead><tr><th>No</th><th>Tarih</th><th>Müşteri</th><th>Tutar</th><th>Ödeme</th><th>Durum</th><th>Kargo Takip</th></tr></thead>
        <tbody>${orders.map((o) => `<tr>
          <td><a href="siparis.html?id=${encodeURIComponent(o.id)}" class="btn-link">#${esc(o.id)}</a></td>
          <td class="small">${date(o.createdAt, true)}</td>
          <td>${esc(o.customer.name)}<div class="small muted">${esc(o.customer.email)}</div></td>
          <td><b>${money(o.amounts.total)}</b></td>
          <td class="small">${{ card: "Kart", transfer: "Havale", cod: "Kapıda" }[o.payment.method]}</td>
          <td><select data-status="${esc(o.id)}">${Object.entries(API.STATUS).map(([k, v]) => `<option value="${k}" ${k === o.status ? "selected" : ""}>${v}</option>`).join("")}</select></td>
          <td><input data-track="${esc(o.id)}" value="${esc(o.trackingNo || "")}" placeholder="Takip no" style="min-width:120px"></td>
        </tr>`).join("")}</tbody></table></div>`;
    },
    async mesajlar() {
      const { messages } = await API.getStats();
      return messages.length ? messages.map((m) => `<div class="card panel mb"><div class="row between"><b>${esc(m.subject || "(Konu yok)")}</b><span class="small muted">${date(m.at, true)}</span></div>
        <div class="small muted mb">${esc(m.name)} · ${esc(m.email)}</div><p style="margin:0;white-space:pre-wrap">${esc(m.message)}</p></div>`).join("")
        : `<div class="empty card"><div class="big">✉️</div><p class="muted">İletişim formundan gelen mesaj yok.</p></div>`;
    },
  };

  let current = location.hash.slice(1) in views ? location.hash.slice(1) : "ozet";
  async function show(t = current) {
    current = t; history.replaceState(null, "", "#" + t);
    $$(".tab").forEach((x) => x.classList.toggle("active", x.dataset.t === t));
    $("#view").innerHTML = await views[t]();
    bind(t);
  }
  $$(".tab").forEach((x) => x.onclick = () => show(x.dataset.t));

  function productForm(p = {}) {
    $("#pForm").innerHTML = `<h3>${p.id ? "Ürünü Düzenle" : "Yeni Ürün"}</h3>
      <div class="field"><label>Ürün Adı *</label><input name="name" value="${esc(p.name)}" required></div>
      <div class="grid-2">
        <div class="field"><label>Kategori</label><select name="category">${cats.map((c) => `<option value="${c.id}" ${c.id === p.category ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></div>
        <div class="field"><label>Stok *</label><input name="stock" type="number" min="0" value="${p.stock ?? 10}" required></div>
        <div class="field"><label>Fiyat (₺) *</label><input name="price" type="number" step="0.01" min="0" value="${p.price ?? ""}" required></div>
        <div class="field"><label>Eski Fiyat (indirim için)</label><input name="oldPrice" type="number" step="0.01" min="0" value="${p.oldPrice ?? ""}"></div>
        <div class="field"><label>Emoji (görsel yoksa)</label><input name="emoji" value="${esc(p.emoji || "📦")}"></div>
        <div class="field"><label>Renk</label><input name="color" type="color" value="${esc(p.color || "#6366f1")}" style="height:44px"></div>
      </div>
      <div class="field"><label>Görsel URL (isteğe bağlı)</label><input name="image" value="${esc(p.image || "")}" placeholder="img/urun1.jpg veya https://..."></div>
      <div class="field"><label>Açıklama</label><textarea name="description" rows="3">${esc(p.description)}</textarea></div>
      <div class="field"><label>Özellikler (her satıra bir tane)</label><textarea name="features" rows="3">${esc((p.features || []).join("\n"))}</textarea></div>
      <div class="grid-2">
        <div class="field"><label>Varyant adı</label><input name="optName" value="${esc(p.options?.name || "")}" placeholder="Beden, Renk..."></div>
        <div class="field"><label>Varyant değerleri</label><input name="optValues" value="${esc((p.options?.values || []).join(", "))}" placeholder="S, M, L"></div>
      </div>
      <label class="check mb"><input type="checkbox" name="featured" ${p.featured ? "checked" : ""}> Ana sayfada öne çıkar</label>
      <input type="hidden" name="id" value="${esc(p.id || "")}">
      <div class="row"><button class="btn btn-primary">Kaydet</button><button type="button" class="btn" id="pClose">Vazgeç</button></div>`;
    $("#pClose").onclick = () => $("#pDialog").close();
    $("#pDialog").showModal();
  }

  $("#pForm").onsubmit = async (e) => {
    e.preventDefault();
    const d = formData(e.target);
    const prod = {
      name: d.name.trim(), category: d.category, price: +d.price, stock: Math.max(0, parseInt(d.stock) || 0),
      oldPrice: d.oldPrice ? +d.oldPrice : null, emoji: d.emoji, color: d.color, image: d.image.trim(),
      description: d.description.trim(), features: d.features.split("\n").map((s) => s.trim()).filter(Boolean),
      featured: !!d.featured,
      options: d.optName.trim() && d.optValues.trim() ? { name: d.optName.trim(), values: d.optValues.split(",").map((s) => s.trim()).filter(Boolean) } : null,
    };
    if (d.id) prod.id = d.id;
    try { await API.saveProduct(prod); $("#pDialog").close(); toast("Ürün kaydedildi"); show("urunler"); }
    catch (err) { error(err); }
  };

  function bind(t) {
    if (t === "urunler") {
      $("#newProduct").onclick = () => productForm();
      $$("[data-edit]").forEach((b) => b.onclick = async () => productForm(await API.getProduct(b.dataset.edit)));
      $$("[data-del]").forEach((b) => b.onclick = async () => {
        if (!confirm("Ürün silinsin mi?")) return;
        await API.deleteProduct(b.dataset.del); toast("Ürün silindi", "info"); show("urunler");
      });
      $("#resetProducts").onclick = async () => {
        if (!confirm("Tüm ürünler js/data.js içindeki örnek hâline döndürülsün mü?")) return;
        await API.resetProducts(); toast("Ürünler sıfırlandı", "info"); show("urunler");
      };
    }
    if (t === "siparisler") {
      $$("[data-status]").forEach((s) => s.onchange = async () => {
        try { await API.setOrderStatus(s.dataset.status, s.value); toast("Sipariş durumu güncellendi"); } catch (e) { error(e); }
      });
      $$("[data-track]").forEach((i) => i.onchange = async () => {
        const o = await API.getOrder(i.dataset.track);
        try { await API.setOrderStatus(o.id, o.status === "preparing" && i.value ? "shipped" : o.status, i.value.trim()); toast("Takip numarası kaydedildi"); show("siparisler"); }
        catch (e) { error(e); }
      });
    }
  }
  await show();
};
