/* Zulfaya Botanics store logic — pure, testable in Node and the browser. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ZYStore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var WHATSAPP = '923174709469';
  var PRODUCTS = {
    'pack-1': { id: 'pack-1', name: 'Zulfaya Botanics Hair Oil 120ml — 1 bottle', short: '1 bottle', bottles: 1, price: 999, was: 1300, img: 'assets/img/product-pack-1.jpg', alt: 'One bottle of Zulfaya Botanics Hair Oil 120ml with gold cap and maroon label' },
    'pack-2': { id: 'pack-2', name: 'Zulfaya Botanics Hair Oil 120ml — Buy 2 Combo', short: 'Buy 2 Combo', bottles: 2, price: 1699, was: 2200, img: 'assets/img/product-pack-2.jpg', alt: 'Two bottles of Zulfaya Botanics Hair Oil 120ml — Buy 2 Combo' },
    'pack-3': { id: 'pack-3', name: 'Zulfaya Botanics Hair Oil 120ml — Triple Pack', short: 'Triple Pack', bottles: 3, price: 2499, was: 3200, img: 'assets/img/product-pack-3.jpg', alt: 'Three bottles of Zulfaya Botanics Hair Oil 120ml — Triple Pack' }
  };
  var DELIVERY = 0; // free on every pack

  function money(n) { return 'Rs.' + Number(n).toLocaleString('en-US'); }
  function emptyCart() { return { items: [] }; }
  function findLine(cart, id) { for (var i = 0; i < cart.items.length; i++) if (cart.items[i].id === id) return cart.items[i]; return null; }
  function addToCart(cart, id, qty) {
    if (!PRODUCTS[id]) throw new Error('Unknown pack: ' + id);
    qty = Math.max(1, parseInt(qty, 10) || 1);
    var line = findLine(cart, id);
    if (line) line.qty += qty; else cart.items.push({ id: id, qty: qty });
    return cart;
  }
  function setQty(cart, id, qty) {
    qty = parseInt(qty, 10) || 0;
    if (qty <= 0) return removeFromCart(cart, id);
    var line = findLine(cart, id); if (line) line.qty = qty;
    return cart;
  }
  function removeFromCart(cart, id) { cart.items = cart.items.filter(function (l) { return l.id !== id; }); return cart; }
  function totals(cart) {
    var subtotal = 0, count = 0, savings = 0;
    cart.items.forEach(function (l) {
      var p = PRODUCTS[l.id]; if (!p) return;
      subtotal += p.price * l.qty; count += l.qty; savings += (p.was - p.price) * l.qty;
    });
    return { subtotal: subtotal, delivery: DELIVERY, total: subtotal + DELIVERY, count: count, savings: savings };
  }
  function orderText(lines, customer, total, orderId) {
    var parts = ['Hello! I want to order Zulfaya Botanics Hair Oil 120ml.'];
    if (orderId) parts.push('Order number: ' + orderId);
    lines.forEach(function (l) {
      var p = PRODUCTS[l.id];
      parts.push('Pack: ' + p.short + ' (' + p.bottles + (p.bottles > 1 ? ' bottles' : ' bottle') + ') x ' + l.qty + ' — ' + money(p.price * l.qty));
    });
    if (customer) {
      if (customer.name) parts.push('Name: ' + customer.name);
      if (customer.phone) parts.push('Phone: ' + customer.phone);
      if (customer.address) parts.push('Address: ' + customer.address + (customer.city ? ', ' + customer.city : '') + (customer.province ? ', ' + customer.province : ''));
    }
    if (customer && customer.notes) parts.push('Notes: ' + customer.notes);
    parts.push('Total: ' + money(total) + ' (Cash on Delivery, free delivery)');
    return parts.join('\n');
  }
  function waLink(lines, customer, total, orderId) {
    return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(orderText(lines, customer, total, orderId));
  }
  function nextOrderId(counter) { return 'ZY-' + (1001 + counter); }
  return { WHATSAPP: WHATSAPP, PRODUCTS: PRODUCTS, DELIVERY: DELIVERY, money: money, emptyCart: emptyCart, addToCart: addToCart, setQty: setQty, removeFromCart: removeFromCart, totals: totals, orderText: orderText, waLink: waLink, nextOrderId: nextOrderId };
});
