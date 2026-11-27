/* Motor de la presentación: dirigido por datos (slides.js + sc004.js). Vanilla JS, sin dependencias. */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); };
  var reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduced = function () { return reduceMq.matches; };

  var SVG_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor" fill-opacity=".14" stroke-width="2"/><path d="M7.5 12.5l3 3 6-7"/></svg>';
  var SVG_WAIT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor" fill-opacity=".14" stroke-width="2"/><path d="M12 7v5.5l3.5 2"/></svg>';
  var SVG_ARROWS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg>';

  /* ------------------------------------------------------------------ */
  /* Renderers por tipo. Cada uno devuelve { html, steps, ui?, ... }     */
  /* ------------------------------------------------------------------ */
  function linksHtml(def) {
    if (!def.links || !def.links.length) return '';
    return '<ul class="links">' + def.links.map(function (l) {
      return '<li><a href="' + esc(l.href) + '" target="_blank" rel="noopener noreferrer">' + esc(l.t) + '</a></li>';
    }).join('') + '</ul>';
  }
  function headHtml(def) {
    return '<div class="head"><h2>' + esc(def.title) + '</h2>' + (def.sub ? '<p class="sub">' + esc(def.sub) + '</p>' : '') + '</div>';
  }

  var R = {};

  R.title = function (d) {
    return {
      steps: 1,
      html: '<div class="layout"><div class="title-wrap">' +
        '<img src="assets/logo.svg" alt="Logo de KuyayPet">' +
        '<h1>' + esc(d.title) + '</h1>' +
        '<p class="title-sub">' + esc(d.sub) + '</p>' +
        '<div class="hints">' + (d.hints || []).map(function (h) {
          return '<span><kbd>' + esc(h[0]) + '</kbd>' + esc(h[1]) + '</span>';
        }).join('') + '</div></div></div>'
    };
  };

  R.timeline = function (d) {
    var n = d.items.length, hasC = !!d.callout, steps = n + (hasC ? 1 : 0);
    var items = d.items.map(function (it, i) {
      return '<div class="tl-i ' + (i % 2 === 0 ? 'up' : 'dn') + '" data-k="' + i + '" style="--c:' + (i + 1) + '">' +
        '<div class="tl-l"><b>' + esc(it.t) + '</b>' + (it.m ? '<span>' + esc(it.m) + '</span>' : '') + '</div>' +
        '<div class="tl-n" aria-hidden="true">' + (i + 1) + '</div></div>';
    }).join('');
    var callout = '';
    if (hasC) {
      var ks = [n].concat(d.callout.also || []).join(' ');
      callout = '<div class="callout" data-k="' + ks + '"><b>' + esc(d.callout.t) + '</b>' + (d.callout.d ? '<span>' + esc(d.callout.d) + '</span>' : '') + '</div>';
    }
    return {
      steps: steps, timelineN: n,
      html: '<div class="layout flow">' + headHtml(d) +
        '<div class="tl" style="--n:' + n + ';--lh:calc(var(--u)*' + (d.lh || 7) + ')"><div class="rail"><i></i></div>' + items + '</div>' +
        callout + linksHtml(d) + '</div>'
    };
  };

  R.facts = function (d) {
    var maxStep = 0;
    var rows = d.rows.map(function (r, i) {
      var k = r.step != null ? r.step : i; if (k > maxStep) maxStep = k;
      var v = r.chips ? r.chips.map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join('') : esc(r.v);
      return '<li data-k="' + k + '"><span class="k">' + esc(r.k) + '</span><span class="v">' + v + '</span></li>';
    }).join('');
    return { steps: maxStep + 1, html: '<div class="layout flow">' + headHtml(d) + '<ul class="facts">' + rows + '</ul>' + linksHtml(d) + '</div>' };
  };

  R.metrics = function (d) {
    var m = d.metrics.map(function (x, i) {
      return '<div class="m" data-k="' + i + '"><div class="big">' + esc(x.n) + '<small>/' + esc(x.of) + '</small></div>' +
        '<div class="lab"><b>' + esc(x.t) + '</b>' + (x.d ? '<span>' + esc(x.d) + '</span>' : '') + '</div></div>';
    }).join('');
    var rel = '<div class="box" data-k="3"><h3>' + esc(d.related.t) + '</h3><ul class="tick">' +
      d.related.items.map(function (t) { return '<li>' + SVG_CHECK + '<span>' + esc(t) + '</span></li>'; }).join('') + '</ul></div>';
    var cr = '<div class="box" data-k="4"><h3>' + esc(d.criteria.t) + '</h3><ul class="tick">' +
      d.criteria.items.map(function (c) { return '<li class="' + c[0] + '">' + (c[0] === 'ok' ? SVG_CHECK : SVG_WAIT) + '<span>' + esc(c[1]) + '</span></li>'; }).join('') + '</ul></div>';
    return { steps: 5, html: '<div class="layout flow">' + headHtml(d) + '<div class="metrics">' + m + '</div><div class="cols">' + rel + cr + '</div>' + linksHtml(d) + '</div>' };
  };

  R.signatures = function (d) {
    var rows = d.rows.map(function (r, i) {
      return '<li data-k="' + (i + 1) + '"><span class="who">' + esc(r.who) + '<small>' + esc(r.role) + '</small></span><span class="doc">' + r.docs + '</span></li>';
    }).join('');
    var n = d.rows.length;
    return {
      steps: n + 2,
      html: '<div class="layout flow">' + headHtml(d) +
        '<div class="status-grid"><div class="stat" data-k="0"><div class="st">' + esc(d.status[0]) + '</div><div class="st2">' + esc(d.status[1]) + '</div></div>' +
        '<ul class="sig">' + rows + '</ul></div>' +
        '<div class="note" data-k="' + (n + 1) + '">' + esc(d.note) + '</div>' + linksHtml(d) + '</div>'
    };
  };

  R.status = function (d) {
    return {
      steps: 1,
      html: '<div class="layout flow"><div class="next">' +
        '<p class="sub" style="margin:0">' + esc(d.kicker) + '</p>' +
        '<span class="code">' + esc(d.code) + '</span>' +
        '<h2>' + esc(d.title) + '</h2>' +
        '<span class="pill-st">' + esc(d.status) + '</span>' +
        (d.line ? '<p class="sub">' + esc(d.line) + '</p>' : '') + '</div></div>'
    };
  };

  function pointsHtml(d, withTag) {
    return '<ol class="points">' + d.points.map(function (p, i) {
      var tag = withTag(p, i) ? '<span class="tag" aria-hidden="true">aquí cambió esto</span>' : '';
      return '<li data-k="' + i + '">' + tag + esc(p.t) + '</li>';
    }).join('') + '</ol>';
  }

  R.ui = function (d) {
    var states = d.states.map(function (s, i) {
      var rings = (s.rings || []).map(function (r) {
        return '<div class="ring' + (r.pill ? ' pill' : '') + (r.dashed ? ' dashed' : '') + '" style="left:' + r.x + '%;top:' + r.y + '%;width:' + r.w + '%;height:' + r.h + '%"></div>';
      }).join('');
      var rs = s.rings || [], fy = s.fy != null ? s.fy : 30;
      if (rs.length) fy = (Math.min.apply(null, rs.map(function (r) { return r.y; })) + Math.max.apply(null, rs.map(function (r) { return r.y + r.h; }))) / 2;
      var vf = s.clip && rs.length ? ' vf' : '';
      var vid = s.clip ? '<video muted playsinline loop preload="metadata" poster="' + esc(s.poster || s.img) + '" tabindex="-1" aria-hidden="true"><source src="' + esc(s.clip) + '" type="video/mp4"></video>' : '';
      return '<div class="state' + vf + '" data-s="' + i + '" data-fy="' + fy + '"><div class="pane"><img src="' + esc(s.img) + '" alt="' + esc(s.alt || '') + '" draggable="false">' + vid + rings + '</div></div>';
    }).join('');
    return {
      steps: d.points.length, ui: true, kind: 'states',
      html: '<div class="layout ui"><div class="text">' + headHtml(d) +
        pointsHtml(d, function (p) { var s = d.states[p.s != null ? p.s : 0]; return s && s.rings && s.rings.length; }) +
        '<p class="cap" aria-hidden="true"></p>' + linksHtml(d) + '</div>' +
        '<figure class="ui"><div class="dev"><div class="screen">' + states + '</div></div></figure></div>'
    };
  };

  R.compare = function (d) {
    var lab = d.labels || ['Antes', 'Después'];
    return {
      steps: d.points.length, ui: true, kind: 'compare',
      html: '<div class="layout ui has-cmp"><div class="text">' + headHtml(d) + pointsHtml(d, function () { return false; }) +
        '<p class="cap" aria-hidden="true"></p>' + linksHtml(d) + '</div>' +
        '<figure class="ui"><div class="dev cmp">' +
         '<div class="screen"><div class="pane"><img class="cmp-b" src="' + esc(d.before.src) + '" alt="' + esc(d.before.alt) + '" draggable="false">' +
        '<img class="cmp-a" src="' + esc(d.after.src) + '" alt="' + esc(d.after.alt) + '" draggable="false"><div class="cmp-line"></div></div></div>' +
        '<div class="cmp-h" role="slider" tabindex="0" aria-label="Comparación ' + esc(lab[0]).toLowerCase() + ' y ' + esc(lab[1]).toLowerCase() + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-orientation="horizontal">' + SVG_ARROWS + '</div>' +
        '<div class="cmp-labels" aria-hidden="true"><span>' + esc(lab[0]) + '</span><span>' + esc(lab[1]) + '</span></div>' +
        '</div></figure></div>'
    };
  };

  /* ------------------------------------------------------------------ */
  /* Estado global                                                        */
  /* ------------------------------------------------------------------ */
  var deck = $('#deck');
  var defs = [].concat(window.SC003_SLIDES || [], [{ type: 'status', id: 'sc004', data: window.SC004 || {} }], window.SC004_SLIDES || []);
  var slides = [];
  var cur = -1;
  var fullPref = false;

  defs.forEach(function (def, i) {
    var r = R[def.type](def.type === 'status' ? def.data : def);
    var el = document.createElement('section');
    el.className = 'slide' + (r.ui ? ' has-ui' : '');
    el.id = 's' + i;
    el.setAttribute('aria-roledescription', 'diapositiva');
    el.setAttribute('aria-label', (def.title || (def.data && def.data.title) || 'Diapositiva') + ' (' + i + ')');
    el.innerHTML = r.html;
    deck.appendChild(el);
    slides.push({ el: el, def: def, steps: r.steps, step: 0, ui: !!r.ui, kind: r.kind, n: r.timelineN, pos: 50 });
  });
  var LAST = slides.length - 1;

  function notesFor(s) {
    var d = s.def; return d.notes || (d.data && d.data.notes) || '';
  }

  /* ------------------------------------------------------------------ */
  /* Pasos                                                               */
  /* ------------------------------------------------------------------ */
  function classify(el, step) {
    var ks = el.getAttribute('data-k').split(' ').map(Number);
    var c = 'later';
    if (ks.indexOf(step) >= 0) c = 'cur';
    else if (Math.min.apply(null, ks) < step) c = 'seen';
    el.classList.remove('cur', 'seen', 'later');
    el.classList.add(c);
    if (c === 'cur') el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
  }

  function setCmpPos(s, v, animate) {
    var dev = $('.cmp', s.el); if (!dev) return;
    var h = $('.cmp-h', s.el), labs = $$('.cmp-labels span', s.el);
    function paint(p) {
      dev.style.setProperty('--p', p + '%');
      h.setAttribute('aria-valuenow', String(Math.round(p)));
      h.setAttribute('aria-valuetext', Math.round(p) + ' por ciento: ' + (p > 50 ? 'predomina antes' : p < 50 ? 'predomina después' : 'mitad y mitad'));
      if (labs.length) { labs[0].classList.toggle('hot', p >= 50); labs[1].classList.toggle('hot', p < 50); }
    }
    v = Math.max(0, Math.min(100, v));
    cancelAnimationFrame(s.raf);
    if (!animate || reduced()) { s.pos = v; paint(v); return; }
    var from = s.pos, t0 = performance.now(), dur = 650;
    (function tick(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      s.pos = from + (v - from) * e; paint(s.pos);
      if (k < 1) s.raf = requestAnimationFrame(tick);
    })(t0);
  }

  function syncMedia(s, active) {
    $$('.state', s.el).forEach(function (st) {
      var v = $('video', st); if (!v) return;
      var on = active && st.classList.contains('on') && !reduced() && (document.body.classList.contains('full') || !st.classList.contains('vf'));
      if (on) {
        v.currentTime = 0;
        var p = v.play(); if (p && p.then) p.then(function () { v.classList.add('live'); }, function () {});
      } else { v.pause(); v.classList.remove('live'); }
    });
  }

  function layoutFocus(s) {
    if (!s.ui) return;
    var scr = $('.screen', s.el), W = scr.clientWidth, H = scr.clientHeight;
    if (!W) return;
    var f = Math.min(100, H / (W * 844 / 390) * 100);
    var ty = function (fy) { return -Math.max(0, Math.min(100 - f, fy - f / 2)); };
    if (s.kind === 'states') {
      $$('.state', s.el).forEach(function (st) { $('.pane', st).style.setProperty('--ty', ty(+st.getAttribute('data-fy')) + '%'); });
    } else {
      var fy = s.def.points[s.step].fy;
      $('.pane', s.el).style.setProperty('--ty', ty(fy == null ? 20 : fy) + '%');
    }
  }

  function setStep(s, step, active) {
    step = Math.max(0, Math.min(s.steps - 1, step));
    s.step = step;
    $$('[data-k]', s.el).forEach(function (el) { classify(el, step); });
    if (s.n) {
      var rail = $('.rail i', s.el);
      if (rail) rail.style.width = Math.min(100, (Math.min(step, s.n - 1) / (s.n - 1)) * 100) + '%';
    }
    var def = s.def;
    if (s.kind === 'states') {
      var p = def.points[step], idx = p.s != null ? p.s : step;
      $$('.state', s.el).forEach(function (st, i) { st.classList.toggle('on', i === idx); });
      syncMedia(s, active);
    } else if (s.kind === 'compare') {
      setCmpPos(s, def.points[step].pos, active);
    }
    if (s.ui) { var cap = $('.cap', s.el); if (cap) cap.textContent = def.points[step].t; layoutFocus(s); }
  }

  /* ------------------------------------------------------------------ */
  /* Navegación                                                          */
  /* ------------------------------------------------------------------ */
  function applyMode() {
    var on = fullPref && cur >= 0 && slides[cur].ui;
    document.body.classList.toggle('full', on);
    var b = $('#btn-mode');
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-disabled', String(!(cur >= 0 && slides[cur].ui)));
    $('#mode-label').textContent = on ? 'Explicación' : 'Pantalla completa';
  }

  function updateChrome() {
    $('#counter').textContent = cur + ' / ' + LAST;
    $('#progress i').style.width = (LAST ? cur / LAST * 100 : 0) + '%';
    $('#notes-text').textContent = notesFor(slides[cur]);
    $('#btn-prev').disabled = cur === 0; $('#btn-next').disabled = cur === LAST;
    var h = '#' + cur + (slides[cur].step ? '.' + slides[cur].step : '');
    try { history.replaceState(null, '', h); } catch (e) { /* file:// restringido en algunos navegadores */ }
    document.title = (slides[cur].def.title || (slides[cur].def.data && slides[cur].def.data.title) || 'KuyayPet') + ' · Gestión de cambios en KuyayPet';
  }

  function go(i, step) {
    i = Math.max(0, Math.min(LAST, i));
    if (i !== cur) {
      if (cur >= 0) { var o = slides[cur]; o.el.classList.remove('active'); syncMedia(o, false); }
      cur = i;
      var s = slides[cur];
      s.el.classList.add('active');
      applyMode();
      setStep(s, step == null ? 0 : (step < 0 ? s.steps - 1 : step), true);
    } else if (step != null) {
      setStep(slides[cur], step < 0 ? slides[cur].steps - 1 : step, true);
    }
    updateChrome();
  }

  function next() {
    var s = slides[cur];
    if (s.step < s.steps - 1) { setStep(s, s.step + 1, true); updateChrome(); }
    else if (cur < LAST) go(cur + 1, 0);
  }
  function prev() {
    var s = slides[cur];
    if (s.step > 0) { setStep(s, s.step - 1, true); updateChrome(); }
    else if (cur > 0) go(cur - 1, -1);
  }

  function toggleMode() {
    var s = slides[cur]; if (!s.ui) return;
    var dev = $('.dev', s.el), first = dev.getBoundingClientRect();
    fullPref = !fullPref; applyMode(); layoutFocus(s); syncMedia(s, true);
    if (reduced()) return;
    var last = dev.getBoundingClientRect();
    var dx = first.left - last.left, dy = first.top - last.top, sc = first.width / last.width, sy = first.height / last.height;
    if (dev.animate) {
      dev.style.transformOrigin = 'top left';
      var a = dev.animate([
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ',' + sy + ')' },
        { transform: 'none' }
      ], { duration: 560, easing: 'cubic-bezier(.2,.7,.2,1)' });
      a.onfinish = a.oncancel = function () { dev.style.transformOrigin = ''; };
    }
  }

  function toggleNotes(force) {
    var n = $('#notes'), show = force == null ? n.hidden : force;
    n.hidden = !show;
    $('#btn-notes').setAttribute('aria-pressed', String(show));
  }

  /* ------------------------------------------------------------------ */
  /* Deslizador: arrastre y teclado                                       */
  /* ------------------------------------------------------------------ */
  slides.forEach(function (s) {
    if (s.kind !== 'compare') return;
    var dev = $('.cmp', s.el), h = $('.cmp-h', s.el), drag = false;
    function fromEvent(e) {
      var r = dev.getBoundingClientRect();
      setCmpPos(s, (e.clientX - r.left) / r.width * 100, false);
    }
    dev.addEventListener('pointerdown', function (e) {
      drag = true; dev.setPointerCapture(e.pointerId); fromEvent(e); e.preventDefault();
    });
    dev.addEventListener('pointermove', function (e) { if (drag) fromEvent(e); });
    function end(e) {
      if (!drag) return; drag = false;
      try { dev.releasePointerCapture(e.pointerId); } catch (x) { /* ya liberado */ }
      if (document.activeElement === h) h.blur();   // que las flechas vuelvan a navegar
    }
    dev.addEventListener('pointerup', end); dev.addEventListener('pointercancel', end);
    h.addEventListener('keydown', function (e) {
      var d = 0;
      if (e.key === 'ArrowLeft') d = -5; else if (e.key === 'ArrowRight') d = 5;
      else if (e.key === 'Home') { setCmpPos(s, 0, false); e.preventDefault(); e.stopPropagation(); return; }
      else if (e.key === 'End') { setCmpPos(s, 100, false); e.preventDefault(); e.stopPropagation(); return; }
      else if (e.key === 'Escape') { h.blur(); e.stopPropagation(); return; }
      else return;
      e.preventDefault(); e.stopPropagation();
      setCmpPos(s, s.pos + d, false);
    });
  });

  /* ------------------------------------------------------------------ */
  /* Entradas                                                            */
  /* ------------------------------------------------------------------ */
  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    var onBtn = tag === 'BUTTON' || tag === 'A';
    var k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !onBtn)) { e.preventDefault(); next(); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); prev(); }
    else if (k === 'Home') { e.preventDefault(); go(0, 0); }
    else if (k === 'End') { e.preventDefault(); go(LAST, 0); }
    else if (k === 'f' || k === 'F') { e.preventDefault(); toggleMode(); }
    else if (k === 'n' || k === 'N') { e.preventDefault(); toggleNotes(); }
    else if (k === 'Escape') {
      if (!$('#notes').hidden) toggleNotes(false);
      else if (document.body.classList.contains('full')) toggleMode();
    }
  });
  $('#btn-next').addEventListener('click', next);
  $('#btn-prev').addEventListener('click', prev);
  $('#btn-mode').addEventListener('click', toggleMode);
  $('#btn-notes').addEventListener('click', function () { toggleNotes(); });

  function fromHash() {
    var m = /^#(\d+)(?:\.(\d+))?$/.exec(location.hash);
    if (!m) return null;
    return { i: Math.min(LAST, +m[1]), s: m[2] ? +m[2] : 0 };
  }
  window.addEventListener('hashchange', function () {
    var h = fromHash(); if (h && (h.i !== cur || h.s !== slides[cur].step)) go(h.i, h.s);
  });
  window.addEventListener('resize', function () { if (cur >= 0) layoutFocus(slides[cur]); });
  document.addEventListener('visibilitychange', function () {
    if (cur >= 0) syncMedia(slides[cur], !document.hidden);
  });

  var h0 = fromHash();
  go(h0 ? h0.i : 0, h0 ? h0.s : 0);

  /* Gancho de pruebas / depuración */
  window.__deck = { go: go, next: next, prev: prev, count: slides.length, get cur() { return cur; }, get step() { return slides[cur].step; } };
})();
