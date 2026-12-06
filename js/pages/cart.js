// Sepet sayfası
window.page = async () => {
  const { $, $$, esc, money, productImage, toast, error, refreshCartCount } = UI;

  async function render() {
    const cart = await API.getCart();
    cart.warnings.forEach((w) => toast(w, "info"));
    if (!cart.lines.length) {
      UI.mobileBar(null);
      $("#app").innerHTML = `<div class="empty card"><div class="big">🛒</div><h2>Sepetin boş</h2>
        <p class="muted">Beğendiğin ürünleri sepete ekleyerek alışverişe başlayabilirsin.</p>
        <a href="urunler.html" class="btn btn-primary">Alışverişe Başla</a></div>`;
      return;
    }
    const thr = STORE_CONFIG.shipping.freeThreshold;
    const pct = thr ? Math.min(100, ((cart.subtotal - cart.discount) / thr) * 100) : 100;

    $("#app").innerHTML = `
      <h1>Sepetim <small class="muted">(${cart.count} ürün)</small></h1>
      <div class="cart-layout">
        <div>
          ${thr ? `<div class="alert ${cart.remainingForFree ? "" : "alert-success"}">
            ${cart.remainingForFree ? `Ücretsiz kargo için <b>${money(cart.remainingForFree)}</b> daha ekle!` : "Kargo ücretsiz!"}
            <div class="progress"><div style="width:${pct}%"></div></div></div>` : ""}
          <div class="card">
            ${cart.lines.map((l) => `
              <div class="cart-line" data-key="${esc(l.key)}">
                <a href="urun.html?id=${encodeURIComponent(l.productId)}">${productImage(l.product, "sm")}</a>
                <div class="info">
                  <a href="urun.html?id=${encodeURIComponent(l.productId)}"><b>${esc(l.product.name)}</b></a>
                  ${l.option ? `<div class="small muted">${esc(l.product.options?.name || "Seçenek")}: ${esc(l.option)}</div>` : ""}
                  <div class="small">${money(l.product.price)}</div>
                  ${l.outOfStock ? `<div class="small" style="color:var(--danger)">Stokta sadece ${l.product.stock} adet var</div>` : ""}
                </div>
                <div class="qty">
                  <button data-act="dec" aria-label="Azalt">−</button>
                  <input type="number" value="${l.qty}" min="1" data-act="set" aria-label="Adet">
                  <button data-act="inc" aria-label="Artır">+</button>
                </div>
                <div class="line-total">${money(l.lineTotal)}</div>
                <button class="icon-btn" data-act="remove" title="Kaldır" aria-label="Kaldır">${UI.icon("trash")}</button>
              </div>`).join("")}
          </div>
          <div class="row between mt">
            <a href="urunler.html" class="btn-link">← Alışverişe devam et</a>
            <button class="btn btn-sm btn-danger" id="clearCart">Sepeti Boşalt</button>
          </div>
        </div>

        <aside class="card summary">
          <h3>Sipariş Özeti</h3>
          <div class="line"><span>Ara Toplam</span><span>${money(cart.subtotal)}</span></div>
          ${cart.savings ? `<div class="line discount small"><span>Ürün indirimleri</span><span>-${money(cart.savings)} kazancın</span></div>` : ""}
          ${cart.discount ? `<div class="line discount"><span>Kupon (${esc(cart.coupon.code)})</span><span>-${money(cart.discount)}</span></div>` : ""}
          <div class="line"><span>Kargo</span><span>${cart.shipping ? money(cart.shipping) : "Ücretsiz"}</span></div>
          <div class="line total"><span>Toplam</span><span>${money(cart.total)}</span></div>
          ${STORE_CONFIG.pricesIncludeTax ? `<div class="small muted">KDV dahildir.</div>` : ""}

          <div class="mt">
            ${cart.coupon ? `<div class="row between alert alert-success small" style="margin:0">
                <span><b>${esc(cart.coupon.code)}</b> · ${esc(cart.coupon.desc)}</span>
                <button class="btn-link" id="removeCoupon">Kaldır</button></div>`
              : `<form class="row" id="couponForm" style="flex-wrap:nowrap">
                <input name="code" placeholder="İndirim kodu" aria-label="İndirim kodu" style="text-transform:uppercase">
                <button class="btn">Uygula</button></form>`}
          </div>
          <a href="odeme.html" class="btn btn-primary btn-lg btn-block mt ${cart.lines.some((l) => l.outOfStock) ? "disabled" : ""}" id="checkoutBtn">Sepeti Onayla</a>
        </aside>
      </div>`;
    // mobil: toplam + onay çubuğu ekranın altında sabit
    UI.mobileBar(`<div class="mb-price"><small>Toplam (${cart.count} ürün)</small><b>${money(cart.total)}</b></div>
      <a href="odeme.html" class="btn btn-primary btn-lg ${cart.lines.some((l) => l.outOfStock) ? "disabled" : ""}" data-checkout>Sepeti Onayla</a>`);
    bind();
  }

  function bind() {
    $$(".cart-line").forEach((row) => {
      const key = row.dataset.key;
      const input = row.querySelector('input[data-act="set"]');
      const set = async (q) => { try { await API.updateCartQty(key, q); } catch (e) { error(e); } await refreshCartCount(); render(); };
      row.querySelector('[data-act="dec"]').onclick = () => set(+input.value - 1);
      row.querySelector('[data-act="inc"]').onclick = () => set(+input.value + 1);
      input.onchange = () => set(Math.max(1, +input.value || 1));
      row.querySelector('[data-act="remove"]').onclick = async () => { await API.removeFromCart(key); await refreshCartCount(); toast("Ürün sepetten çıkarıldı", "info"); render(); };
    });
    $("#clearCart").onclick = async () => { if (confirm("Sepetteki tüm ürünler silinsin mi?")) { await API.clearCart(); await refreshCartCount(); render(); } };
    const cf = $("#couponForm");
    if (cf) cf.onsubmit = async (e) => {
      e.preventDefault();
      try { const c = await API.applyCoupon(cf.code.value); toast(`Kupon uygulandı: ${c.desc}`); render(); } catch (err) { error(err); }
    };
    const rc = $("#removeCoupon");
    if (rc) rc.onclick = async () => { await API.removeCoupon(); render(); };
    $$("#checkoutBtn, [data-checkout]").forEach((b) => b.onclick = (e) => {
      if (e.currentTarget.classList.contains("disabled")) { e.preventDefault(); error(new Error("Stoğu yetersiz ürünlerin adedini düzelt.")); }
    });
  }

  await render();
};
