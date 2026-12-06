// Ürün detay sayfası
window.page = async () => {
  const { $, $$, esc, productImage, priceTag, stars, productCard, toast, error, refreshCartCount } = UI;
  const p = await API.getProduct(UI.param("id"));
  if (!p) {
    $("#app").innerHTML = `<div class="empty card"><div class="big">😕</div><h2>Ürün bulunamadı</h2><a href="urunler.html" class="btn btn-primary">Ürünlere dön</a></div>`;
    return;
  }
  document.title = `${p.name} | ${STORE_CONFIG.name}`;
  const [cat, favs, related] = await Promise.all([
    API.getCategory(p.category), API.getFavorites(), API.getProducts({ category: p.category }),
  ]);
  const fav = favs.includes(p.id);
  const out = p.stock <= 0;
  let option = null;
  const C = STORE_CONFIG;

  $("#app").innerHTML = `
    <div class="breadcrumb"><a href="index.html">Ana Sayfa</a> › ${cat ? `<a href="urunler.html?kategori=${cat.id}">${esc(cat.name)}</a> › ` : ""}${esc(p.name)}</div>
    <div class="pdp">
      <div class="pdp-media">${productImage(p, "lg")}</div>
      <div>
        <h1>${esc(p.name)}</h1>
        <div class="rating mb">${stars(p.rating)} ${p.rating || "-"} · ${p.reviewCount || 0} değerlendirme</div>
        ${priceTag(p)}
        <p class="muted small">${C.pricesIncludeTax ? "KDV dahil" : "KDV hariç"} · ${out ? `<b style="color:var(--danger)">Stokta yok</b>` : p.stock <= 5 ? `<b style="color:var(--warn)">Son ${p.stock} ürün!</b>` : `<b style="color:var(--success)">Stokta</b>`}</p>
        <p>${esc(p.description)}</p>

        ${p.options ? `<div class="field"><label>${esc(p.options.name)}</label>
          <div class="options" id="options">${p.options.values.map((v) => `<button class="opt" data-v="${esc(v)}">${esc(v)}</button>`).join("")}</div></div>` : ""}

        <div class="buy-row mt">
          <div class="qty"><button id="minus" aria-label="Azalt">−</button><input id="qty" type="number" value="1" min="1" max="${p.stock}" aria-label="Adet" inputmode="numeric"><button id="plus" aria-label="Artır">+</button></div>
          <button class="btn btn-primary btn-lg" id="addBtn" ${out ? "disabled" : ""}>${UI.icon("bag")} Sepete Ekle</button>
          <button class="btn btn-lg" id="buyBtn" ${out ? "disabled" : ""}>Hemen Al</button>
          ${UI.favButton(p.id, fav, "position:static;width:50px;height:50px")}
        </div>

        <div class="card perks mt">
          <div>${UI.icon("truck")} ${C.shipping.freeThreshold ? `${UI.money(C.shipping.freeThreshold)} üzeri kargo ücretsiz` : "Hızlı teslimat"}</div>
          <div>${UI.icon("return")} 14 gün içinde kolay iade</div>
          <div>${UI.icon("lock")} Güvenli ödeme · ${C.payment.installments.length > 1 ? `${Math.max(...C.payment.installments)} taksite varan seçenekler` : "Tek çekim"}</div>
        </div>
      </div>
    </div>

    <section class="section card panel">
      <div class="tabs"><button class="tab active" data-tab="desc">Ürün Özellikleri</button><button class="tab" data-tab="ship">Kargo & İade</button></div>
      <div id="tab-desc"><p>${esc(p.description)}</p>
        ${p.features?.length ? `<ul class="feature-list">${p.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}</div>
      <div id="tab-ship" hidden><p>Siparişin 1-2 iş günü içinde kargoya verilir. Teslim aldıktan sonra 14 gün içinde iade edebilirsin.
        Detaylar için <a href="sayfa.html?s=iade" class="btn-link">İade Koşulları</a>.</p></div>
    </section>

    ${related.length > 1 ? `<section class="section"><div class="section-head"><h2>Benzer Ürünler</h2></div>
      <div class="product-grid">${related.filter((r) => r.id !== p.id).slice(0, 4).map((r) => productCard(r, favs)).join("")}</div></section>` : ""}`;

  // seçenek
  $$("#options .opt").forEach((b) => b.onclick = () => {
    $$("#options .opt").forEach((x) => x.classList.remove("active"));
    b.classList.add("active"); option = b.dataset.v;
  });
  // adet
  const qty = $("#qty");
  const clamp = (n) => Math.max(1, Math.min(p.stock || 1, n || 1));
  $("#minus").onclick = () => qty.value = clamp(+qty.value - 1);
  $("#plus").onclick = () => qty.value = clamp(+qty.value + 1);
  qty.onchange = () => qty.value = clamp(+qty.value);
  // sekmeler
  $$(".tab").forEach((t) => t.onclick = () => {
    $$(".tab").forEach((x) => x.classList.toggle("active", x === t));
    $("#tab-desc").hidden = t.dataset.tab !== "desc";
    $("#tab-ship").hidden = t.dataset.tab !== "ship";
  });

  async function add() {
    await API.addToCart(p.id, +qty.value, option);
    await refreshCartCount();
  }
  const onAdd = async () => {
    try { await add(); toast("Ürün sepete eklendi"); }
    catch (e) { error(e); if (p.options && !option) $("#options")?.scrollIntoView({ behavior: "smooth", block: "center" }); }
  };
  $("#addBtn").onclick = onAdd;
  $("#buyBtn").onclick = async () => { try { await add(); location.href = "sepet.html"; } catch (e) { error(e); } };

  // mobil: ekranın altına sabit fiyat + sepete ekle çubuğu
  const bar = UI.mobileBar(`
    <div class="mb-price">${p.oldPrice > p.price ? `<small><s>${UI.money(p.oldPrice)}</s></small>` : `<small>Fiyat</small>`}<b>${UI.money(p.price)}</b></div>
    <button class="btn btn-primary btn-lg" ${out ? "disabled" : ""}>${out ? "Tükendi" : "Sepete Ekle"}</button>`);
  bar.querySelector("button").onclick = onAdd;
};
