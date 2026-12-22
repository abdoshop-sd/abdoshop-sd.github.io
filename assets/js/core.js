/* ============================================================
   Abdo Shop — النواة: الإعدادات، الأدوات، البيانات، السلة، الترويسة والتذييل
   ============================================================ */

const CFG = window.ABDO_CONFIG.shop;

const S = (window.S = {
  products: [],
  cats: [],
  byId: new Map(),
  cart: [],
  ready: false,
  ui: { variant: null, qty: 1 }
});

const LS_CART = "abdo.cart.v1";
const LS_ORDER = "abdo.lastOrder.v1";

/* ---------------- أدوات نصية ---------------- */

const U = (window.U = {});

U.esc = function (s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
};

// تطبيع عربي: همزات، تاء مربوطة، ياء، تشكيل، تطويل، أرقام هندية
U.norm = function (s) {
  return String(s || "")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
};

U.num = function (n) {
  return new Intl.NumberFormat("en-US").format(Math.round(n));
};

U.money = function (n) {
  return U.num(n) + " " + CFG.currencyLabel;
};

U.qs = (sel, root) => (root || document).querySelector(sel);
U.qsa = (sel, root) => Array.from((root || document).querySelectorAll(sel));

U.debounce = function (fn, ms) {
  let t;
  return function (...a) {
    clearTimeout(t);
    t = setTimeout(() => fn.apply(this, a), ms);
  };
};

U.toast = function (msg) {
  const box = document.getElementById("toast");
  if (!box) return;
  box.innerHTML = U.icon("check") + "<span>" + U.esc(msg) + "</span>";
  box.hidden = false;
  clearTimeout(U._toastT);
  U._toastT = setTimeout(() => { box.hidden = true; }, 2400);
};

U.icon = function (name) {
  const p = {
    card: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18"/>',
    bolt: '<path d="M13 2 4.5 13.5H11l-1 8.5 9-12h-6.5z"/>',
    crown: '<path d="M3 7l4 4 5-7 5 7 4-4v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    trash: '<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>',
    wa: '<path d="M20 12a8 8 0 0 1-11.9 7L4 20l1.1-3.9A8 8 0 1 1 20 12Z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    cart: '<path d="M3 4h2.2l2.1 10.4a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 2-1.6L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    home: '<path d="M4 11 12 4l8 7v9H4z"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
    arrow: '<path d="M15 6l-6 6 6 6"/>'
  }[name] || "";
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + p + "</svg>";
};

/* ---------------- التخزين ---------------- */

function readLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}
function writeLS(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* الوضع الخاص قد يمنع التخزين */ }
}
U.readLS = readLS;
U.writeLS = writeLS;

/* ---------------- كتالوج المنتجات ---------------- */

U.loadCatalog = async function () {
  const res = await fetch("data/products.json", { cache: "no-cache" });
  if (!res.ok) throw new Error("فشل تحميل بيانات المنتجات");
  const data = await res.json();

  S.cats = data.categories || [];
  S.products = (data.products || []).map((p, i) => Object.assign({ _order: i }, p));
  S.byId = new Map(S.products.map((p) => [p.id, p]));
  S.catById = new Map(S.cats.map((c) => [c.id, c]));
  S.ready = true;
  return data;
};

U.catOf = (p) => S.catById.get(p.category) || { name: "", slug: "" };
U.bySlug = (slug) => S.products.find((p) => p.slug === slug);
U.variantOf = (p, vid) => (p.variants || []).find((v) => v.id === vid) || null;
U.inStock = (v) => v && v.stock !== false;
U.minPrice = function (p) {
  const list = (p.variants || []).filter(U.inStock).map((v) => v.price);
  return list.length ? Math.min.apply(null, list) : 0;
};
U.off = function (v) {
  if (!v || !v.oldPrice || v.oldPrice <= v.price) return 0;
  return Math.round((1 - v.price / v.oldPrice) * 100);
};

/* ---------------- البحث ---------------- */

U.search = function (query) {
  const tokens = U.norm(query).split(" ").filter(Boolean);
  if (!tokens.length) return [];
  const scored = [];
  S.products.forEach((p) => {
    const nameN = U.norm(p.name);
    const catN = U.norm(U.catOf(p).name);
    const hay = U.norm([p.name, p.short, p.description, catN, (p.tags || []).join(" ")].join(" "));
    let score = 0;
    for (const t of tokens) {
      if (!hay.includes(t)) return;
      score += 2;
      if (nameN.includes(t)) score += 6;
      if (catN.includes(t)) score += 2;
      if (U.norm((p.tags || []).join(" ")).includes(t)) score += 3;
    }
    scored.push({ p, score });
  });
  return scored.sort((a, b) => b.score - a.score || a.p._order - b.p._order).map((x) => x.p);
};

/* ---------------- السلة ---------------- */

const cartKey = (pid, vid) => pid + "|" + vid;

U.loadCart = function () {
  const raw = readLS(LS_CART, []);
  S.cart = (Array.isArray(raw) ? raw : []).filter((it) => {
    const p = S.byId.get(it.pid);
    return p && U.variantOf(p, it.vid) && Number(it.qty) > 0;
  }).map((it) => ({
    pid: it.pid,
    vid: it.vid,
    qty: Math.min(20, Math.max(1, parseInt(it.qty, 10) || 1)),
    fields: it.fields && typeof it.fields === "object" ? it.fields : {}
  }));
  U.saveCart();
};

U.saveCart = function () {
  writeLS(LS_CART, S.cart);
  U.syncBadge();
};

U.addToCart = function (pid, vid, qty, fields) {
  const key = cartKey(pid, vid);
  const found = S.cart.find((it) => cartKey(it.pid, it.vid) === key);
  if (found) {
    found.qty = Math.min(20, found.qty + qty);
    found.fields = Object.assign({}, found.fields, fields || {});
  } else {
    S.cart.push({ pid, vid, qty: Math.min(20, qty), fields: fields || {} });
  }
  U.saveCart();
};

U.cartCount = () => S.cart.reduce((n, it) => n + it.qty, 0);

U.cartTotal = function () {
  return S.cart.reduce((sum, it) => {
    const p = S.byId.get(it.pid);
    const v = p && U.variantOf(p, it.vid);
    return sum + (v ? v.price * it.qty : 0);
  }, 0);
};

U.cartLines = function () {
  return S.cart.map((it) => {
    const p = S.byId.get(it.pid);
    const v = U.variantOf(p, it.vid);
    return { key: cartKey(it.pid, it.vid), item: it, product: p, variant: v, line: v ? v.price * it.qty : 0 };
  }).filter((l) => l.product && l.variant);
};

U.syncBadge = function () {
  const el = document.getElementById("cartCount");
  if (!el) return;
  const n = U.cartCount();
  el.textContent = n;
  el.hidden = n === 0;
};

/* ---------------- الترويسة والتذييل ---------------- */

U.renderChrome = function () {
  U.qsa("[data-shop-name]").forEach((n) => { n.textContent = CFG.name; });
  document.title = CFG.name + " — " + CFG.tagline;

  const strip = document.getElementById("demoStrip");
  if (strip) strip.hidden = !CFG.demoMode;

  // شرائح الأقسام
  const nav = document.getElementById("catNav");
  if (nav) {
    nav.innerHTML =
      '<a class="chip" href="#/" data-chip="home">' + U.icon("home") + "الرئيسية</a>" +
      S.cats.map((c) =>
        '<a class="chip" href="#/c/' + U.esc(c.slug) + '" data-chip="' + U.esc(c.slug) + '">' +
        U.icon(c.icon || "card") + U.esc(c.name) + "</a>"
      ).join("");
  }

  // التذييل
  const ftr = document.getElementById("siteFooter");
  if (ftr) {
    const social = [
      ["facebook", "فيسبوك"], ["instagram", "إنستغرام"], ["tiktok", "تيك توك"]
    ].filter(([k]) => CFG.social && CFG.social[k]);
    ftr.innerHTML =
      '<div class="wrap">' +
        '<div class="ftr__grid">' +
          "<div>" +
            '<div class="ftr__brand"><img src="assets/img/logo.svg" alt="" width="38" height="38"><strong>' + U.esc(CFG.name) + "</strong></div>" +
            "<p>" + U.esc(CFG.description) + "</p>" +
          "</div>" +
          "<div>" +
            "<h3>الأقسام</h3><ul>" +
              S.cats.map((c) => '<li><a href="#/c/' + U.esc(c.slug) + '">' + U.esc(c.name) + "</a></li>").join("") +
              '<li><a href="#/cart">السلة</a></li>' +
            "</ul>" +
          "</div>" +
          "<div>" +
            "<h3>تواصل معنا</h3><ul>" +
              '<li><a class="ftr__wa" href="' + U.waLink("مرحبًا، عندي استفسار عن " + CFG.name) + '" target="_blank" rel="noopener">' + U.icon("wa") + U.esc(CFG.whatsappDisplay) + "</a></li>" +
              "<li>" + U.esc(CFG.workingHours) + "</li>" +
              "<li>" + U.esc(CFG.deliveryNote) + "</li>" +
              social.map(([k, label]) => '<li><a href="' + U.esc(CFG.social[k]) + '" target="_blank" rel="noopener">' + label + "</a></li>").join("") +
            "</ul>" +
          "</div>" +
        "</div>" +
        '<div class="ftr__bottom"><span>© ' + new Date().getFullYear() + " " + U.esc(CFG.name) + " — جميع الحقوق محفوظة</span><span>الأسعار بالجنيه السوداني</span></div>" +
      "</div>";
  }
  U.syncBadge();
};

U.setActiveChip = function (slug) {
  U.qsa("[data-chip]").forEach((c) => {
    c.classList.toggle("is-active", c.getAttribute("data-chip") === slug);
  });
};

/* ---------------- واتساب ---------------- */

U.waLink = function (text) {
  return "https://wa.me/" + CFG.whatsapp + (text ? "?text=" + encodeURIComponent(text) : "");
};

U.buildOrderMessage = function (order) {
  const L = [];
  L.push("*طلب جديد من " + CFG.name + "*");
  L.push("رقم الطلب: " + order.id);
  L.push("");
  order.items.forEach((it, i) => {
    L.push((i + 1) + ". " + it.name);
    L.push("   • " + it.variant);
    Object.keys(it.fields || {}).forEach((k) => {
      if (it.fields[k]) L.push("   • " + (it.fieldLabels[k] || k) + ": " + it.fields[k]);
    });
    L.push("   • الكمية: " + it.qty + " × " + U.money(it.price) + " = " + U.money(it.price * it.qty));
    L.push("");
  });
  L.push("*الإجمالي: " + U.money(order.total) + "*");
  L.push("");
  L.push("الاسم: " + order.customer.name);
  L.push("واتساب: " + order.customer.phone);
  if (order.customer.notes) L.push("ملاحظات: " + order.customer.notes);
  return L.join("\n");
};
