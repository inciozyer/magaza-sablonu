// Giriş / Kayıt sayfası
window.page = async () => {
  const { $, $$, toast, error, formData } = UI;
  // güvenlik: sadece site içi yönlendirmeye izin ver
  const rawNext = UI.param("next") || "profil.html";
  const next = /^[\w\-]+\.html([?#].*)?$/.test(rawNext) ? rawNext : "profil.html";
  if (await API.currentUser()) { location.href = next; return; }

  $("#app").innerHTML = `
    <div class="auth-wrap">
      <div class="card panel">
        <div class="tabs"><button class="tab active" data-t="login">Giriş Yap</button><button class="tab" data-t="register">Üye Ol</button></div>

        <form id="loginForm">
          <div class="field"><label>E-posta</label><input name="email" type="email" autocomplete="email" required></div>
          <div class="field"><label>Şifre</label><input name="password" type="password" autocomplete="current-password" required></div>
          <div class="row between mb"><label class="check"><input type="checkbox" checked> Beni hatırla</label>
            <button type="button" class="btn-link small" id="forgot">Şifremi unuttum</button></div>
          <button class="btn btn-primary btn-block btn-lg">Giriş Yap</button>
        </form>

        <form id="registerForm" hidden>
          <div class="field"><label>Ad Soyad</label><input name="name" autocomplete="name" required></div>
          <div class="field"><label>E-posta</label><input name="email" type="email" autocomplete="email" required></div>
          <div class="field"><label>Telefon (isteğe bağlı)</label><input name="phone" type="tel" autocomplete="tel"></div>
          <div class="field"><label>Şifre</label><input name="password" type="password" autocomplete="new-password" minlength="6" required>
            <div class="small muted">En az 6 karakter</div></div>
          <div class="field"><label>Şifre (tekrar)</label><input name="password2" type="password" autocomplete="new-password" required></div>
          <label class="check mb"><input type="checkbox" name="kvkk" required> <span><a href="sayfa.html?s=gizlilik" target="_blank" class="btn-link" style="padding:0">KVKK Aydınlatma Metni</a>'ni okudum.</span></label>
          <label class="check mb"><input type="checkbox" name="marketing"> Kampanyalardan e-posta ile haberdar olmak istiyorum.</label>
          <button class="btn btn-primary btn-block btn-lg">Üye Ol</button>
        </form>
      </div>
      <p class="small muted center mt">Demo yönetici hesabı: ${STORE_CONFIG.demoAdmin.email} / ${STORE_CONFIG.demoAdmin.password}</p>
    </div>`;

  const show = (t) => {
    $$(".tab").forEach((x) => x.classList.toggle("active", x.dataset.t === t));
    $("#loginForm").hidden = t !== "login";
    $("#registerForm").hidden = t !== "register";
  };
  $$(".tab").forEach((t) => t.onclick = () => show(t.dataset.t));
  if (UI.param("kayit") === "1") show("register");

  $("#loginForm").onsubmit = async (e) => {
    e.preventDefault();
    const d = formData(e.target);
    try { const u = await API.login(d.email, d.password); toast(`Hoş geldin, ${u.name}!`); location.href = next; }
    catch (err) { error(err); }
  };
  $("#registerForm").onsubmit = async (e) => {
    e.preventDefault();
    const d = formData(e.target);
    if (d.password !== d.password2) return error(new Error("Şifreler eşleşmiyor."));
    try { await API.register(d); toast("Üyeliğin oluşturuldu 🎉"); location.href = next; }
    catch (err) { error(err); }
  };
  $("#forgot").onclick = () => toast("Şifre sıfırlama e-postası için sunucu bağlantısı gerekir (demo).", "info");
};
