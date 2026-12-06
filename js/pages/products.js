// Ürün listeleme: arama, kategori, fiyat, stok, indirim filtreleri ve sıralama
window.page = async () => {
  const { $, esc, productCard } = UI;
  const cats = await API.getCategories();
  const params = new URLSearchParams(location.search);
  const state = {
    q: params.get("q") || "",
    category: params.get("kategori") || "",
    minPrice: params.get("min") || "",
    maxPrice: params.get("max") || "",
    inStock: params.get("stok") === "1",
    discounted: params.get("indirim") === "1",
    sort: params.get("sirala") || "",
  };

  $("#app").innerHTML = `
    <div class="breadcrumb"><a href="index.html">Ana Sayfa</a> › <span id="crumb">Ürünler</span></div>
    <div class="shop">
      <aside class="card filters" id="filters">
        <h4>Kategori</h4>
        <label class="check"><input type="radio" name="cat" value="" ${!state.category ? "checked" : ""}> Tümü</label>
        ${cats.map((c) => `<label class="check"><input type="radio" name="cat" value="${c.id}" ${state.category === c.id ? "checked" : ""}> ${c.emoji} ${esc(c.name)}</label>`).join("")}
        <h4>Fiyat Aralığı</h4>
        <div class="grid-2">
          <input type="number" id="minPrice" placeholder="En az" min="0" value="${esc(state.minPrice)}">
          <input type="number" id="maxPrice" placeholder="En çok" min="0" value="${esc(state.maxPrice)}">
        </div>
        <h4>Diğer</h4>
        <label class="check"><input type="checkbox" id="inStock" ${state.inStock ? "checked" : ""}> Sadece stoktakiler</label>
        <label class="check"><input type="checkbox" id="discounted" ${state.discounted ? "checked" : ""}> İndirimli ürünler</label>
        <button class="btn btn-sm btn-block mt" id="clearFilters">Filtreleri Temizle</button>
      </aside>
      <section>
        <div class="toolbar">
          <div class="row">
            <button class="btn btn-sm filter-toggle" id="filterToggle">${UI.icon("filter")} Filtrele</button>
            <span class="muted" id="resultInfo"></span>
          </div>
          <select id="sort" aria-label="Sırala">
            <option value="">Önerilen</option>
            <option value="price-asc">Fiyat: Artan</option>
            <option value="price-desc">Fiyat: Azalan</option>
            <option value="rating">En Yüksek Puan</option>
            <option value="discount">İndirim Oranı</option>
            <option value="name">İsim (A-Z)</option>
          </select>
        </div>
        <div class="product-grid" id="grid"></div>
      </section>
    </div>`;

  $("#sort").value = state.sort;

  async function render() {
    const [list, favs] = await Promise.all([API.getProducts(state), API.getFavorites()]);
    const cat = cats.find((c) => c.id === state.category);
    const title = state.q ? `"${state.q}" için sonuçlar` : cat ? cat.name : state.discounted ? "İndirimli Ürünler" : "Tüm Ürünler";
    $("#crumb").textContent = title;
    $("#resultInfo").textContent = `${title} · ${list.length} ürün`;
    $("#grid").innerHTML = list.length ? list.map((p) => productCard(p, favs)).join("")
      : `<div class="empty card" style="grid-column:1/-1"><div class="big">🔎</div><h3>Ürün bulunamadı</h3><p class="muted">Filtreleri değiştirmeyi dene.</p></div>`;
    // adres çubuğunu güncelle (sayfa yenilenince filtreler korunur)
    const p = new URLSearchParams();
    if (state.q) p.set("q", state.q);
    if (state.category) p.set("kategori", state.category);
    if (state.minPrice) p.set("min", state.minPrice);
    if (state.maxPrice) p.set("max", state.maxPrice);
    if (state.inStock) p.set("stok", "1");
    if (state.discounted) p.set("indirim", "1");
    if (state.sort) p.set("sirala", state.sort);
    history.replaceState(null, "", "urunler.html" + (p.toString() ? "?" + p : ""));
  }

  document.querySelectorAll('input[name="cat"]').forEach((r) => r.onchange = () => { state.category = r.value; render(); });
  $("#minPrice").oninput = (e) => { state.minPrice = e.target.value; render(); };
  $("#maxPrice").oninput = (e) => { state.maxPrice = e.target.value; render(); };
  $("#inStock").onchange = (e) => { state.inStock = e.target.checked; render(); };
  $("#discounted").onchange = (e) => { state.discounted = e.target.checked; render(); };
  $("#sort").onchange = (e) => { state.sort = e.target.value; render(); };
  $("#filterToggle").onclick = () => $("#filters").classList.toggle("open");
  $("#clearFilters").onclick = () => { location.href = "urunler.html"; };
  await render();
};
