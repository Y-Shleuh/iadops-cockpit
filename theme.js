/* ═══ Cockpit iAdOps — socle de comportement ═══════════════════════════
   Commun aux cinq pages : le champ de pointillés, la bascule de thème,
   les apparitions au défilement, les compteurs, les palettes de séries.
   À charger APRÈS lang.js et AVANT le script propre à la page.
   Expose window.Cockpit : { pal, esc, burst, watch, count, onTheme }. */
(function () {
  'use strict';

  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  function theme() { return root.getAttribute('data-theme'); }

  /* ── Palettes ──────────────────────────────────────────────────────
     La charte ne définit que le sombre. Le clair reprend les mêmes
     teintes, assombries jusqu'à passer le contraste sur l'ivoire.
     aurora : décor (pointillés). fam : les 4 familles de sujets.
     ramp   : maturité, une seule famille de teintes, du froid au mûr.
     serie  : séries de données (modèles Claude), ordre fixe.          */
  var PAL = {
    dark: {
      aurora: ['#F96B1A', '#FAF6B9', '#D8EFF9', '#DFCEFF', '#D6F0DC', '#9789E6'],
      fam:    ['#F96B1A', '#9789E6', '#D8EFF9', '#D6F0DC'],
      ramp:   { reflex:'#8375D6', build:'#8C7DDC', fiab:'#9789E6',
                test:'#B8ACF0', acquis:'#DFCEFF', bloc:'#B07A8E', ecarte:'#7E7E8A' },
      serie:  { sonnet:'#9789E6', opus:'#F96B1A', haiku:'#7FE3B0', fable:'#6FB4E8' },
      /* marches du parcours AdOps, du premier pas au plus haut */
      step:   ['#8375D6', '#9789E6', '#B8ACF0', '#DFCEFF', '#FAF6B9', '#F96B1A']
    },
    light: {
      aurora: ['#C04409', '#8A6A00', '#1B6B8A', '#6A46AE', '#246E48', '#5341B8'],
      fam:    ['#C04409', '#5341B8', '#1B6B8A', '#246E48'],
      ramp:   { reflex:'#9282D2', build:'#7E6CCB', fiab:'#6250BC',
                test:'#48349F', acquis:'#30227A', bloc:'#9A5A72', ecarte:'#8C8C97' },
      serie:  { sonnet:'#5341B8', opus:'#C04409', haiku:'#246E48', fable:'#1A5FA8' },
      step:   ['#9282D2', '#7E6CCB', '#6250BC', '#48349F', '#8A6A00', '#C04409']
    }
  };
  function pal() { return PAL[theme()] || PAL.dark; }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ── Le champ de pointillés ────────────────────────────────────────
     Une trame qui respire. Autour du curseur les points s'allument,
     grossissent et s'écartent, puis reviennent se ranger. Le même
     calque sert aux apparitions : un bloc se condense depuis ses
     grains, qui convergent vers sa surface.                          */
  var canvas = document.getElementById('fx');
  var Dots = (function () {
    if (RM || !canvas || !canvas.getContext) return { burst: function () {}, retheme: function () {} };
    var g = canvas.getContext('2d'), W = 0, H = 0, dpr = Math.min(2, devicePixelRatio || 1);
    var pts = [], grains = [], mx = -9e3, my = -9e3, raf = 0, STEP = 38, RAY = 165;
    var base = '#FFFFF9', aBase = .07, aHi = .62;

    function css(n) { return getComputedStyle(root).getPropertyValue(n).trim(); }
    function readTheme() {
      base = css('--dot') || '#FFFFF9';
      aBase = parseFloat(css('--dot-a')) || .07;
      aHi = parseFloat(css('--dot-hi')) || .62;
      var a = pal().aurora;
      for (var i = 0; i < pts.length; i++) pts[i].c = a[(Math.random() * a.length) | 0];
    }

    function build() {
      W = innerWidth; H = innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = [];
      for (var y = STEP / 2; y < H; y += STEP)
        for (var x = STEP / 2; x < W; x += STEP)
          pts.push({ x: x, y: y, ox: x, oy: y, ph: Math.random() * 6.28, c: '#FFFFF9' });
      readTheme();
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      var t = now / 1000;
      g.clearRect(0, 0, W, H);

      for (var i = 0; i < pts.length; i++) {
        var p = pts[i], dx = p.ox - mx, dy = p.oy - my, d = Math.hypot(dx, dy);
        var near = d < RAY ? 1 - d / RAY : 0;
        var push = near * near * 22;
        var tx = p.ox + (d ? dx / d : 0) * push, ty = p.oy + (d ? dy / d : 0) * push;
        p.x += (tx - p.x) * .12; p.y += (ty - p.y) * .12;
        var tw = .55 + .45 * Math.sin(t * 2.1 + p.ph);
        var al = (aBase + aHi * near * near) * tw;
        if (al < .012) continue;
        g.globalAlpha = al;
        g.fillStyle = near > .12 ? p.c : base;
        var s = 1.15 + near * 2.2;
        g.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      }

      for (var k = grains.length - 1; k >= 0; k--) {
        var q = grains[k];
        q.l -= q.k;
        if (q.l <= 0) { grains.splice(k, 1); continue; }
        var e = 1 - q.l, ee = e * e * (3 - 2 * e);
        g.globalAlpha = Math.min(1, q.l * 1.6) * .95;
        g.fillStyle = q.c;
        g.fillRect(q.sx + (q.tx - q.sx) * ee, q.sy + (q.ty - q.sy) * ee, q.r, q.r);
      }
      g.globalAlpha = 1;
      if (!grains.length && document.hidden) { cancelAnimationFrame(raf); raf = 0; }
    }

    addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    addEventListener('pointerleave', function () { mx = my = -9e3; }, { passive: true });
    addEventListener('resize', build);
    addEventListener('visibilitychange', function () {
      if (!document.hidden && !raf) raf = requestAnimationFrame(frame);
    });
    build();
    raf = requestAnimationFrame(frame);

    return {
      retheme: readTheme,
      burst: function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        var a = pal().aurora;
        var n = Math.min(140, Math.round(r.width * r.height / 900));
        for (var i = 0; i < n; i++) {
          var tx = r.left + Math.random() * r.width, ty = r.top + Math.random() * r.height;
          var an = Math.random() * 6.28, far = 70 + Math.random() * 190;
          grains.push({ sx: tx + Math.cos(an) * far, sy: ty + Math.sin(an) * far,
                        tx: tx, ty: ty, r: .9 + Math.random() * 1.5,
                        l: 1, k: .012 + Math.random() * .014,
                        c: a[(Math.random() * a.length) | 0] });
        }
        if (!raf) raf = requestAnimationFrame(frame);
      }
    };
  })();

  /* ── Bascule de thème ──────────────────────────────────────────────
     Tant que personne n'a choisi, on suit le réglage système. Dès que
     le bouton sert, le choix est mémorisé et prend le dessus.
     Les pages qui posent des couleurs en style inline (elles ne
     suivent pas les variables CSS) s'abonnent via Cockpit.onTheme.  */
  var listeners = [];
  (function toggle() {
    var btn = document.getElementById('theme');
    if (!btn) return;
    function label() {
      var txt = theme() === 'dark' ? 'Passer en clair' : 'Passer en sombre';
      btn.setAttribute('title', txt);
      btn.setAttribute('aria-label', txt);
    }
    function apply(next, remember) {
      root.setAttribute('data-theme', next);
      if (remember) { try { localStorage.setItem('iadops-theme', next); } catch (e) {} }
      label();
      Dots.retheme();
      for (var i = 0; i < listeners.length; i++) { try { listeners[i](next); } catch (e) {} }
    }
    label();
    btn.addEventListener('click', function () {
      apply(theme() === 'dark' ? 'light' : 'dark', true);
    });
    var mq = matchMedia('(prefers-color-scheme: light)');
    var onSys = function (e) {
      var stored; try { stored = localStorage.getItem('iadops-theme'); } catch (x) {}
      if (stored === 'light' || stored === 'dark') return;
      apply(e.matches ? 'light' : 'dark', false);
    };
    if (mq.addEventListener) mq.addEventListener('change', onSys);
    else if (mq.addListener) mq.addListener(onSys);
  })();

  /* ── Apparitions au défilement ─────────────────────────────────── */
  var io = null;
  if (!RM && window.IntersectionObserver) {
    io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        Dots.burst(en.target);
        io.unobserve(en.target);
      });
    }, { rootMargin: '-8% 0px -12% 0px' });
  }
  function watch(el) {
    if (!el) return;
    if (!io) { el.classList.add('in'); return; }
    io.observe(el);
  }
  function watchAll(sel) {
    document.querySelectorAll(sel || '[data-rv]:not(.in)').forEach(watch);
  }
  watchAll();

  /* ── Compteurs ─────────────────────────────────────────────────────
     La valeur finale est écrite d'abord : dans un onglet en arrière-plan
     requestAnimationFrame est gelé, et le compteur resterait à zéro.  */
  function count(el, target) {
    if (!el || !isFinite(target)) return;
    el.textContent = String(target);
    if (RM || document.visibilityState !== 'visible') return;
    var start = null, dur = 1300;
    el.textContent = '0';
    var guard = setTimeout(function () { el.textContent = String(target); }, dur + 800);
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * e));
      if (p < 1) { requestAnimationFrame(step); } else { clearTimeout(guard); }
    }
    requestAnimationFrame(step);
  }
  document.querySelectorAll('[data-count]').forEach(function (el) {
    count(el, parseInt(el.getAttribute('data-count'), 10));
  });

  /* ── Styles en ligne hérités ───────────────────────────────────────
     Une partie du contenu arrive avec ses couleurs posées en attribut
     style : il vient du cockpit ou d'une refonte précédente, et on ne
     le réécrit pas. Les teintes de l'ancienne charte y sont donc figées,
     et un texte blanc sur fond clair disparaîtrait.
     On relit chaque valeur via le CSSOM — qui la rend normalisée, donc
     insensible au formatage d'origine — et on la remplace par un jeton.
     Le jeton suit ensuite le thème tout seul : rien à repeindre. */
  function inkInline(scope, map) {
    if (!scope) return;
    var props = { color: 'color', backgroundColor: 'background-color', borderColor: 'border-color' };
    scope.querySelectorAll('[style]').forEach(function (el) {
      Object.keys(props).forEach(function (js) {
        var v = el.style[js];
        if (!v) return;
        var key = v.replace(/\s+/g, '').toLowerCase();
        var to = map[key] && map[key][js];
        if (to) el.style.setProperty(props[js], to, 'important');
      });
    });
  }

  window.Cockpit = {
    reducedMotion: RM,
    theme: theme,
    pal: pal,
    esc: esc,
    burst: function (el) { Dots.burst(el); },
    watch: watch,
    watchAll: watchAll,
    count: count,
    onTheme: function (fn) { if (typeof fn === 'function') listeners.push(fn); },
    inkInline: inkInline
  };
})();
