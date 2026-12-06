// Ana sayfa
window.page = async () => {
  const { $, esc, productCard, money } = UI;
  const C = STORE_CONFIG;
  const [cats, featured, deals, favs] = await Promise.all([
    API.getCategories(),
    API.getProducts({ featured: true, limit: 8 }),
    API.getProducts({ discounted: true, sort: "discount", limit: 4 }),
    API.getFavorites(),
  ]);
  const firstCoupon = Object.entries(C.coupons)[0];

  $("#app").innerHTML = `
    <section class="hero">
      <div>
        <h1>${esc(C.name)}</h1>
        <p>${esc(C.slogan)}</p>
        <div class="row"><a href="urunler.html" class="btn btn-primary btn-lg">Alışverişe Başla</a>
          <a href="urunler.html?indirim=1" class="btn btn-lg btn-outline">İndirimler</a></div>
      </div>
      <div class="hero-art">${C.logoEmoji}</div>
    </section>

    <section class="section">
      <div class="section-head"><h2>Kategoriler</h2></div>
      <div class="cat-grid">
        ${cats.map((c) => `<a class="card cat-tile" href="urunler.html?kategori=${c.id}"><span>${c.emoji}</span>${esc(c.name)}</a>`).join("")}
      </div>
    </section>

    <section class="section">
      <div class="section-head"><h2>Öne Çıkanlar</h2><a href="urunler.html" class="btn-link">Tümünü gör</a></div>
      <div class="product-grid">${featured.map((p) => productCard(p, favs)).join("")}</div>
    </section>

    <section class="section promo">
      ${firstCoupon ? `<div class="card">${UI.icon("gift")}<div><h3>${esc(firstCoupon[1].desc)}</h3>
        <p class="muted">Sepette <b>${esc(firstCoupon[0])}</b> kodunu kullan.</p></div></div>` : ""}
      ${C.shipping.freeThreshold ? `<div class="card">${UI.icon("truck")}<div><h3>Ücretsiz Kargo</h3>
        <p class="muted">${money(C.shipping.freeThreshold)} ve üzeri tüm siparişlerde.</p></div></div>` : ""}
    </section>

    ${deals.length ? `<section class="section">
      <div class="section-head"><h2>Fırsat Ürünleri</h2><a href="urunler.html?indirim=1" class="btn-link">Tüm indirimler →</a></div>
      <div class="product-grid">${deals.map((p) => productCard(p, favs)).join("")}</div>
    </section>` : ""}`;
};
