/* Halalveda static clone - custom interactions (no Shopify/app code) */
(function(){
"use strict";
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
/* page prefix to site root, set by inline data attr on <html> */
var ROOT=document.documentElement.getAttribute('data-root')||'./';
function money(n){return 'Rs.'+Number(n).toLocaleString('en-US')}

/* ---------- catalogue (prices as captured) ---------- */
var PRODUCTS={
 '46059016454356':{name:'Halal Veda Hair Oil · 1 bottle (125 ml)',label:'Halalveda Hair Oil',price:1499,img:'halalveda_new_pointers_hero_240x240.png',url:'products/halal-veda-oil/'},
 '50525940515028':{name:'Halal Veda Hair Oil · 2 bottles bundle',label:'Halalveda Hair Oil',price:2297,img:'halalveda_2_oil_bbundle_240x240.png',url:'products/halal-veda-oil-2-bottles-bundle/'},
 '50525923475668':{name:'Halal Veda Oil + Shampoo bundle',label:'Oil + Shampoo combo',price:2599,img:'halalveda_shampoo_hero_image_5151791c-8522-4c8d-b841-d82323c6888d_240x240.png',url:'products/halal-veda-oil-shampoo-bundle/'},
 '46306569846996':{name:'Halal Veda Nourishing Shampoo · 250 ml',label:'Shampoo only',price:1499,img:'halalveda_shampoo_hero_image_5151791c-8522-4c8d-b841-d82323c6888d_240x240.png',url:'products/halal-veda-nourishing-shampoo/'}
};
var BY_URL={
 'halal-veda-oil':{name:'Halal Veda Oil · 125 ml',price:1499,img:'halalveda_new_pointers_hero_240x240.png',url:'products/halal-veda-oil/'},
 'halal-veda-nourishing-shampoo':{name:'Halal Veda Nourishing Shampoo · 250 ml',price:1499,img:'halalveda_shampoo_hero_image_5151791c-8522-4c8d-b841-d82323c6888d_240x240.png',url:'products/halal-veda-nourishing-shampoo/'},
 'halal-veda-oil-2-bottles-bundle':{name:'Halal Veda Oil (2-Bottles Bundle)',price:2297,img:'halalveda_2_oil_bbundle_240x240.png',url:'products/halal-veda-oil-2-bottles-bundle/'},
 'halal-veda-oil-3-bottles-bundle':{name:'Halal Veda Oil (3-Bottles Bundle)',price:3298,img:'halalveda_2_oil_bbundle_240x240.png',url:'products/halal-veda-oil-3-bottles-bundle/'},
 'halal-veda-oil-5-bottle-bundle':{name:'Halal Veda Oil (5-Bottles Bundle)',price:5099,img:'halalveda_2_oil_bbundle_240x240.png',url:'products/halal-veda-oil-5-bottle-bundle/'},
 'halal-veda-oil-shampoo-bundle':{name:'Halal Veda Oil + Shampoo Bundle',price:2599,img:'halalveda_shampoo_hero_image_5151791c-8522-4c8d-b841-d82323c6888d_240x240.png',url:'products/halal-veda-oil-shampoo-bundle/'}
};
function pageProduct(){
  var m=location.pathname.match(/products\/([^\/]+)/);
  return m&&BY_URL[m[1]]?Object.assign({id:m[1]},BY_URL[m[1]]):null;
}

/* ---------- cart (localStorage) ---------- */
function cart(){try{return JSON.parse(localStorage.getItem('hv-cart')||'[]')}catch(e){return[]}}
function saveCart(c){try{localStorage.setItem('hv-cart',JSON.stringify(c))}catch(e){} renderCart();}
function addToCart(item,qty){
  qty=qty||1; var c=cart(),found=null;
  c.forEach(function(i){if(i.id===item.id)found=i});
  if(found)found.qty+=qty; else c.push({id:item.id,name:item.name,price:item.price,img:item.img,url:item.url,qty:qty});
  saveCart(c); openDrawer();
}
function cartCount(){return cart().reduce(function(a,i){return a+i.qty},0)}
function cartTotal(){return cart().reduce(function(a,i){return a+i.qty*i.price},0)}

function renderCart(){
  var c=cart(),n=cartCount();
  $$('.cart-count-bubble').forEach(function(b){
    b.classList.toggle('hv-hide',n===0);
    var s=b.querySelector('span[aria-hidden="true"]')||b.querySelector('span');
    if(s)s.textContent=n;
  });
  var drawer=$('cart-drawer')||$('.drawer');
  if(drawer){
    drawer.classList.toggle('is-empty',n===0);
    var inner=$('.drawer__inner',drawer);
    var custom=$('#hv-cart-items',drawer);
    if(n>0&&inner){
      if(!custom){custom=document.createElement('div');custom.id='hv-cart-items';custom.className='hv-cart-items';
        var foot=$('.drawer__footer',drawer); inner.insertBefore(custom,foot||null);}
      custom.innerHTML=c.map(function(i,idx){
        return '<div class="hv-ci"><img src="'+ROOT+'assets/media/'+i.img+'" alt="">'+
        '<div class="hv-ci__m"><a href="'+ROOT+i.url+'">'+i.name+'</a><span>'+money(i.price)+'</span>'+
        '<span class="hv-ci__q"><button type="button" data-hv-dec="'+idx+'" aria-label="Decrease quantity">−</button><b>'+i.qty+'</b>'+
        '<button type="button" data-hv-inc="'+idx+'" aria-label="Increase quantity">+</button></span></div>'+
        '<b>'+money(i.price*i.qty)+'</b></div>'}).join('')+
        '<div class="hv-ci__total"><span>Subtotal</span><b>'+money(cartTotal())+'</b></div>'+
        '<p class="hv-ci__note">Cash on delivery · Free delivery on 2+ bottles</p>';
    } else if(custom){custom.remove();}
    $$('.cart__checkout-button',drawer).forEach(function(b){b.disabled=n===0});
  }
  var pageBox=$('#hv-cart-page');
  if(pageBox){
    if(n===0){pageBox.innerHTML='<h2>Your cart is empty</h2><a class="button" href="'+ROOT+'collections/all/">Continue shopping</a>';}
    else pageBox.innerHTML=c.map(function(i,idx){
      return '<div class="hv-ci hv-ci--page"><img src="'+ROOT+'assets/media/'+i.img+'" alt="">'+
      '<div class="hv-ci__m"><a href="'+ROOT+i.url+'">'+i.name+'</a><span>'+money(i.price)+'</span>'+
      '<span class="hv-ci__q"><button type="button" data-hv-dec="'+idx+'">−</button><b>'+i.qty+'</b>'+
      '<button type="button" data-hv-inc="'+idx+'">+</button></span></div><b>'+money(i.price*i.qty)+'</b></div>'}).join('')+
      '<div class="hv-ci__total"><span>Subtotal</span><b>'+money(cartTotal())+'</b></div>'+
      '<p class="hv-ci__note">Cash on delivery all over Pakistan · Delivered in 3–5 working days</p>'+
      '<button type="button" class="button hv-checkout">Check out · Cash on delivery</button>';
  }
}
document.addEventListener('click',function(e){
  var inc=e.target.closest('[data-hv-inc]'),dec=e.target.closest('[data-hv-dec]');
  if(inc||dec){var c=cart(),idx=+(inc||dec).getAttribute(inc?'data-hv-inc':'data-hv-dec');
    if(c[idx]){c[idx].qty+=inc?1:-1; if(c[idx].qty<1)c.splice(idx,1); saveCart(c);} return;}
  if(e.target.closest('.hv-checkout')||e.target.closest('.cart__checkout-button')){
    var c=cart(); if(!c.length)return;
    var lines=c.map(function(i){return i.qty+' × '+i.name+' — '+money(i.price*i.qty)});
    var msg='Hi Halalveda, I want to order (Cash on delivery):\n'+lines.join('\n')+'\nTotal: '+money(cartTotal());
    window.open('https://wa.me/923335361729?text='+encodeURIComponent(msg),'_blank');
  }
});
function openDrawer(){
  var d=$('cart-drawer'); if(!d)return;
  d.classList.add('active','animate'); document.body.classList.add('overflow-hidden');
  var det=$('#CartDrawer',d); if(det)det.classList.add('active');
}
function closeDrawer(){
  var d=$('cart-drawer'); if(!d)return;
  d.classList.remove('active','animate'); document.body.classList.remove('overflow-hidden');
}
document.addEventListener('click',function(e){
  if(e.target.closest('#cart-icon-bubble')||e.target.closest('a[href$="cart/"]')&&e.target.closest('.header')){
    /* header cart icon opens drawer like original; plain cart links elsewhere navigate */
    if(e.target.closest('#cart-icon-bubble')){e.preventDefault();openDrawer();}
  }
  if(e.target.closest('.drawer__close')||e.target.id==='CartDrawer-Overlay')closeDrawer();
});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeDrawer()});

/* ---------- add-to-cart buttons / pack selector ---------- */
function formItem(form){
  var radio=$('input[type="radio"]:checked',form);
  if(radio&&PRODUCTS[radio.value])return Object.assign({id:radio.value},PRODUCTS[radio.value]);
  var hidden=$('input[name="id"]',form);
  if(hidden&&PRODUCTS[hidden.value])return Object.assign({id:hidden.value},PRODUCTS[hidden.value]);
  var pp=pageProduct(); if(pp)return pp;
  return Object.assign({id:'46059016454356'},PRODUCTS['46059016454356']);
}
document.addEventListener('click',function(e){
  var btn=e.target.closest('button');
  if(!btn)return;
  var t=(btn.textContent||'').replace(/\s+/g,' ').trim();
  var form=btn.closest('.hv-form');
  if(/^(Add to cart|Order now)/.test(t)&&form){
    e.preventDefault();
    var q=$('input[name="quantity"]',form);
    addToCart(formItem(form),q?Math.max(1,parseInt(q.value,10)||1):1);
  } else if(/^Add to cart/.test(t)&&btn.closest('.card-wrapper,.card')){
    e.preventDefault();
    var link=$('a[href*="products/"]',btn.closest('.card-wrapper,.card'));
    var m=link&&link.getAttribute('href').match(/products\/([^\/]+)/);
    if(m&&BY_URL[m[1]])addToCart(Object.assign({id:m[1]},BY_URL[m[1]]),1);
  }
});
/* pack radios update sticky bars (text AND the sticky form's hidden id,
   so sticky "Order now" adds the selected pack, not the default) */
function syncPack(r){
  var p=PRODUCTS[r.value]; if(!p)return;
  $$('.hz-sticky__info').forEach(function(el){
    el.innerHTML='<strong>'+p.label+'</strong>'+money(p.price)+' · Cash on delivery';});
  $$('.hz-sticky input[name="id"]').forEach(function(i){i.value=r.value});
  /* PDP sticky + price row: exact original sync from the radio's data-* */
  var d=r.dataset||{};
  if(d.title){
    var set=function(sel,txt){var el=$(sel); if(el)el.textContent=txt};
    set('[data-s-title]',d.title);
    set('[data-s-total]',d.total+' · '+d.del);
    set('[data-p-price]',d.price);
    set('[data-p-cmp]',d.cmp);
    set('[data-p-off]',d.off+'% off');
    set('[data-p-total]',d.total);
    set('[data-p-del]','('+d.del+')');
    set('[data-atc]','Add to cart · '+d.total);
  }
}
$$('input[type="radio"][name="id"]').forEach(function(r){
  r.addEventListener('change',function(){syncPack(r)});
});
/* populate the PDP sticky bar on load (it ships blank, as on the original,
   whose inline script filled it from the checked pack / page product) */
(function(){
  if(!$('.j-sticky'))return;
  var checked=$('input[type="radio"][name="id"]:checked');
  if(checked&&PRODUCTS[checked.value]){syncPack(checked);return;}
  var m=location.pathname.match(/products\/([^\/]+)/),slug=m?m[1]:'';
  var title=slug==='halal-veda-nourishing-shampoo'
    ?'Halal Veda Gentle & Nourishing Shampoo':'Halal Veda Oil';
  var t=$('[data-s-title]'),tot=$('[data-s-total]');
  if(t)t.textContent=title;
  if(tot)tot.textContent='Cash on delivery · 30-day money-back';
})();
/* PDP sticky "Add to cart" triggers the buy-box button (original behaviour) */
document.addEventListener('click',function(e){
  if(e.target.closest('[data-sticky-add]')){
    var btn=$('[data-atc]');
    if(btn){btn.click();}
    else{var pp=pageProduct(); if(pp)addToCart(pp,1);}
    return;
  }
  /* bundle PDP sticky "Order now": add that bundle, open the cart drawer */
  if(e.target.closest('[data-hz-scroll]')){
    e.preventDefault();
    var bp=pageProduct();
    if(bp)addToCart(bp,1);
    else{var buy=$('#shop')||$('.j-pdp')||$('main');
      if(buy)buy.scrollIntoView({behavior:'smooth',block:'center'});}
  }
});
/* deal= param preselect (shampoo combo link) */
if(/[?&]deal=/.test(location.search)){
  var combo=$('.d-buy__form input[value="50525923475668"]');
  if(combo){combo.checked=true;combo.dispatchEvent(new Event('change'));}
}

/* ---------- announcement rotation (mobile) ---------- */
var tops=$$('.j-top__i');
if(tops.length>1){var ti=0;setInterval(function(){
  tops[ti].classList.remove('is-on'); ti=(ti+1)%tops.length; tops[ti].classList.add('is-on');
},3500);}

/* ---------- sticky buy bar ---------- */
var sticky=$('.hz-sticky')||$('.j-sticky');
if(sticky){
  var buy=$('#shop')||$('.j-pdp')||$('main');
  var onScroll=function(){
    var past=buy?window.scrollY>buy.offsetTop+buy.offsetHeight*0.4:window.scrollY>700;
    sticky.classList.toggle('is-on',past);
    document.body.classList.toggle('hv-sticky-on',past);
  };
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
}

/* ---------- DM / results show more ---------- */
document.addEventListener('click',function(e){
  var more=e.target.closest('.j-dms__more,.j-res__more');
  if(more){var sec=more.closest('.j-dms')||more.closest('section')||more.parentElement;
    if(sec)sec.classList.add('is-all'); more.remove();}
});

/* ---------- how-to story ---------- */
$$('[data-story]').forEach(function(story){
  var slides=$$('.j-slide',story), bars=$$('.j-story__bars > span > i',story);
  var list=story.closest('.j-how')?$$('.j-how__list button',story.closest('.j-how')):[];
  var idx=0,timer=null,paused=false,DUR=5000;
  function show(i){
    idx=(i+slides.length)%slides.length;
    slides.forEach(function(s,j){
      s.classList.toggle('is-on',j===idx);
      var v=$('video',s);
      if(v){if(j===idx){v.muted=true;var p=v.play();if(p)p.catch(function(){})}else v.pause();}
    });
    bars.forEach(function(b,j){b.style.width=j<idx?'100%':(j===idx?'':'0%');
      b.style.transition='none'; if(j===idx){void b.offsetWidth;
        b.style.transition='width '+DUR+'ms linear'; b.style.width=paused?'0%':'100%';}});
    list.forEach(function(b,j){b.classList.toggle('is-on',j===idx);b.setAttribute('aria-current',j===idx?'step':'false')});
  }
  function play(){clearInterval(timer); if(!paused)timer=setInterval(function(){show(idx+1)},DUR);}
  list.forEach(function(b){b.addEventListener('click',function(){show(+b.getAttribute('data-go')||0);play();})});
  var pp=$('.j-story__pp',story);
  if(pp)pp.addEventListener('click',function(){paused=!paused;pp.textContent=paused?'▶':'❚❚';
    pp.setAttribute('aria-label',paused?'Play':'Pause'); show(idx); play();});
  $$('.j-story__tap',story).forEach(function(t){
    t.addEventListener('click',function(){show(idx+(t.classList.contains('j-story__tap--l')?-1:1));play();});});
  story.addEventListener('keydown',function(e){
    if(e.key==='ArrowRight'){show(idx+1);play();} if(e.key==='ArrowLeft'){show(idx-1);play();}});
  /* start when visible */
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){es.forEach(function(x){
      if(x.isIntersecting){show(idx);play();}else clearInterval(timer);})},{threshold:.25}).observe(story);
  } else {show(0);play();}
});

/* ---------- videos: autoplay muted in view, tap for sound ---------- */
function tileOf(v){return v.closest('.d-tile')||v.parentNode}
function sndBtn(v,on){var b=tileOf(v).querySelector('.d-tile__snd');
  if(b){b.textContent=on?'🔊':'🔇';b.setAttribute('aria-label',on?'Turn sound off':'Turn sound on');}}
function startWithSound(v){
  $$('.d-tile video').forEach(function(o){if(o!==v){o.muted=true;sndBtn(o,false);if(o.hasAttribute('data-tap')&&!o.paused)o.pause();}});
  v.muted=false; v.preload='auto';
  var p=v.play(); if(p)p.catch(function(){v.muted=true;v.play().catch(function(){});});
  sndBtn(v,!v.muted);
}
document.addEventListener('click',function(e){
  var pb=e.target.closest('.d-play');
  if(pb){var v=tileOf(pb).querySelector('video[data-tap]'); if(v)startWithSound(v); return;}
  var sb=e.target.closest('.d-tile__snd');
  if(sb){var v2=tileOf(sb).querySelector('video'); if(v2)startWithSound(v2); return;}
  var vv=e.target.closest('video[data-tap]');
  if(vv){if(vv.paused)startWithSound(vv); else vv.pause();}
  var voice=e.target.closest('[data-voice]');
  if(voice){var hv=$('video',voice.closest('.j-dm')||document);
    if(hv){hv.muted=false;hv.preload='auto';hv.play().catch(function(){});}}
});
if('IntersectionObserver' in window){
  var vio=new IntersectionObserver(function(es){es.forEach(function(x){
    var v=x.target;
    if(x.isIntersecting){if(v.classList.contains('d-vid')&&!v.closest('[data-story]')){
      v.muted=true; var p=v.play(); if(p)p.catch(function(){});}}
    else if(!v.paused)v.pause();
  })},{threshold:.2});
  $$('video.d-vid').forEach(function(v){vio.observe(v)});
}

/* ---------- FAQ accordion: one open at a time ---------- */
$$('.accordion details').forEach(function(d){
  d.addEventListener('toggle',function(){
    if(d.open)$$('.accordion details').forEach(function(o){if(o!==d)o.open=false});
  });
});

/* ---------- mobile menu / search (details-based in original) ---------- */
document.addEventListener('click',function(e){
  var a=e.target.closest('.menu-drawer a');
  if(a){var det=a.closest('details'); if(det)det.open=false;}
});

/* ---------- quantity steppers (bundle PDPs) ---------- */
document.addEventListener('click',function(e){
  var b=e.target.closest('button[name="plus"],button[name="minus"]');
  if(!b)return;
  var wrap=b.closest('.quantity')||b.parentElement;
  var input=wrap?$('input[name="quantity"]',wrap):null;
  if(input){var v=parseInt(input.value,10)||1;
    input.value=Math.max(1,v+(b.name==='plus'?1:-1));}
});

/* ---------- gallery thumbnails (Dawn PDPs) ---------- */
document.addEventListener('click',function(e){
  var t=e.target.closest('.thumbnail-list__item button,.product__media-toggle');
  if(!t)return;
  var item=t.closest('li'); var list=t.closest('ul');
  if(item&&list){var idx=Array.prototype.indexOf.call(list.children,item);
    var main=$('.product__media-list');
    if(main&&main.children[idx])main.children[idx].scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});}
});

/* ---------- search ---------- */
$$('.search-modal__form,.search__form').forEach(function(f){
  f.addEventListener('click',function(e){
    var btn=e.target.closest('button');
    if(btn&&(btn.type==='submit'||btn.classList.contains('search__button'))){
      e.preventDefault();
      var q=($('input[name="q"]',f)||{}).value||'';
      location.href=ROOT+'search/'+(q?'?q='+encodeURIComponent(q):'');
    }});
});
var searchBox=$('#hv-search-results');
if(searchBox){
  var q=(new URLSearchParams(location.search).get('q')||'').toLowerCase();
  var hits=Object.keys(BY_URL).map(function(k){return BY_URL[k]}).filter(function(p){
    return !q||p.name.toLowerCase().indexOf(q)>-1||'hair oil shampoo bundle'.indexOf(q)>-1;});
  var input=$('#hv-search-input'); if(input&&q)input.value=q;
  searchBox.innerHTML=hits.length?hits.map(function(p){
    return '<div class="hv-ci hv-ci--page"><img src="'+ROOT+'assets/media/'+p.img+'" alt="">'+
    '<div class="hv-ci__m"><a href="'+ROOT+p.url+'">'+p.name+'</a><span>'+money(p.price)+'</span></div></div>'}).join('')
    :'<p>No results found for “'+q+'”. Check the spelling or use fewer words.</p>';
}

/* ---------- track order / contact forms ---------- */
document.addEventListener('click',function(e){
  var b=e.target.closest('button'); if(!b)return;
  var t=(b.textContent||'').trim();
  if(t==='Track Your Order'){
    e.preventDefault();
    var form=b.closest('.hv-form')||document;
    var vals=$$('input',form).map(function(i){return i.value}).filter(Boolean);
    var out=$('#hv-track-out');
    if(!out){out=document.createElement('p');out.id='hv-track-out';out.className='hv-form-out';
      b.parentNode.appendChild(out);}
    out.textContent=vals.length?'For live tracking of order '+vals[0]+', message us on WhatsApp 0333 5361729 with your order number.'
      :'Please enter your order number and email or phone.';
  }
  if(/^(Send Message|Send)$/.test(t)){
    e.preventDefault();
    window.open('https://wa.me/923335361729?text='+encodeURIComponent('Hi Halalveda, I have a question'),'_blank');
  }
});

/* ---------- collection sort (price) ---------- */
var sortSel=$('select[name="sort_by"],#SortBy');
if(sortSel)sortSel.addEventListener('change',function(){
  var grid=$('#product-grid,.product-grid'); if(!grid)return;
  var items=$$(':scope > li',grid);
  function price(li){var m=(li.textContent.match(/Rs\.?\s*([\d,]+)/)||[])[1];
    return m?parseInt(m.replace(/,/g,''),10):0;}
  if(/price-ascending/.test(sortSel.value))items.sort(function(a,b){return price(a)-price(b)});
  else if(/price-descending/.test(sortSel.value))items.sort(function(a,b){return price(b)-price(a)});
  else if(/title-ascending/.test(sortSel.value))items.sort(function(a,b){return a.textContent.localeCompare(b.textContent)});
  else return;
  items.forEach(function(li){grid.appendChild(li)});
});

/* ---------- review popup cards ---------- */
(function(){
  /* exact review-popup cards from the original capture (body, reviewer · product, product image) */
  var reviews=[
    ['Best hair oil 100 💯 Results','Anonymous · Halal Veda Oil','halalveda_new_pointers_hero_240x240.png'],
    ['Best oil ever I have been used .. ma NY 1 week ma difference dekha hai or still abi bi use kr rhi hon','Manahil Malik · Halal Veda Oil (2-Bottles Bundle)','halalveda_2_oil_bbundle_240x240.png'],
    ['Excellent product especially the shampoo ❤️ 10/10 from my side 😍❤️','Muniba Khan · Halal Veda Gentle & Nourishing Shampoo','halalveda_shampoo_hero_image_5151791c-8522-4c8d-b841-d82323c6888d_240x240.png'],
    ['It\'s a very good oil. I always recommended it . I  like it 😊','Samara Faisal · Halal Veda Gentle & Nourishing Shampoo','halalveda_shampoo_hero_image_5151791c-8522-4c8d-b841-d82323c6888d_240x240.png'],
    ['I’ve been using Halal Hair Oil for a little over a week, and I’m really happy with the results so far. My hair feels softer, looks shinier, and I’ve noticed less hair fall. I’m genuinely loving this oil and would definitely recommend it. Looking forward to seeing even better results with continued use. ❤️','Ismaeel Khan · Halal Veda Oil','halalveda_new_pointers_hero_240x240.png']];
  var el=document.createElement('div'); el.className='hv-pop'; el.setAttribute('role','status');
  el.innerHTML='<img src="'+ROOT+'assets/media/halalveda_new_pointers_hero_240x240.png" alt="">'+
    '<div><span class="hv-pop__stars">★★★★★</span><p></p><small></small></div>'+
    '<button type="button" aria-label="Dismiss">×</button>';
  document.body.appendChild(el);
  var i=0,stopped=false;
  el.querySelector('button').addEventListener('click',function(){stopped=true;el.classList.remove('is-on');});
  function cycle(){
    if(stopped)return;
    el.querySelector('p').textContent=reviews[i][0];
    el.querySelector('small').textContent=reviews[i][1];
    el.querySelector('img').src=ROOT+'assets/media/'+reviews[i][2];
    el.classList.add('is-on');
    setTimeout(function(){el.classList.remove('is-on'); i=(i+1)%reviews.length;
      setTimeout(cycle,9000);},6000);
  }
  setTimeout(cycle,5000);
})();

renderCart();
})();
