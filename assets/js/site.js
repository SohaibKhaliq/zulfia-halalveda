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
    $$('.totals__total-value',drawer).forEach(function(el){el.textContent=money(cartTotal())+' PKR'});
  }
  /* cart page: Dawn empty-state (.cart__warnings) shows only when empty;
     toggling is-empty on <cart-items> drives it via component-cart.css */
  var cartItemsEl=$('cart-items');
  if(cartItemsEl){
    cartItemsEl.classList.toggle('is-empty',n===0);
    /* the captured .cart__contents table is empty (items render in
       #hv-cart-page below), so keep it hidden instead of showing a blank block */
    var contents=$('.cart__contents',cartItemsEl);
    if(contents)contents.style.display='none';
  }
  var pageBox=$('#hv-cart-page');
  if(pageBox){
    if(n===0){pageBox.innerHTML=$('.cart__warnings')?'':'<h2>Your cart is empty</h2><a class="button" href="'+ROOT+'collections/all/">Continue shopping</a>';}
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
    if(!cart().length)return;
    location.href=ROOT+'checkout/';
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
/* deferred-media (Dawn product-media modal): poster click instantiates the
   <template> video, marks the element loaded (CSS hides the poster) and plays
   it with the template's own attrs (controls + autoplay + muted, as original) */
document.addEventListener('click',function(e){
  var poster=e.target.closest('.deferred-media__poster');
  if(!poster)return;
  var wrap=poster.closest('.deferred-media, deferred-media');
  if(!wrap||wrap.hasAttribute('loaded'))return;
  var tpl=wrap.querySelector('template');
  if(!tpl)return;
  wrap.appendChild(tpl.content.cloneNode(true));
  wrap.setAttribute('loaded','');
  var v=wrap.querySelector('video');
  if(v){v.preload='auto'; var p=v.play(); if(p)p.catch(function(){});}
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

/* ---------- search (Enter submits, predictive live results, filtered page) ----------
   Original capture ships Dawn predictive-search (predictive-search.js in
   source/pages/home.html), so live results are implemented theme-styled. */
var SEARCH_KW={
 'halal-veda-oil':'hair oil growth fall dandruff bottle 125',
 'halal-veda-nourishing-shampoo':'shampoo hair wash gentle nourishing bottle 250',
 'halal-veda-oil-2-bottles-bundle':'hair oil bundle bottles pack deal',
 'halal-veda-oil-3-bottles-bundle':'hair oil bundle bottles pack deal',
 'halal-veda-oil-5-bottle-bundle':'hair oil bundle bottles pack deal',
 'halal-veda-oil-shampoo-bundle':'oil shampoo combo bundle pack deal'};
function searchHits(q){
  q=(q||'').trim().toLowerCase(); if(!q)return [];
  var tokens=q.split(/\s+/);
  return Object.keys(BY_URL).map(function(k){return Object.assign({slug:k},BY_URL[k])})
    .filter(function(p){var hay=(p.name+' '+p.slug.replace(/-/g,' ')+' '+(SEARCH_KW[p.slug]||'')).toLowerCase();
      return tokens.every(function(t){return hay.indexOf(t)>-1})});
}
function goSearch(q){location.href=ROOT+'search/'+(q&&q.trim()?'?q='+encodeURIComponent(q.trim()):'')}
$$('predictive-search').forEach(function(ps){
  var input=$('input[name="q"]',ps),panel=$('[data-predictive-search]',ps);
  if(!input)return;
  function close(){ps.removeAttribute('open');input.setAttribute('aria-expanded','false')}
  function render(){
    var q=input.value.trim();
    if(!panel||q.length<2){close();return}
    var hits=searchHits(q);
    panel.innerHTML='<div class="hv-predictive" id="predictive-search-results" role="listbox">'+
      (hits.length?hits.map(function(p){
        return '<a class="hv-predictive__item" role="option" href="'+ROOT+p.url+'">'+
          '<img src="'+ROOT+'assets/media/'+p.img+'" alt="">'+
          '<span><b>'+p.name+'</b><small>'+money(p.price)+'</small></span></a>'}).join('')
        :'<p class="hv-predictive__empty">No results for \u201c'+q.replace(/[<>&"]/g,'')+
          '\u201d. Check the spelling or use fewer words.</p>')+
      '<button type="button" class="hv-predictive__all">Search for \u201c'+
        q.replace(/[<>&"]/g,'')+'\u201d</button></div>';
    ps.setAttribute('open','');input.setAttribute('aria-expanded','true');
    var all=$('.hv-predictive__all',panel);
    if(all)all.addEventListener('click',function(){goSearch(input.value)});
  }
  input.addEventListener('input',render);
  input.addEventListener('focus',render);
  input.addEventListener('keydown',function(e){
    if(e.key==='Enter'){e.preventDefault();goSearch(input.value)}
    if(e.key==='Escape')close();
  });
  var reset=$('.reset__button',ps);
  if(reset)reset.addEventListener('click',function(){input.value='';close();input.focus()});
  document.addEventListener('click',function(e){if(!ps.contains(e.target))close()});
});
$$('.search-modal__form,.search__form').forEach(function(f){
  f.addEventListener('click',function(e){
    var btn=e.target.closest('button');
    if(btn&&(btn.type==='submit'||btn.classList.contains('search__button'))){
      e.preventDefault();
      goSearch(($('input[name="q"]',f)||{}).value||'');
    }});
});
var searchBox=$('#hv-search-results');
if(searchBox){
  var rawQ=new URLSearchParams(location.search).get('q')||'';
  var q=rawQ.trim().toLowerCase();
  var hits=q?searchHits(q):Object.keys(BY_URL).map(function(k){return BY_URL[k]});
  var tplInput=$('#Search-In-Template'); if(tplInput&&rawQ)tplInput.value=rawQ;
  var escQ=rawQ.replace(/[<>&"]/g,'');
  searchBox.innerHTML=(q?'<p class="hv-search-count" role="status">'+hits.length+
      ' result'+(hits.length===1?'':'s')+' for \u201c'+escQ+'\u201d</p>':'')+
    (hits.length?hits.map(function(p){
      return '<div class="hv-ci hv-ci--page"><img src="'+ROOT+'assets/media/'+p.img+'" alt="">'+
      '<div class="hv-ci__m"><a href="'+ROOT+p.url+'">'+p.name+'</a><span>'+money(p.price)+'</span></div></div>'}).join('')
      :'<div class="hv-search-empty"><h2>No results found for \u201c'+escQ+'\u201d</h2>'+
       '<p>Check the spelling or use fewer words.</p>'+
       '<p><a class="button" href="'+ROOT+'collections/all/">Shop all products</a></p></div>');
}

/* ---------- track order / contact forms ---------- */
document.addEventListener('click',function(e){
  var b=e.target.closest('button'); if(!b)return;
  var t=(b.textContent||'').trim();
  /* 'Track Your Order' is handled by the round-3 bq widget code below
     (local order lookup); this delegated handler must not overwrite it. */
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

/* ---------- Round 2: checkout + customer accounts (client-side, localStorage) ----------
   Stores: hv-cart (existing), hv-users, hv-session, hv-orders.
   Shipping rule from capture: Rs.249 single bottle; free on 2+ bottles / combo
   (topbar "Free delivery on 2+ bottles", shampoo PDP data-del "incl. Rs.249 delivery",
   combo data-del "Free delivery"). Payment: Cash on Delivery only (site-wide copy;
   no other gateway appears in the capture). */
(function(){
"use strict";
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var ROOT=document.documentElement.getAttribute('data-root')||'./';
function money(n){return 'Rs.'+Number(n).toLocaleString('en-US')}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function load(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function cart(){return load('hv-cart',[])}
function users(){return load('hv-users',[])}
function session(){return load('hv-session',null)}
function currentUser(){var s=session();if(!s)return null;
  return users().filter(function(u){return u.email===s.email})[0]||null}
function orders(){return load('hv-orders',[])}
function myOrders(){var u=currentUser();if(!u)return [];
  return orders().filter(function(o){return o.email===u.email})}
function hash(pw){ /* demo-grade local hash; accounts never leave this browser */
  var h=5381;for(var i=0;i<pw.length;i++)h=((h<<5)+h+pw.charCodeAt(i))>>>0;
  return 'h'+h.toString(36)+'_'+pw.length}
function bottlesIn(item){
  var id=String(item.id),name=(item.name||'').toLowerCase();
  if(id==='50525940515028'||/2-bottles|2 bottles/.test(name))return 2;
  if(/3-bottles|3 bottles/.test(name))return 3;
  if(/5-bottles|5 bottles|5-bottle/.test(name))return 5;
  if(id==='50525923475668'||/oil \+ shampoo|oil & shampoo/.test(name))return 2;
  return 1}
function totals(c){
  var sub=c.reduce(function(a,i){return a+i.qty*i.price},0);
  var bottles=c.reduce(function(a,i){return a+i.qty*bottlesIn(i)},0);
  var ship=c.length===0?0:(bottles>=2?0:249);
  return {subtotal:sub,shipping:ship,discount:0,total:sub+ship,bottles:bottles}}
function fmtDate(iso){try{return new Date(iso).toLocaleDateString('en-GB',
  {day:'numeric',month:'long',year:'numeric'})}catch(e){return iso}}
function setErr(form,name,msg){
  var input=form.elements[name],err=$('[data-err="'+name+'"]',form);
  if(input)input.setAttribute('aria-invalid',msg?'true':'false');
  if(err){err.textContent=msg||'';err.hidden=!msg}
  return !msg}
function alertBox(scope,msg,ok){var a=$('[data-alert]',scope)||$('[data-co-alert]',scope);
  if(a){a.textContent=msg;a.hidden=!msg;a.classList.toggle('hv-alert--ok',!!ok)}}
function validEmail(v){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)}
function validPhone(v){var d=v.replace(/[\s\-()]/g,'');
  return /^(\+92|92|0)?3\d{9}$/.test(d)}
function requireLogin(){if(!currentUser()){location.href=ROOT+'account/login/';return false}return true}
function acctNav(active){
  var links=[['account/','Dashboard'],['account/orders/','Order history'],
    ['account/addresses/','Addresses'],['account/profile/','Account details']];
  return '<p class="hv-note" style="margin:0 0 20px">'+links.map(function(l){
    return (l[1]===active?'<b>'+l[1]+'</b>':'<a href="'+ROOT+l[0]+'">'+l[1]+'</a>')}).join(' · ')+
    ' · <button type="button" class="hv-link-btn" data-logout>Log out</button></p>'}
document.addEventListener('click',function(e){
  if(e.target.closest('[data-logout]')){
    try{localStorage.removeItem('hv-session')}catch(err){}
    location.href=ROOT+'account/login/';}
});

/* header account icon routing: logged-out -> login, logged-in -> dashboard */
(function(){
  if(!currentUser())return;
  $$('a.header__icon--account, a.menu-drawer__account').forEach(function(a){
    a.setAttribute('href',ROOT+'account/');
    a.setAttribute('aria-label','Account');
    var sr=a.querySelector('.visually-hidden');
    if(sr)sr.textContent='Account';});
  $$('.menu-drawer__account').forEach(function(a){
    var t=a.childNodes;for(var i=0;i<t.length;i++)
      if(t[i].nodeType===3&&/log in/i.test(t[i].textContent))t[i].textContent=' Account ';});
})();

/* Buy it now (PDP): add selected pack, go straight to checkout */
var BUY={'46059016454356':{name:'Halal Veda Hair Oil · 1 bottle (125 ml)',price:1499,img:'halalveda_new_pointers_hero_240x240.png',url:'products/halal-veda-oil/'},
'50525940515028':{name:'Halal Veda Hair Oil · 2 bottles bundle',price:2297,img:'halalveda_2_oil_bbundle_240x240.png',url:'products/halal-veda-oil-2-bottles-bundle/'},
'50525923475668':{name:'Halal Veda Oil + Shampoo bundle',price:2599,img:'halalveda_shampoo_hero_image_5151791c-8522-4c8d-b841-d82323c6888d_240x240.png',url:'products/halal-veda-oil-shampoo-bundle/'},
'46306569846996':{name:'Halal Veda Nourishing Shampoo · 250 ml',price:1499,img:'halalveda_shampoo_hero_image_5151791c-8522-4c8d-b841-d82323c6888d_240x240.png',url:'products/halal-veda-nourishing-shampoo/'}};
var BUY_URL={'halal-veda-oil':{name:'Halal Veda Oil · 125 ml',price:1499,img:'halalveda_new_pointers_hero_240x240.png',url:'products/halal-veda-oil/'},
'halal-veda-nourishing-shampoo':{name:'Halal Veda Nourishing Shampoo · 250 ml',price:1499,img:'halalveda_shampoo_hero_image_5151791c-8522-4c8d-b841-d82323c6888d_240x240.png',url:'products/halal-veda-nourishing-shampoo/'},
'halal-veda-oil-2-bottles-bundle':{name:'Halal Veda Oil (2-Bottles Bundle)',price:2297,img:'halalveda_2_oil_bbundle_240x240.png',url:'products/halal-veda-oil-2-bottles-bundle/'},
'halal-veda-oil-3-bottles-bundle':{name:'Halal Veda Oil (3-Bottles Bundle)',price:3298,img:'halalveda_2_oil_bbundle_240x240.png',url:'products/halal-veda-oil-3-bottles-bundle/'},
'halal-veda-oil-5-bottle-bundle':{name:'Halal Veda Oil (5-Bottles Bundle)',price:5099,img:'halalveda_2_oil_bbundle_240x240.png',url:'products/halal-veda-oil-5-bottle-bundle/'},
'halal-veda-oil-shampoo-bundle':{name:'Halal Veda Oil + Shampoo Bundle',price:2599,img:'halalveda_shampoo_hero_image_5151791c-8522-4c8d-b841-d82323c6888d_240x240.png',url:'products/halal-veda-oil-shampoo-bundle/'}};
document.addEventListener('click',function(e){
  if(!e.target.closest('[data-buy-now]'))return;
  e.preventDefault();
  var form=e.target.closest('form')||document;
  var radio=$('input[type="radio"][name="id"]:checked',form);
  var hidden=$('input[name="id"]',form);
  var item=null;
  if(radio&&BUY[radio.value])item=Object.assign({id:radio.value},BUY[radio.value]);
  else if(hidden&&BUY[hidden.value])item=Object.assign({id:hidden.value},BUY[hidden.value]);
  else{var m=location.pathname.match(/products\/([^\/]+)/);
    if(m&&BUY_URL[m[1]])item=Object.assign({id:m[1]},BUY_URL[m[1]]);}
  if(!item)return;
  var q=$('input[name="quantity"]',form),qty=q?Math.max(1,parseInt(q.value,10)||1):1;
  var c=cart(),found=null;
  c.forEach(function(i){if(i.id===item.id)found=i});
  if(found)found.qty+=qty;
  else c.push({id:item.id,name:item.name,price:item.price,img:item.img,url:item.url,qty:qty});
  save('hv-cart',c);
  location.href=ROOT+'checkout/';
});

/* clear a field's inline error as soon as the customer fixes it */
document.addEventListener('input',function(e){
  var form=e.target.closest&&e.target.closest('form');
  if(form&&e.target.name)setErr(form,e.target.name,'');
});
var pageEl=$('[data-hv-page]');
if(!pageEl)return;
var page=pageEl.getAttribute('data-hv-page');

/* ---------------- checkout ---------------- */
if(page==='checkout'){
  var c=cart(),t=totals(c),form=$('#hv-checkout-form');
  var itemsBox=$('[data-co-items]');
  if(!c.length){
    $('.hv-co').innerHTML='<div class="hv-card hv-empty" style="grid-column:1/-1"><h2>Your cart is empty</h2>'+
      '<p class="hv-note">Add a bottle first, then check out with Cash on Delivery.</p>'+
      '<p><a class="j-btn j-btn--amber" href="'+ROOT+'collections/all/">Continue shopping</a></p></div>';
  }else{
    itemsBox.innerHTML=c.map(function(i){
      return '<div class="hv-ci"><img src="'+ROOT+'assets/media/'+esc(i.img)+'" alt="">'+
      '<div class="hv-ci__m"><a href="'+ROOT+esc(i.url)+'">'+esc(i.name)+'</a>'+
      '<span>'+money(i.price)+' × '+i.qty+'</span></div><b>'+money(i.price*i.qty)+'</b></div>'}).join('');
    $('[data-co-subtotal]').textContent=money(t.subtotal);
    $('[data-co-shipping]').textContent=t.shipping===0?'Free':money(t.shipping);
    $('[data-co-ship-label]').textContent=t.shipping===0?'Free':money(t.shipping);
    $('[data-co-total]').textContent=money(t.total);
    $('[data-co-pay]').textContent=money(t.total);
    $('[data-co-cod-label]').textContent=money(t.total);
    $('[data-place-order]').textContent='Place order · '+money(t.total)+' COD';
    var lines=c.map(function(i){return i.qty+' × '+i.name+' — '+money(i.price*i.qty)});
    $('[data-co-wa]').href='https://wa.me/923335361729?text='+encodeURIComponent(
      'Hi Halalveda, I want to order (Cash on delivery):\n'+lines.join('\n')+'\nTotal: '+money(t.total));
    /* prefill from account / default address */
    var u=currentUser();
    if(u){
      $('[data-co-account]').innerHTML='Logged in as <b>'+esc(u.name)+'</b> ('+esc(u.email)+')';
      form.elements.email.value=u.email;
      if(u.phone)form.elements.phone.value=u.phone;
      form.elements.name.value=u.name;
      var def=(u.addresses||[]).filter(function(a){return a.isDefault})[0]||(u.addresses||[])[0];
      if(def){['name','phone','address','apartment','city','province','postal'].forEach(function(k){
        if(def[k]&&form.elements[k])form.elements[k].value=def[k]});}
    }
    $('[data-discount-form]').addEventListener('submit',function(ev){
      ev.preventDefault();
      var code=this.elements.discount.value.trim(),msg=$('[data-discount-msg]');
      msg.hidden=false;
      msg.textContent=code?('“'+code+'” is not a valid discount code.'):'Enter a discount code first.';
    });
    form.addEventListener('submit',function(ev){
      ev.preventDefault();
      var v={};['email','phone','name','address','apartment','city','province','postal'].forEach(function(k){
        v[k]=form.elements[k].value.trim()});
      var ok=true,firstBad=null;
      function check(name,valid,msg){var r=setErr(form,name,valid?'':msg);
        if(!r){ok=false;if(!firstBad)firstBad=form.elements[name]}}
      check('name',v.name.length>=3,'Enter your full name.');
      check('phone',validPhone(v.phone),'Enter a valid Pakistani mobile number (e.g. 03XX XXXXXXX).');
      check('email',!v.email||validEmail(v.email),'Enter a valid email address.');
      check('address',v.address.length>=8,'Enter your complete address (house, street, area).');
      check('city',v.city.length>=2,'Enter your city.');
      if(!ok){alertBox(form,'Please fix the highlighted fields and place your order again.');
        if(firstBad)firstBad.focus();return}
      alertBox(form,'');
      var all=orders();
      var num='HV-'+(1001+all.length);
      var order={id:'ord-'+Date.now().toString(36),number:num,date:new Date().toISOString(),
        email:(u?u.email:(v.email||'')),items:c,subtotal:t.subtotal,shipping:t.shipping,
        discount:0,total:t.total,payment:'Cash on Delivery',status:'Confirmed',
        customer:{name:v.name,phone:v.phone,email:v.email},
        address:{name:v.name,phone:v.phone,address:v.address,apartment:v.apartment,
          city:v.city,province:v.province,postal:v.postal,country:'Pakistan'}};
      all.push(order);save('hv-orders',all);
      save('hv-cart',[]);
      location.href=ROOT+'checkout/thank-you/?order='+encodeURIComponent(order.id);
    });
  }
}

/* ---------------- thank you ---------------- */
if(page==='thank-you'){
  var id=new URLSearchParams(location.search).get('order');
  var all=orders(),o=all.filter(function(x){return x.id===id})[0]||all[all.length-1];
  var box=$('[data-ty]');
  if(!o){box.innerHTML='<div class="hv-card hv-empty"><h2>No recent order</h2>'+
    '<p class="hv-note">When you place an order, your confirmation will appear here.</p>'+
    '<p><a class="j-btn j-btn--amber" href="'+ROOT+'collections/all/">Continue shopping</a></p></div>';}
  else{
    box.innerHTML='<div class="hv-ty-check" aria-hidden="true">✓</div>'+
    '<p class="j-eye hv-center">Order '+esc(o.number)+' confirmed</p>'+
    '<h1 class="hv-shop__h1 hv-center">Shukriya, '+esc(o.customer.name.split(' ')[0])+'!</h1>'+
    '<p class="hv-shop__sub hv-center">Your order is confirmed. We will call or WhatsApp '+
      esc(o.customer.phone)+' to confirm before dispatch. Delivery in 3–5 working days.</p>'+
    '<section class="hv-card"><h2 class="hv-card__h">Order summary</h2>'+
    o.items.map(function(i){return '<div class="hv-ci"><img src="'+ROOT+'assets/media/'+esc(i.img)+'" alt="">'+
      '<div class="hv-ci__m"><span><b>'+esc(i.name)+'</b></span><span>'+money(i.price)+' × '+i.qty+
      '</span></div><b>'+money(i.price*i.qty)+'</b></div>'}).join('')+
    '<dl class="hv-totals"><div><dt>Subtotal</dt><dd>'+money(o.subtotal)+'</dd></div>'+
    '<div><dt>Shipping</dt><dd>'+(o.shipping===0?'Free':money(o.shipping))+'</dd></div>'+
    '<div class="hv-totals__grand"><dt>Total to pay on delivery</dt><dd>'+money(o.total)+'</dd></div></dl>'+
    '<p class="hv-note">💵 Payment: <b>Cash on Delivery</b> — please keep '+money(o.total)+
      ' ready when your parcel arrives.</p></section>'+
    '<section class="hv-card"><h2 class="hv-card__h">Deliver to</h2><div class="hv-kv">'+
    '<span><b>'+esc(o.address.name)+'</b> · '+esc(o.address.phone)+'</span>'+
    '<span>'+esc(o.address.address)+(o.address.apartment?', '+esc(o.address.apartment):'')+'</span>'+
    '<span>'+esc(o.address.city)+(o.address.province?', '+esc(o.address.province):'')+
      (o.address.postal?' '+esc(o.address.postal):'')+', Pakistan</span></div></section>'+
    '<p class="hv-center"><a class="j-btn j-btn--amber" href="'+ROOT+'collections/all/">Continue shopping</a></p>'+
    (currentUser()?'<p class="hv-note hv-center"><a href="'+ROOT+'account/orders/">View your orders</a></p>':
      '<p class="hv-note hv-center"><a href="'+ROOT+'account/register/">Create an account</a> to track this order next time.</p>');
  }
}

/* ---------------- auth forms ---------------- */
function afterAuth(){var next=new URLSearchParams(location.search).get('next');
  location.href=ROOT+(next==='checkout'?'checkout/':'account/')}
if(page==='login'){
  if(currentUser()){location.href=ROOT+'account/';}
  $('[data-login-form]').addEventListener('submit',function(ev){
    ev.preventDefault();var f=this;
    var email=f.elements.email.value.trim().toLowerCase(),pw=f.elements.password.value;
    var ok=setErr(f,'email',validEmail(email)?'':'Enter a valid email address.');
    ok=setErr(f,'password',pw?'':'Enter your password.')&&ok;
    if(!ok)return;
    var u=users().filter(function(x){return x.email===email})[0];
    if(!u||u.pass!==hash(pw)){alertBox(f,'Email or password is incorrect. Please try again.');return}
    save('hv-session',{email:email});afterAuth();
  });
}
if(page==='register'){
  if(currentUser()){location.href=ROOT+'account/';}
  $('[data-register-form]').addEventListener('submit',function(ev){
    ev.preventDefault();var f=this;
    var name=f.elements.name.value.trim(),email=f.elements.email.value.trim().toLowerCase(),
        phone=f.elements.phone.value.trim(),pw=f.elements.password.value;
    var ok=setErr(f,'name',name.length>=3?'':'Enter your full name.');
    ok=setErr(f,'email',validEmail(email)?'':'Enter a valid email address.')&&ok;
    ok=setErr(f,'phone',!phone||validPhone(phone)?'':'Enter a valid Pakistani mobile number.')&&ok;
    ok=setErr(f,'password',pw.length>=6?'':'Password must be at least 6 characters.')&&ok;
    if(!ok)return;
    var all=users();
    if(all.some(function(x){return x.email===email})){
      alertBox(f,'An account with this email already exists. Please log in instead.');return}
    all.push({name:name,email:email,phone:phone,pass:hash(pw),addresses:[],
      created:new Date().toISOString()});
    save('hv-users',all);save('hv-session',{email:email});afterAuth();
  });
}
if(page==='forgot'){
  var stage=1;
  $('[data-forgot-form]').addEventListener('submit',function(ev){
    ev.preventDefault();var f=this;
    var email=f.elements.email.value.trim().toLowerCase();
    if(!setErr(f,'email',validEmail(email)?'':'Enter a valid email address.'))return;
    var all=users(),u=all.filter(function(x){return x.email===email})[0];
    if(!u){alertBox(f,'No account found with this email. Check the spelling or create an account.');return}
    if(stage===1){stage=2;$('[data-reset-fields]').hidden=false;
      $('[data-forgot-btn]').textContent='Set new password';
      alertBox(f,'Account found. Set a new password below.',true);
      f.elements.password.focus();return}
    var pw=f.elements.password.value,pw2=f.elements.password2.value;
    var ok=setErr(f,'password',pw.length>=6?'':'Password must be at least 6 characters.');
    ok=setErr(f,'password2',pw===pw2?'':'Passwords do not match.')&&ok;
    if(!ok)return;
    u.pass=hash(pw);save('hv-users',all);
    alertBox(f,'Password updated. Redirecting to log in…',true);
    setTimeout(function(){location.href=ROOT+'account/login/'},900);
  });
}

/* ---------------- dashboard ---------------- */
if(page==='dashboard'&&requireLogin()){
  var u=currentUser(),mine=myOrders(),def=(u.addresses||[]).filter(function(a){return a.isDefault})[0];
  $('[data-dash]').innerHTML=
    '<p class="j-eye">Your account</p><h1 class="hv-shop__h1">Assalam-o-Alaikum, '+esc(u.name.split(' ')[0])+'</h1>'+
    acctNav('Dashboard')+
    '<div class="hv-acct-grid">'+
    '<div class="hv-acct-card"><h2>📦 Order history</h2><p>'+
      (mine.length?('You have placed '+mine.length+' order'+(mine.length>1?'s':'')+
        '. Latest: <b>'+esc(mine[mine.length-1].number)+'</b> · '+money(mine[mine.length-1].total)+
        ' · '+esc(mine[mine.length-1].status)+'.')
        :'You have not placed any orders yet. Your orders will appear here.')+
      '</p><a class="hv-btn-ink" href="'+ROOT+'account/orders/">View orders</a></div>'+
    '<div class="hv-acct-card"><h2>🏠 Addresses</h2><p>'+
      (def?('<b>Default:</b> '+esc(def.address)+', '+esc(def.city)+', Pakistan')
          :'No saved address yet. Add one to check out faster.')+
      '</p><a class="hv-btn-ink" href="'+ROOT+'account/addresses/">Manage addresses</a></div>'+
    '<div class="hv-acct-card"><h2>👤 Account details</h2><p><b>'+esc(u.name)+'</b><br>'+esc(u.email)+
      (u.phone?'<br>'+esc(u.phone):'')+'</p><a class="hv-btn-ink" href="'+ROOT+'account/profile/">Edit details</a></div>'+
    '<div class="hv-acct-card"><h2>🛍️ Shop again</h2><p>Cash on delivery all over Pakistan · free delivery on 2+ bottles.</p>'+
      '<a class="j-btn j-btn--amber" href="'+ROOT+'collections/all/">Shop now</a></div></div>';
}

/* ---------------- orders ---------------- */
if(page==='orders'&&requireLogin()){
  var mine=myOrders().slice().reverse();
  $('[data-orders]').innerHTML='<p class="j-eye">Your account</p><h1 class="hv-shop__h1">Order history</h1>'+
    acctNav('Order history')+
    (mine.length?mine.map(function(o){
      return '<div class="hv-order-row"><div><b>Order '+esc(o.number)+'</b> '+
        '<span class="hv-badge">'+esc(o.status)+'</span><br><span class="hv-note">'+fmtDate(o.date)+' · '+
        o.items.reduce(function(a,i){return a+i.qty},0)+' item(s) · '+esc(o.payment)+'</span></div>'+
        '<div><b>'+money(o.total)+'</b> &nbsp;<a class="hv-btn-ghost" href="'+ROOT+
        'account/order/?id='+encodeURIComponent(o.id)+'">View</a></div></div>'}).join('')
      :'<div class="hv-card hv-empty"><h2>No orders yet</h2><p class="hv-note">When you place an order, it will show up here.</p>'+
       '<p><a class="j-btn j-btn--amber" href="'+ROOT+'collections/all/">Start shopping</a></p></div>');
}
if(page==='order'&&requireLogin()){
  var oid=new URLSearchParams(location.search).get('id');
  var o=myOrders().filter(function(x){return x.id===oid})[0];
  $('[data-order]').innerHTML='<p class="j-eye">Your account</p>'+acctNav('Order history')+
    (!o?'<div class="hv-card hv-empty"><h2>Order not found</h2><p class="hv-note">This order does not belong to your account.</p></div>'
    :'<h1 class="hv-shop__h1">Order '+esc(o.number)+'</h1>'+
     '<p class="hv-shop__sub">'+fmtDate(o.date)+' · <span class="hv-badge">'+esc(o.status)+'</span> · '+esc(o.payment)+'</p>'+
     '<section class="hv-card"><h2 class="hv-card__h">Items</h2>'+
     o.items.map(function(i){return '<div class="hv-ci"><img src="'+ROOT+'assets/media/'+esc(i.img)+'" alt="">'+
       '<div class="hv-ci__m"><a href="'+ROOT+esc(i.url)+'">'+esc(i.name)+'</a><span>'+money(i.price)+' × '+i.qty+
       '</span></div><b>'+money(i.price*i.qty)+'</b></div>'}).join('')+
     '<dl class="hv-totals"><div><dt>Subtotal</dt><dd>'+money(o.subtotal)+'</dd></div>'+
     '<div><dt>Shipping</dt><dd>'+(o.shipping===0?'Free':money(o.shipping))+'</dd></div>'+
     '<div class="hv-totals__grand"><dt>Total</dt><dd>'+money(o.total)+'</dd></div></dl></section>'+
     '<section class="hv-card"><h2 class="hv-card__h">Deliver to</h2><div class="hv-kv">'+
     '<span><b>'+esc(o.address.name)+'</b> · '+esc(o.address.phone)+'</span>'+
     '<span>'+esc(o.address.address)+(o.address.apartment?', '+esc(o.address.apartment):'')+'</span>'+
     '<span>'+esc(o.address.city)+(o.address.province?', '+esc(o.address.province):'')+', Pakistan</span></div>'+
     '<p class="hv-note">Need help with this order? <a href="https://wa.me/923335361729?text='+
       encodeURIComponent('Hi Halalveda, I need help with order '+o.number)+
       '" target="_blank" rel="noopener">WhatsApp us</a> or <a href="'+ROOT+'pages/track-my-order/">track my order</a>.</p></section>');
}

/* ---------------- addresses ---------------- */
if(page==='addresses'&&requireLogin()){
  var box=$('[data-addresses]'),editing=-1;
  function addrForm(a){
    a=a||{};
    function f(name,label,val,half){return '<div class="hv-field'+(half?' hv-field--half':'')+'">'+
      '<label for="a-'+name+'">'+label+'</label><input id="a-'+name+'" name="'+name+'" value="'+esc(val||'')+'">'+
      '<p class="hv-err" data-err="'+name+'" hidden></p></div>'}
    return '<form class="hv-card" data-addr-form novalidate><h2 class="hv-card__h">'+
      (editing>=0?'Edit address':'Add a new address')+'</h2><div class="hv-grid">'+
      f('name','Full name *',a.name)+f('phone','Phone (WhatsApp) *',a.phone)+
      f('address','Address *',a.address)+f('apartment','Apartment, suite, etc. (optional)',a.apartment)+
      f('city','City *',a.city,1)+
      '<div class="hv-field hv-field--half"><label for="a-province">Province</label><select id="a-province" name="province">'+
      ['','Punjab','Sindh','Khyber Pakhtunkhwa','Balochistan','Islamabad Capital Territory','Azad Jammu & Kashmir','Gilgit-Baltistan']
        .map(function(p){return '<option'+(p===a.province?' selected':'')+' value="'+esc(p)+'">'+
          (p||'Select province')+'</option>'}).join('')+'</select></div>'+
      f('postal','Postal code (optional)',a.postal,1)+
      '<label class="hv-field" style="flex-direction:row;align-items:center;gap:10px">'+
      '<input type="checkbox" name="isDefault" style="width:20px;height:20px;accent-color:#173322"'+
      (a.isDefault?' checked':'')+'> Set as default address</label></div>'+
      '<div class="hv-row-btns"><button type="submit" class="j-btn j-btn--amber">'+
      (editing>=0?'Save address':'Add address')+'</button>'+
      (editing>=0?'<button type="button" class="hv-btn-ghost" data-addr-cancel>Cancel</button>':'')+
      '</div></form>'}
  function render(){
    var u=currentUser(),list=u.addresses||[];
    box.innerHTML='<p class="j-eye">Your account</p><h1 class="hv-shop__h1">Addresses</h1>'+
      acctNav('Addresses')+
      (list.length?'<div class="hv-addr-grid">'+list.map(function(a,i){
        return '<div class="hv-addr-card'+(a.isDefault?' is-default':'')+'">'+
        (a.isDefault?'<span class="hv-badge">Default</span><br>':'')+
        '<b>'+esc(a.name)+'</b><br>'+esc(a.phone)+'<br>'+esc(a.address)+
        (a.apartment?', '+esc(a.apartment):'')+'<br>'+esc(a.city)+
        (a.province?', '+esc(a.province):'')+(a.postal?' '+esc(a.postal):'')+', Pakistan'+
        '<div class="hv-row-btns"><button type="button" class="hv-link-btn" data-addr-edit="'+i+'">Edit</button>'+
        '<button type="button" class="hv-link-btn hv-link-btn--danger" data-addr-del="'+i+'">Delete</button>'+
        (a.isDefault?'':'<button type="button" class="hv-link-btn" data-addr-default="'+i+'">Set as default</button>')+
        '</div></div>'}).join('')+'</div>'
        :'<div class="hv-card hv-empty"><h2>No saved addresses</h2><p class="hv-note">Add an address below to check out faster.</p></div>')+
      addrForm(editing>=0?list[editing]:null);
    $('[data-addr-form]',box).addEventListener('submit',function(ev){
      ev.preventDefault();var f=this,v={};
      ['name','phone','address','apartment','city','province','postal'].forEach(function(k){
        v[k]=f.elements[k].value.trim()});
      v.isDefault=f.elements.isDefault.checked;
      var ok=setErr(f,'name',v.name.length>=3?'':'Enter your full name.');
      ok=setErr(f,'phone',validPhone(v.phone)?'':'Enter a valid Pakistani mobile number.')&&ok;
      ok=setErr(f,'address',v.address.length>=8?'':'Enter your complete address.')&&ok;
      ok=setErr(f,'city',v.city.length>=2?'':'Enter your city.')&&ok;
      if(!ok)return;
      var all=users(),me=all.filter(function(x){return x.email===currentUser().email})[0];
      me.addresses=me.addresses||[];
      if(editing>=0)me.addresses[editing]=v;else me.addresses.push(v);
      if(v.isDefault)me.addresses.forEach(function(a){if(a!==v)a.isDefault=false});
      if(!me.addresses.some(function(a){return a.isDefault})&&me.addresses.length)
        me.addresses[0].isDefault=true;
      save('hv-users',all);editing=-1;render();
    });
  }
  box.addEventListener('click',function(e){
    var ed=e.target.closest('[data-addr-edit]'),del=e.target.closest('[data-addr-del]'),
        def=e.target.closest('[data-addr-default]');
    if(ed){editing=+ed.getAttribute('data-addr-edit');render();
      var f=$('[data-addr-form]',box);if(f)f.scrollIntoView({behavior:'smooth'});}
    if(e.target.closest('[data-addr-cancel]')){editing=-1;render();}
    if(del||def){
      var all=users(),me=all.filter(function(x){return x.email===currentUser().email})[0];
      if(del){me.addresses.splice(+del.getAttribute('data-addr-del'),1);editing=-1;
        if(me.addresses.length&&!me.addresses.some(function(a){return a.isDefault}))
          me.addresses[0].isDefault=true;}
      if(def)me.addresses.forEach(function(a,i){
        a.isDefault=(i===+def.getAttribute('data-addr-default'))});
      save('hv-users',all);render();}
  });
  render();
}

/* ---------------- profile ---------------- */
if(page==='profile'&&requireLogin()){
  var u=currentUser();
  $('[data-profile]').innerHTML='<p class="j-eye">Your account</p><h1 class="hv-shop__h1">Account details</h1>'+
    acctNav('Account details')+
    '<form class="hv-card" data-profile-form novalidate><div class="hv-alert" data-alert hidden></div>'+
    '<div class="hv-field" style="margin-bottom:14px"><label for="p-name">Full name *</label>'+
    '<input id="p-name" name="name" value="'+esc(u.name)+'"><p class="hv-err" data-err="name" hidden></p></div>'+
    '<div class="hv-field" style="margin-bottom:14px"><label for="p-email">Email</label>'+
    '<input id="p-email" name="email" value="'+esc(u.email)+'" readonly>'+
    '<p class="hv-note">Email is your login and cannot be changed here.</p></div>'+
    '<div class="hv-field" style="margin-bottom:14px"><label for="p-phone">Phone (WhatsApp)</label>'+
    '<input id="p-phone" name="phone" value="'+esc(u.phone||'')+'"><p class="hv-err" data-err="phone" hidden></p></div>'+
    '<h2 class="hv-card__h" style="margin-top:26px">Change password</h2>'+
    '<div class="hv-field" style="margin-bottom:14px"><label for="p-cur">Current password</label>'+
    '<input id="p-cur" name="current" type="password" autocomplete="current-password">'+
    '<p class="hv-err" data-err="current" hidden></p></div>'+
    '<div class="hv-field" style="margin-bottom:18px"><label for="p-new">New password</label>'+
    '<input id="p-new" name="password" type="password" autocomplete="new-password" placeholder="Leave blank to keep current">'+
    '<p class="hv-err" data-err="password" hidden></p></div>'+
    '<button type="submit" class="j-btn j-btn--amber hv-full">Save changes</button></form>';
  $('[data-profile-form]').addEventListener('submit',function(ev){
    ev.preventDefault();var f=this;
    var name=f.elements.name.value.trim(),phone=f.elements.phone.value.trim(),
        cur=f.elements.current.value,pw=f.elements.password.value;
    var ok=setErr(f,'name',name.length>=3?'':'Enter your full name.');
    ok=setErr(f,'phone',!phone||validPhone(phone)?'':'Enter a valid Pakistani mobile number.')&&ok;
    if(pw){
      ok=setErr(f,'current',hash(cur)===currentUser().pass?'':'Current password is incorrect.')&&ok;
      ok=setErr(f,'password',pw.length>=6?'':'New password must be at least 6 characters.')&&ok;
    }
    if(!ok)return;
    var all=users(),me=all.filter(function(x){return x.email===currentUser().email})[0];
    me.name=name;me.phone=phone;if(pw)me.pass=hash(pw);
    save('hv-users',all);
    alertBox(f,'Your details have been saved.',true);
  });
}
})();

/* ---------- Round 3: stripped app-widget repairs (Judge.me / GemPages / Dawn) ---------- */
(function(){
"use strict";
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
var ROOT=document.documentElement.getAttribute('data-root')||'./';
function stars(n){var s='';for(var i=1;i<=5;i++)s+=i<=Math.round(n)?'★':'☆';return s}
function parseDate(v){if(!v)return 0;
  /* postpartum timestamps ship as data-content "2026-12-07 14:52:27 UTC" */
  var t=Date.parse(String(v).replace(' UTC','Z').replace(' ','T'));
  return isNaN(t)?(Date.parse(v)||0):t}
function fmtDate(iso){var d=new Date(parseDate(iso));if(isNaN(d))return '';
  return d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}

/* lazy app images: Judge.me data-src, GemPages base-src (placeholder SVG src) */
$$('img[data-src]').forEach(function(img){if(!img.getAttribute('src'))img.src=img.getAttribute('data-src')});
function realSrc(img){
  var b=img.getAttribute('base-src')||img.getAttribute('data-src')||'';
  /* GemPages demo placeholder (handbags) shipped in the original capture */
  return /image_demo/.test(b)?ROOT+'assets/media/halalveda_new_pointers_hero_w1066.png':b}
$$('img[base-src]').forEach(function(img){img.src=realSrc(img)});
/* R3-M1: <picture> mobile/tablet <source> srcsets can also be the transparent
   SVG placeholder; the browser picks the source over img src, so swap those
   too (men page mobile gallery/sections rendered blank). */
$$('picture').forEach(function(pic){
  var img=$('img',pic); if(!img)return;
  var real=realSrc(img)||((img.getAttribute('src')||'').indexOf('data:')===0?'':img.getAttribute('src'));
  if(!real)return;
  $$('source',pic).forEach(function(src){
    var ss=src.getAttribute('srcset')||'';
    if(!ss||ss.indexOf('data:image/svg')>-1||/image_demo/.test(ss))src.setAttribute('srcset',real);
  });
  var iss=img.getAttribute('srcset')||'';
  if(iss.indexOf('data:image/svg')>-1||/image_demo/.test(iss))img.setAttribute('srcset',real);
});
/* dead Judge.me write-review link (href="#", hidden) — remove, not just hide */
$$('a.jdgm-write-rev-link[href="#"]').forEach(function(a){a.remove()});
$$('.gps-lazy').forEach(function(el){el.classList.remove('gps-lazy')});

/* menu drawer + submenus need Dawn's .menu-opening class to slide in */
$$('details.menu-drawer-container, menu-drawer details, .menu-drawer details').forEach(function(det){
  det.addEventListener('toggle',function(){
    if(det.open)requestAnimationFrame(function(){det.classList.add('menu-opening')});
    else det.classList.remove('menu-opening');
  });
});

/* photo lightbox (original Judge.me opened the large photo) */
function lightbox(src,alt){
  var ov=document.createElement('div');ov.className='hv-modal hv-lightbox';
  ov.setAttribute('role','dialog');ov.setAttribute('aria-label',alt||'Review photo');
  ov.innerHTML='<img alt="">';ov.querySelector('img').src=src;ov.querySelector('img').alt=alt||'';
  ov.addEventListener('click',function(){ov.remove()});
  document.addEventListener('keydown',function esc(e){if(e.key==='Escape'){ov.remove();document.removeEventListener('keydown',esc)}});
  document.body.appendChild(ov);
}
document.addEventListener('click',function(e){
  var a=e.target.closest('.jdgm-rev__pic-link,.jdgm-gallery__thumbnail-link');
  if(!a)return;e.preventDefault();
  var img=a.querySelector('img');
  lightbox(a.getAttribute('data-mfp-src')||(img&&(img.currentSrc||img.src)),img?img.alt:'Review photo');
});

/* write-a-review: theme modal, submits via WhatsApp (no review backend) */
function writeReview(product){
  var ov=document.createElement('div');ov.className='hv-modal';
  ov.innerHTML='<div class="hv-modal__card" role="dialog" aria-modal="true" aria-label="Write a review">'+
    '<button type="button" class="hv-modal__close" aria-label="Close">×</button>'+
    '<h3>Write a review</h3><p class="hv-note">Tell other customers how '+(product||'Halalveda')+' worked for you. '+
    'Your review is sent to our team on WhatsApp for publishing.</p>'+
    '<form><label>Your name<input name="name" required autocomplete="name"></label>'+
    '<label>Rating<select name="rating"><option value="5">★★★★★ (5)</option><option value="4">★★★★☆ (4)</option>'+
    '<option value="3">★★★☆☆ (3)</option><option value="2">★★☆☆☆ (2)</option><option value="1">★☆☆☆☆ (1)</option></select></label>'+
    '<label>Review title<input name="title" required></label>'+
    '<label>Your review<textarea name="body" rows="4" required></textarea></label>'+
    '<p style="margin:20px 0 0"><button type="submit" class="button" style="width:100%">Send review</button></p></form></div>';
  function close(){ov.remove()}
  ov.addEventListener('click',function(e){if(e.target===ov||e.target.closest('.hv-modal__close'))close()});
  ov.querySelector('form').addEventListener('submit',function(e){
    e.preventDefault();var f=e.target;
    var msg='Hi Halalveda, my review for '+(product||'Halalveda')+':\n'+stars(+f.rating.value)+' ('+f.rating.value+'/5)\n'+
      f.title.value+'\n'+f.body.value+'\n— '+f.name.value;
    window.open('https://wa.me/923335361729?text='+encodeURIComponent(msg),'_blank');close();
  });
  document.body.appendChild(ov);
  var first=ov.querySelector('input');if(first)first.focus();
}

/* shared review-list behaviour: dates, sort, histogram filter, show-more */
function wireReviews(list,revs,toolsHost){
  revs.forEach(function(r){
    var t=$('.jdgm-rev__timestamp',r);
    if(t){t.classList.remove('jdgm-spinner');
      var dv=t.getAttribute('datetime')||t.getAttribute('data-content');
      if(dv)t.textContent=fmtDate(dv)}
    var icon=$('.jdgm-rev__icon',r);if(icon)icon.textContent=icon.textContent.trim().charAt(0).toUpperCase()||'★';
  });
  var filter=0,shown=9,sort='recent';
  var tools=document.createElement('div');tools.className='hv-rev-tools';
  tools.innerHTML='<span><label>Sort by <select class="hv-rev-sort" aria-label="Sort reviews">'+
    '<option value="recent">Most recent</option><option value="high">Highest rating</option>'+
    '<option value="low">Lowest rating</option></select></label> '+
    '<button type="button" class="hv-rev-clear" hidden>Clear rating filter ×</button></span>'+
    '<span class="hv-rev-count" aria-live="polite"></span>';
  toolsHost.parentNode.insertBefore(tools,toolsHost);
  var more=document.createElement('button');more.type='button';
  more.className='button button--secondary hv-rev-more';more.textContent='Show more reviews';
  list.parentNode.insertBefore(more,list.nextSibling);
  function score(r){var el=$('.jdgm-rev__rating',r);return el?+el.getAttribute('data-score')||0:0}
  function when(r){var t=$('.jdgm-rev__timestamp',r);
    return t?parseDate(t.getAttribute('datetime')||t.getAttribute('data-content')):0}
  function render(){
    var sorted=revs.slice().sort(function(a,b){
      if(sort==='high')return score(b)-score(a)||when(b)-when(a);
      if(sort==='low')return score(a)-score(b)||when(b)-when(a);
      return when(b)-when(a)});
    sorted.forEach(function(r){list.appendChild(r)});
    var visible=0,matching=0;
    sorted.forEach(function(r){
      var match=!filter||score(r)===filter;
      if(match)matching++;
      var show=match&&visible<shown;
      if(show)visible++;
      r.style.display=show?'':'none';
    });
    $('.hv-rev-count',tools).textContent='Showing '+visible+' of '+matching+' reviews'+(filter?' with '+filter+' stars':'');
    more.style.display=matching>shown?'':'none';
    $('.hv-rev-clear',tools).hidden=!filter;
  }
  $('.hv-rev-sort',tools).addEventListener('change',function(e){sort=e.target.value;shown=9;render()});
  $('.hv-rev-clear',tools).addEventListener('click',function(){filter=0;shown=9;
    $$('.hv-rev-hist__row.is-active').forEach(function(r){r.classList.remove('is-active')});render()});
  more.addEventListener('click',function(){shown+=12;render()});
  render();
  return {setFilter:function(n){filter=(filter===n)?0:n;shown=9;render();return filter}};
}
function histHTML(rows){
  return '<div class="hv-rev-hist" role="group" aria-label="Rating breakdown">'+rows.map(function(r){
    return '<button type="button" class="hv-rev-hist__row" data-stars="'+r.stars+'" '+
      'aria-label="'+r.pct+'% ('+r.count+') reviews with '+r.stars+' star rating, tap to filter">'+
      '<span>'+r.stars+'★</span><span class="hv-rev-hist__bar"><span class="hv-rev-hist__fill" style="width:'+r.pct+'%"></span></span>'+
      '<span>'+r.pct+'%</span><span>('+r.count.toLocaleString('en-US')+')</span></button>'}).join('')+'</div>';
}
function wireHist(head,api){
  $$('.hv-rev-hist__row',head).forEach(function(row){
    row.addEventListener('click',function(){
      var active=api.setFilter(+row.getAttribute('data-stars'));
      $$('.hv-rev-hist__row',head).forEach(function(r){r.classList.toggle('is-active',active&&r===row)});
    });
  });
}

/* PDP review widget (oil / shampoo): build summary header from SSR distribution */
$$('.jdgm-review-widget').forEach(function(widget){
  var dist=$$('.jdgm-ssr-rating-distribution li',widget).map(function(li){
    var m=li.textContent.match(/(\d) stars?:\s*([\d,]+)\s*\((\d+)%\)/);
    return m?{stars:+m[1],count:+m[2].replace(/,/g,''),pct:+m[3]}:null}).filter(Boolean);
  var list=$('.jdgm-ssr-reviews__list',widget);
  if(!list||!dist.length)return;
  var total=dist.reduce(function(a,r){return a+r.count},0);
  var avg=dist.reduce(function(a,r){return a+r.count*r.stars},0)/total;
  var revs=$$(':scope > .jdgm-rev',list);
  var product=revs.length?revs[0].getAttribute('data-product-title'):'Halalveda';
  var head=document.createElement('div');head.className='hv-rev-head';
  head.innerHTML='<div class="hv-rev-head__main"><h2 class="hv-rev-head__title">Customer Reviews</h2>'+
    '<div class="hv-rev-head__avg"><span class="hv-rev-head__num">'+avg.toFixed(1)+'</span>'+
    '<span><span class="hv-rev-head__stars" role="img" aria-label="Average rating is '+avg.toFixed(2)+'">'+stars(avg)+'</span><br>'+
    '<span class="hv-rev-head__based">Based on '+total.toLocaleString('en-US')+' reviews</span></span></div></div>'+
    histHTML(dist)+'<button type="button" class="button hv-rev-write">Write a review</button>';
  widget.insertBefore(head,widget.firstChild);
  $('.hv-rev-write',head).addEventListener('click',function(){writeReview(product)});
  wireHist(head,wireReviews(list,revs,list));
});

/* all-reviews widget (postpartum): unhide legacy markup, same treatment */
$$('.jdgm-all-reviews-widget').forEach(function(widget){
  var header=$('.jdgm-all-reviews__header',widget);
  var rows=$$('.jdgm-histogram__row',widget).map(function(r){
    return {stars:+r.getAttribute('data-rating'),count:+r.getAttribute('data-frequency'),
            pct:+r.getAttribute('data-percentage')}}).filter(function(r){return r.stars});
  var body=$('.jdgm-all-reviews__body',widget);
  if(!header||!body||!rows.length)return;
  var total=+header.getAttribute('data-number-of-reviews')||rows.reduce(function(a,r){return a+r.count},0);
  var avg=parseFloat(header.getAttribute('data-average-rating'))||0;
  var head=document.createElement('div');head.className='hv-rev-head';
  head.innerHTML='<div class="hv-rev-head__main"><h2 class="hv-rev-head__title">Customer Reviews</h2>'+
    '<div class="hv-rev-head__avg"><span class="hv-rev-head__num">'+avg.toFixed(1)+'</span>'+
    '<span><span class="hv-rev-head__stars" role="img" aria-label="Average rating is '+avg+'">'+stars(avg)+'</span><br>'+
    '<span class="hv-rev-head__based">Based on '+total.toLocaleString('en-US')+' reviews</span></span></div></div>'+
    histHTML(rows)+'<button type="button" class="button hv-rev-write">Write a review</button>';
  header.parentNode.insertBefore(head,header);
  header.style.display='none';
  var sortWrap=$('.jdgm-rev-widg__sort-wrapper',widget);if(sortWrap)sortWrap.style.display='none';
  $('.hv-rev-write',head).addEventListener('click',function(){writeReview('Halal Veda Oil')});
  wireHist(head,wireReviews(body,$$(':scope > .jdgm-rev',body),body));
});

/* review carousel (men / postpartum-oil): arrows scroll the card strip */
$$('.jdgm-carousel').forEach(function(car){
  var strip=$('.jdgm-carousel__item-wrapper',car);
  if(!strip)return;
  $$('.jdgm-carousel-item__timestamp',car).forEach(function(t){t.classList.remove('jdgm-spinner')});
  var arrows=$('.jdgm-carousel__arrows',car);
  if(!arrows){arrows=document.createElement('div');arrows.className='jdgm-carousel__arrows';
    arrows.innerHTML='<button type="button" class="jdgm-carousel__left-arrow" aria-label="Previous reviews">‹</button>'+
      '<button type="button" class="jdgm-carousel__right-arrow" aria-label="Next reviews">›</button>';
    car.appendChild(arrows);}
  var prev=$('.jdgm-carousel__left-arrow',arrows),next=$('.jdgm-carousel__right-arrow',arrows);
  if(prev)prev.addEventListener('click',function(){strip.scrollBy({left:-360,behavior:'smooth'})});
  if(next)next.addEventListener('click',function(){strip.scrollBy({left:360,behavior:'smooth'})});
});
})();

/* Round 3: track-order widget (app JS stripped; button stayed disabled) */
(function(){
"use strict";
document.querySelectorAll('.bq_track-order-container,.bq_main-container').forEach(function(box){
  var btn=box.querySelector('#bqTrackBtn,.bq_button');if(!btn)return;
  var tabs=Array.prototype.slice.call(box.querySelectorAll('.bq_tab-button'));
  var contents=Array.prototype.slice.call(box.querySelectorAll('.bq_tab-content'));
  function vals(){
    var active=box.querySelector('.bq_tab-content.bq_tab-active')||box;
    return Array.prototype.slice.call(active.querySelectorAll('input'))
      .filter(function(i){return i.value.trim()}).map(function(i){return i.value.trim()})}
  function sync(){var ok=vals().length>0;btn.disabled=!ok;btn.classList.toggle('bq_disabled',!ok)}
  /* R3-M2: styles.css shows .bq_tab-content only with .bq_tab-active — the
     class must move on the CONTENTS as well as the tab buttons, both ways. */
  tabs.forEach(function(tab,i){tab.addEventListener('click',function(){
    tabs.forEach(function(t,j){t.classList.toggle('bq_tab-active',j===i);
      t.setAttribute('aria-selected',j===i?'true':'false')});
    contents.forEach(function(ctn,j){ctn.classList.toggle('bq_tab-active',j===i);
      ctn.classList.toggle('bq_hidden',j!==i)});
    sync();
    var first=contents[i]&&contents[i].querySelector('input');
    if(first)first.focus();
  })});
  box.addEventListener('input',sync);sync();
  btn.addEventListener('click',function(e){
    e.preventDefault();var v=vals();if(!v.length)return;
    var out=box.querySelector('#hv-track-out');
    if(!out){out=document.createElement('p');out.id='hv-track-out';out.className='hv-form-out';
      btn.parentNode.appendChild(out);}
    var want=v[0].replace(/^#/,'').toLowerCase(),local=null;
    try{local=(JSON.parse(localStorage.getItem('hv-orders')||'[]'))
      .filter(function(o){return (o.number&&o.number.toLowerCase()===want)||
        (o.id&&o.id.toLowerCase()===want)})[0]}catch(err){}
    out.textContent=local?('Order '+(local.number||local.id)+': '+
      (local.status||'confirmed').toLowerCase()+', Cash on delivery Rs.'+
      Number(local.total).toLocaleString('en-US')+'. Delivery in 3\u20135 working days. '+
      'For live tracking, message us on WhatsApp 0333 5361729.')
      :('For live tracking of '+v[0]+', message us on WhatsApp 0333 5361729 with your order number.');
    out.scrollIntoView({behavior:'smooth',block:'nearest'});
  });
});
})();

/* Round 3: related-products section was empty (recommendations app stripped) */
(function(){
"use strict";
var ROOT=document.documentElement.getAttribute('data-root')||'./';
var items=[
 ['Halal Veda Oil · 125 ml','Rs.1,499','halalveda_new_pointers_hero_240x240.png','products/halal-veda-oil/'],
 ['Halal Veda Nourishing Shampoo · 250 ml','Rs.1,499','halalveda_shampoo_hero_image_5151791c-8522-4c8d-b841-d82323c6888d_240x240.png','products/halal-veda-nourishing-shampoo/'],
 ['Halal Veda Oil · 2 bottles bundle','Rs.2,297','halalveda_2_oil_bbundle_240x240.png','products/halal-veda-oil-2-bottles-bundle/'],
 ['Halal Veda Oil + Shampoo bundle','Rs.2,599','halalveda_shampoo_hero_image_5151791c-8522-4c8d-b841-d82323c6888d_240x240.png','products/halal-veda-oil-shampoo-bundle/']];
document.querySelectorAll('product-recommendations').forEach(function(el){
  if(el.textContent.trim())return;
  el.innerHTML='<div class="hv-related"><h2>You may also like</h2><div class="hv-related__grid">'+
    items.filter(function(i){return location.pathname.indexOf(i[3])===-1}).slice(0,4).map(function(i){
      return '<a class="hv-related__card" href="'+ROOT+i[3]+'"><img src="'+ROOT+'assets/media/'+i[2]+'" alt="'+i[0]+'" loading="lazy">'+
        '<b>'+i[0]+'</b><span>'+i[1]+'</span></a>'}).join('')+'</div></div>';
});
})();
