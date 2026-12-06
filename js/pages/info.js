// Bilgi sayfaları (Hakkımızda, Kargo, İade, KVKK...) → içerik js/data.js içindeki PAGES'ten gelir
window.page = async () => {
  const { $, esc, money } = UI;
  const pg = PAGES[UI.param("s")];
  if (!pg) {
    $("#app").innerHTML = `<div class="empty card"><div class="big">📄</div><h2>Sayfa bulunamadı</h2><a href="index.html" class="btn btn-primary">Ana sayfa</a></div>`;
    return;
  }
  const thr = STORE_CONFIG.shipping.freeThreshold;
  const body = pg.body
    .replaceAll("{{name}}", esc(STORE_CONFIG.name))
    .replaceAll("{{freeShipping}}", thr ? `${money(thr)} ve üzeri siparişlerde kargo ücretsizdir.` : "");
  document.title = `${pg.title} | ${STORE_CONFIG.name}`;
  $("#app").innerHTML = `<div class="breadcrumb"><a href="index.html">Ana Sayfa</a> › ${esc(pg.title)}</div>
    <article class="card panel content-page" style="max-width:820px"><h1>${esc(pg.title)}</h1>${body}</article>`;
};
