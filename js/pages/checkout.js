// Ödeme sayfası: adres → kargo → ödeme → sipariş
window.page = async () => {
  const { $, $$, esc, money, productImage, toast, error, addressFields, addressText, formData } = UI;
  const C = STORE_CONFIG;
  let user = await UI.requireLogin();

  if (!(await API.getCart()).lines.length) { location.href = "sepet.html"; return; }

  const state = {
    addressId: user.addresses[0]?.id || null,
    shipping: C.shipping.methods[0].id,
    payment: C.payment.card ? "card" : C.payment.transfer ? "transfer" : "cod",
    installment: 1,
  };

  $("#app").innerHTML = `
    <h1>Ödeme</h1>
    <div class="steps"><span class="done">1. Sepet</span><span class="done">2. Teslimat & Ödeme</span><span>3. Onay</span></div>
    <div class="cart-layout">
      <div>
        <section class="card panel mb">
          <div class="row between"><h3 style="margin:0">Teslimat Adresi</h3><button class="btn btn-sm" id="newAddrBtn">+ Yeni Adres</button></div>
          <div id="addrList" class="mt"></div>
          <form id="addrForm" class="pay-box mt" hidden>
            ${addressFields({ fullName: user.name, phone: user.phone })}
            <div class="row"><button class="btn btn-primary">Adresi Kaydet</button><button type="button" class="btn" id="cancelAddr">Vazgeç</button></div>
          </form>
        </section>

        <section class="card panel mb">
          <h3>Kargo Seçimi</h3>
          <div id="shipList"></div>
        </section>

        <section class="card panel mb">
          <h3>Ödeme Yöntemi</h3>
          ${C.payment.card ? `<label class="choice"><input type="radio" name="pay" value="card"><div class="grow"><b>Kredi / Banka Kartı</b><div class="small muted">Visa, Mastercard, Troy · taksit seçenekleri</div></div></label>
          <div class="pay-box" id="box-card">
            <div class="card-preview"><div class="row between"><span>💳</span><span id="pvBrand"></span></div>
              <div class="num" id="pvNum">•••• •••• •••• ••••</div>
              <div class="row between small"><span id="pvName">AD SOYAD</span><span id="pvExp">AA/YY</span></div></div>
            <form id="cardForm" autocomplete="off" novalidate>
              <div class="field"><label>Kart Üzerindeki İsim</label><input name="holder" id="cHolder"><div class="err"></div></div>
              <div class="field"><label>Kart Numarası</label><input name="number" id="cNumber" inputmode="numeric" placeholder="0000 0000 0000 0000" maxlength="23"><div class="err"></div></div>
              <div class="grid-2">
                <div class="field"><label>Son Kullanma</label><input name="expiry" id="cExpiry" placeholder="AA/YY" maxlength="5" inputmode="numeric"><div class="err"></div></div>
                <div class="field"><label>CVV</label><input name="cvv" id="cCvv" placeholder="123" maxlength="4" inputmode="numeric"><div class="err"></div></div>
              </div>
              <div class="field"><label>Taksit</label><select id="installment"></select></div>
              <p class="small muted">Demo modu: gerçek ödeme alınmaz. Test kartı: <b>4242 4242 4242 4242</b></p>
            </form>
          </div>` : ""}
          ${C.payment.transfer ? `<label class="choice"><input type="radio" name="pay" value="transfer"><div class="grow"><b>Havale / EFT</b><div class="small muted">Sipariş, ödemen onaylanınca hazırlanır</div></div></label>
          <div class="pay-box" id="box-transfer" hidden>
            <b>${esc(C.payment.bankInfo.bank)}</b><br>Alıcı: ${esc(C.payment.bankInfo.holder)}<br>IBAN: <code>${esc(C.payment.bankInfo.iban)}</code>
            <p class="small muted mt" style="margin-bottom:0">Açıklama kısmına sipariş numaranı yazmayı unutma.</p>
          </div>` : ""}
          ${C.payment.cashOnDelivery ? `<label class="choice"><input type="radio" name="pay" value="cod"><div class="grow"><b>Kapıda Ödeme</b><div class="small muted">Nakit veya kart · +${money(C.payment.cashOnDeliveryFee)} hizmet bedeli</div></div></label>` : ""}
        </section>

        <section class="card panel">
          <div class="field"><label>Sipariş Notu (isteğe bağlı)</label><textarea id="note" rows="2" placeholder="Kurye için not..."></textarea></div>
          <label class="check"><input type="checkbox" id="terms"> <span><a href="sayfa.html?s=sozlesme" target="_blank" class="btn-link" style="padding:0">Mesafeli Satış Sözleşmesi</a>'ni ve <a href="sayfa.html?s=gizlilik" target="_blank" class="btn-link" style="padding:0">KVKK Aydınlatma Metni</a>'ni okudum, onaylıyorum.</span></label>
        </section>
      </div>

      <aside class="card summary" id="summary"></aside>
    </div>`;

  // ---------- adresler ----------
  function renderAddresses() {
    const list = user.addresses;
    $("#addrList").innerHTML = list.length ? list.map((a) => `
      <label class="choice"><input type="radio" name="addr" value="${a.id}" ${a.id === state.addressId ? "checked" : ""}>
        <div class="grow small">${addressText(a)}</div></label>`).join("")
      : `<p class="muted">Kayıtlı adresin yok. Lütfen yeni bir adres ekle.</p>`;
    $$('input[name="addr"]').forEach((r) => r.onchange = () => state.addressId = r.value);
    if (!list.length) $("#addrForm").hidden = false;
  }
  $("#newAddrBtn").onclick = () => $("#addrForm").hidden = false;
  $("#cancelAddr").onclick = () => $("#addrForm").hidden = true;
  $("#addrForm").onsubmit = async (e) => {
    e.preventDefault();
    try {
      const a = await API.saveAddress(formData(e.target));
      user = await API.currentUser();
      state.addressId = a.id;
      e.target.hidden = true; e.target.reset();
      renderAddresses(); toast("Adres kaydedildi");
    } catch (err) { error(err); }
  };

  // ---------- kargo ----------
  $("#shipList").innerHTML = C.shipping.methods.map((m) => `
    <label class="choice"><input type="radio" name="ship" value="${m.id}" ${m.id === state.shipping ? "checked" : ""}>
      <div class="grow"><b>${esc(m.name)}</b><div class="small muted">${esc(m.desc)}</div></div><b>${money(m.fee)}</b></label>`).join("");
  $$('input[name="ship"]').forEach((r) => r.onchange = () => { state.shipping = r.value; renderSummary(); });

  // ---------- ödeme yöntemi ----------
  const payRadios = $$('input[name="pay"]');
  payRadios.forEach((r) => {
    r.checked = r.value === state.payment;
    r.onchange = () => { state.payment = r.value; togglePayBoxes(); renderSummary(); };
  });
  function togglePayBoxes() {
    ["card", "transfer"].forEach((k) => { const b = $("#box-" + k); if (b) b.hidden = state.payment !== k; });
  }
  togglePayBoxes();

  // ---------- kart formu: biçimlendirme + önizleme ----------
  if (C.payment.card) {
    const num = $("#cNumber"), exp = $("#cExpiry"), cvv = $("#cCvv"), holder = $("#cHolder");
    num.oninput = () => {
      const d = Payment.digits(num.value).slice(0, 19);
      num.value = d.replace(/(.{4})/g, "$1 ").trim();
      $("#pvNum").textContent = (d + "•".repeat(Math.max(0, 16 - d.length))).replace(/(.{4})/g, "$1 ").trim();
      $("#pvBrand").textContent = Payment.brand(d);
    };
    exp.oninput = () => {
      let d = Payment.digits(exp.value).slice(0, 4);
      if (d.length > 2) d = d.slice(0, 2) + "/" + d.slice(2);
      exp.value = d; $("#pvExp").textContent = d || "AA/YY";
    };
    cvv.oninput = () => cvv.value = Payment.digits(cvv.value).slice(0, 4);
    holder.oninput = () => $("#pvName").textContent = holder.value.toLocaleUpperCase("tr") || "AD SOYAD";
    $("#installment").onchange = (e) => state.installment = +e.target.value;
  }
  function renderInstallments(total) {
    const sel = $("#installment");
    if (!sel) return;
    sel.innerHTML = C.payment.installments.map((n) =>
      `<option value="${n}" ${n === state.installment ? "selected" : ""}>${n === 1 ? "Tek Çekim" : `${n} Taksit`} — ${n === 1 ? money(total) : `${n} x ${money(total / n)}`}</option>`).join("");
  }

  // ---------- özet ----------
  let cart;
  async function renderSummary() {
    cart = await API.getCart({ shippingMethod: state.shipping, paymentMethod: state.payment });
    renderInstallments(cart.total);
    $("#summary").innerHTML = `
      <h3>Sipariş Özeti</h3>
      ${cart.lines.map((l) => `<div class="row mb" style="flex-wrap:nowrap">${productImage(l.product, "xs")}
        <div class="small" style="flex:1">${esc(l.product.name)}${l.option ? ` (${esc(l.option)})` : ""}<br><span class="muted">${l.qty} adet</span></div>
        <b class="small">${money(l.lineTotal)}</b></div>`).join("")}
      <hr style="border:none;border-top:1px solid var(--border)">
      <div class="line"><span>Ara Toplam</span><span>${money(cart.subtotal)}</span></div>
      ${cart.discount ? `<div class="line discount"><span>Kupon (${esc(cart.coupon.code)})</span><span>-${money(cart.discount)}</span></div>` : ""}
      <div class="line"><span>Kargo (${esc(cart.shippingMethod.name)})</span><span>${cart.shipping ? money(cart.shipping) : "Ücretsiz"}</span></div>
      ${cart.paymentFee ? `<div class="line"><span>Kapıda ödeme bedeli</span><span>${money(cart.paymentFee)}</span></div>` : ""}
      <div class="line total"><span>Toplam</span><span>${money(cart.total)}</span></div>
      ${C.pricesIncludeTax ? `<div class="small muted">KDV (%${Math.round(C.taxRate * 100)}) dahil: ${money(cart.tax)}</div>` : ""}
      <button class="btn btn-primary btn-lg btn-block mt" id="placeOrder">Siparişi Tamamla</button>
      <a href="sepet.html" class="btn-link btn-block center mt">← Sepete dön</a>`;
    $("#placeOrder").onclick = placeOrder;
  }

  // ---------- siparişi tamamla ----------
  async function placeOrder() {
    const btn = $("#placeOrder");
    const address = user.addresses.find((a) => a.id === state.addressId);
    if (!address) return error(new Error("Lütfen bir teslimat adresi seç veya ekle."));
    if (!$("#terms").checked) return error(new Error("Lütfen sözleşmeyi onayla."));

    let card = null;
    if (state.payment === "card") {
      card = formData($("#cardForm"));
      const errs = Payment.validateCard(card);
      $$("#cardForm .field").forEach((f) => {
        const input = f.querySelector("input"); const msg = input && errs[input.name];
        f.classList.toggle("invalid", !!msg); const el = f.querySelector(".err"); if (el) el.textContent = msg || "";
      });
      if (Object.keys(errs).length) return error(new Error("Kart bilgilerini kontrol et."));
    }

    btn.disabled = true; btn.innerHTML = `<span class="spinner"></span> İşleniyor...`;
    try {
      const res = await Payment.pay({ method: state.payment, amount: cart.total, card, installment: state.installment });
      const order = await API.createOrder({
        address, shippingMethod: state.shipping, note: $("#note").value.trim(),
        payment: { method: state.payment, installment: state.installment, cardLast4: res.cardLast4, transactionId: res.transactionId },
      });
      location.href = `siparis.html?id=${order.id}&yeni=1`;
    } catch (e) {
      error(e);
      btn.disabled = false; btn.textContent = "Siparişi Tamamla";
    }
  }

  renderAddresses();
  await renderSummary();
};
