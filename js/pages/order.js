// Sipariş detayı / sipariş onay sayfası
window.page = async () => {
  const { $, esc, money, date, productImage, addressText, statusBadge, toast, error } = UI;
  await UI.requireLogin();
  const C = STORE_CONFIG;
  const isNew = UI.param("yeni") === "1";

  async function render() {
    let o;
    try { o = await API.getOrder(UI.param("id")); }
    catch { $("#app").innerHTML = `<div class="empty card"><div class="big">😕</div><h2>Sipariş bulunamadı</h2><a href="profil.html#siparisler" class="btn btn-primary">Siparişlerim</a></div>`; return; }

    const payText = { card: `Kredi Kartı (**** ${o.payment.cardLast4 || ""})${o.payment.installment > 1 ? ` · ${o.payment.installment} taksit` : ""}`,
      transfer: "Havale / EFT", cod: "Kapıda Ödeme" }[o.payment.method];

    $("#app").innerHTML = `
      ${isNew ? `<div class="card panel center mb">
        <div style="font-size:3.5rem">✅</div><h1>Siparişin alındı!</h1>
        <p class="muted">Sipariş numaran <b>${esc(o.id)}</b>. Sipariş detayları ${esc(o.customer.email)} adresine gönderilecek.</p>
        ${o.payment.method === "transfer" ? `<div class="alert alert-warn" style="text-align:left">Lütfen <b>${money(o.amounts.total)}</b> tutarını aşağıdaki hesaba gönder ve açıklamaya <b>${esc(o.id)}</b> yaz.<br>
          ${esc(C.payment.bankInfo.bank)} · ${esc(C.payment.bankInfo.holder)} · IBAN: <code>${esc(C.payment.bankInfo.iban)}</code></div>` : ""}
        <div class="row" style="justify-content:center"><a href="urunler.html" class="btn btn-primary">Alışverişe Devam Et</a><a href="profil.html#siparisler" class="btn">Siparişlerim</a></div>
      </div>` : `<div class="breadcrumb"><a href="profil.html#siparisler">Siparişlerim</a> › ${esc(o.id)}</div>`}

      <div class="cart-layout">
        <div>
          <div class="card mb">
            <div class="order-head"><div><b>Sipariş #${esc(o.id)}</b><div class="small muted">${date(o.createdAt, true)}</div></div>${statusBadge(o.status)}</div>
            ${o.items.map((it) => `<div class="cart-line">
              ${productImage(it, "sm")}
              <div class="info"><a href="urun.html?id=${encodeURIComponent(it.productId)}"><b>${esc(it.name)}</b></a>
                ${it.option ? `<div class="small muted">${esc(it.option)}</div>` : ""}
                <div class="small muted">${it.qty} x ${money(it.price)}</div></div>
              <div class="line-total">${money(it.price * it.qty)}</div></div>`).join("")}
          </div>
          <div class="grid-2">
            <div class="card panel mb"><h4>Teslimat Adresi</h4><div class="small">${addressText(o.address)}</div></div>
            <div class="card panel mb"><h4>Ödeme & Kargo</h4><div class="small">${payText}<br>${esc(o.shippingMethod.name)}
              ${o.trackingNo ? `<br>Takip No: <b>${esc(o.trackingNo)}</b>` : ""}${o.note ? `<br>Not: ${esc(o.note)}` : ""}</div></div>
          </div>
          <div class="card panel"><h4>Sipariş Geçmişi</h4>
            <ul class="timeline">${o.history.map((h) => `<li><b>${API.STATUS[h.status]}</b><div class="small muted">${date(h.at, true)}</div></li>`).join("")}</ul></div>
        </div>
        <aside class="card summary">
          <h3>Tutar</h3>
          <div class="line"><span>Ara Toplam</span><span>${money(o.amounts.subtotal)}</span></div>
          ${o.amounts.discount ? `<div class="line discount"><span>İndirim${o.coupon ? ` (${esc(o.coupon)})` : ""}</span><span>-${money(o.amounts.discount)}</span></div>` : ""}
          <div class="line"><span>Kargo</span><span>${o.amounts.shipping ? money(o.amounts.shipping) : "Ücretsiz"}</span></div>
          ${o.amounts.paymentFee ? `<div class="line"><span>Kapıda ödeme</span><span>${money(o.amounts.paymentFee)}</span></div>` : ""}
          <div class="line total"><span>Toplam</span><span>${money(o.amounts.total)}</span></div>
          ${["pending", "preparing"].includes(o.status) ? `<button class="btn btn-danger btn-block mt" id="cancelBtn">Siparişi İptal Et</button>` : ""}
          ${o.status === "delivered" ? `<button class="btn btn-block mt" id="returnBtn">İade Talebi Oluştur</button>` : ""}
        </aside>
      </div>`;

    const cb = $("#cancelBtn");
    if (cb) cb.onclick = async () => {
      if (!confirm("Siparişi iptal etmek istediğine emin misin?")) return;
      try { await API.cancelOrder(o.id); toast("Sipariş iptal edildi", "info"); render(); } catch (e) { error(e); }
    };
    const rb = $("#returnBtn");
    if (rb) rb.onclick = async () => {
      const reason = prompt("İade nedenin nedir?");
      if (reason === null) return;
      try { await API.requestReturn(o.id, reason); toast("İade talebin alındı"); render(); } catch (e) { error(e); }
    };
  }
  await render();
};
