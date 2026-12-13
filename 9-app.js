/* زعرب — محرك الموقع */
(function () {
  var Z = window.ZAARAB;
  var CART = 'zaarab-ember-cart-v1';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var easeInOut = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  var money = function (n) { return n + ' ج'; };

  function itemBySlug(s) { for (var i = 0; i < Z.items.length; i++) if (Z.items[i].slug === s) return Z.items[i]; return null; }
  function sizesOf(it) { return Z.sizeOrder.filter(function (s) { return it.prices[s] != null; }); }
  function minPrice(it) { var m = Infinity; for (var k in it.prices) if (it.prices[k] < m) m = it.prices[k]; return m; }

  /* ---------- السلة ---------- */
  function readCart() {
    try { var a = JSON.parse(localStorage.getItem(CART) || '[]'); return Array.isArray(a) ? a.filter(function (l) { return itemBySlug(l.slug) && l.qty > 0; }) : []; }
    catch (e) { return []; }
  }
  function writeCart(l) { try { localStorage.setItem(CART, JSON.stringify(l)); } catch (e) {} paint(); }
  function addLine(slug, size, qty) {
    var l = readCart(), f = null;
    for (var i = 0; i < l.length; i++) if (l[i].slug === slug && l[i].size === size) f = l[i];
    if (f) f.qty += qty || 1; else l.push({ slug: slug, size: size, qty: qty || 1 });
    writeCart(l);
  }
  function cartCount() { return readCart().reduce(function (a, l) { return a + l.qty; }, 0); }
  function cartTotal() { return readCart().reduce(function (a, l) { var it = itemBySlug(l.slug); return a + (it ? it.prices[l.size] * l.qty : 0); }, 0); }
  function paint() {
    var bar = $('[data-cartbar]');
    if (!bar) return;
    var n = cartCount();
    bar.classList.toggle('on', n > 0);
    var c = $('[data-cart-count]', bar); if (c) c.textContent = n + ' صنف';
    var t = $('[data-cart-total]', bar); if (t) t.textContent = money(cartTotal());
  }

  /* ---------- الهوم: منيو ---------- */
  function renderMenu() {
    var host = $('[data-menu]');
    if (!host) return;
    host.innerHTML = Z.items.map(function (it) {
      return '<li><a href="items.html#' + it.slug + '">' +
        '<span class="nm">' + it.name + '</span><span class="dots" aria-hidden="true"></span>' +
        '<span class="pr"><small>من</small>' + minPrice(it) + ' ج</span></a></li>';
    }).join('');
    var b = $('[data-branches]');
    if (b) b.innerHTML = Z.branches.map(function (x) {
      return '<div class="branch"><b>' + x.name + '</b><p>' + x.address + '</p></div>';
    }).join('');
    $$('[data-phone]').forEach(function (el) { el.textContent = Z.phoneLocal; el.setAttribute('href', 'tel:' + Z.phoneLocal); });
  }

  /* ---------- الهيرو: فيلم سكرول ---------- */
  function hero() {
    var track = $('[data-track]');
    if (!track) return;
    var tray = $('.tray', track), cheese = $('.cheese', track), burst = $('.burst', track),
        glow = $('.glow', track), shadow = $('.shadow', track), copy = $('.hero-copy', track), hint = $('.hint', track);
    var parts = $$('.p', burst);
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { if (burst) burst.style.opacity = 0; return; }

    var target = 0, cur = 0, ticking = false;
    function measure() {
      var r = track.getBoundingClientRect();
      var total = track.offsetHeight - window.innerHeight;
      target = clamp(-r.top / (total || 1), 0, 1);
      if (!ticking) { ticking = true; requestAnimationFrame(loop); }
    }
    function loop() {
      cur = lerp(cur, target, 0.14);
      if (Math.abs(cur - target) < 0.0004) cur = target;
      frame(cur);
      if (cur !== target) requestAnimationFrame(loop); else ticking = false;
    }
    function frame(p) {
      /* beat 1 — dolly in: 0 → .45 */
      var t1 = easeInOut(clamp(p / .45, 0, 1));
      /* beat 2 — float: .45 → .72 */
      var t2 = clamp((p - .45) / .27, 0, 1);
      /* beat 3 — burst: .72 → 1 */
      var t3 = clamp((p - .72) / .28, 0, 1);

      var scale = lerp(2.55, 1, t1);
      var tx = lerp(16, 0, t1), ty = lerp(13, 0, t1);
      var lift = -4 * t2, pull = lerp(1, .88, t2);

      /* explosion part of beat 3 */
      var rec = clamp(t3 / .78, 0, 1);
      var back = clamp((t3 - .94) / .06, 0, 1);
      var exScale = lerp(1, .55, easeOut(rec));
      var exOp = lerp(1, .28, rec);
      if (back > 0) { exScale = lerp(.55, 1, easeOut(back)); exOp = lerp(.28, 1, easeOut(back)); }

      var s = scale * pull * exScale;
      tray.style.transform = 'translate3d(' + tx + '%,' + (ty + lift) + '%,0) scale(' + s + ')';
      tray.style.opacity = exOp;
      cheese.style.transform = 'translate3d(' + (tx * 1.2) + '%,' + (ty * 1.2) + '%,0) scale(' + (lerp(3.3, 1.08, t1) * pull * exScale) + ')';
      cheese.style.opacity = String(lerp(.6, .12, t1) * exOp);

      glow.style.transform = 'scale(' + lerp(.85, 1.35, t2) + ')';
      glow.style.opacity = String(lerp(.18, .6, t2) * (1 - .6 * rec) + .35 * back);

      shadow.style.transform = 'translateY(' + lerp(26, 70, t2) + 'vh) scale(' + lerp(1, 1.25, t2) + ')';
      shadow.style.opacity = String(lerp(.5, .18, t2));

      var b = easeOut(clamp(t3 / .7, 0, 1));
      burst.style.opacity = String(clamp(b * 1.15, 0, 1) * (1 - back));
      var bs = lerp(.35, 2.05, b);
      burst.style.transform = 'scale(' + bs + ')';
      parts.forEach(function (el, i) {
        var ax = parseFloat(el.getAttribute('data-x')), ay = parseFloat(el.getAttribute('data-y'));
        var rot = parseFloat(el.getAttribute('data-r'));
        el.style.transform = 'translate(calc(-50% + ' + (ax * b * 46) + 'vmin), calc(-50% + ' + (ay * b * 46) + 'vmin)) rotate(' + (rot * b) + 'deg) scale(' + lerp(.6, 1.5, b) + ')';
      });

      copy.style.opacity = String(clamp(1 - p / .18, 0, 1));
      copy.style.transform = 'translateY(' + (-p * 60) + 'px)';
      hint.style.opacity = String(clamp(1 - p / .1, 0, 1));
    }
    function seed() {
      if (!burst || parts.length) return;
      var frag = document.createDocumentFragment();
      for (var i = 0; i < 34; i++) {
        var a = (i / 34) * Math.PI * 2 + (i % 3) * .12;
        var sp = .55 + (i % 5) * .12;
        var el = document.createElement('i');
        el.className = 'p' + (i % 4 === 0 ? ' g' : (i % 3 === 0 ? ' s' : ''));
        el.setAttribute('data-x', (Math.cos(a) * sp).toFixed(3));
        el.setAttribute('data-y', (Math.sin(a) * sp).toFixed(3));
        el.setAttribute('data-r', String((i % 2 ? 1 : -1) * (120 + i * 7)));
        frag.appendChild(el);
      }
      burst.appendChild(frag);
      parts = $$('.p', burst);
    }
    seed();
    frame(0);
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    measure();
  }

  /* ---------- صفحة الأصناف ---------- */
  function items() {
    var host = $('[data-items]');
    if (!host) return;
    host.innerHTML = Z.items.map(function (it) {
      var chips = sizesOf(it).map(function (s, i) {
        return '<button class="size" type="button" data-size="' + s + '" data-price="' + it.prices[s] + '" aria-pressed="' + (i === 0) + '">' +
          '<span>' + Z.sizes[s].short + '</span><small>' + it.prices[s] + ' ج</small></button>';
      }).join('');
      return '<article class="item" id="' + it.slug + '" data-slug="' + it.slug + '" data-cat="' + it.cat + '">' +
        '<figure><img src="' + it.img + '" alt="' + it.alt + '" loading="lazy" width="900" height="560"></figure>' +
        '<div class="body"><h3>' + it.name + '</h3><p>' + it.desc + '</p>' +
        '<div class="sizes" role="group" aria-label="اختار المقاس">' + chips + '</div>' +
        '<div class="item-foot"><span style="color:var(--brass);font-size:14px">من ' + minPrice(it) + ' ج</span>' +
        '<button class="btn-add" type="button" data-add>أضف للطلب</button></div></div></article>';
    }).join('');

    host.addEventListener('click', function (e) {
      var sz = e.target.closest('.size');
      if (sz) { $$('.size', sz.parentNode).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); sz.setAttribute('aria-pressed', 'true'); return; }
      var add = e.target.closest('[data-add]');
      if (add) {
        var card = add.closest('.item');
        var picked = $('.size[aria-pressed="true"]', card) || $('.size', card);
        addLine(card.getAttribute('data-slug'), picked.getAttribute('data-size'), 1);
        add.textContent = 'اتضاف ✓'; add.classList.add('done');
        setTimeout(function () { add.textContent = 'أضف للطلب'; add.classList.remove('done'); }, 1500);
      }
    });

    var chipsHost = $('[data-filters]');
    if (chipsHost) {
      chipsHost.innerHTML = Z.categories.map(function (c, i) {
        return '<button class="chip" type="button" data-cat="' + c.id + '" aria-pressed="' + (i === 0) + '">' + c.label + '</button>';
      }).join('');
      chipsHost.addEventListener('click', function (e) {
        var b = e.target.closest('.chip'); if (!b) return;
        $$('.chip', chipsHost).forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        var cat = b.getAttribute('data-cat');
        $$('.item', host).forEach(function (card) { card.style.display = (cat === 'all' || card.getAttribute('data-cat') === cat) ? '' : 'none'; });
      });
    }
    paint();
  }

  /* ---------- صفحة الطلب ---------- */
  function order() {
    var host = $('[data-cart]');
    if (!host) return;
    var mode = 'delivery';

    function render() {
      var l = readCart();
      if (!l.length) {
        host.innerHTML = '<div class="empty">السلة لسه فاضية.<br><a href="items.html">اختار من الأصناف</a> الأول.</div>' +
          '<div class="total"><span>الإجمالي</span><b>' + money(0) + '</b></div>';
        return;
      }
      host.innerHTML = l.map(function (x, i) {
        var it = itemBySlug(x.slug);
        return '<div class="line"><div><div class="nm">' + it.name + '</div><div class="sz">' + Z.sizes[x.size].label + ' · ' + it.prices[x.size] + ' ج</div></div>' +
          '<div class="qty"><button type="button" data-dec="' + i + '" aria-label="قلل">−</button><span>' + x.qty + '</span>' +
          '<button type="button" data-inc="' + i + '" aria-label="زود">+</button>' +
          '<button type="button" class="rm" data-rm="' + i + '">شيل</button></div></div>';
      }).join('') + '<div class="total"><span>الإجمالي</span><b>' + money(cartTotal()) + '</b></div>';
    }
    host.addEventListener('click', function (e) {
      var l = readCart();
      var inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]'), rm = e.target.closest('[data-rm]');
      if (inc) { l[+inc.getAttribute('data-inc')].qty++; writeCart(l); render(); }
      if (dec) { var i = +dec.getAttribute('data-dec'); l[i].qty--; writeCart(l.filter(function (x) { return x.qty > 0; })); render(); }
      if (rm) { var j = +rm.getAttribute('data-rm'); l.splice(j, 1); writeCart(l); render(); }
    });

    var seg = $('[data-seg]');
    if (seg) seg.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      mode = b.getAttribute('data-mode');
      $$('button', seg).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      var addr = $('[data-addr]'); if (addr) addr.hidden = mode !== 'delivery';
    });

    var sel = $('[data-branch]');
    if (sel) sel.innerHTML = Z.branches.map(function (b) { return '<option>' + b.name + '</option>'; }).join('');

    var form = $('[data-form]');
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('[data-err]');
      var name = $('#f-name').value.trim(), phone = $('#f-phone').value.trim();
      var addr = mode === 'delivery' ? $('#f-addr').value.trim() : '';
      if (readCart().length === 0) { err.textContent = 'ضيف صنف واحد على الأقل الأول.'; return; }
      if (name.length < 3) { err.textContent = 'اكتب اسمك بالكامل.'; return; }
      if (!/^0?1[0-9]{9}$/.test(phone.replace(/\s|-/g, ''))) { err.textContent = 'رقم الموبايل لازم يبقى 11 رقم ويبدأ بـ 01.'; return; }
      if (mode === 'delivery' && addr.length < 8) { err.textContent = 'اكتب العنوان بالتفصيل عشان الطلب يوصل.'; return; }
      err.textContent = '';
      var lines = readCart().map(function (x) {
        var it = itemBySlug(x.slug);
        return '• ' + it.name + ' — ' + Z.sizes[x.size].label + ' × ' + x.qty + ' = ' + (it.prices[x.size] * x.qty) + ' ج';
      }).join('\n');
      var msg = 'طلب زعرب للكنافة النابلسية\n' + lines + '\n\nالإجمالي: ' + cartTotal() + ' ج' +
        '\n' + (mode === 'delivery' ? 'توصيل' : 'استلام من الفرع') +
        '\nالاسم: ' + name + '\nالموبايل: ' + phone +
        '\nالفرع: ' + ($('[data-branch]').value || '') +
        (addr ? '\nالعنوان: ' + addr : '') +
        ($('#f-notes').value.trim() ? '\nملاحظات: ' + $('#f-notes').value.trim() : '') +
        '\nالدفع: كاش عند الاستلام';
      window.open('https://wa.me/' + Z.phoneIntl + '?text=' + encodeURIComponent(msg), '_blank');
    });

    render();
    paint();
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderMenu(); hero(); items(); order(); paint();
  });
})();
