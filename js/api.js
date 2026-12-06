/* =====================================================================
   VERİ KATMANI (API)
   ---------------------------------------------------------------------
   Sitenin tüm verisi (ürünler, sepet, kullanıcılar, siparişler) bu
   dosyadan geçer. Şu an veriler tarayıcının localStorage'ında tutulur,
   yani sunucu olmadan çalışır (demo / prototip için ideal).

   GERÇEK YAYINA ALIRKEN: Sayfalar sadece `API.xxx()` fonksiyonlarını
   çağırır. Bu fonksiyonların içini `fetch("/api/...")` çağrılarıyla
   değiştirirsen sitenin geri kalanına dokunmadan gerçek bir sunucuya
   (Node/Express, PHP, Firebase, Supabase...) bağlanmış olursun.
   Bütün fonksiyonlar bu yüzden async (Promise döndürür).
   ===================================================================== */

const API = (() => {
  const P = STORE_CONFIG.id + "_";
  const KEYS = {
    products: P + "products",
    users: P + "users",
    session: P + "session",
    cart: P + "cart",
    coupon: P + "coupon",
    orders: P + "orders",
    favorites: P + "favorites",
    messages: P + "messages",
  };

  // ---------- düşük seviye yardımcılar ----------
  const read = (key, fallback) => {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const uid = (prefix = "") => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const fail = (msg) => { throw new Error(msg); };
  const round2 = (n) => Math.round(n * 100) / 100;

  async function hash(text) {
    // DEMO: Gerçek sistemde şifre sunucuda bcrypt/argon2 ile saklanmalı.
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    let h = 0; for (const c of text) h = (h * 31 + c.charCodeAt(0)) | 0; return "x" + h;
  }

  // ---------- ilk kurulum ----------
  async function init() {
    if (!read(KEYS.products)) write(KEYS.products, clone(SEED_PRODUCTS));
    const users = read(KEYS.users, []);
    const a = STORE_CONFIG.demoAdmin;
    if (a && !users.some((u) => u.email === a.email)) {
      users.push({ id: uid("u_"), name: a.name, email: a.email, phone: "", role: "admin",
        passHash: await hash(a.password), addresses: [], createdAt: new Date().toISOString() });
      write(KEYS.users, users);
    }
  }

  // ================= KATEGORİ & ÜRÜN =================
  const getCategories = async () => clone(CATEGORIES);
  const getCategory = async (id) => CATEGORIES.find((c) => c.id === id) || null;

  /** filtre: { q, category, minPrice, maxPrice, inStock, discounted, featured, sort, limit } */
  async function getProducts(f = {}) {
    let list = read(KEYS.products, []);
    if (f.q) {
      const q = f.q.toLocaleLowerCase("tr");
      list = list.filter((p) => (p.name + " " + p.description).toLocaleLowerCase("tr").includes(q));
    }
    if (f.category) list = list.filter((p) => p.category === f.category);
    if (f.minPrice != null && f.minPrice !== "") list = list.filter((p) => p.price >= +f.minPrice);
    if (f.maxPrice != null && f.maxPrice !== "") list = list.filter((p) => p.price <= +f.maxPrice);
    if (f.inStock) list = list.filter((p) => p.stock > 0);
    if (f.discounted) list = list.filter((p) => p.oldPrice && p.oldPrice > p.price);
    if (f.featured) list = list.filter((p) => p.featured);
    const sorters = {
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
      "rating": (a, b) => (b.rating || 0) - (a.rating || 0),
      "name": (a, b) => a.name.localeCompare(b.name, "tr"),
      "discount": (a, b) => discountRate(b) - discountRate(a),
    };
    if (sorters[f.sort]) list.sort(sorters[f.sort]);
    if (f.limit) list = list.slice(0, f.limit);
    return list;
  }
  const discountRate = (p) => (p.oldPrice && p.oldPrice > p.price ? (p.oldPrice - p.price) / p.oldPrice : 0);
  const getProduct = async (id) => read(KEYS.products, []).find((p) => p.id === id) || null;

  async function saveProduct(prod) {
    await requireAdmin();
    const list = read(KEYS.products, []);
    if (!prod.name || !(prod.price >= 0)) fail("Ürün adı ve fiyatı zorunlu.");
    if (prod.id) {
      const i = list.findIndex((p) => p.id === prod.id);
      if (i === -1) fail("Ürün bulunamadı.");
      list[i] = { ...list[i], ...prod };
    } else {
      prod = { rating: 0, reviewCount: 0, features: [], ...prod, id: uid("p_") };
      list.push(prod);
    }
    write(KEYS.products, list);
    return prod;
  }
  async function deleteProduct(id) {
    await requireAdmin();
    write(KEYS.products, read(KEYS.products, []).filter((p) => p.id !== id));
  }
  async function resetProducts() {
    await requireAdmin();
    write(KEYS.products, clone(SEED_PRODUCTS));
  }

  // ================= ÜYELİK =================
  async function register({ name, email, password, phone = "" }) {
    email = (email || "").trim().toLowerCase();
    if (!name || name.trim().length < 2) fail("Lütfen adını soyadını gir.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("Geçerli bir e-posta gir.");
    if (!password || password.length < 6) fail("Şifre en az 6 karakter olmalı.");
    const users = read(KEYS.users, []);
    if (users.some((u) => u.email === email)) fail("Bu e-posta ile kayıtlı bir hesap var.");
    const user = { id: uid("u_"), name: name.trim(), email, phone, role: "customer",
      passHash: await hash(password), addresses: [], createdAt: new Date().toISOString() };
    users.push(user);
    write(KEYS.users, users);
    await startSession(user.id);
    return publicUser(user);
  }
  async function login(email, password) {
    email = (email || "").trim().toLowerCase();
    const user = read(KEYS.users, []).find((u) => u.email === email);
    if (!user || user.passHash !== (await hash(password || ""))) fail("E-posta veya şifre hatalı.");
    await startSession(user.id);
    return publicUser(user);
  }
  async function startSession(userId) {
    write(KEYS.session, { userId, at: Date.now() });
    // misafir favorilerini hesaba taşı
    const favs = read(KEYS.favorites, {});
    if (favs.guest?.length) {
      favs[userId] = [...new Set([...(favs[userId] || []), ...favs.guest])];
      delete favs.guest;
      write(KEYS.favorites, favs);
    }
  }
  async function logout() { localStorage.removeItem(KEYS.session); }
  const publicUser = (u) => { if (!u) return null; const { passHash, ...rest } = u; return clone(rest); };
  const rawCurrentUser = () => {
    const s = read(KEYS.session);
    return s ? read(KEYS.users, []).find((u) => u.id === s.userId) || null : null;
  };
  const currentUser = async () => publicUser(rawCurrentUser());
  async function requireUser() { const u = rawCurrentUser(); if (!u) fail("Lütfen giriş yap."); return u; }
  async function requireAdmin() { const u = await requireUser(); if (u.role !== "admin") fail("Yetkin yok."); return u; }

  function updateUser(id, fn) {
    const users = read(KEYS.users, []);
    const i = users.findIndex((u) => u.id === id);
    if (i === -1) fail("Kullanıcı bulunamadı.");
    fn(users[i]);
    write(KEYS.users, users);
    return publicUser(users[i]);
  }
  async function updateProfile({ name, phone, email }) {
    const me = await requireUser();
    email = (email || me.email).trim().toLowerCase();
    if (!name || name.trim().length < 2) fail("Lütfen adını soyadını gir.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("Geçerli bir e-posta gir.");
    if (read(KEYS.users, []).some((u) => u.email === email && u.id !== me.id)) fail("Bu e-posta başka bir hesapta kayıtlı.");
    return updateUser(me.id, (u) => { u.name = name.trim(); u.phone = phone || ""; u.email = email; });
  }
  async function changePassword(oldPass, newPass) {
    const me = await requireUser();
    if (me.passHash !== (await hash(oldPass || ""))) fail("Mevcut şifre hatalı.");
    if (!newPass || newPass.length < 6) fail("Yeni şifre en az 6 karakter olmalı.");
    const h = await hash(newPass);
    updateUser(me.id, (u) => { u.passHash = h; });
  }

  // ---------- adresler ----------
  async function saveAddress(addr) {
    const me = await requireUser();
    for (const k of ["title", "fullName", "phone", "city", "district", "line"])
      if (!addr[k] || !String(addr[k]).trim()) fail("Lütfen tüm adres alanlarını doldur.");
    let saved;
    updateUser(me.id, (u) => {
      if (addr.id) {
        const i = u.addresses.findIndex((a) => a.id === addr.id);
        u.addresses[i] = saved = { ...u.addresses[i], ...addr };
      } else {
        saved = { ...addr, id: uid("a_") };
        u.addresses.push(saved);
      }
    });
    return saved;
  }
  async function deleteAddress(id) {
    const me = await requireUser();
    updateUser(me.id, (u) => { u.addresses = u.addresses.filter((a) => a.id !== id); });
  }

  // ================= FAVORİLER =================
  const favKey = () => rawCurrentUser()?.id || "guest";
  async function getFavorites() { return read(KEYS.favorites, {})[favKey()] || []; }
  async function toggleFavorite(productId) {
    const all = read(KEYS.favorites, {});
    const k = favKey();
    const list = all[k] || [];
    const i = list.indexOf(productId);
    i === -1 ? list.push(productId) : list.splice(i, 1);
    all[k] = list;
    write(KEYS.favorites, all);
    return i === -1; // true = eklendi
  }

  // ================= SEPET =================
  // Sepet satırı: { key, productId, option, qty }
  const rawCart = () => read(KEYS.cart, []);
  async function addToCart(productId, qty = 1, option = null) {
    const p = await getProduct(productId);
    if (!p) fail("Ürün bulunamadı.");
    if (p.options && !option) fail(`Lütfen ${p.options.name.toLowerCase()} seç.`);
    const cart = rawCart();
    const key = productId + (option ? "|" + option : "");
    const line = cart.find((l) => l.key === key);
    const inCart = cart.filter((l) => l.productId === productId).reduce((s, l) => s + l.qty, 0);
    if (inCart + qty > p.stock) fail(p.stock === 0 ? "Bu ürün tükendi." : `Stokta sadece ${p.stock} adet var.`);
    line ? (line.qty += qty) : cart.push({ key, productId, option, qty });
    write(KEYS.cart, cart);
  }
  async function updateCartQty(key, qty) {
    const cart = rawCart();
    const line = cart.find((l) => l.key === key);
    if (!line) return;
    if (qty <= 0) return removeFromCart(key);
    const p = await getProduct(line.productId);
    const others = cart.filter((l) => l.productId === line.productId && l.key !== key).reduce((s, l) => s + l.qty, 0);
    if (p && qty + others > p.stock) fail(`Stokta sadece ${p.stock} adet var.`);
    line.qty = qty;
    write(KEYS.cart, cart);
  }
  async function removeFromCart(key) { write(KEYS.cart, rawCart().filter((l) => l.key !== key)); }
  async function clearCart() { write(KEYS.cart, []); localStorage.removeItem(KEYS.coupon); }
  async function getCartCount() { return rawCart().reduce((s, l) => s + l.qty, 0); }

  // ---------- kupon ----------
  async function applyCoupon(code) {
    code = (code || "").trim().toUpperCase();
    const c = STORE_CONFIG.coupons[code];
    if (!c) fail("Geçersiz kupon kodu.");
    const { subtotal } = await getCart();
    if (subtotal < (c.minTotal || 0)) fail(`Bu kupon ${fmt(c.minTotal)} ve üzeri alışverişte geçerli.`);
    write(KEYS.coupon, code);
    return { code, ...c };
  }
  async function removeCoupon() { localStorage.removeItem(KEYS.coupon); }
  const fmt = (n) => new Intl.NumberFormat(STORE_CONFIG.locale, { style: "currency", currency: STORE_CONFIG.currency }).format(n);

  /** Sepeti ürün bilgileri ve tutarlarla birlikte döndürür. */
  async function getCart({ shippingMethod = "standart", paymentMethod = "card" } = {}) {
    const products = read(KEYS.products, []);
    const lines = [];
    const warnings = [];
    for (const l of rawCart()) {
      const p = products.find((x) => x.id === l.productId);
      if (!p) { warnings.push("Sepetindeki bir ürün artık satışta değil, kaldırıldı."); continue; }
      lines.push({ ...l, product: p, lineTotal: round2(p.price * l.qty), outOfStock: l.qty > p.stock });
    }
    if (lines.length !== rawCart().length) write(KEYS.cart, lines.map(({ key, productId, option, qty }) => ({ key, productId, option, qty })));

    const subtotal = round2(lines.reduce((s, l) => s + l.lineTotal, 0));
    const savings = round2(lines.reduce((s, l) => s + (l.product.oldPrice > l.product.price ? (l.product.oldPrice - l.product.price) * l.qty : 0), 0));

    // kupon
    let coupon = null, discount = 0, freeShipByCoupon = false;
    const code = read(KEYS.coupon);
    if (code && STORE_CONFIG.coupons[code]) {
      const c = STORE_CONFIG.coupons[code];
      if (subtotal >= (c.minTotal || 0)) {
        coupon = { code, ...c };
        if (c.type === "percent") discount = round2(subtotal * c.value / 100);
        if (c.type === "fixed") discount = Math.min(c.value, subtotal);
        if (c.type === "shipping") freeShipByCoupon = true;
      }
    }

    // kargo
    const sc = STORE_CONFIG.shipping;
    const method = sc.methods.find((m) => m.id === shippingMethod) || sc.methods[0];
    const freeByThreshold = sc.freeThreshold > 0 && subtotal - discount >= sc.freeThreshold;
    let shipping = lines.length === 0 ? 0 : method.fee;
    if (freeShipByCoupon || (freeByThreshold && method.id === sc.methods[0].id)) shipping = 0;
    if (freeByThreshold && method.id !== sc.methods[0].id) shipping = round2(method.fee - sc.methods[0].fee);

    const paymentFee = paymentMethod === "cod" && lines.length ? STORE_CONFIG.payment.cashOnDeliveryFee : 0;
    const total = round2(Math.max(0, subtotal - discount) + shipping + paymentFee);
    const tax = STORE_CONFIG.pricesIncludeTax ? round2(total - total / (1 + STORE_CONFIG.taxRate)) : 0;
    const remainingForFree = sc.freeThreshold > 0 ? Math.max(0, round2(sc.freeThreshold - (subtotal - discount))) : 0;

    return { lines, warnings, count: lines.reduce((s, l) => s + l.qty, 0), subtotal, savings, coupon, discount,
      shippingMethod: method, shipping, paymentFee, total, tax, remainingForFree };
  }

  // ================= SİPARİŞ =================
  const STATUS = {
    pending: "Ödeme Bekleniyor",
    preparing: "Hazırlanıyor",
    shipped: "Kargoya Verildi",
    delivered: "Teslim Edildi",
    cancelled: "İptal Edildi",
    returned: "İade Talebi",
  };

  /** payment: { method: "card" | "transfer" | "cod", installment, cardLast4, transactionId } */
  async function createOrder({ address, shippingMethod, payment, note = "" }) {
    const me = await requireUser();
    const cart = await getCart({ shippingMethod, paymentMethod: payment.method });
    if (!cart.lines.length) fail("Sepetin boş.");
    if (cart.lines.some((l) => l.outOfStock)) fail("Sepetinde stoğu yetersiz ürün var.");
    if (!address) fail("Lütfen teslimat adresi seç.");

    // stok düş
    const products = read(KEYS.products, []);
    for (const l of cart.lines) products.find((p) => p.id === l.productId).stock -= l.qty;
    write(KEYS.products, products);

    const orders = read(KEYS.orders, []);
    const order = {
      id: "SP" + Date.now().toString().slice(-8),
      userId: me.id, customer: { name: me.name, email: me.email },
      createdAt: new Date().toISOString(),
      status: payment.method === "transfer" ? "pending" : "preparing",
      items: cart.lines.map((l) => ({ productId: l.productId, name: l.product.name, option: l.option,
        price: l.product.price, qty: l.qty, emoji: l.product.emoji, color: l.product.color, image: l.product.image || "" })),
      address: clone(address),
      shippingMethod: { id: cart.shippingMethod.id, name: cart.shippingMethod.name },
      payment: { method: payment.method, installment: payment.installment || 1,
        cardLast4: payment.cardLast4 || null, transactionId: payment.transactionId || null },
      coupon: cart.coupon?.code || null,
      amounts: { subtotal: cart.subtotal, discount: cart.discount, shipping: cart.shipping,
        paymentFee: cart.paymentFee, tax: cart.tax, total: cart.total },
      note, trackingNo: null,
      history: [{ status: payment.method === "transfer" ? "pending" : "preparing", at: new Date().toISOString() }],
    };
    orders.unshift(order);
    write(KEYS.orders, orders);
    await clearCart();
    return order;
  }
  async function getMyOrders() {
    const me = await requireUser();
    return read(KEYS.orders, []).filter((o) => o.userId === me.id);
  }
  async function getOrder(id) {
    const me = await requireUser();
    const o = read(KEYS.orders, []).find((x) => x.id === id);
    if (!o || (o.userId !== me.id && me.role !== "admin")) fail("Sipariş bulunamadı.");
    return o;
  }
  function changeOrder(id, fn) {
    const orders = read(KEYS.orders, []);
    const o = orders.find((x) => x.id === id);
    if (!o) fail("Sipariş bulunamadı.");
    fn(o);
    write(KEYS.orders, orders);
    return o;
  }
  function restock(o) {
    const products = read(KEYS.products, []);
    for (const it of o.items) { const p = products.find((x) => x.id === it.productId); if (p) p.stock += it.qty; }
    write(KEYS.products, products);
  }
  async function cancelOrder(id) {
    const me = await requireUser();
    return changeOrder(id, (o) => {
      if (o.userId !== me.id) fail("Sipariş bulunamadı.");
      if (!["pending", "preparing"].includes(o.status)) fail("Kargoya verilmiş sipariş iptal edilemez.");
      o.status = "cancelled"; o.history.push({ status: "cancelled", at: new Date().toISOString() });
      restock(o);
    });
  }
  async function requestReturn(id, reason) {
    const me = await requireUser();
    return changeOrder(id, (o) => {
      if (o.userId !== me.id) fail("Sipariş bulunamadı.");
      if (o.status !== "delivered") fail("Sadece teslim edilen siparişler iade edilebilir.");
      o.status = "returned"; o.returnReason = reason || "";
      o.history.push({ status: "returned", at: new Date().toISOString() });
    });
  }

  // ---------- yönetim ----------
  async function getAllOrders() { await requireAdmin(); return read(KEYS.orders, []); }
  async function setOrderStatus(id, status, trackingNo) {
    await requireAdmin();
    if (!STATUS[status]) fail("Geçersiz durum.");
    return changeOrder(id, (o) => {
      if (status === "cancelled" && o.status !== "cancelled") restock(o);
      if (trackingNo !== undefined) o.trackingNo = trackingNo || null;
      if (o.status !== status) { o.status = status; o.history.push({ status, at: new Date().toISOString() }); }
    });
  }
  async function getStats() {
    await requireAdmin();
    const orders = read(KEYS.orders, []).filter((o) => o.status !== "cancelled");
    return {
      orderCount: orders.length,
      revenue: round2(orders.reduce((s, o) => s + o.amounts.total, 0)),
      customerCount: read(KEYS.users, []).filter((u) => u.role !== "admin").length,
      lowStock: read(KEYS.products, []).filter((p) => p.stock <= 5),
      messages: read(KEYS.messages, []),
    };
  }

  // ================= İLETİŞİM =================
  async function sendMessage({ name, email, subject, message }) {
    if (!name || !email || !message) fail("Lütfen zorunlu alanları doldur.");
    const list = read(KEYS.messages, []);
    list.unshift({ id: uid("m_"), name, email, subject, message, at: new Date().toISOString() });
    write(KEYS.messages, list);
  }

  return {
    init, STATUS, fmt,
    getCategories, getCategory, getProducts, getProduct, saveProduct, deleteProduct, resetProducts,
    register, login, logout, currentUser, updateProfile, changePassword, saveAddress, deleteAddress,
    getFavorites, toggleFavorite,
    addToCart, updateCartQty, removeFromCart, clearCart, getCart, getCartCount, applyCoupon, removeCoupon,
    createOrder, getMyOrders, getOrder, cancelOrder, requestReturn,
    getAllOrders, setOrderStatus, getStats, sendMessage,
  };
})();
