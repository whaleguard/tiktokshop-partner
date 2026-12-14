/* BISTRA KOREA front-end: menu, video, reveal, CMS content, inquiry form */
(function () {
  'use strict';
  var B = window.BISTRA || {};
  var LANG = B.lang || document.documentElement.lang.slice(0, 2);
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function api(path, opt) {
    opt = opt || {};
    var h = { apikey: B.key, 'Content-Type': 'application/json' };
    for (var k in (opt.headers || {})) h[k] = opt.headers[k];
    return fetch(B.sb + path, { method: opt.method || 'GET', headers: h, body: opt.body });
  }

  /* ---------- mobile menu ---------- */
  var burger = $('.burger'), mnav = $('#mnav');
  function setMenu(open) {
    if (!mnav) return;
    mnav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('menu-open', open);
    burger.innerHTML = open
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(!mnav.classList.contains('open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mnav.classList.contains('open')) { setMenu(false); burger.focus(); } });
    $$('a', mnav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    window.addEventListener('resize', function () { if (innerWidth > 1180) setMenu(false); });
  }

  /* ---------- language memory (explicit choice only) ---------- */
  $$('a[hreflang]').forEach(function (a) {
    a.addEventListener('click', function () { try { localStorage.setItem('bistra_lang', a.getAttribute('hreflang').slice(0, 2)); } catch (e) {} });
  });

  /* ---------- videos ---------- */
  var ICON_PAUSE = '<svg viewBox="0 0 16 16"><path d="M5 3v10M11 3v10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  var ICON_PLAY = '<svg viewBox="0 0 16 16"><path d="M4 2.5v11l9-5.5z" fill="currentColor"/></svg>';
  $$('.vctl').forEach(function (btn) {
    if (btn.parentNode.querySelector('.hero-reel')) return;
    var v = btn.parentNode.querySelector('video');
    if (!v) { btn.hidden = true; return; }
    function sync() {
      var paused = v.paused;
      btn.setAttribute('aria-label', paused ? btn.dataset.play : btn.dataset.pause);
      btn.innerHTML = paused
        ? '<svg viewBox="0 0 16 16"><path d="M4 2.5v11l9-5.5z" fill="currentColor"/></svg>'
        : '<svg viewBox="0 0 16 16"><path d="M5 3v10M11 3v10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
    btn.addEventListener('click', function () { v.dataset.user = 1; if (v.paused) v.play(); else v.pause(); });
    v.addEventListener('play', sync); v.addEventListener('pause', sync);
    if (reduce) { v.removeAttribute('autoplay'); v.pause(); }
    sync();
  });
  if (!reduce) $$('video[autoplay]').forEach(function (v) {
    var go = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    go(); v.addEventListener('canplay', go, { once: true });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && v.paused && !v.dataset.user) go(); });
  });
  if (reduce) $$('video[autoplay]').forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); });
  $$('video').forEach(function (v) {
    v.addEventListener('error', function () {
      if (v.dataset.dead) return; v.dataset.dead = 1;
      var img = document.createElement('img'); img.src = v.getAttribute('poster'); img.alt = ''; v.parentNode.replaceChild(img, v);
      var c = img.parentNode.parentNode.querySelector('.vctl'); if (c) c.hidden = true;
    }, true);
  });

  /* ---------- reveal ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });



  /* ---------- hero reel: city film + live-commerce samples, crossfade ---------- */
  var reelBox = $('.hero-reel');
  if (reelBox && !reduce) {
    var vids = $$('video', reelBox), idx = 0, reelPaused = false, timer = null;
    $$('video[data-reel]', reelBox).forEach(function (v) { v.src = v.dataset.reel; v.preload = 'auto'; });
    var show = function (n) {
      var prev = vids[idx]; idx = n; var cur = vids[idx];
      cur.currentTime = 0; var p = cur.play(); if (p && p.catch) p.catch(function () {});
      reelBox.classList.add('started');
      vids.forEach(function (v) { v.classList.toggle('cur', v === cur); });
      setTimeout(function () { if (prev !== cur) prev.pause(); }, 1500);
    };
    var next = function () { if (!reelPaused && !document.hidden) show((idx + 1) % vids.length); };
    timer = setInterval(next, 5200);
    var rc = reelBox.parentNode.querySelector('.vctl');
    if (rc) rc.addEventListener('click', function () {
      reelPaused = !reelPaused; var v = vids[idx];
      if (reelPaused) v.pause(); else { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      rc.innerHTML = reelPaused ? ICON_PLAY : ICON_PAUSE;
      rc.setAttribute('aria-label', reelPaused ? rc.dataset.play : rc.dataset.pause);
    });
  }

  /* ---------- company film (YouTube, KR/JP) ---------- */
  function ytId(u) { var m = String(u || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/); return m ? m[1] : (/^[\w-]{11}$/.test(u) ? u : ''); }
  function setupVideos(map) {
    $$('[data-yt]').forEach(function (sec) {
      var ids = {};
      ['ko', 'ja'].forEach(function (k) { var id = ytId(map[k]); if (id) ids[k] = id; });
      var keys = Object.keys(ids);
      if (!keys.length) return;
      var frame = sec.querySelector('iframe');
      var pick = function (k) {
        frame.src = 'https://www.youtube-nocookie.com/embed/' + ids[k] + '?rel=0&modestbranding=1&playsinline=1';
        $$('[data-v]', sec).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === k ? 'true' : 'false'); });
      };
      $$('[data-v]', sec).forEach(function (b) {
        if (!ids[b.dataset.v]) b.hidden = true;
        b.addEventListener('click', function () { pick(b.dataset.v); });
      });
      if (keys.length < 2) sec.querySelector('.vid-tabs').hidden = true;
      pick(ids[sec.dataset.pref] ? sec.dataset.pref : keys[0]);
      sec.hidden = false;
    });
  }
  var ytSec = $('[data-yt]');
  if (ytSec) {
    var built = {}; try { built = JSON.parse(ytSec.dataset.yt || '{}'); } catch (e) {}
    if (built.ko || built.ja) setupVideos(built);
    else api('/rest/v1/bistra_entities?select=data&kind=eq.partner&key=eq.youtube&status=eq.published&limit=1')
      .then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) { if (rows[0] && rows[0].data) setupVideos(rows[0].data); }).catch(function () {});
  }

  /* ---------- CMS: facility / partner status ---------- */
  if ($('[data-facility]') || $('[data-status]')) {
    api('/rest/v1/bistra_entities?select=key,data&kind=eq.facility&status=eq.published').then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) {
      var path = document.body.dataset.path || '';
      rows.forEach(function (row) {
        var st = row.data && row.data.status && (row.data.status[LANG] || row.data.status.en);
        if (!st) return;
        $$('[data-facility="' + row.key + '"]').forEach(function (el) { el.textContent = st; });
        if (path === 'offline/' + row.key) $$('[data-status]').forEach(function (el) { el.textContent = st; });
      });
    }).catch(function () {});
  }

  /* ---------- CMS: posts ---------- */
  var root = B.root || '../';
  function U(path, q) { return root + LANG + '/' + (B.flat ? path.replace(/\//g, '-') + '.html' : path + '/') + (q || ''); }
  function postCard(p) {
    var cover = p.cover ? '<div class="ph"><img src="' + esc(p.cover) + '" alt="" loading="lazy"></div>' : '';
    return '<a class="guide in" href="' + U('insights/post', '?slug=' + encodeURIComponent(p.slug)) + '">' + cover +
      '<div class="b"><small>' + esc(p.category) + '</small><h3>' + esc(p.title) + '</h3><p>' + esc(p.summary) + '</p></div></a>';
  }
  var postList = $('[data-posts]');
  if (postList) {
    api('/rest/v1/bistra_posts?select=slug,category,title,summary,cover,published_at&status=eq.published&lang=eq.' + LANG + '&order=published_at.desc.nullslast&limit=30')
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) { if (rows.length) postList.insertAdjacentHTML('afterbegin', rows.map(postCard).join('')); }).catch(function () {});
  }
  var post = $('[data-post]');
  if (post) {
    var slug = new URLSearchParams(location.search).get('slug') || '';
    api('/rest/v1/bistra_posts?select=*&status=eq.published&lang=eq.' + LANG + '&slug=eq.' + encodeURIComponent(slug) + '&limit=1')
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        var p = rows[0];
        if (!p) { location.replace(U('insights')); return; }
        document.title = p.title + ' | BISTRA KOREA';
        $('[data-post-title]').textContent = p.title;
        var cr = $('.crumbs [aria-current]'); if (cr) cr.textContent = p.title;
        $('[data-post-meta]').textContent = (p.category || '') + (p.published_at ? ' · ' + p.published_at.slice(0, 10) : '');
        if (p.cover) { var c = $('[data-post-cover]'); c.hidden = false; c.innerHTML = '<img src="' + esc(p.cover) + '" alt="">'; }
        $('[data-post-body]').innerHTML = String(p.body || '').split(/\n{2,}/).map(function (para) { return '<p>' + esc(para).replace(/\n/g, '<br>') + '</p>'; }).join('');
      }).catch(function () {});
  }

  /* ---------- complete page ---------- */
  var refEl = $('[data-ref]');
  if (refEl) {
    var ref = new URLSearchParams(location.search).get('ref') || '';
    try { ref = ref || sessionStorage.getItem('bistra_ref') || ''; } catch (e) {}
    if (/^BK-[A-Z0-9-]{6,36}$/.test(ref)) refEl.textContent = ref;
    else { $('[data-ref-box]').hidden = true; $('[data-ref-none]').hidden = false; }
  }

  /* ---------- inquiry form ---------- */
  var form = $('#inq');
  if (!form) return;
  var MSG = JSON.parse(form.dataset.msg || '{}');
  var tabs = $$('.kind-tabs button');
  var started = Date.now();
  var busy = false;
  var KINDS = ['brand', 'ads', 'center', 'creator', 'partner', 'logistics', 'general'];

  function setKind(k) {
    if (KINDS.indexOf(k) < 0) k = 'brand';
    form.elements.kind.value = k;
    tabs.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.kind === k ? 'true' : 'false'); });
    $$('.kind-group', form).forEach(function (g) { var on = g.dataset.group === k; g.hidden = !on; g.disabled = !on; });
    $$('.fld.err', form).forEach(function (f) { f.classList.remove('err'); });
  }
  tabs.forEach(function (b) { b.addEventListener('click', function () { setKind(b.dataset.kind); }); });
  var qs = new URLSearchParams(location.search);
  setKind(qs.get('type') || 'brand');
  var pkg = qs.get('pkg');
  if (pkg && /^(START|GROWTH|COMMERCE)$/.test(pkg) && !form.elements.message.value) form.elements.message.value = 'Package: ' + pkg + '\n';
  var tgt = qs.get('target');
  if (tgt === 'kr2jp' || tgt === 'jp2kr') {
    var want = tgt === 'kr2jp' ? 'Japan' : 'Korea';
    $$('input[name="target"]', form).forEach(function (c) { if (c.value === want) c.checked = true; });
  }
  // today as min date for visit requests
  $$('input[type=date]', form).forEach(function (d) { d.min = new Date(Date.now() + 864e5).toISOString().slice(0, 10); });

  function fail(fld, msg) {
    if (!fld) return;
    fld.classList.add('err');
    var m = fld.querySelector('.msg'); if (m) m.textContent = msg;
  }
  function clear(fld) { fld.classList.remove('err'); var m = fld.querySelector('.msg'); if (m) m.textContent = ''; }
  form.addEventListener('input', function (e) { var f = e.target.closest('.fld'); if (f) clear(f); });
  form.addEventListener('change', function (e) { var f = e.target.closest('.fld'); if (f) clear(f); });

  function activeGroup() { return $('.kind-group[data-group="' + form.elements.kind.value + '"]', form); }

  function validate() {
    var ok = true;
    $$('.fld', form).forEach(clear);
    var name = form.elements.name.value.trim();
    if (!name) { fail($('[data-f=name]', form), MSG.required); ok = false; }
    var email = form.elements.email.value.trim(), phone = form.elements.phone.value.trim();
    if (!email && !phone) { fail($('[data-f=email]', form), MSG.contact_hint); fail($('[data-f=phone]', form), MSG.contact_hint); ok = false; }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { fail($('[data-f=email]', form), MSG.bad_email); ok = false; }
    if (phone && !/^[+0-9()\-\s]{7,20}$/.test(phone)) { fail($('[data-f=phone]', form), MSG.required); ok = false; }
    var g = activeGroup();
    $$('[required]', g).forEach(function (inp) { if (!String(inp.value).trim()) { fail(inp.closest('.fld'), MSG.required); ok = false; } });
    $$('[data-req="1"]', g).forEach(function (f) { if (!f.querySelector('input:checked')) { fail(f, MSG.required); ok = false; } });
    if (!form.elements.message.value.trim()) { fail($('[data-f=message]', form), MSG.required); ok = false; }
    var files = form.elements.file.files || [];
    for (var i = 0; i < files.length; i++) {
      var fl = files[i];
      if (files.length > 5 || fl.size > 10 * 1024 * 1024 || !/\.(pdf|jpe?g|png)$/i.test(fl.name) || (fl.type && !/^(application\/pdf|image\/(jpeg|png))$/.test(fl.type))) { fail($('[data-f=file]', form), MSG.bad_file); ok = false; break; }
    }
    if (!form.elements.consent.checked) { fail($('[data-f=consent]', form), MSG.required); ok = false; }
    if (!ok) { var first = $('.fld.err input, .fld.err select, .fld.err textarea', form); if (first) first.focus(); }
    return ok;
  }

  function makeRef() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    var a = new Uint8Array(4); (window.crypto || window.msCrypto).getRandomValues(a);
    var r = Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').toUpperCase();
    return 'BK-' + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + '-' + r;
  }

  function collectFields() {
    var out = {};
    $$('input, select, textarea', activeGroup()).forEach(function (inp) {
      if (!inp.name || inp.name === 'company') return;
      if (inp.type === 'checkbox') { (out[inp.name] = out[inp.name] || []); if (inp.checked) out[inp.name].push(inp.value); }
      else if (inp.type === 'radio') { if (inp.checked) out[inp.name] = inp.value; }
      else if (String(inp.value).trim()) out[inp.name] = String(inp.value).trim();
    });
    if (tgt) out.direction = tgt;
    if (pkg) out.package = pkg;
    return out;
  }

  function safeName(n) { return n.normalize('NFKD').replace(/[^\w.\-]+/g, '_').slice(-80); }

  function upload(ref, files) {
    var list = Array.prototype.slice.call(files || []);
    return list.reduce(function (pr, f, i) {
      return pr.then(function (acc) {
        var path = 'inquiry/' + ref + '/' + (i + 1) + '-' + safeName(f.name);
        return fetch(B.sb + '/storage/v1/object/bistra-uploads/' + path, {
          method: 'POST', headers: { apikey: B.key, 'Content-Type': f.type || 'application/octet-stream', 'x-upsert': 'false' }, body: f
        }).then(function (r) {
          if (!r.ok) throw new Error('upload');
          acc.push({ path: path, name: f.name, size: f.size, type: f.type }); return acc;
        });
      });
    }, Promise.resolve([]));
  }

  var status = $('.form-status', form), btn = $('button[type=submit]', form), btnHTML = btn.innerHTML;
  function setBusy(on) {
    busy = on; btn.disabled = on; btn.setAttribute('aria-busy', on ? 'true' : 'false');
    btn.innerHTML = on ? esc(MSG.sending) : btnHTML;
  }
  function showErr(m) { status.className = 'form-status err'; status.textContent = m; status.focus && status.setAttribute('tabindex', '-1'); status.focus(); }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    status.className = 'form-status'; status.textContent = '';
    if (!validate()) return;
    var ref = makeRef();
    var done = function () {
      try { sessionStorage.setItem('bistra_ref', ref); } catch (x) {}
      location.href = U('contact/complete', '?ref=' + encodeURIComponent(ref));
    };
    // bots: honeypot or instant submit → silently "succeed" without saving
    if (form.elements.website.value || Date.now() - started < 2500) { setBusy(true); setTimeout(done, 600); return; }
    setBusy(true);
    var g = activeGroup();
    var company = (g.querySelector('[name=company]') || {}).value || '';
    var country = (g.querySelector('[name=country]') || {}).value || '';
    upload(ref, form.elements.file.files).then(function (files) {
      var row = {
        ref: ref, kind: form.elements.kind.value, lang: LANG, country: country.trim().slice(0, 80),
        name: form.elements.name.value.trim().slice(0, 80), email: form.elements.email.value.trim().slice(0, 160), phone: form.elements.phone.value.trim().slice(0, 40),
        company: company.trim().slice(0, 120), message: form.elements.message.value.trim().slice(0, 4000),
        fields: collectFields(), files: files, consent: true, source: (document.referrer || '').slice(0, 300) + ' → ' + location.pathname
      };
      return api('/rest/v1/bistra_inquiries', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(row) });
    }).then(function (r) {
      if (r.ok) { done(); return; }
      return r.text().then(function (t) {
        setBusy(false);
        showErr(/too many/i.test(t) ? MSG.too_many : MSG.fail);
      });
    }).catch(function () { setBusy(false); showErr(MSG.fail); });
  });
})();
