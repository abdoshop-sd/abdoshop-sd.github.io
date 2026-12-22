/* ============================================================
   Abdo Shop — صفحات الموقع
   ============================================================ */

const V = (window.V = {});

V.card = function (p) {
  const cat = U.catOf(p);
  const min = U.minPrice(p);
  const badge = p.badge ? '<span class="pcard__badge">' + U.esc(p.badge) + "</span>" : "";
  return (
    '<a class="pcard" href="#/p/' + U.esc(p.slug) + '">' +
      '<div class="pcard__media">' + badge +
        '<img src="' + U.esc(p.image) + '" alt="' + U.esc(p.name) + '" loading="lazy" width="800" height="800">' +
      "</div>" +
      '<div class="pcard__body">' +
        '<span class="pcard__cat">' + U.esc(cat.name) + "</span>" +
        '<span class="pcard__name">' + U.esc(p.name) + "</span>" +
        '<span class="pcard__foot"><span class="pcard__from">يبدأ من</span>' +
          '<span class="pcard__price">' + U.num(min) + " <small>" + U.esc(CFG.currencyLabel) + "</small></span>" +
        "</span>" +
      "</div>" +
    "</a>"
  );
};

V.grid = (list) => '<div class="grid">' + list.map(V.card).join("") + "</div>";

V.crumbs = function (items) {
  return '<nav class="crumbs" aria-label="مسار التصفح">' +
    items.map((it, i) =>
      (i ? "<span>/</span>" : "") +
      (it.href ? '<a href="' + it.href + '">' + U.esc(it.label) + "</a>" : "<b>" + U.esc(it.label) + "</b>")
    ).join("") +
    "</nav>";
};

V.empty = function (icon, title, text, cta) {
  return '<div class="empty">' +
    '<div class="empty__ic">' + U.icon(icon) + "</div>" +
    "<h2>" + U.esc(title) + "</h2>" +
    "<p>" + U.esc(text) + "</p>" +
    (cta ? '<a class="btn btn--primary" href="' + cta.href + '">' + U.esc(cta.label) + "</a>" : "") +
    "</div>";
};

V.waButton = function (label, text, cls) {
  return '<a class="btn ' + (cls || "btn--wa") + '" href="' + U.waLink(text) + '" target="_blank" rel="noopener">' +
    U.icon("wa") + U.esc(label) + "</a>";
};

/* ---------------- الرئيسية ---------------- */

V.home = function () {
  const best = S.products.filter((p) => p.bestseller);
  return (
    '<div class="view">' +
      '<section class="hero">' +
        '<div class="hero__body">' +
        '<span class="hero__kicker"><i></i> متاح الآن — تسليم فوري</span>' +
        "<h1>اشحن <em>ألعابك</em> وبطاقاتك في دقيقة</h1>" +
        "<p>بطاقات PlayStation وGoogle Play وiTunes، وشحن PUBG وFree Fire، واشتراكات — بأسعار بالجنيه السوداني وطلب واحد على واتساب.</p>" +
        '<div class="hero__cta">' +
          '<a class="btn btn--primary" href="#/c/cards">تصفّح البطاقات</a>' +
          '<a class="btn btn--ghost" href="#/c/topup">شحن الألعاب</a>' +
        "</div>" +
        '<div class="hero__stats">' +
          '<div class="hero__stat"><b>' + S.products.length + "</b><span>منتجات متاحة</span></div>" +
          '<div class="hero__stat"><b>دقائق</b><span>مدة التسليم</span></div>' +
          '<div class="hero__stat"><b>واتساب</b><span>الطلب والتسليم</span></div>' +
        "</div>" +
        "</div>" +
        '<div class="hero__art" aria-hidden="true">' +
          '<img class="hero__tile hero__tile--1" src="assets/img/psn.svg" alt="" width="190" height="190">' +
          '<img class="hero__tile hero__tile--2" src="assets/img/pubg.svg" alt="" width="190" height="190">' +
          '<img class="hero__tile hero__tile--3" src="assets/img/freefire.svg" alt="" width="190" height="190">' +
        "</div>" +
      "</section>" +

      '<section class="sec">' +
        '<div class="sec__head"><h2 class="sec__title">الأقسام</h2></div>' +
        '<div class="cats">' +
          S.cats.map((c) => {
            const n = S.products.filter((p) => p.category === c.id).length;
            return '<a class="catcard" href="#/c/' + U.esc(c.slug) + '">' +
              '<span class="catcard__ic">' + U.icon(c.icon || "card") + "</span>" +
              '<span class="catcard__tx"><b>' + U.esc(c.name) + "</b><span>" + U.esc(c.short) + " · " + n + " منتجات</span></span>" +
              '<span class="catcard__go">‹</span>' +
            "</a>";
          }).join("") +
        "</div>" +
      "</section>" +

      (best.length
        ? '<section class="sec">' +
            '<div class="sec__head"><h2 class="sec__title">الأكثر مبيعًا</h2></div>' +
            V.grid(best) +
          "</section>"
        : "") +

      '<section class="sec">' +
        '<div class="sec__head"><h2 class="sec__title">كل المنتجات</h2></div>' +
        V.grid(S.products) +
      "</section>" +

      '<section class="sec">' +
        '<div class="sec__head"><h2 class="sec__title">كيف تطلب؟</h2></div>' +
        '<div class="cats">' +
          '<div class="catcard"><span class="catcard__ic">' + U.icon("card") + '</span><span class="catcard__tx"><b>1. اختر المنتج والباقة</b><span>كل باقة بسعرها واضح</span></span></div>' +
          '<div class="catcard"><span class="catcard__ic">' + U.icon("bolt") + '</span><span class="catcard__tx"><b>2. أدخل معرّف اللاعب</b><span>للشحن المباشر فقط</span></span></div>' +
          '<div class="catcard"><span class="catcard__ic">' + U.icon("wa") + '</span><span class="catcard__tx"><b>3. أرسل الطلب على واتساب</b><span>ونكمل معك الدفع والتسليم</span></span></div>' +
        "</div>" +
      "</section>" +
    "</div>"
  );
};

/* ---------------- التصنيف ---------------- */

V.category = function (slug, sort) {
  const cat = S.cats.find((c) => c.slug === slug);
  if (!cat) return V.notfound();
  let list = S.products.filter((p) => p.category === cat.id);
  if (sort === "price-asc") list.sort((a, b) => U.minPrice(a) - U.minPrice(b));
  else if (sort === "price-desc") list.sort((a, b) => U.minPrice(b) - U.minPrice(a));
  else list.sort((a, b) => (b.bestseller === true) - (a.bestseller === true) || a._order - b._order);

  const opts = [
    ["featured", "الأكثر مبيعًا"], ["price-asc", "الأرخص أولًا"], ["price-desc", "الأغلى أولًا"]
  ].map(([v, l]) => '<option value="' + v + '"' + (sort === v || (!sort && v === "featured") ? " selected" : "") + ">" + l + "</option>").join("");

  return (
    '<div class="view">' +
      V.crumbs([{ label: "الرئيسية", href: "#/" }, { label: cat.name }]) +
      '<header class="pagehead"><h1>' + U.esc(cat.name) + "</h1><p>" + U.esc(cat.description) + "</p></header>" +
      '<div class="toolbar">' +
        '<span class="toolbar__count">' + list.length + " منتج</span>" +
        '<select class="select" id="sortSelect" aria-label="ترتيب المنتجات">' + opts + "</select>" +
      "</div>" +
      (list.length ? V.grid(list) : V.empty("search", "لا توجد منتجات في هذا القسم", "جرّب قسمًا آخر أو تواصل معنا على واتساب.", { href: "#/", label: "العودة للرئيسية" })) +
    "</div>"
  );
};

/* ---------------- المنتج ---------------- */

V.priceBox = function (v) {
  const off = U.off(v);
  return (
    '<span class="pricebox__now">' + U.num(v.price) + " <small>" + U.esc(CFG.currencyLabel) + "</small></span>" +
    (v.oldPrice ? '<span class="pricebox__old">' + U.num(v.oldPrice) + "</span>" : "") +
    (off ? '<span class="pricebox__off">خصم ' + off + "%</span>" : "")
  );
};

V.product = function (slug) {
  const p = U.bySlug(slug);
  if (!p) return V.notfound();

  const cat = U.catOf(p);
  const variants = (p.variants || []).filter((v) => v);
  const first = variants.find(U.inStock) || variants[0];
  S.ui.variant = first ? first.id : null;
  S.ui.qty = 1;

  const opts = variants.map((v) => {
    const disabled = !U.inStock(v);
    return '<label class="opt' + (v.id === S.ui.variant ? " is-checked" : "") + (disabled ? " is-disabled" : "") + '">' +
      '<input type="radio" name="variant" value="' + U.esc(v.id) + '"' + (v.id === S.ui.variant ? " checked" : "") + (disabled ? " disabled" : "") + ">" +
      '<span class="opt__radio"></span>' +
      '<span class="opt__name">' + U.esc(v.name) + "</span>" +
      '<span class="opt__price">' + U.num(v.price) + " " + U.esc(CFG.currencyLabel) +
        (v.oldPrice ? "<s>" + U.num(v.oldPrice) + "</s>" : "") +
      "</span>" +
    "</label>";
  }).join("");

  const fields = (p.fields || []).map((f) => {
    const type = f.inputMode === "numeric" ? "tel" : f.inputMode === "email" ? "email" : "text";
    const im = f.inputMode === "numeric" ? ' inputmode="numeric"' : f.inputMode === "email" ? ' inputmode="email"' : "";
    return '<div class="fgroup" data-fg="' + U.esc(f.key) + '">' +
      '<label for="pf-' + U.esc(f.key) + '">' + U.esc(f.label) + (f.required ? " <i>*</i>" : "") + "</label>" +
      '<input class="input" id="pf-' + U.esc(f.key) + '" name="' + U.esc(f.key) + '" type="' + type + '"' + im +
        ' placeholder="' + U.esc(f.placeholder || "") + '" autocomplete="off" data-field="' + U.esc(f.key) + '">' +
      (f.hint ? '<p class="hint">' + U.esc(f.hint) + "</p>" : "") +
      '<p class="err">هذا الحقل مطلوب</p>' +
    "</div>";
  }).join("");

  const related = S.products.filter((x) => x.id !== p.id && x.category === p.category).slice(0, 4);

  return (
    '<div class="view">' +
      V.crumbs([
        { label: "الرئيسية", href: "#/" },
        { label: cat.name, href: "#/c/" + cat.slug },
        { label: p.name }
      ]) +
      '<div class="product">' +
        '<div class="product__media"><img src="' + U.esc(p.image) + '" alt="' + U.esc(p.name) + '" width="800" height="800"></div>' +
        '<div class="product__info">' +
          "<h1>" + U.esc(p.name) + "</h1>" +
          '<div class="product__meta">' +
            '<span class="pill">' + U.icon("bolt") + U.esc(p.delivery || "تسليم سريع") + "</span>" +
            '<span class="pill pill--muted">' + U.esc(cat.name) + "</span>" +
          "</div>" +
          '<p class="product__desc">' + U.esc(p.description) + "</p>" +
          '<div class="pricebox" id="pPrice">' + V.priceBox(first) + "</div>" +
          '<div class="fgroup" id="variantGroup">' +
            '<div class="field-label">الباقة <span>' + variants.length + " خيارات</span></div>" +
            '<div class="opts" id="pOpts">' + opts + "</div>" +
            '<p class="err" id="variantErr">اختر باقة متاحة</p>' +
          "</div>" +
          '<div id="pFields">' + fields + "</div>" +
          '<div class="fgroup">' +
            '<div class="field-label">الكمية</div>' +
            '<div class="qty" data-qty="product">' +
              '<button type="button" data-act="pqty+" aria-label="زيادة الكمية">+</button>' +
              '<output id="pQty">1</output>' +
              '<button type="button" data-act="pqty-" aria-label="تقليل الكمية">−</button>' +
            "</div>" +
          "</div>" +
          '<div class="actions">' +
            '<button class="btn btn--primary" type="button" data-act="add" data-pid="' + U.esc(p.id) + '">أضف إلى السلة</button>' +
            '<button class="btn btn--ghost" type="button" data-act="buy" data-pid="' + U.esc(p.id) + '">اشترِ الآن</button>' +
          "</div>" +
          (p.note ? '<div class="notebox">' + U.icon("info") + "<div>" + U.esc(p.note) + "</div></div>" : "") +
          '<div class="notebox">' + U.icon("wa") + "<div>" + U.esc(CFG.deliveryNote) + " " + U.esc(CFG.paymentNote) + "</div></div>" +
        "</div>" +
      "</div>" +
      (related.length
        ? '<section class="sec"><div class="sec__head"><h2 class="sec__title">منتجات مشابهة</h2></div>' + V.grid(related) + "</section>"
        : "") +
    "</div>"
  );
};

/* ---------------- البحث ---------------- */

V.search = function (q) {
  const query = (q || "").trim();
  const results = query ? U.search(query) : [];
  const head = query
    ? '<header class="pagehead"><h1>نتائج البحث</h1><p>' + results.length + " نتيجة عن «" + U.esc(query) + "»</p></header>"
    : '<header class="pagehead"><h1>ابحث في المتجر</h1><p>اكتب اسم اللعبة أو البطاقة، مثال: ببجي، بلايستيشن، جوجل بلاي، فري فاير.</p></header>';

  if (query && !results.length) {
    return '<div class="view">' + head +
      V.empty("search", "ما لقينا نتائج", "جرّب كلمة أقصر أو تصفّح الأقسام.", { href: "#/", label: "تصفّح الأقسام" }) +
      "</div>";
  }
  return '<div class="view">' + head + (results.length ? V.grid(results) : V.grid(S.products)) + "</div>";
};

/* ---------------- السلة ---------------- */

V.cart = function () {
  const lines = U.cartLines();
  if (!lines.length) {
    return '<div class="view">' +
      V.crumbs([{ label: "الرئيسية", href: "#/" }, { label: "السلة" }]) +
      V.empty("cart", "السلة فارغة", "اختر بطاقة أو باقة شحن وابدأ الطلب.", { href: "#/", label: "تصفّح المنتجات" }) +
    "</div>";
  }

  const items = lines.map((l) => {
    const fields = (l.product.fields || []).map((f) => {
      const val = (l.item.fields && l.item.fields[f.key]) || "";
      return '<div class="citem__pid"><label for="cf-' + U.esc(l.key) + "-" + U.esc(f.key) + '">' + U.esc(f.label) + "</label>" +
        '<input class="input" id="cf-' + U.esc(l.key) + "-" + U.esc(f.key) + '" value="' + U.esc(val) +
        '" placeholder="' + U.esc(f.placeholder || "") + '" data-cartfield="' + U.esc(l.key) + '" data-fkey="' + U.esc(f.key) + '"></div>';
    }).join("");

    return '<div class="citem">' +
      '<img class="citem__img" src="' + U.esc(l.product.image) + '" alt="" width="74" height="74">' +
      "<div>" +
        '<div class="citem__top">' +
          '<a class="citem__name" href="#/p/' + U.esc(l.product.slug) + '">' + U.esc(l.product.name) + "<small>" + U.esc(l.variant.name) + "</small></a>" +
          '<button class="citem__del" type="button" data-act="del" data-key="' + U.esc(l.key) + '" aria-label="حذف من السلة">' + U.icon("trash") + "</button>" +
        "</div>" +
        fields +
        '<div class="citem__bottom">' +
          '<div class="qty">' +
            '<button type="button" data-act="qty+" data-key="' + U.esc(l.key) + '" aria-label="زيادة الكمية">+</button>' +
            "<output>" + l.item.qty + "</output>" +
            '<button type="button" data-act="qty-" data-key="' + U.esc(l.key) + '" aria-label="تقليل الكمية">−</button>' +
          "</div>" +
          '<span class="citem__line">' + U.money(l.line) + "</span>" +
        "</div>" +
      "</div>" +
    "</div>";
  }).join("");

  return (
    '<div class="view">' +
      V.crumbs([{ label: "الرئيسية", href: "#/" }, { label: "السلة" }]) +
      '<header class="pagehead"><h1>السلة</h1><p>' + U.cartCount() + " قطعة في سلتك</p></header>" +
      '<div class="cartwrap">' +
        "<div>" + items + "</div>" +
        '<aside class="summary">' +
          "<h2>ملخص الطلب</h2>" +
          '<div class="summary__row"><span>المجموع الفرعي</span><span>' + U.money(U.cartTotal()) + "</span></div>" +
          '<div class="summary__row"><span>التسليم</span><span>رقمي فوري</span></div>' +
          '<div class="summary__row summary__row--total"><span>الإجمالي</span><span>' + U.money(U.cartTotal()) + "</span></div>" +
          '<a class="btn btn--primary btn--block" style="margin-top:14px" href="#/checkout">إتمام الطلب</a>' +
          '<p class="summary__note">' + U.esc(CFG.paymentNote) + "</p>" +
        "</aside>" +
      "</div>" +
    "</div>"
  );
};

/* ---------------- إتمام الطلب ---------------- */

V.checkout = function () {
  const lines = U.cartLines();
  if (!lines.length) {
    return '<div class="view">' +
      V.crumbs([{ label: "الرئيسية", href: "#/" }, { label: "إتمام الطلب" }]) +
      V.empty("cart", "لا يوجد شيء لإتمامه", "سلتك فارغة. اختر منتجًا أولًا.", { href: "#/", label: "تصفّح المنتجات" }) +
    "</div>";
  }

  const items = lines.map((l) =>
    '<div class="summary__row"><span>' + U.esc(l.product.name) + " · " + U.esc(l.variant.name) + " ×" + l.item.qty + "</span><span>" + U.money(l.line) + "</span></div>"
  ).join("");

  return (
    '<div class="view">' +
      V.crumbs([{ label: "الرئيسية", href: "#/" }, { label: "السلة", href: "#/cart" }, { label: "إتمام الطلب" }]) +
      '<header class="pagehead"><h1>إتمام الطلب</h1><p>املأ بياناتك، وسنجهّز لك رسالة الطلب كاملة على واتساب.</p></header>' +
      '<form class="checkout" id="checkoutForm" novalidate>' +
        '<div class="form-card">' +
          "<h2>بياناتك</h2>" +
          '<div class="fgroup" data-fg="name">' +
            '<label for="coName">الاسم <i>*</i></label>' +
            '<input class="input" id="coName" name="name" autocomplete="name" placeholder="اسمك الكامل">' +
            '<p class="err">اكتب اسمك (3 أحرف على الأقل)</p>' +
          "</div>" +
          '<div class="fgroup" data-fg="phone">' +
            '<label for="coPhone">رقم الواتساب <i>*</i></label>' +
            '<input class="input" id="coPhone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="09xxxxxxxx" dir="ltr">' +
            '<p class="err">اكتب رقمًا صحيحًا (9 أرقام على الأقل)</p>' +
          "</div>" +
          '<div class="fgroup" data-fg="notes">' +
            '<label for="coNotes">ملاحظات (اختياري)</label>' +
            '<textarea class="textarea" id="coNotes" name="notes" placeholder="أي تفاصيل إضافية عن الطلب"></textarea>' +
          "</div>" +
          '<button class="btn btn--wa btn--block" type="submit">' + U.icon("wa") + "إرسال الطلب على واتساب</button>" +
          '<p class="summary__note">' + U.esc(CFG.paymentNote) + "</p>" +
        "</div>" +
        '<aside class="summary">' +
          "<h2>ملخص الطلب</h2>" + items +
          '<div class="summary__row summary__row--total"><span>الإجمالي</span><span>' + U.money(U.cartTotal()) + "</span></div>" +
          '<p class="summary__note">' + U.esc(CFG.deliveryNote) + "</p>" +
        "</aside>" +
      "</form>" +
    "</div>"
  );
};

/* ---------------- تأكيد الطلب ---------------- */

V.order = function () {
  const order = U.readLS(LS_ORDER, null);
  if (!order || !order.id) {
    return '<div class="view">' + V.empty("cart", "لا يوجد طلب محفوظ", "ابدأ من المنتجات لإنشاء طلب جديد.", { href: "#/", label: "تصفّح المنتجات" }) + "</div>";
  }
  const msg = U.buildOrderMessage(order);
  const link = U.waLink(msg);
  return (
    '<div class="view"><div class="success">' +
      '<div class="success__ic">' + U.icon("check") + "</div>" +
      "<h1>طلبك جاهز للإرسال</h1>" +
      "<p>رقم الطلب <b>" + U.esc(order.id) + "</b> — أرسل الرسالة على واتساب وسنكمل معك الدفع والتسليم.</p>" +
      '<div class="actions" style="margin-top:18px">' +
        '<a class="btn btn--wa" href="' + link + '" target="_blank" rel="noopener">' + U.icon("wa") + "فتح واتساب</a>" +
        '<button class="btn btn--ghost" type="button" data-act="copy" data-text="' + U.esc(msg) + '">' + U.icon("copy") + "نسخ نص الطلب</button>" +
      "</div>" +
      '<div class="orderbox"><pre>' + U.esc(msg) + "</pre></div>" +
      '<div class="actions"><a class="btn btn--ghost" href="#/">العودة للمتجر</a></div>' +
    "</div></div>"
  );
};

/* ---------------- غير موجود ---------------- */

V.notfound = function () {
  return '<div class="view">' +
    V.empty("search", "الصفحة غير موجودة", "الرابط الذي فتحته غير صحيح أو المنتج أُزيل.", { href: "#/", label: "العودة للرئيسية" }) +
  "</div>";
};
