/* Zulfaya Botanics — page wiring. Cart and orders live in localStorage. */
(function () {
  'use strict';
  var S = window.ZYStore;
  var BASE = window.ZY_BASE || '';
  var CART_KEY = 'zulfaya_cart_v1', ORDERS_KEY = 'zulfaya_orders_v1', COUNTER_KEY = 'zulfaya_order_counter_v1';

  function loadCart() { try { var c = JSON.parse(localStorage.getItem(CART_KEY)); if (c && c.items) return c; } catch (e) {} return S.emptyCart(); }
  function saveCart(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {} }
  function loadOrders() { try { var o = JSON.parse(localStorage.getItem(ORDERS_KEY)); if (Array.isArray(o)) return o; } catch (e) {} return []; }
  function saveOrders(o) { try { localStorage.setItem(ORDERS_KEY, JSON.stringify(o)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  var cart = loadCart();

  /* ---- icons used by injected UI ---- */
  function icon(name) {
    var p = {
      x: '<path d="M18 6 6 18M6 6l12 12"/>',
      minus: '<path d="M5 12h14"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/>',
      bag: '<path d="M6 8h15l-1.5 12.5a1 1 0 0 1-1 .5H7.5a1 1 0 0 1-1-.5L5 8Z"/><path d="M5 8a7 7 0 0 1 14 0"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      chat: '<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01"/>',
      truck: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>'
    }[name] || '';
    return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
  }

  /* ---- injected chrome: overlay, drawer, search, sticky bar, wa float, toast ---- */
  var chrome = document.createElement('div');
  chrome.innerHTML =
    '<div class="overlay" data-overlay></div>' +
    '<aside class="drawer" data-drawer aria-label="Shopping cart" aria-hidden="true">' +
      '<div class="drawer-head"><h2>Your cart</h2><button class="icon-btn" data-close-drawer aria-label="Close cart">' + icon('x') + '</button></div>' +
      '<div class="drawer-body" data-drawer-body></div>' +
      '<div class="drawer-foot" data-drawer-foot></div>' +
    '</aside>' +
    '<div class="search-overlay" data-search-overlay><div class="search-box" role="dialog" aria-label="Search">' +
      '<label for="zy-search-input">Search</label><input type="text" id="zy-search-input" placeholder="Hair oil, ingredients, delivery" autocomplete="off">' +
      '<div class="search-results" data-search-results></div>' +
    '</div></div>' +
    '<div class="sticky-bar" data-sticky>' +
      '<div class="sb-price"><span data-sb-name>Hair Oil 120ml</span><strong class="num" data-sb-price>' + S.money(999) + '</strong></div>' +
      '<button class="btn btn-primary" data-sb-order>Order now</button>' +
    '</div>' +
    '<a class="wa-float" href="https://wa.me/' + S.WHATSAPP + '?text=' + encodeURIComponent('Hello! I would like some information about Zulfaya Botanics Hair Oil.') + '" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">' + icon('chat') + '</a>' +
    '<div class="toast" data-toast role="status"></div>';
  document.body.appendChild(chrome);
  if (/\/(checkout|cart|thank-you)\//.test(window.location.pathname)) document.body.classList.add('no-sticky'); else document.body.classList.add('has-sticky');
  /* mobile: keep the WhatsApp float out of the first screen (hero / buy box) */
  function waScroll() { document.body.classList.toggle('wa-show', window.scrollY > 480); }
  window.addEventListener('scroll', waScroll, { passive: true }); waScroll();

  var drawer = $('[data-drawer]'), overlay = $('[data-overlay]'), toastEl = $('[data-toast]');
  var toastTimer = null;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600); }
  function openDrawer() { renderDrawer(); drawer.classList.add('open'); overlay.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; }
  function closeDrawer() { drawer.classList.remove('open'); overlay.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; }
  overlay.addEventListener('click', closeDrawer);
  $('[data-close-drawer]').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeDrawer(); closeSearch(); } });

  function lineHTML(l, compact) {
    var p = S.PRODUCTS[l.id];
    return '<div class="cart-line">' +
      '<img src="' + BASE + p.img + '" alt="' + esc(p.alt) + '" width="84" height="84">' +
      '<div><div class="cl-name">' + esc(p.short) + '</div><div class="cl-meta">Hair Oil 120ml · ' + p.bottles + (p.bottles > 1 ? ' bottles' : ' bottle') + '</div>' +
      '<div class="qty" style="margin-top:10px"><button data-dec="' + l.id + '" aria-label="Decrease quantity">' + icon('minus') + '</button><input value="' + l.qty + '" data-qty="' + l.id + '" inputmode="numeric" aria-label="Quantity"><button data-inc="' + l.id + '" aria-label="Increase quantity">' + icon('plus') + '</button></div></div>' +
      '<div class="cl-right"><strong class="num">' + S.money(p.price * l.qty) + '</strong>' +
      (compact ? '' : '<span class="muted num" style="font-size:13px;text-decoration:line-through">' + S.money(p.was * l.qty) + '</span>') +
      '<button class="remove-btn" data-remove="' + l.id + '">Remove</button></div></div>';
  }
  function summaryHTML(t) {
    return '<div class="sum-row"><span>Subtotal</span><span class="num">' + S.money(t.subtotal) + '</span></div>' +
      '<div class="sum-row"><span>Delivery</span><span class="free-tag">Free</span></div>' +
      (t.savings > 0 ? '<div class="sum-row"><span>You save</span><span class="num" style="color:var(--green)">' + S.money(t.savings) + '</span></div>' : '') +
      '<div class="sum-row total"><span>Total</span><span class="num">' + S.money(t.total) + '</span></div>';
  }
  function renderDrawer() {
    var body = $('[data-drawer-body]'), foot = $('[data-drawer-foot]'), t = S.totals(cart);
    if (!cart.items.length) {
      body.innerHTML = '<div class="empty-state"><p>Your cart is empty. Choose your pack and place your order.</p><a class="btn btn-primary" href="' + BASE + 'shop/">Shop packs</a></div>';
      foot.innerHTML = ''; return;
    }
    body.innerHTML = cart.items.map(function (l) { return lineHTML(l, true); }).join('');
    foot.innerHTML = summaryHTML(t) +
      '<a class="btn btn-primary btn-block" style="margin-top:16px" href="' + BASE + 'checkout/">Checkout — cash on delivery</a>' +
      '<a class="btn btn-wa btn-block" style="margin-top:8px" target="_blank" rel="noopener" href="' + S.waLink(cart.items, null, t.total) + '">Order on WhatsApp</a>' +
      '<p class="muted" style="font-size:13px;margin-top:12px;text-align:center">Delivery is free. Pay in cash when your order arrives.</p>';
    bindQty(body);
  }
  function renderCount() {
    var t = S.totals(cart);
    $$('[data-cart-count]').forEach(function (el) { el.textContent = t.count; el.classList.toggle('show', t.count > 0); });
  }
  function persist() { saveCart(cart); renderCount(); }
  function bindQty(scope) {
    $$('[data-inc]', scope).forEach(function (b) { b.addEventListener('click', function () { var l = cart.items.filter(function (x) { return x.id === b.getAttribute('data-inc'); })[0]; if (l) { S.setQty(cart, l.id, l.qty + 1); persist(); refreshCartViews(); } }); });
    $$('[data-dec]', scope).forEach(function (b) { b.addEventListener('click', function () { var l = cart.items.filter(function (x) { return x.id === b.getAttribute('data-dec'); })[0]; if (l) { S.setQty(cart, l.id, l.qty - 1); persist(); refreshCartViews(); } }); });
    $$('[data-remove]', scope).forEach(function (b) { b.addEventListener('click', function () { S.removeFromCart(cart, b.getAttribute('data-remove')); persist(); refreshCartViews(); toast('Item removed from cart'); }); });
    $$('[data-qty]', scope).forEach(function (inp) { inp.addEventListener('change', function () { S.setQty(cart, inp.getAttribute('data-qty'), inp.value); persist(); refreshCartViews(); }); });
  }
  function refreshCartViews() {
    renderDrawer();
    var cartPage = $('[data-cart-page]');
    if (cartPage) renderCartPage();
    var co = $('[data-checkout-summary]');
    if (co) renderCheckoutSummary();
  }

  /* ---- add to cart buttons ---- */
  $$('[data-add]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-add');
      var qtyEl = $('[data-pdp-qty]');
      var qty = (btn.hasAttribute('data-use-qty') && qtyEl) ? qtyEl.value : 1;
      S.addToCart(cart, id, qty); persist(); openDrawer();
      toast(S.PRODUCTS[id].short + ' added to cart');
    });
  });
  $$('[data-buy-now]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-buy-now');
      var qtyEl = $('[data-pdp-qty]');
      S.addToCart(cart, id, (btn.hasAttribute('data-use-qty') && qtyEl) ? qtyEl.value : 1);
      persist(); window.location.href = BASE + 'checkout/';
    });
  });
  $$('[data-open-cart]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); openDrawer(); }); });

  /* ---- pack selectors (home cards + PDP options) ---- */
  var selected = 'pack-1';
  function selectPack(id) {
    selected = id;
    $$('[data-pack-card]').forEach(function (c) { c.classList.toggle('selected', c.getAttribute('data-pack-card') === id); });
    $$('[data-pack-opt]').forEach(function (o) { o.classList.toggle('selected', o.getAttribute('data-pack-opt') === id); o.setAttribute('aria-checked', o.getAttribute('data-pack-opt') === id ? 'true' : 'false'); });
    var p = S.PRODUCTS[id];
    $$('[data-sel-price]').forEach(function (el) { el.textContent = S.money(p.price); });
    $$('[data-sel-was]').forEach(function (el) { el.textContent = S.money(p.was); });
    $$('[data-sel-save]').forEach(function (el) { el.textContent = 'Save ' + S.money(p.was - p.price); });
    $$('[data-sel-name]').forEach(function (el) { el.textContent = p.short; });
    $$('[data-sel-add]').forEach(function (b) { b.setAttribute('data-add', id); });
    $$('[data-sel-buy]').forEach(function (b) { b.setAttribute('data-buy-now', id); });
    $$('[data-sel-wa]').forEach(function (a) { a.href = S.waLink([{ id: id, qty: 1 }], null, p.price); });
    var sbP = $('[data-sb-price]'), sbN = $('[data-sb-name]');
    if (sbP) sbP.textContent = S.money(p.price);
    if (sbN) sbN.textContent = 'Hair Oil 120ml · ' + p.short;
    var mainImg = $('[data-gallery-main]');
    if (mainImg && document.body.hasAttribute('data-pdp')) { mainImg.src = BASE + p.img; mainImg.alt = p.alt; }
  }
  $$('[data-pack-card] [data-select-pack]').forEach(function (b) { b.addEventListener('click', function () { selectPack(b.getAttribute('data-select-pack')); }); });
  $$('[data-pack-opt]').forEach(function (o) { o.addEventListener('click', function () { selectPack(o.getAttribute('data-pack-opt')); }); });
  // Rebind dynamic add/buy after selection changes attribute (delegated)
  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-sel-add]'), buy = e.target.closest('[data-sel-buy]');
    if (add) { S.addToCart(cart, selected, ($('[data-pdp-qty]') || {}).value || 1); persist(); openDrawer(); toast(S.PRODUCTS[selected].short + ' added to cart'); }
    if (buy) { S.addToCart(cart, selected, ($('[data-pdp-qty]') || {}).value || 1); persist(); window.location.href = BASE + 'checkout/'; }
  });
  selectPack('pack-1');

  /* sticky order button: on PDP/home pack context adds selected pack; elsewhere goes to shop */
  var sbOrder = $('[data-sb-order]');
  if (sbOrder) sbOrder.addEventListener('click', function () {
    if (document.body.hasAttribute('data-pdp') || $('[data-pack-card]')) { S.addToCart(cart, selected, 1); persist(); openDrawer(); }
    else window.location.href = BASE + 'shop/';
  });

  /* ---- PDP gallery + qty ---- */
  var mainImg = $('[data-gallery-main]');
  $$('[data-thumb]').forEach(function (t) {
    t.addEventListener('click', function () {
      $$('[data-thumb]').forEach(function (x) { x.classList.remove('active'); });
      t.classList.add('active');
      if (mainImg) { mainImg.src = t.getAttribute('data-thumb'); mainImg.alt = t.getAttribute('data-thumb-alt') || mainImg.alt; }
    });
  });
  var pdpQty = $('[data-pdp-qty]');
  if (pdpQty) {
    $('[data-qty-dec]').addEventListener('click', function () { pdpQty.value = Math.max(1, (parseInt(pdpQty.value, 10) || 1) - 1); });
    $('[data-qty-inc]').addEventListener('click', function () { pdpQty.value = (parseInt(pdpQty.value, 10) || 1) + 1; });
  }

  /* ---- FAQ ---- */
  $$('.faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var item = q.parentElement, was = item.classList.contains('open');
      $$('.faq-item.open').forEach(function (i) { i.classList.remove('open'); });
      if (!was) item.classList.add('open');
      q.setAttribute('aria-expanded', String(!was));
    });
  });

  /* ---- mobile nav ---- */
  var menuBtn = $('[data-menu-btn]'), mobileNav = $('[data-mobile-nav]');
  if (menuBtn && mobileNav) menuBtn.addEventListener('click', function () { var o = mobileNav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', String(o)); });

  /* ---- search ---- */
  var INDEX = [
    { name: 'Zulfaya Botanics Hair Oil 120ml', meta: 'Product · from Rs 999', url: 'products/zulfaya-botanics-hair-oil-120ml/', img: 'assets/img/product-pdp.jpg', kw: 'oil hair product bottle 120ml' },
    { name: '1 bottle pack', meta: 'Rs 999 · free delivery', url: 'shop/', img: 'assets/img/product-pack-1.jpg', kw: 'single one pack price' },
    { name: 'Buy 2 Combo', meta: 'Rs 1,699 · free delivery', url: 'shop/', img: 'assets/img/product-pack-2.jpg', kw: 'combo two 2 bottles pack price' },
    { name: 'Triple Pack', meta: 'Rs 2,499 · free delivery', url: 'shop/', img: 'assets/img/product-pack-3.jpg', kw: 'triple three 3 bottles pack price' },
    { name: 'Ingredients', meta: 'Rosemary, amla, shikakai, almond, hibiscus', url: '#ingredients', img: 'assets/img/scene-ingredients.jpg', kw: 'rosemary amla shikakai almond hibiscus ingredients' },
    { name: 'How to use', meta: 'Scalp massage guide', url: '#how-to-use', img: 'assets/img/scene-ritual.jpg', kw: 'use massage apply champi ritual how' },
    { name: 'Reviews', meta: 'Customer reviews', url: '#reviews', img: 'assets/img/product-pdp.jpg', kw: 'reviews rating customers' },
    { name: 'Track my order', meta: 'Check status with your order number', url: 'track-my-order/', img: 'assets/img/product-pack-1.jpg', kw: 'track order delivery status' },
    { name: 'Contact', meta: 'WhatsApp 0317 4709469', url: 'contact/', img: 'assets/img/product-pdp.jpg', kw: 'contact whatsapp help' }
  ];
  var searchOverlay = $('[data-search-overlay]'), searchInput = $('#zy-search-input'), searchResults = $('[data-search-results]');
  function renderSearch(q) {
    q = (q || '').trim().toLowerCase();
    var hits = INDEX.filter(function (i) { return !q || (i.name + ' ' + i.meta + ' ' + i.kw).toLowerCase().indexOf(q) > -1; });
    searchResults.innerHTML = hits.length ? hits.map(function (i) {
      var url = i.url.charAt(0) === '#' ? (BASE || '') + i.url : BASE + i.url;
      return '<a href="' + url + '"><img src="' + BASE + i.img + '" alt=""><span><span class="sr-name">' + esc(i.name) + '</span><br><span class="sr-meta">' + esc(i.meta) + '</span></span></a>';
    }).join('') : '<p class="muted" style="padding:12px">Nothing found. Try "hair oil" or "ingredients".</p>';
  }
  function openSearch() { searchOverlay.classList.add('open'); renderSearch(''); setTimeout(function () { searchInput.focus(); }, 30); }
  function closeSearch() { searchOverlay.classList.remove('open'); }
  $$('[data-open-search]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); openSearch(); }); });
  searchOverlay.addEventListener('click', function (e) { if (e.target === searchOverlay) closeSearch(); });
  searchInput.addEventListener('input', function () { renderSearch(searchInput.value); });
  var searchPageInput = $('[data-search-page-input]');
  if (searchPageInput) {
    var pageResults = $('[data-search-page-results]');
    var runPage = function () {
      var q = searchPageInput.value.trim().toLowerCase();
      var hits = INDEX.filter(function (i) { return !q || (i.name + ' ' + i.meta + ' ' + i.kw).toLowerCase().indexOf(q) > -1; });
      pageResults.innerHTML = hits.length ? hits.map(function (i) {
        var url = i.url.charAt(0) === '#' ? BASE + i.url : BASE + i.url;
        return '<a href="' + url + '"><img src="' + BASE + i.img + '" alt=""><span><span class="sr-name">' + esc(i.name) + '</span><br><span class="sr-meta">' + esc(i.meta) + '</span></span></a>';
      }).join('') : '<p class="muted">Nothing found.</p>';
    };
    searchPageInput.addEventListener('input', runPage); runPage();
  }

  /* ---- cart page ---- */
  function renderCartPage() {
    var wrap = $('[data-cart-page]'); if (!wrap) return;
    var t = S.totals(cart);
    if (!cart.items.length) {
      wrap.innerHTML = '<div class="empty-state"><h2>Your cart is empty</h2><p>No pack has been added yet. Choose your pack — delivery is completely free.</p><a class="btn btn-primary" href="' + BASE + 'shop/">Shop packs</a></div>';
      return;
    }
    wrap.innerHTML = '<div class="cart-grid"><div class="cart-lines">' + cart.items.map(function (l) { return lineHTML(l, false); }).join('') +
      '</div><aside class="summary"><h2>Order summary</h2>' + summaryHTML(t) +
      '<a class="btn btn-primary btn-block" style="margin-top:16px" href="' + BASE + 'checkout/">Checkout — cash on delivery</a>' +
      '<a class="btn btn-wa btn-block" style="margin-top:8px" target="_blank" rel="noopener" href="' + S.waLink(cart.items, null, t.total) + '">Order on WhatsApp</a>' +
      '<p class="muted" style="font-size:13px;margin-top:12px">Pay in cash when your order arrives. Delivery in 3 to 5 days, completely free.</p></aside></div>';
    bindQty(wrap);
  }
  renderCartPage();

  /* ---- checkout ---- */
  function customerFromForm() {
    function val(id) { var f = document.getElementById(id); return f ? f.value.trim() : ''; }
    return { name: val('co-name'), phone: val('co-phone'), address: val('co-address'), city: val('co-city'), province: val('co-province'), notes: val('co-notes') };
  }
  function updateCheckoutWA() {
    var links = $$('[data-checkout-wa]'); if (!links.length) return;
    var t = S.totals(cart);
    var href = cart.items.length ? S.waLink(cart.items, customerFromForm(), t.total) : 'https://wa.me/' + S.WHATSAPP + '?text=' + encodeURIComponent('Hello! I want to order Zulfaya Botanics Hair Oil 120ml.');
    links.forEach(function (a) { a.href = href; });
  }
  function renderCheckoutSummary() {
    var el = $('[data-checkout-summary]'); if (!el) return;
    var t = S.totals(cart);
    if (!cart.items.length) { el.innerHTML = '<h2>Order summary</h2><p class="muted" style="margin-top:8px">Your cart is empty.</p><a class="btn btn-primary btn-block" style="margin-top:16px" href="' + BASE + 'shop/">Shop packs</a>'; return; }
    el.innerHTML = '<h2>Order summary</h2>' + cart.items.map(function (l) {
      var p = S.PRODUCTS[l.id];
      return '<div class="sum-row"><span>' + esc(p.short) + ' × ' + l.qty + '</span><span class="num">' + S.money(p.price * l.qty) + '</span></div>';
    }).join('') + summaryHTML(t) +
      '<div class="pay-note" style="margin-top:16px">' + icon('truck') + '<span>Cash on delivery. Pay <strong class="num">' + S.money(t.total) + '</strong> in cash when your order arrives. Delivery is free and usually takes 3 to 5 days.</span></div>' +
      '<a class="btn btn-wa btn-block checkout-wa" data-checkout-wa target="_blank" rel="noopener" href="' + S.waLink(cart.items, null, t.total) + '">Order on WhatsApp</a>' +
      '<p class="checkout-alt muted" style="font-size:13px;margin-top:12px;text-align:center">Your pack, total and the details you enter are included in the WhatsApp message.</p>';
    updateCheckoutWA();
  }
  renderCheckoutSummary();

  var form = $('[data-checkout-form]');
  if (form) {
    var validators = {
      'co-name': function (v) { return v.trim().length >= 3; },
      'co-phone': function (v) { return /^(\+92|0)3\d{9}$/.test(v.replace(/[\s-]/g, '')); },
      'co-address': function (v) { return v.trim().length >= 10; },
      'co-city': function (v) { return v.trim().length >= 2; },
      'co-province': function (v) { return v !== ''; }
    };
    function fieldValid(id) {
      var f = document.getElementById(id);
      return validators[id](f.value);
    }
    /* clear a field's error as soon as the corrected value is valid */
    Object.keys(validators).forEach(function (id) {
      var f = document.getElementById(id);
      if (!f) return;
      ['input', 'change'].forEach(function (evt) {
        f.addEventListener(evt, function () {
          var wrapF = f.closest('.field');
          if (wrapF.classList.contains('invalid') && fieldValid(id)) wrapF.classList.remove('invalid');
        });
      });
    });
    ['co-name', 'co-phone', 'co-address', 'co-city', 'co-province', 'co-notes'].forEach(function (id) {
      var f = document.getElementById(id);
      if (f) ['input', 'change'].forEach(function (evt) { f.addEventListener(evt, updateCheckoutWA); });
    });
    updateCheckoutWA();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!cart.items.length) { toast('Your cart is empty. Please add a pack first.'); return; }
      var ok = true;
      function check(id) {
        var f = document.getElementById(id), wrapF = f.closest('.field'), valid = fieldValid(id);
        wrapF.classList.toggle('invalid', !valid); if (!valid) ok = false;
        return f.value.trim();
      }
      var name = check('co-name');
      var phone = check('co-phone');
      var address = check('co-address');
      var city = check('co-city');
      var province = check('co-province');
      var notes = document.getElementById('co-notes').value.trim();
      if (!ok) { toast('Some details are missing from the form.'); var firstBad = $('.field.invalid input, .field.invalid select, .field.invalid textarea'); if (firstBad) firstBad.focus(); return; }
      var counter = parseInt(localStorage.getItem(COUNTER_KEY) || '0', 10) || 0;
      var orderId = S.nextOrderId(counter);
      var t = S.totals(cart);
      var order = { id: orderId, date: new Date().toISOString(), items: cart.items.slice(), subtotal: t.subtotal, delivery: 0, total: t.total, status: 'placed', customer: { name: name, phone: phone, address: address, city: city, province: province, notes: notes } };
      var orders = loadOrders(); orders.push(order); saveOrders(orders);
      localStorage.setItem(COUNTER_KEY, String(counter + 1));
      cart = S.emptyCart(); persist();
      window.location.href = BASE + 'thank-you/?order=' + encodeURIComponent(orderId);
    });
  }

  /* ---- thank you ---- */
  var ty = $('[data-thank-you]');
  if (ty) {
    var id = new URLSearchParams(window.location.search).get('order');
    var orders = loadOrders(), order = orders.filter(function (o) { return o.id === id; })[0] || orders[orders.length - 1];
    if (!order) {
      ty.innerHTML = '<div class="empty-state"><h2>Order not found</h2><p>No recent order is saved on this device. If you placed an order, please contact us on WhatsApp.</p><a class="btn btn-wa" target="_blank" rel="noopener" href="https://wa.me/' + S.WHATSAPP + '">Message on WhatsApp</a></div>';
    } else {
      var wa = S.waLink(order.items, order.customer, order.total, order.id);
      ty.innerHTML = '<div class="success-card"><div class="eyebrow">' + icon('check') + ' Order received</div>' +
        '<h2 style="font-size:30px">Thank you, ' + esc(order.customer.name.split(' ')[0]) + '</h2>' +
        '<p class="secondary" style="margin-top:10px">Your order has been saved. To confirm, send it with the WhatsApp button below and we will get back to you soon. Pay in cash when your order arrives.</p>' +
        '<p style="margin-top:20px">Order number</p><p class="order-num num">' + esc(order.id) + '</p>' +
        '<div style="margin-top:20px">' + order.items.map(function (l) { var p = S.PRODUCTS[l.id]; return '<div class="sum-row"><span>' + esc(p.short) + ' × ' + l.qty + '</span><span class="num">' + S.money(p.price * l.qty) + '</span></div>'; }).join('') +
        '<div class="sum-row"><span>Delivery</span><span class="free-tag">Free</span></div>' +
        '<div class="sum-row total"><span>Total (cash on delivery)</span><span class="num">' + S.money(order.total) + '</span></div></div>' +
        '<p class="secondary" style="margin-top:16px;font-size:14px">Delivery address: ' + esc(order.customer.address) + ', ' + esc(order.customer.city) + ', ' + esc(order.customer.province) + ' · ' + esc(order.customer.phone) + '</p>' +
        '<div style="display:grid;gap:10px;margin-top:24px"><a class="btn btn-wa btn-block" target="_blank" rel="noopener" href="' + wa + '">Confirm your order on WhatsApp</a>' +
        '<a class="btn btn-quiet btn-block" href="' + BASE + 'track-my-order/?order=' + encodeURIComponent(order.id) + '">Track your order</a></div></div>';
    }
  }

  /* ---- track ---- */
  var trackForm = $('[data-track-form]');
  if (trackForm) {
    var result = $('[data-track-result]');
    function showTrack(id) {
      id = (id || '').trim().toUpperCase();
      var orders = loadOrders(), order = orders.filter(function (o) { return o.id === id; })[0];
      if (!order) {
        result.innerHTML = '<div class="empty-state"><h2>Order not found</h2><p>Please check your order number again, e.g. ZY-1001. Tracking only shows orders placed on this device. For any other order, please ask us on WhatsApp.</p><a class="btn btn-wa" target="_blank" rel="noopener" href="https://wa.me/' + S.WHATSAPP + '?text=' + encodeURIComponent('Hello! I would like an update on my order ' + id + '.') + '">Ask on WhatsApp</a></div>';
        return;
      }
      var d = new Date(order.date);
      var dateStr = d.toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' });
      result.innerHTML = '<div class="success-card"><p>Order number</p><p class="order-num num">' + esc(order.id) + '</p>' +
        '<p class="secondary" style="margin-top:8px">' + order.items.map(function (l) { return esc(S.PRODUCTS[l.id].short) + ' × ' + l.qty; }).join(', ') + ' · Total ' + S.money(order.total) + ' (cash on delivery)</p>' +
        '<div class="timeline">' +
        '<div class="tl-step done"><span class="tl-dot">' + icon('check') + '</span><div><h3>Order placed</h3><p>' + dateStr + ' — order received</p></div></div>' +
        '<div class="tl-step"><span class="tl-dot"></span><div><h3>WhatsApp confirmation</h3><p>We will confirm on WhatsApp. You can also message us if you need it sooner.</p></div></div>' +
        '<div class="tl-step"><span class="tl-dot"></span><div><h3>Shipped</h3><p>Your order will be handed to the courier.</p></div></div>' +
        '<div class="tl-step"><span class="tl-dot"></span><div><h3>Delivered</h3><p>Pay in cash when your order arrives. Delivery usually takes 3 to 5 days.</p></div></div></div>' +
        '<a class="btn btn-wa btn-block" style="margin-top:8px" target="_blank" rel="noopener" href="https://wa.me/' + S.WHATSAPP + '?text=' + encodeURIComponent('Hello! I would like an update on my order ' + order.id + '.') + '">Ask for an update on WhatsApp</a></div>';
    }
    trackForm.addEventListener('submit', function (e) { e.preventDefault(); showTrack(document.getElementById('track-id').value); });
    var q = new URLSearchParams(window.location.search).get('order');
    if (q) { document.getElementById('track-id').value = q; showTrack(q); }
  }

  /* ---- contact form -> WhatsApp ---- */
  var contactForm = $('[data-contact-form]');
  if (contactForm) contactForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = document.getElementById('ct-name').value.trim(), m = document.getElementById('ct-msg').value.trim();
    if (n.length < 3 || m.length < 5) { toast('Please enter your name and message.'); return; }
    window.open('https://wa.me/' + S.WHATSAPP + '?text=' + encodeURIComponent('Hello! My name is ' + n + '. ' + m), '_blank');
  });

  renderCount();
})();
