/* GYM PRO — app.js : counters, tabs + canvas chart, search, pricing, slider, FAQ, form, GSAP */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Mobile menu ----------
     FIX: .mobile-menu{display:flex} in CSS used to override the [hidden]
     attribute, so toggling hidden did nothing and the menu stayed open.
     CSS now has .mobile-menu[hidden]{display:none!important}. This is a
     single setMenu() source of truth: hamburger toggles, the ✕ button in
     the menu closes, any link closes, ESC closes, and tapping outside
     the header closes. */
  var menuBtn = $('#menuBtn'), mobileMenu = $('#mobileMenu'), menuCloseBtn = $('#menuCloseBtn');
  function setMenu(open) {
    if (!menuBtn || !mobileMenu) return;
    mobileMenu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    menuBtn.textContent = open ? '✕' : '☰';
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', function (e) { e.stopPropagation(); setMenu(mobileMenu.hidden); });
    if (menuCloseBtn) menuCloseBtn.addEventListener('click', function () { setMenu(false); });
    $$('#mobileMenu a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('click', function (e) {
      if (!mobileMenu.hidden && !e.target.closest('.nav')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !mobileMenu.hidden) { setMenu(false); menuBtn.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980 && !mobileMenu.hidden) setMenu(false);
    });
  }

  /* ---------- Scroll reveal (IntersectionObserver, GSAP optional) ---------- */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------- Animated counters ---------- */
  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-target'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduceMotion) { el.textContent = target.toLocaleString('en-US') + suffix; return; }
    var start = null, dur = 1600;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('en-US') + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = $$('.counter');
  if ('IntersectionObserver' in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { animateCounter(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  } else { counters.forEach(animateCounter); }

  /* ---------- Dashboard data + canvas chart ---------- */
  var chartData = {
    members:     { title: 'الأعضاء الجدد — آخر 7 أيام', value: '+184 عضو هذا الأسبوع', cur: [22, 31, 26, 38, 29, 44, 36], prev: [15, 22, 20, 25, 21, 30, 24] },
    subs:        { title: 'الاشتراكات الجديدة — آخر 7 أيام', value: '+96 اشتراك هذا الأسبوع', cur: [12, 18, 15, 22, 17, 26, 20], prev: [9, 12, 11, 14, 12, 17, 13] },
    attendance:  { title: 'الحضور اليومي — آخر 7 أيام', value: '312 عضو حضروا اليوم', cur: [240, 285, 262, 310, 295, 330, 312], prev: [210, 240, 228, 265, 250, 285, 268] },
    revenue:     { title: 'الإيراد اليومي (جنيه) — آخر 7 أيام', value: '18,450 ج اليوم', cur: [12400, 15800, 13900, 17200, 16100, 19800, 18450], prev: [9800, 11200, 10500, 12800, 11900, 14200, 13100] }
  };
  var canvas = $('#dashChart');
  var chartSummary = $('#chartSummary');
  var currentTabKey = 'members';
  function drawChart(key) {
    if (!canvas || !canvas.getContext) return;
    var d = chartData[key] || chartData.members;
    currentTabKey = key in chartData ? key : 'members';
    $('#chartTitle').textContent = d.title;
    $('#chartValue').textContent = d.value;
    if (chartSummary) chartSummary.textContent = d.title + ': ' + d.value + ' — القيم: ' + d.cur.join('، ');
    var ctx = canvas.getContext('2d');
    var W = canvas.width, H = canvas.height, pad = 34;
    ctx.clearRect(0, 0, W, H);
    var max = Math.max.apply(null, d.cur.concat(d.prev)) * 1.15;
    // grid lines
    ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1;
    for (var g = 0; g < 4; g++) { var y = pad + (H - pad * 2) * g / 3; ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - 10, y); ctx.stroke(); }
    function line(values, color, width) {
      ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round';
      values.forEach(function (v, i) {
        var x = pad + i * (W - pad - 14) / (values.length - 1);
        var y = H - pad - (v / max) * (H - pad * 2);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      // dots
      values.forEach(function (v, i) {
        var x = pad + i * (W - pad - 14) / (values.length - 1);
        var y = H - pad - (v / max) * (H - pad * 2);
        ctx.beginPath(); ctx.fillStyle = color; ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
      });
    }
    line(d.prev, '#4a5a50', 2);
    line(d.cur, '#C6FF3E', 3);
  }
  drawChart('members');

  /* Debounced resize: redraw the currently active tab's chart. */
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { drawChart(currentTabKey); }, 200);
  });

  $$('.tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      $$('.tab').forEach(function (t) { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      drawChart(tab.getAttribute('data-tab'));
    });
    /* Arrow keys (RTL: ArrowLeft = next tab, ArrowRight = previous tab). */
    tab.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      var tabs = $$('.tab');
      var idx = tabs.indexOf(tab);
      var nextIdx = e.key === 'ArrowLeft'
        ? (idx + 1) % tabs.length
        : (idx - 1 + tabs.length) % tabs.length;
      tabs[nextIdx].focus();
      tabs[nextIdx].click();
    });
  });

  /* ---------- Member search filter ---------- */
  var members = [
    { name: 'أحمد محمد', detail: 'باقة ذهبية • فرع مدينة نصر', status: 'نشط', cls: 'ok' },
    { name: 'سارة علي', detail: 'باقة بلاتينية • فرع المعادي', status: 'نشط', cls: 'ok' },
    { name: 'محمد حسن', detail: 'باقة فضية • فرع الجيزة', status: 'ينتهي خلال 3 أيام', cls: 'end' },
    { name: 'منى عبد الله', detail: 'باقة ذهبية • فرع مدينة نصر', status: 'نشط', cls: 'ok' },
    { name: 'عمر الشريف', detail: 'باقة شهرية • فرع التجمع', status: 'منتهي', cls: 'exp' },
    { name: 'ليلى إبراهيم', detail: 'باقة بلاتينية • فرع المعادي', status: 'نشط', cls: 'ok' },
    { name: 'كريم سامي', detail: 'باقة ذهبية • فرع الجيزة', status: 'ينتهي خلال 5 أيام', cls: 'end' },
    { name: 'نور الدين أحمد', detail: 'باقة فضية • فرع مدينة نصر', status: 'نشط', cls: 'ok' },
    { name: 'هند مصطفى', detail: 'باقة شهرية • فرع التجمع', status: 'منتهي', cls: 'exp' },
    { name: 'يوسف خالد', detail: 'باقة ذهبية • فرع المعادي', status: 'نشط', cls: 'ok' }
  ];
  var listEl = $('#memberList'), countEl = $('#memberCount'), searchEl = $('#memberSearch');
  /* Escape user-controlled text before it is interpolated into innerHTML. */
  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function renderMembers(q) {
    if (!listEl) return;
    q = (q || '').trim();
    var filtered = members.filter(function (m) {
      return !q || m.name.indexOf(q) !== -1 || m.detail.indexOf(q) !== -1 || m.status.indexOf(q) !== -1;
    });
    listEl.innerHTML = filtered.length ? filtered.map(function (m) {
      return '<li><span class="avatar">' + escapeHtml(m.name.charAt(0)) + '</span><div><b>' + escapeHtml(m.name) + '</b><small>' + escapeHtml(m.detail) + '</small></div><span class="pill ' + escapeHtml(m.cls) + '">' + escapeHtml(m.status) + '</span></li>';
    }).join('') : '<li>لا توجد نتائج مطابقة لـ «' + escapeHtml(q) + '» — جرّب اسم أو باقة أو حالة تانية.</li>';
    if (countEl) countEl.textContent = 'عرض ' + filtered.length + ' من ' + members.length + ' عضو';
  }
  renderMembers('');
  if (searchEl) searchEl.addEventListener('input', function () { renderMembers(searchEl.value); });

  /* ---------- Pricing toggle (yearly = 2 months free) ---------- */
  var monthlyBtn = $('#monthlyBtn'), yearlyBtn = $('#yearlyBtn');
  function setBilling(yearly) {
    if (!monthlyBtn || !yearlyBtn) return;
    monthlyBtn.classList.toggle('active', !yearly);
    yearlyBtn.classList.toggle('active', yearly);
    monthlyBtn.setAttribute('aria-pressed', String(!yearly));
    yearlyBtn.setAttribute('aria-pressed', String(yearly));
    $$('.price-card .amount[data-monthly]').forEach(function (el) {
      var val = yearly ? el.getAttribute('data-yearly') : el.getAttribute('data-monthly');
      el.classList.add('swap');
      setTimeout(function () { el.textContent = Number(val).toLocaleString('en-US'); el.classList.remove('swap'); }, 180);
    });
    $$('.price-card .price-note[data-monthly-note]').forEach(function (el) {
      el.textContent = yearly ? el.getAttribute('data-yearly-note') : el.getAttribute('data-monthly-note');
    });
  }
  if (monthlyBtn) monthlyBtn.addEventListener('click', function () { setBilling(false); });
  if (yearlyBtn) yearlyBtn.addEventListener('click', function () { setBilling(true); });

  /* ---------- Testimonial slider ---------- */
  var slides = $$('.slide'), dotsWrap = $('#dots'), current = 0, timer = null, sliderPaused = false;
  function stopAuto() { if (timer) { clearInterval(timer); timer = null; } }
  function showSlide(i) {
    if (!slides.length) return;
    current = (i + slides.length) % slides.length;
    slides.forEach(function (s, idx) { s.classList.toggle('active', idx === current); });
    if (dotsWrap) $$('button', dotsWrap).forEach(function (d, idx) { d.classList.toggle('active', idx === current); d.setAttribute('aria-selected', String(idx === current)); });
  }
  if (slides.length && dotsWrap) {
    slides.forEach(function (_, idx) {
      var b = document.createElement('button');
      b.setAttribute('aria-label', 'رأي رقم ' + (idx + 1));
      b.setAttribute('role', 'tab');
      b.addEventListener('click', function () { showSlide(idx); restartAuto(); });
      dotsWrap.appendChild(b);
    });
    showSlide(0);
    var prevBtn = $('#prevSlide'), nextBtn = $('#nextSlide'), pauseBtn = $('#pauseSlide');
    if (prevBtn) prevBtn.addEventListener('click', function () { showSlide(current - 1); restartAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { showSlide(current + 1); restartAuto(); });
    function restartAuto() { if (sliderPaused || reduceMotion) return; stopAuto(); timer = setInterval(function () { showSlide(current + 1); }, 5000); }
    function setPaused(paused) {
      sliderPaused = paused;
      if (paused) stopAuto(); else restartAuto();
      if (pauseBtn) {
        pauseBtn.textContent = paused ? '▶' : '⏸';
        pauseBtn.setAttribute('aria-pressed', String(paused));
        pauseBtn.setAttribute('aria-label', paused ? 'استئناف التشغيل التلقائي' : 'إيقاف التشغيل التلقائي');
      }
    }
    if (pauseBtn) pauseBtn.addEventListener('click', function () { setPaused(!sliderPaused); });
    restartAuto();
    var slider = $('#slider');
    if (slider) {
      slider.addEventListener('mouseenter', function () { stopAuto(); });
      slider.addEventListener('mouseleave', restartAuto);
      slider.addEventListener('focusin', function () { stopAuto(); });
      slider.addEventListener('focusout', function (e) {
        if (!slider.contains(e.relatedTarget)) restartAuto();
      });
    }
  }

  /* ---------- FAQ accordion ---------- */
  $$('.faq-item').forEach(function (item) {
    var btn = $('.faq-q', item), ans = $('.faq-a', item);
    if (!btn || !ans) return;
    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      $$('.faq-item.open').forEach(function (o) { o.classList.remove('open'); $('.faq-a', o).hidden = true; $('.faq-q', o).setAttribute('aria-expanded', 'false'); });
      if (!isOpen) { item.classList.add('open'); ans.hidden = false; btn.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ---------- Trial form validation ---------- */
  var form = $('#trialForm');
  if (form) {
    var errEl = $('#formError'), successEl = $('#formSuccess'), successText = $('#successText'), whatsappBtn = $('#whatsappTrialBtn');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var gym = form.gymName.value.trim();
      var owner = form.ownerName.value.trim();
      var phone = form.phone.value.trim().replace(/[\s-]/g, '');
      var email = form.email.value.trim();
      var size = form.size ? form.size.value : '';
      var error = '';
      if (gym.length < 2) error = 'من فضلك اكتب اسم الجيم أو النادي.';
      else if (owner.length < 2) error = 'من فضلك اكتب اسمك.';
      else if (!/^01[0-9]{9}$/.test(phone)) error = 'رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 01 — مثال: 01012345678.';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) error = 'البريد الإلكتروني مش صحيح — اتأكد منه وحاول تاني.';
      $$('input', form).forEach(function (i) { i.classList.remove('invalid'); });
      if (error) {
        errEl.textContent = error; errEl.hidden = false;
        if (gym.length < 2) form.gymName.classList.add('invalid');
        else if (owner.length < 2) form.ownerName.classList.add('invalid');
        else if (!/^01[0-9]{9}$/.test(phone)) form.phone.classList.add('invalid');
        else form.email.classList.add('invalid');
        errEl.focus && errEl.focus();
        return;
      }
      errEl.hidden = true;
      /* No backend yet: hand the signup to WhatsApp with a prefilled message.
         No phone number is invented — api.whatsapp.com/send with no phone
         opens WhatsApp so the visitor picks the recipient themselves. */
      var waMessage = 'أهلاً، أنا ' + owner + ' من ' + gym + ' (' + size + ')، عايز أفعّل تجربتي المجانية 14 يوم في جيم برو. موبايلي: ' + phone + '، إيميلي: ' + email;
      var waUrl = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(waMessage);
      if (whatsappBtn) whatsappBtn.href = waUrl;
      window.open(waUrl, '_blank', 'noopener');
      if (successText) successText.textContent = 'أهلًا بيك يا ' + owner + ' في ' + gym + '! فتحنا لك واتساب برسالة جاهزة — ابعتها وهنفعّل حسابك خلال دقائق.';
      successEl.hidden = false;
      form.querySelector('button[type="submit"]').disabled = true;
      successEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    });
    var resetBtn = $('#resetForm');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      form.reset(); successEl.hidden = true;
      if (whatsappBtn) whatsappBtn.href = '#';
      form.querySelector('button[type="submit"]').disabled = false;
    });
  }

  /* ---------- GSAP animations (guarded — site works without CDN) ---------- */
  function initGsap() {
    if (reduceMotion || typeof window.gsap === 'undefined') return;
    try {
      gsap.from('.hero-copy > *', { y: 28, opacity: 0, duration: 0.8, stagger: 0.09, ease: 'power3.out', clearProps: 'all' });
      gsap.from('.hero-visual', { y: 34, opacity: 0, duration: 0.9, delay: 0.25, ease: 'power3.out', clearProps: 'all' });
      if (window.ScrollTrigger && typeof gsap.registerPlugin === 'function') {
        gsap.registerPlugin(ScrollTrigger);
        gsap.utils.toArray('.features-grid .card, .price-card').forEach(function (el, i) {
          gsap.from(el, { y: 36, opacity: 0, duration: 0.7, delay: (i % 4) * 0.07, ease: 'power3.out', clearProps: 'all',
            scrollTrigger: { trigger: el, start: 'top 88%' } });
        });
      }
    } catch (err) { /* animations are enhancement only — content stays visible via .reveal fallback */ }
  }
  // GSAP loads with defer; wait briefly for it, then init (or skip if absent)
  if (document.readyState === 'complete') setTimeout(initGsap, 120);
  else window.addEventListener('load', function () { setTimeout(initGsap, 120); });
})();
