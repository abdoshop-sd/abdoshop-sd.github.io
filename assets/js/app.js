/* ============================================================
   Abdo Shop — التوجيه والتفاعل والتشغيل
   ============================================================ */

const app = document.getElementById("app");

/* ---------------- التوجيه ---------------- */

function parseRoute() {
  const raw = (location.hash || "#/").replace(/^#/, "");
  const qi = raw.indexOf("?");
  const path = (qi >= 0 ? raw.slice(0, qi) : raw) || "/";
  const params = new URLSearchParams(qi >= 0 ? raw.slice(qi + 1) : "");
  const seg = path.split("/").filter(Boolean).map((s) => {
    try { return decodeURIComponent(s); } catch (e) { return s; }
  });
  return { seg, params, path };
}

function setMeta(title, description) {
  document.title = title;
  const m = document.querySelector('meta[name="description"]');
  if (m && description) m.setAttribute("content", description);
}

function setJsonLd(obj) {
  const old = document.getElementById("ld-page");
  if (old) old.remove();
  if (!obj) return;
  const s = document.createElement("script");
  s.type = "application/ld+json";
  s.id = "ld-page";
  s.textContent = JSON.stringify(obj);
  document.head.appendChild(s);
}

function render() {
  const r = parseRoute();
  let html = "";
  let chip = "";
  let ld = null;

  if (!r.seg.length) {
    html = V.home();
    setMeta(CFG.name + " — " + CFG.tagline, CFG.description);
    chip = "home";
    ld = {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: CFG.name,
      url: CFG.siteUrl,
      inLanguage: "ar",
      potentialAction: {
        "@type": "SearchAction",
        target: CFG.siteUrl + "#/search?q={search_term_string}",
        "query-input": "required name=search_term_string"
      }
    };
  } else if (r.seg[0] === "c" && r.seg[1]) {
    const cat = S.cats.find((c) => c.slug === r.seg[1]);
    html = V.category(r.seg[1], r.params.get("sort"));
    if (cat) {
      chip = cat.slug;
      setMeta(cat.name + " — " + CFG.name, cat.description);
      ld = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: cat.name,
        description: cat.description,
        url: CFG.siteUrl + "#/c/" + cat.slug,
        isPartOf: { "@type": "WebSite", name: CFG.name, url: CFG.siteUrl }
      };
    } else {
      setMeta("القسم غير موجود — " + CFG.name, CFG.description);
    }
  } else if (r.seg[0] === "p" && r.seg[1]) {
    const p = U.bySlug(r.seg[1]);
    html = V.product(r.seg[1]);
    if (p) {
      chip = U.catOf(p).slug;
      setMeta(p.name + " — " + CFG.name, p.short || p.description);
      const prices = (p.variants || []).map((v) => v.price);
      ld = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: p.name,
        description: p.description,
        image: [CFG.siteUrl + p.image],
        sku: p.id,
        category: U.catOf(p).name,
        brand: { "@type": "Brand", name: CFG.name },
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: CFG.currency,
          lowPrice: Math.min.apply(null, prices),
          highPrice: Math.max.apply(null, prices),
          offerCount: prices.length,
          availability: "https://schema.org/InStock",
          seller: { "@type": "Organization", name: CFG.name }
        }
      };
    } else {
      setMeta("المنتج غير موجود — " + CFG.name, CFG.description);
    }
  } else if (r.seg[0] === "search") {
    const q = r.params.get("q") || "";
    html = V.search(q);
    chip = "search";
    setMeta("بحث" + (q ? ": " + q : "") + " — " + CFG.name, "ابحث عن بطاقات الألعاب وشحن الألعاب والاشتراكات في " + CFG.name);
    const input = document.getElementById("headerSearchInput");
    if (input && document.activeElement !== input) input.value = q;
  } else if (r.seg[0] === "cart") {
    html = V.cart();
    chip = "cart";
    setMeta("السلة — " + CFG.name, "راجع سلتك وأكمل الطلب على واتساب.");
  } else if (r.seg[0] === "checkout") {
    html = V.checkout();
    chip = "cart";
    setMeta("إتمام الطلب — " + CFG.name, "أدخل بياناتك وأرسل الطلب على واتساب.");
  } else if (r.seg[0] === "order") {
    html = V.order();
    chip = "cart";
    setMeta("تأكيد الطلب — " + CFG.name, "طلبك جاهز للإرسال على واتساب.");
  } else {
    html = V.notfound();
    setMeta("الصفحة غير موجودة — " + CFG.name, CFG.description);
  }

  app.innerHTML = '<div class="wrap">' + html + "</div>";
  U.setActiveChip(chip);
  setJsonLd(ld);
  window.scrollTo(0, 0);
}

/* ---------------- السلة: عمليات من الواجهة ---------------- */

function lineByKey(key) {
  return S.cart.find((it) => it.pid + "|" + it.vid === key);
}

function readProductInputs(pid) {
  const p = S.byId.get(pid);
  if (!p) return null;
  const v = U.variantOf(p, S.ui.variant);
  const vErr = document.getElementById("variantErr");
  const vGroup = document.getElementById("variantGroup");
  if (!v || !U.inStock(v)) {
    if (vGroup) vGroup.classList.add("is-invalid");
    return null;
  }
  if (vGroup) vGroup.classList.remove("is-invalid");
  if (vErr) vErr.style.display = "none";

  const fields = {};
  let ok = true;
  (p.fields || []).forEach((f) => {
    const el = document.getElementById("pf-" + f.key);
    if (!el) return;
    const wrap = el.closest(".fgroup");
    const err = wrap ? wrap.querySelector(".err") : null;
    const val = el.value.trim();
    let bad = false;
    let msg = "هذا الحقل مطلوب";
    if (f.required && !val) bad = true;
    else if (val && f.inputMode === "numeric" && !/^\d{4,20}$/.test(val)) {
      bad = true; msg = "أرقام فقط — تأكد من المعرّف";
    } else if (val && f.inputMode === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
      bad = true; msg = "اكتب بريدًا صحيحًا";
    }
    if (wrap) wrap.classList.toggle("is-invalid", bad);
    if (err && bad) err.textContent = msg;
    if (bad) ok = false;
    else fields[f.key] = val;
  });
  return ok ? { product: p, variant: v, fields } : null;
}

function handleAdd(pid, goCheckout) {
  const got = readProductInputs(pid);
  if (!got) {
    const firstBad = document.querySelector(".is-invalid .input");
    if (firstBad) firstBad.focus();
    return;
  }
  U.addToCart(got.product.id, got.variant.id, S.ui.qty, got.fields);
  U.toast("أُضيف إلى السلة");
  if (goCheckout) location.hash = "#/checkout";
}

/* ---------------- التفاعل ---------------- */

document.addEventListener("click", function (e) {
  const btn = e.target.closest("[data-act]");
  if (!btn) {
    if (!e.target.closest(".search")) hideSuggest();
    return;
  }
  const act = btn.getAttribute("data-act");

  if (act === "add" || act === "buy") {
    handleAdd(btn.getAttribute("data-pid"), act === "buy");
  } else if (act === "pqty+" || act === "pqty-") {
    S.ui.qty = Math.min(20, Math.max(1, S.ui.qty + (act === "pqty+" ? 1 : -1)));
    const out = document.getElementById("pQty");
    if (out) out.textContent = S.ui.qty;
  } else if (act === "qty+" || act === "qty-") {
    const line = lineByKey(btn.getAttribute("data-key"));
    if (!line) return;
    line.qty = Math.min(20, Math.max(1, line.qty + (act === "qty+" ? 1 : -1)));
    U.saveCart();
    render();
  } else if (act === "del") {
    const key = btn.getAttribute("data-key");
    S.cart = S.cart.filter((it) => it.pid + "|" + it.vid !== key);
    U.saveCart();
    U.toast("حُذف من السلة");
    render();
  } else if (act === "copy") {
    const text = btn.getAttribute("data-text") || "";
    const done = () => U.toast("نُسخ نص الطلب");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else fallbackCopy(text, done);
  }
});

function fallbackCopy(text, done) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand("copy"); done(); } catch (e) { /* تجاهل */ }
  ta.remove();
}

document.addEventListener("change", function (e) {
  const t = e.target;

  if (t.name === "variant" && t.type === "radio") {
    S.ui.variant = t.value;
    const p = U.bySlug((location.hash.split("?")[0].split("/p/")[1] || ""));
    document.querySelectorAll("#pOpts .opt").forEach((o) => o.classList.toggle("is-checked", o.contains(t)));
    const box = document.getElementById("pPrice");
    if (box && p) {
      const v = U.variantOf(p, t.value);
      if (v) box.innerHTML = V.priceBox(v);
    }
    return;
  }

  if (t.id === "sortSelect") {
    const slug = (location.hash.match(/#\/c\/([^?]+)/) || [])[1] || "";
    location.hash = "#/c/" + slug + "?sort=" + encodeURIComponent(t.value);
  }
});

document.addEventListener("input", function (e) {
  const t = e.target;
  if (t.hasAttribute && t.hasAttribute("data-cartfield")) {
    const line = lineByKey(t.getAttribute("data-cartfield"));
    const fk = t.getAttribute("data-fkey");
    if (line) {
      line.fields = line.fields || {};
      line.fields[fk] = t.value;
      U.saveCart();
    }
  }
});

document.addEventListener("submit", function (e) {
  const form = e.target;

  if (form.id === "headerSearch") {
    e.preventDefault();
    const q = (document.getElementById("headerSearchInput").value || "").trim();
    hideSuggest();
    location.hash = "#/search?q=" + encodeURIComponent(q);
    return;
  }

  if (form.id === "checkoutForm") {
    e.preventDefault();
    submitOrder(form);
  }
});

/* ---------------- إتمام الطلب ---------------- */

function submitOrder(form) {
  const nameEl = form.querySelector("#coName");
  const phoneEl = form.querySelector("#coPhone");
  const notesEl = form.querySelector("#coNotes");

  const name = nameEl.value.trim();
  const phoneRaw = phoneEl.value.trim();
  const phone = phoneRaw.replace(/[^\d+]/g, "").replace(/^\+?249/, "0");
  const notes = notesEl.value.trim();

  const nameBad = name.length < 3;
  const phoneBad = phone.replace(/\D/g, "").length < 9;
  nameEl.closest(".fgroup").classList.toggle("is-invalid", nameBad);
  phoneEl.closest(".fgroup").classList.toggle("is-invalid", phoneBad);
  if (nameBad) { nameEl.focus(); return; }
  if (phoneBad) { phoneEl.focus(); return; }

  const lines = U.cartLines();
  if (!lines.length) { render(); return; }

  const order = {
    id: "AB-" + Date.now().toString(36).slice(-5).toUpperCase(),
    ts: Date.now(),
    items: lines.map((l) => {
      const labels = {};
      (l.product.fields || []).forEach((f) => { labels[f.key] = f.label; });
      return {
        name: l.product.name,
        variant: l.variant.name,
        qty: l.item.qty,
        price: l.variant.price,
        fields: l.item.fields || {},
        fieldLabels: labels
      };
    }),
    total: U.cartTotal(),
    customer: { name: name, phone: phone, notes: notes }
  };

  U.writeLS(LS_ORDER, order);
  const link = U.waLink(U.buildOrderMessage(order));

  S.cart = [];
  U.saveCart();

  const win = window.open(link, "_blank");
  if (!win) location.href = link;

  location.hash = "#/order";
}

/* ---------------- اقتراحات البحث ---------------- */

const suggest = document.getElementById("suggest");
const searchInput = document.getElementById("headerSearchInput");

function hideSuggest() {
  if (suggest) suggest.hidden = true;
}

const renderSuggest = U.debounce(function () {
  const q = (searchInput.value || "").trim();
  if (!q) { hideSuggest(); return; }
  const res = U.search(q).slice(0, 5);
  if (!res.length) {
    suggest.innerHTML = '<div class="suggest__empty">لا نتائج — جرّب كلمة أخرى</div>';
    suggest.hidden = false;
    return;
  }
  suggest.innerHTML = res.map((p) =>
    '<a class="suggest__item" href="#/p/' + U.esc(p.slug) + '">' +
      '<img src="' + U.esc(p.image) + '" alt="" width="40" height="40">' +
      "<span><b>" + U.esc(p.name) + "</b><span>" + U.money(U.minPrice(p)) + "</span></span>" +
    "</a>"
  ).join("") +
  '<a class="suggest__all" href="#/search?q=' + encodeURIComponent(q) + '">عرض كل النتائج</a>';
  suggest.hidden = false;
}, 130);

if (searchInput) {
  searchInput.addEventListener("input", renderSuggest);
  searchInput.addEventListener("focus", function () { if (searchInput.value.trim()) renderSuggest(); });
  searchInput.addEventListener("keydown", function (e) { if (e.key === "Escape") hideSuggest(); });
}
document.addEventListener("click", function (e) {
  if (!e.target.closest(".search")) hideSuggest();
});

/* ---------------- التشغيل ---------------- */

(async function boot() {
  try {
    await U.loadCatalog();
    U.loadCart();
    U.renderChrome();
    window.addEventListener("hashchange", render);
    if (!location.hash) location.replace("#/");
    render();
  } catch (err) {
    app.innerHTML =
      '<div class="wrap"><div class="view"><div class="empty">' +
        '<div class="empty__ic">' + U.icon("info") + "</div>" +
        "<h2>تعذّر تحميل المتجر</h2>" +
        "<p>تأكد من الاتصال بالإنترنت ثم أعد تحميل الصفحة.</p>" +
        '<button class="btn btn--primary" onclick="location.reload()">إعادة التحميل</button>' +
      "</div></div></div>";
  }
})();
