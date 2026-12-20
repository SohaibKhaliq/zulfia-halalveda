/* Zulfaya Botanics — page wiring (Halalveda-parity design).
   Cart and orders live in localStorage; logic in store.js (ZYStore). */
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
  var toastEl = $('[data-toast]'), toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add('is-on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  }

  /* ---------- topbar rotation ---------- */
  var topItems = $$('.j-top__i');
  if (topItems.length > 1) {
    var ti = 0;
    setInterval(function () {
      topItems[ti].classList.remove('is-on'); ti = (ti + 1) % topItems.length; topItems[ti].classList.add('is-on');
    }, 4000);
  }

  /* ---------- cart drawer ---------- */
  var drawer = $('cart-drawer');
  function lineHTML(l) {
    var p = S.PRODUCTS[l.id];
    return '<div class="hv-ci"><img src="' + BASE + p.img + '" alt="' + esc(p.alt) + '">' +
      '<div class="hv-ci__m"><a href="' + BASE + 'products/zulfaya-botanics-hair-oil-120ml/">' + esc(p.name) + '</a><span>' + S.money(p.price) + '</span>' +
      '<span class="hv-ci__q"><button type="button" data-dec="' + l.id + '" aria-label="Decrease quantity">−</button><b>' + l.qty + '</b>' +
      '<button type="button" data-inc="' + l.id + '" aria-label="Increase quantity">+</button>' +
      '<button type="button" data-remove="' + l.id + '" aria-label="Remove item" style="margin-left:6px;text-decoration:underline;font-size:13px">Remove</button></span></div>' +
      '<b>' + S.money(p.price * l.qty) + '</b></div>';
  }
  function renderCart() {
    var t = S.totals(cart);
    $$('.cart-count-bubble').forEach(function (b) {
      b.classList.toggle('hv-hide', t.count === 0);
      var s = b.querySelector('span[aria-hidden="true"]') || b.querySelector('span');
      if (s) s.textContent = t.count;
    });
    if (drawer) {
      drawer.classList.toggle('is-empty', t.count === 0);
      var itemsEl = $('cart-drawer-items', drawer);
      if (itemsEl) itemsEl.classList.toggle('is-empty', t.count === 0);
      var inner = $('.drawer__inner', drawer);
      var box = $('#hv-cart-items', drawer);
      if (t.count && inner) {
        if (!box) {
          box = document.createElement('div'); box.id = 'hv-cart-items'; box.className = 'hv-cart-items';
          var foot = $('.drawer__footer', drawer); inner.insertBefore(box, foot || null);
        }
        box.innerHTML = cart.items.map(lineHTML).join('') +
          '<div class="hv-ci__total"><span>Subtotal</span><b>' + S.money(t.subtotal) + '</b></div>' +
          '<p class="hv-ci__note">Cash on delivery · Delivery is FREE on every pack' + (t.savings ? ' · You save ' + S.money(t.savings) : '') + '</p>';
      } else if (box) { box.remove(); }
      $$('.totals__total-value', drawer).forEach(function (el) { el.textContent = S.money(t.total) + ' PKR'; });
      $$('.cart__checkout-button', drawer).forEach(function (b) { b.disabled = t.count === 0; });
      $$('[data-drawer-wa]', drawer).forEach(function (a) { a.href = t.count ? S.waLink(cart.items, null, t.total) : a.href; });
    }
    renderCartPage();
    renderCheckoutSummary();
  }
  function persist() { saveCart(cart); renderCart(); }
  function openDrawer() {
    if (!drawer) return;
    drawer.classList.add('active', 'animate'); document.body.classList.add('overflow-hidden');
    var inner = $('.drawer__inner', drawer); if (inner) inner.focus();
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('active', 'animate'); document.body.classList.remove('overflow-hidden');
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('#cart-icon-bubble')) { e.preventDefault(); openDrawer(); return; }
    if (e.target.closest('.drawer__close') || e.target.id === 'CartDrawer-Overlay') { closeDrawer(); return; }
    if (e.target.closest('.cart__checkout-button')) { if (cart.items.length) window.location.href = BASE + 'checkout/'; return; }
    var inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]'), rem = e.target.closest('[data-remove]');
    if (inc) { var l1 = cart.items.filter(function (x) { return x.id === inc.getAttribute('data-inc'); })[0]; if (l1) { S.setQty(cart, l1.id, l1.qty + 1); persist(); } return; }
    if (dec) { var l2 = cart.items.filter(function (x) { return x.id === dec.getAttribute('data-dec'); })[0]; if (l2) { S.setQty(cart, l2.id, l2.qty - 1); persist(); } return; }
    if (rem) { S.removeFromCart(cart, rem.getAttribute('data-remove')); persist(); return; }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeDrawer(); closeSearch(); } });

  /* ---------- add / buy ---------- */
  function qtyNow() { var q = $('[data-pdp-qty]'); return q ? Math.max(1, parseInt(q.value, 10) || 1) : 1; }
  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (add) { S.addToCart(cart, add.getAttribute('data-add'), 1); persist(); openDrawer(); toast(S.PRODUCTS[add.getAttribute('data-add')].short + ' added to cart'); return; }
    var selAdd = e.target.closest('[data-sel-add]');
    if (selAdd) { S.addToCart(cart, selected, qtyNow()); persist(); openDrawer(); toast(S.PRODUCTS[selected].short + ' added to cart'); return; }
    var selBuy = e.target.closest('[data-sel-buy]');
    if (selBuy) { S.addToCart(cart, selected, qtyNow()); persist(); window.location.href = BASE + 'checkout/'; return; }
    var sb = e.target.closest('[data-sb-order]');
    if (sb) { S.addToCart(cart, selected, 1); persist(); openDrawer(); return; }
  });

  /* ---------- pack selection sync ---------- */
  var selected = 'pack-2';
  function selectPack(id) {
    if (!S.PRODUCTS[id]) return;
    selected = id;
    var p = S.PRODUCTS[id];
    $$('[data-pack-card]').forEach(function (c) { c.classList.toggle('selected', c.getAttribute('data-pack-card') === id); });
    $$('[data-pack-opt]').forEach(function (o) {
      var on = o.getAttribute('data-pack-opt') === id;
      o.classList.toggle('selected', on);
      var r = o.querySelector('input[type="radio"]'); if (r) r.checked = on;
    });
    $$('[data-sel-price]').forEach(function (el) { el.textContent = S.money(p.price); });
    $$('[data-sel-was]').forEach(function (el) { el.textContent = S.money(p.was); });
    $$('[data-sel-save]').forEach(function (el) { el.textContent = 'Save ' + S.money(p.was - p.price); });
    $$('[data-sel-name]').forEach(function (el) { el.textContent = p.short; });
    $$('[data-sel-wa]').forEach(function (a) { a.href = S.waLink([{ id: id, qty: 1 }], null, p.price); });
    $$('[data-pack-wa]').forEach(function (a) { var pp = S.PRODUCTS[a.getAttribute('data-pack-wa')]; a.href = S.waLink([{ id: pp.id, qty: 1 }], null, pp.price); });
    var sbP = $('[data-sb-price]'), sbN = $('[data-sb-name]');
    if (sbP) sbP.textContent = S.money(p.price);
    if (sbN) sbN.textContent = 'Hair Oil 120ml · ' + p.short;
    var mainImg = $('[data-gallery-main]');
    if (mainImg) { mainImg.src = BASE + p.img; mainImg.alt = p.alt; }
  }
  $$('[data-pack-opt]').forEach(function (o) {
    o.addEventListener('click', function () { selectPack(o.getAttribute('data-pack-opt')); });
  });
  $$('[data-select-pack]').forEach(function (b) {
    b.addEventListener('click', function () { selectPack(b.getAttribute('data-select-pack')); toast(S.PRODUCTS[selected].short + ' selected'); });
  });
  selectPack('pack-2');

  /* ---------- qty stepper ---------- */
  var pdpQty = $('[data-pdp-qty]');
  if (pdpQty) {
    var qd = $('[data-qty-dec]'), qi = $('[data-qty-inc]');
    if (qd) qd.addEventListener('click', function () { pdpQty.value = Math.max(1, (parseInt(pdpQty.value, 10) || 1) - 1); });
    if (qi) qi.addEventListener('click', function () { pdpQty.value = (parseInt(pdpQty.value, 10) || 1) + 1; });
  }

  /* ---------- PDP gallery dots ---------- */
  var track = $('[data-gal]'), dots = $$('[data-gal-dots] i');
  if (track && dots.length) {
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () { track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' }); });
    });
    track.addEventListener('scroll', function () {
      var idx = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      dots.forEach(function (d, i) { d.classList.toggle('is-on', i === idx); });
    }, { passive: true });
  }

  /* ---------- sticky bar ---------- */
  var sticky = $('[data-sticky]');
  if (sticky) {
    var anchor = $('#shop') || $('.j-hero');
    function onScroll() {
      var show = anchor ? window.scrollY > anchor.offsetTop + anchor.offsetHeight * 0.4 : window.scrollY > 600;
      sticky.classList.toggle('is-on', show);
      sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
      document.body.classList.toggle('hv-sticky-on', show);
    }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* ---------- videos: play in view, pause out ---------- */
  var vids = $$('video.d-vid').filter(function (v) { return !v.closest('[data-story]'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.play().catch(function () {}); }
        else { en.target.pause(); }
      });
    }, { threshold: 0.35 });
    vids.forEach(function (v) { io.observe(v); });
  }
  $$('.d-tile__snd').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var tile = btn.closest('.d-tile'), v = tile ? tile.querySelector('video') : null;
      if (!v) return;
      v.muted = !v.muted;
      btn.textContent = v.muted ? '🔇' : '🔊';
      btn.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Turn sound off');
      if (!v.muted) v.play().catch(function () {});
    });
  });

  /* ---------- story slider ---------- */
  $$('[data-story]').forEach(function (story) {
    var slides = $$('.j-slide', story), bars = $$('.j-story__bars > span > i', story);
    var idx = 0, timer = null, DUR = 5000, playing = true;
    function show(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        s.classList.toggle('is-on', i === idx);
        var v = s.querySelector('video');
        if (v) { if (i === idx && playing) v.play().catch(function () {}); else v.pause(); }
      });
      bars.forEach(function (b, i) {
        b.style.transition = 'none'; b.style.width = i < idx ? '100%' : '0';
        if (i === idx && playing) { void b.offsetWidth; b.style.transition = 'width ' + DUR + 'ms linear'; b.style.width = '100%'; }
      });
      $$('[data-go]').forEach(function (b) { b.classList.toggle('is-on', +b.getAttribute('data-go') === idx); });
    }
    function play() { playing = true; clearInterval(timer); show(idx); timer = setInterval(function () { show(idx + 1); }, DUR); }
    function pause() { playing = false; clearInterval(timer); slides.forEach(function (s) { var v = s.querySelector('video'); if (v) v.pause(); }); }
    $$('.j-story__tap', story).forEach(function (t) {
      t.addEventListener('click', function () { show(idx + (t.classList.contains('j-story__tap--l') ? -1 : 1)); if (playing) play(); });
    });
    var pp = $('.j-story__pp', story);
    if (pp) pp.addEventListener('click', function () {
      if (playing) { pause(); pp.textContent = '▶'; pp.setAttribute('aria-label', 'Play'); }
      else { play(); pp.textContent = '❚❚'; pp.setAttribute('aria-label', 'Pause'); }
    });
    $$('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () { show(+b.getAttribute('data-go')); if (playing) play(); story.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        en.forEach(function (e) { if (e.isIntersecting && playing) play(); else if (!e.isIntersecting) { clearInterval(timer); } });
      }, { threshold: 0.4 }).observe(story);
    } else play();
    show(0);
  });

  /* ---------- journey meters ---------- */
  var meters = $$('[data-meter]');
  if (meters.length && 'IntersectionObserver' in window) {
    var mio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.style.width = en.target.getAttribute('data-meter') + '%'; mio.unobserve(en.target); } });
    }, { threshold: 0.4 });
    meters.forEach(function (m) { mio.observe(m); });
  } else meters.forEach(function (m) { m.style.width = m.getAttribute('data-meter') + '%'; });

  /* ---------- rotating quotes (j-mq) ---------- */
  $$('[data-mq]').forEach(function (mq) {
    var items = $$('.j-mq__i', mq); if (items.length < 2) return;
    var i = 0;
    setInterval(function () { items[i].classList.remove('is-on'); i = (i + 1) % items.length; items[i].classList.add('is-on'); }, 4200);
  });

  /* ---------- WhatsApp chat card (j-wac) ---------- */
  $$('[data-wac]').forEach(function (wac) {
    var body = $('[data-wac-body]', wac); if (!body) return;
    var lines = (wac.getAttribute('data-lines') || '').split('|').map(function (s) { return s.trim().split('~'); }).filter(function (x) { return x.length === 2; });
    if (!lines.length) return;
    var i = 0;
    function cycle() {
      var cur = lines[i]; i = (i + 1) % lines.length;
      body.innerHTML = '';
      var q = document.createElement('p'); q.className = 'j-wac__q'; q.textContent = cur[0]; body.appendChild(q);
      setTimeout(function () {
        var a = document.createElement('p'); a.className = 'j-wac__a'; a.textContent = cur[1]; body.appendChild(a);
      }, 900);
    }
    cycle(); setInterval(cycle, 5200);
  });

  /* ---------- results filter ---------- */
  $$('[data-res-filter]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-res-filter');
      $$('[data-res-filter]').forEach(function (b) { b.classList.toggle('is-on', b === btn); });
      $$('.j-res__item').forEach(function (it) {
        it.classList.toggle('zy-hide', f !== 'all' && !it.classList.contains('c-' + f));
      });
    });
  });

  /* ---------- FAQ: one open at a time ---------- */
  $$('.accordion details').forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) $$('.accordion details').forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* ---------- search ---------- */
  var INDEX = [
    { name: 'Zulfaya Botanics Hair Oil 120ml', meta: 'Product · from Rs.999', url: 'products/zulfaya-botanics-hair-oil-120ml/', img: 'assets/img/product-pdp.jpg', kw: 'oil hair product bottle 120ml' },
    { name: '1 bottle pack', meta: 'Rs.999 · free delivery', url: 'shop/', img: 'assets/img/product-pack-1.jpg', kw: 'single one pack price' },
    { name: 'Buy 2 Combo', meta: 'Rs.1,699 · free delivery', url: 'shop/', img: 'assets/img/product-pack-2.jpg', kw: 'combo two 2 bottles pack price' },
    { name: 'Triple Pack', meta: 'Rs.2,499 · free delivery', url: 'shop/', img: 'assets/img/product-pack-3.jpg', kw: 'triple three 3 bottles pack price' },
    { name: 'Ingredients', meta: 'Rosemary, amla, shikakai, almond, hibiscus', url: '#ingredients', img: 'assets/img/scene-ingredients.jpg', kw: 'rosemary amla shikakai almond hibiscus ingredients' },
    { name: 'How to use', meta: 'Scalp massage guide', url: '#how-to-use', img: 'assets/img/scene-ritual.jpg', kw: 'use massage apply champi ritual how' },
    { name: 'Reviews', meta: 'Customer reviews', url: '#reviews', img: 'assets/img/product-pdp.jpg', kw: 'reviews rating customers' },
    { name: 'Track my order', meta: 'Check status with your order number', url: 'track-my-order/', img: 'assets/img/product-pack-1.jpg', kw: 'track order delivery status' },
    { name: 'Contact', meta: 'WhatsApp 0317 4709469', url: 'contact/', img: 'assets/img/product-pdp.jpg', kw: 'contact whatsapp help' }
  ];
  function searchHits(q) {
    q = (q || '').trim().toLowerCase();
    return INDEX.filter(function (i) { return !q || (i.name + ' ' + i.meta + ' ' + i.kw).toLowerCase().indexOf(q) > -1; });
  }
  function hitURL(i) { return i.url.charAt(0) === '#' ? BASE + i.url : BASE + i.url; }
  var searchInput = $('#Search-In-Modal'), predBox = $('#predictive-search-results');
  function renderPred() {
    if (!predBox) return;
    var hits = searchHits(searchInput ? searchInput.value : '');
    predBox.innerHTML = '<ul class="predictive-search__results-list" role="listbox">' + (hits.length ? hits.map(function (i) {
      return '<li role="option"><a href="' + hitURL(i) + '"><img src="' + BASE + i.img + '" alt=""><span><span class="predictive-search__item-heading">' + esc(i.name) + '</span><span class="predictive-search__item-vendor">' + esc(i.meta) + '</span></span></a></li>';
    }).join('') : '<li style="padding:14px">Nothing found. Try "hair oil" or "ingredients".</li>') + '</ul>';
  }
  function closeSearch() {
    var det = $('.header__search details'); if (det) det.open = false;
  }
  if (searchInput) {
    searchInput.addEventListener('input', renderPred);
    var sDet = $('.header__search details');
    if (sDet) sDet.addEventListener('toggle', function () { if (sDet.open) { renderPred(); setTimeout(function () { searchInput.focus(); }, 40); } });
    var sBtn = $('.search__button');
    if (sBtn) sBtn.addEventListener('click', function () { window.location.href = BASE + 'search/?q=' + encodeURIComponent(searchInput.value || ''); });
    searchInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); window.location.href = BASE + 'search/?q=' + encodeURIComponent(searchInput.value || ''); } });
  }
  var searchPageInput = $('[data-search-page-input]');
  if (searchPageInput) {
    var pageResults = $('[data-search-page-results]');
    var runPage = function () {
      var hits = searchHits(searchPageInput.value);
      pageResults.innerHTML = hits.length ? hits.map(function (i) {
        return '<a href="' + hitURL(i) + '"><img src="' + BASE + i.img + '" alt=""><span><b>' + esc(i.name) + '</b><br><small>' + esc(i.meta) + '</small></span></a>';
      }).join('') : '<p>Nothing found. Try "hair oil" or "ingredients".</p>';
    };
    var q0 = new URLSearchParams(window.location.search).get('q');
    if (q0) searchPageInput.value = q0;
    searchPageInput.addEventListener('input', runPage); runPage();
  }

  /* ---------- cart page ---------- */
  function summaryRows(t) {
    return '<div class="zy-sum-row"><span>Subtotal</span><span>' + S.money(t.subtotal) + '</span></div>' +
      '<div class="zy-sum-row"><span>Delivery</span><span class="zy-free-tag">FREE</span></div>' +
      (t.savings ? '<div class="zy-sum-row"><span>You save</span><span>' + S.money(t.savings) + '</span></div>' : '') +
      '<div class="zy-sum-row total"><span>Total (cash on delivery)</span><span>' + S.money(t.total) + '</span></div>';
  }
  function renderCartPage() {
    var wrap = $('[data-cart-page]'); if (!wrap) return;
    var t = S.totals(cart);
    if (!cart.items.length) {
      wrap.innerHTML = '<div class="zy-card" style="text-align:center"><h2>Your cart is empty</h2><p>No pack has been added yet. Choose your pack — delivery is completely free.</p><p style="margin-top:16px"><a class="d-btn d-btn--dark" href="' + BASE + 'shop/">Shop packs</a></p></div>';
      return;
    }
    wrap.innerHTML = '<div class="hv-co"><div>' + cart.items.map(lineHTML).join('') + '</div>' +
      '<aside><div class="hv-card hv-summary"><h2 class="hv-card__h">Order summary</h2>' + summaryRows(t) +
      '<a class="j-btn j-btn--amber" style="display:flex;justify-content:center;margin-top:16px" href="' + BASE + 'checkout/">Checkout — cash on delivery</a>' +
      '<a class="zy-wa-order" target="_blank" rel="noopener" href="' + S.waLink(cart.items, null, t.total) + '">Order on WhatsApp</a>' +
      '<p class="hv-note">Pay in cash when your order arrives. Delivery in 3 to 5 days, completely free.</p></div></aside></div>';
  }

  /* ---------- checkout ---------- */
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
    var items = $('[data-co-items]'); if (!items) return;
    var t = S.totals(cart);
    items.innerHTML = cart.items.length ? cart.items.map(function (l) {
      var p = S.PRODUCTS[l.id];
      return '<div class="zy-sum-row"><span>' + esc(p.short) + ' × ' + l.qty + '</span><span>' + S.money(p.price * l.qty) + '</span></div>';
    }).join('') : '<p class="hv-note">Your cart is empty. <a href="' + BASE + 'shop/">Shop packs</a></p>';
    var set = function (sel, v) { var el = $(sel); if (el) el.textContent = v; };
    set('[data-co-subtotal]', S.money(t.subtotal));
    set('[data-co-save]', S.money(t.savings));
    set('[data-co-total]', S.money(t.total));
    set('[data-co-pay]', S.money(t.total));
    set('[data-co-cod-label]', S.money(t.total));
    updateCheckoutWA();
  }
  var form = $('[data-checkout-form]');
  if (form) {
    var validators = {
      'co-name': function (v) { return v.trim().length >= 3; },
      'co-phone': function (v) { return /^(\+92|0)3\d{9}$/.test(v.replace(/[\s-]/g, '')); },
      'co-address': function (v) { return v.trim().length >= 10; },
      'co-city': function (v) { return v.trim().length >= 2; },
      'co-province': function (v) { return v !== ''; }
    };
    function fieldValid(id) { var f = document.getElementById(id); return f ? validators[id](f.value) : true; }
    Object.keys(validators).forEach(function (id) {
      var f = document.getElementById(id); if (!f) return;
      ['input', 'change'].forEach(function (evt) {
        f.addEventListener(evt, function () {
          var w = f.closest('.hv-field');
          if (w && w.classList.contains('invalid') && fieldValid(id)) w.classList.remove('invalid');
          updateCheckoutWA();
        });
      });
    });
    var notesF = document.getElementById('co-notes');
    if (notesF) notesF.addEventListener('input', updateCheckoutWA);
    updateCheckoutWA();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var alert = $('[data-co-alert]');
      if (!cart.items.length) { toast('Your cart is empty. Please add a pack first.'); return; }
      var ok = true;
      Object.keys(validators).forEach(function (id) {
        var f = document.getElementById(id), w = f.closest('.hv-field'), valid = fieldValid(id);
        if (w) w.classList.toggle('invalid', !valid);
        if (!valid) ok = false;
      });
      if (!ok) {
        if (alert) { alert.hidden = false; alert.textContent = 'Some details are missing or incomplete. Please check the highlighted fields.'; }
        var firstBad = $('.hv-field.invalid input, .hv-field.invalid select');
        if (firstBad) firstBad.focus();
        return;
      }
      if (alert) alert.hidden = true;
      var c = customerFromForm();
      var counter = parseInt(localStorage.getItem(COUNTER_KEY) || '0', 10) || 0;
      var orderId = S.nextOrderId(counter);
      var t = S.totals(cart);
      var order = { id: orderId, date: new Date().toISOString(), items: cart.items.slice(), subtotal: t.subtotal, delivery: 0, total: t.total, status: 'placed', customer: c };
      var orders = loadOrders(); orders.push(order); saveOrders(orders);
      localStorage.setItem(COUNTER_KEY, String(counter + 1));
      cart = S.emptyCart(); persist();
      window.location.href = BASE + 'thank-you/?order=' + encodeURIComponent(orderId);
    });
  }

  /* ---------- thank you ---------- */
  var ty = $('[data-thank-you]');
  if (ty) {
    var id = new URLSearchParams(window.location.search).get('order');
    var orders = loadOrders(), order = orders.filter(function (o) { return o.id === id; })[0] || orders[orders.length - 1];
    if (!order) {
      ty.innerHTML = '<div class="zy-card" style="text-align:center"><h2>Order not found</h2><p>No recent order is saved on this device. If you placed an order, please contact us on WhatsApp.</p><p style="margin-top:16px"><a class="zy-wa-order" target="_blank" rel="noopener" href="https://wa.me/' + S.WHATSAPP + '">Message on WhatsApp</a></p></div>';
    } else {
      var wa = S.waLink(order.items, order.customer, order.total, order.id);
      ty.innerHTML = '<div class="zy-card"><p class="j-eye">✓ Order received</p>' +
        '<h2 style="font-family:var(--font-heading-family);font-size:30px;margin:6px 0">Thank you, ' + esc(order.customer.name.split(' ')[0]) + '</h2>' +
        '<p>Your order has been saved. To confirm, send it with the WhatsApp button below and we will get back to you soon. Pay in cash when your order arrives.</p>' +
        '<p style="margin-top:18px">Order number</p><p class="zy-order-num">' + esc(order.id) + '</p>' +
        '<div style="margin-top:16px">' + order.items.map(function (l) { var p = S.PRODUCTS[l.id]; return '<div class="zy-sum-row"><span>' + esc(p.short) + ' × ' + l.qty + '</span><span>' + S.money(p.price * l.qty) + '</span></div>'; }).join('') +
        '<div class="zy-sum-row"><span>Delivery</span><span class="zy-free-tag">FREE</span></div>' +
        '<div class="zy-sum-row total"><span>Total (cash on delivery)</span><span>' + S.money(order.total) + '</span></div></div>' +
        '<p style="margin-top:14px;font-size:14px;opacity:.8">Delivery address: ' + esc(order.customer.address) + ', ' + esc(order.customer.city) + ', ' + esc(order.customer.province) + ' · ' + esc(order.customer.phone) + '</p>' +
        '<a class="zy-wa-order" target="_blank" rel="noopener" href="' + wa + '">Confirm your order on WhatsApp</a>' +
        '<a class="d-btn d-btn--full" style="margin-top:10px" href="' + BASE + 'track-my-order/?order=' + encodeURIComponent(order.id) + '">Track your order</a></div>';
    }
  }

  /* ---------- track ---------- */
  var trackForm = $('[data-track-form]');
  if (trackForm) {
    var result = $('[data-track-result]');
    function showTrack(idv) {
      idv = (idv || '').trim().toUpperCase();
      var orders = loadOrders(), order = orders.filter(function (o) { return o.id === idv; })[0];
      if (!order) {
        result.innerHTML = '<div class="zy-card" style="text-align:center"><h2>Order not found</h2><p>Please check your order number again, e.g. ZY-1001. Tracking only shows orders placed on this device. For any other order, please ask us on WhatsApp.</p><a class="zy-wa-order" target="_blank" rel="noopener" href="https://wa.me/' + S.WHATSAPP + '?text=' + encodeURIComponent('Hello! I would like an update on my order ' + idv + '.') + '">Ask on WhatsApp</a></div>';
        return;
      }
      var d = new Date(order.date);
      var dateStr = d.toLocaleDateString('en-PK', { day: 'numeric', month: 'long', year: 'numeric' });
      result.innerHTML = '<div class="zy-card"><p>Order number</p><p class="zy-order-num">' + esc(order.id) + '</p>' +
        '<p style="opacity:.85">' + order.items.map(function (l) { return esc(S.PRODUCTS[l.id].short) + ' × ' + l.qty; }).join(', ') + ' · Total ' + S.money(order.total) + ' (cash on delivery)</p>' +
        '<div class="zy-tl">' +
        '<div class="zy-tl__step done"><span class="zy-tl__dot">✓</span><div><h3 style="margin:0">Order placed</h3><p style="margin:4px 0 0;opacity:.8">' + dateStr + ' — order received</p></div></div>' +
        '<div class="zy-tl__step"><span class="zy-tl__dot"></span><div><h3 style="margin:0">WhatsApp confirmation</h3><p style="margin:4px 0 0;opacity:.8">We will confirm on WhatsApp. You can also message us if you need it sooner.</p></div></div>' +
        '<div class="zy-tl__step"><span class="zy-tl__dot"></span><div><h3 style="margin:0">Shipped</h3><p style="margin:4px 0 0;opacity:.8">Your order will be handed to the courier.</p></div></div>' +
        '<div class="zy-tl__step"><span class="zy-tl__dot"></span><div><h3 style="margin:0">Delivered</h3><p style="margin:4px 0 0;opacity:.8">Pay in cash when your order arrives. Delivery usually takes 3 to 5 days.</p></div></div></div>' +
        '<a class="zy-wa-order" target="_blank" rel="noopener" href="https://wa.me/' + S.WHATSAPP + '?text=' + encodeURIComponent('Hello! I would like an update on my order ' + order.id + '.') + '">Ask for an update on WhatsApp</a></div>';
    }
    trackForm.addEventListener('submit', function (e) { e.preventDefault(); showTrack(document.getElementById('track-id').value); });
    var q = new URLSearchParams(window.location.search).get('order');
    if (q) { document.getElementById('track-id').value = q; showTrack(q); }
  }

  /* ---------- contact form -> WhatsApp ---------- */
  var contactForm = $('[data-contact-form]');
  if (contactForm) contactForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = document.getElementById('ct-name').value.trim(), m = document.getElementById('ct-msg').value.trim();
    if (n.length < 3 || m.length < 5) { toast('Please enter your name and message.'); return; }
    window.open('https://wa.me/' + S.WHATSAPP + '?text=' + encodeURIComponent('Hello! My name is ' + n + '. ' + m), '_blank');
  });

  /* ---------- review popup (original hv-pop pattern, real reviews) ---------- */
  (function () {
    if (/\/(checkout|cart|thank-you)\//.test(window.location.pathname)) return;
    var reviews = [
      ['Light, with a natural scent — it fits easily into my routine', 'Zoya · Zulfaya Botanics Hair Oil', 'assets/img/product-pack-1.jpg'],
      ['My hair became so silky and soft with it', 'WhatsApp customer · Zulfaya Botanics Hair Oil', 'assets/img/product-pack-2.jpg'],
      ['Packaging was very good. Overall, I am satisfied', 'Hamza Malik · Zulfaya Botanics Hair Oil', 'assets/img/product-pack-3.jpg']
    ];
    var el = document.createElement('div'); el.className = 'hv-pop'; el.setAttribute('role', 'status');
    el.innerHTML = '<img src="' + BASE + reviews[0][2] + '" alt="">' +
      '<div><span class="hv-pop__stars">★★★★★</span><p></p><small></small></div>' +
      '<button type="button" aria-label="Dismiss">×</button>';
    document.body.appendChild(el);
    var i = 0, stopped = false;
    el.querySelector('button').addEventListener('click', function () { stopped = true; el.classList.remove('is-on'); });
    function cycle() {
      if (stopped) return;
      el.querySelector('p').textContent = reviews[i][0];
      el.querySelector('small').textContent = reviews[i][1];
      el.querySelector('img').src = BASE + reviews[i][2];
      el.classList.add('is-on');
      setTimeout(function () { el.classList.remove('is-on'); i = (i + 1) % reviews.length; setTimeout(cycle, 9000); }, 6000);
    }
    setTimeout(cycle, 5000);
  })();

  renderCart();
})();
