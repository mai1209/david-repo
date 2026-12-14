// Portada: letras de PORTFOLIO que aparecen en orden aleatorio + timecode corriendo.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Aparición aleatoria de letras
  var title = document.querySelector('[data-scramble]');
  if (title) {
    var letters = title.textContent.split('');
    var order = letters.map(function (_, i) { return i; });
    for (var i = order.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = order[i]; order[i] = order[j]; order[j] = t;
    }
    title.textContent = '';
    letters.forEach(function (ch, i) {
      var span = document.createElement('span');
      span.className = 'char';
      span.setAttribute('aria-hidden', 'true');
      span.textContent = ch;
      span.style.animationDelay = 'calc(var(--k2) + ' + (order.indexOf(i) * 30) + 'ms)';
      title.appendChild(span);
    });
    document.documentElement.classList.add('js-anim');
  }

  // 2. Elementos anclados a las letras: curva sobre las O y cruces en la P y en la i
  var SVG = 'http://www.w3.org/2000/svg';
  function el(tag, attrs) {
    var n = document.createElementNS(SVG, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  // Estado de la curva: la manija derecha arranca "desacomodada" y el cursor la lleva a su lugar
  var curve = null;
  function setKnob(x, y) {
    if (!curve) return;
    curve.handle.setAttribute('x2', x); curve.handle.setAttribute('y2', y);
    curve.knob.setAttribute('cx', x); curve.knob.setAttribute('cy', y);
    curve.path.setAttribute('d', 'M' + curve.a1 + 'C' + curve.k1 + ' ' + x + ',' + y + ' ' + curve.a2);
  }

  function placeAnchored() {
    var deco = document.querySelector('.hero-deco');
    var chars = title ? title.querySelectorAll('.char') : [];
    if (!deco || chars.length < 9) return;
    var d = deco.getBoundingClientRect();
    var t = title.getBoundingClientRect();
    var fs = parseFloat(getComputedStyle(title).fontSize);
    var capTop = t.top - d.top + fs * 0.06;   // borde superior visible de las mayúsculas
    var centerX = function (r) { return (r.left + r.right) / 2 - d.left; };

    // Curva: un ancla sobre cada O (letras 6 y 9 de PORTFOLIO)
    var pen = document.querySelector('.fl-pen');
    if (pen) {
      var x1 = centerX(chars[5].getBoundingClientRect());
      var x2 = centerX(chars[8].getBoundingClientRect());
      var w = x2 - x1;
      var h = Math.max(36, w * 0.42);
      var pad = 10;
      var anchorY = capTop - Math.max(fs * 0.12, 12);
      var svg = pen.querySelector('svg');
      svg.setAttribute('width', w + pad * 2);
      svg.setAttribute('height', h + pad * 2);
      svg.setAttribute('viewBox', '0 0 ' + (w + pad * 2) + ' ' + (h + pad * 2));
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var a1 = [pad, h + pad], a2 = [pad + w, h + pad];
      var k1 = [pad + w * 0.18, pad], k2 = [pad + w * 0.82, pad];
      svg.appendChild(el('line', { 'class': 'pen-handle', x1: a1[0], y1: a1[1], x2: k1[0], y2: k1[1] }));
      svg.appendChild(el('line', { 'class': 'pen-handle', x1: a2[0], y1: a2[1], x2: k2[0], y2: k2[1] }));
      svg.appendChild(el('path', { 'class': 'pen-curve', pathLength: 100,
        d: 'M' + a1 + 'C' + k1 + ' ' + k2 + ' ' + a2 }));
      svg.appendChild(el('circle', { 'class': 'pen-knob', cx: k1[0], cy: k1[1], r: 3.5 }));
      svg.appendChild(el('circle', { 'class': 'pen-knob', cx: k2[0], cy: k2[1], r: 3.5 }));
      svg.appendChild(el('rect', { 'class': 'pen-anchor', x: a1[0] - 4, y: a1[1] - 4, width: 8, height: 8 }));
      svg.appendChild(el('rect', { 'class': 'pen-anchor', x: a2[0] - 4, y: a2[1] - 4, width: 8, height: 8 }));
      var left = x1 - pad;
      var top = anchorY - (h + pad);
      pen.style.left = left + 'px';
      pen.style.top = top + 'px';
      var lines = svg.querySelectorAll('.pen-handle');
      var knobs = svg.querySelectorAll('.pen-knob');
      var messy = [k2[0] + w * 0.2, k2[1] + h * 0.6];   // manija corrida: curva torcida
      curve = {
        a1: a1, a2: a2, k1: k1, good: k2, messy: messy, left: left, top: top,
        handle: lines[1], knob: knobs[1], path: svg.querySelector('.pen-curve')
      };
      setKnob.apply(null, fixed ? k2 : messy);
      // El cursor apunta a la manija derecha (su recorrido suma 30px / 12px)
      deco.style.setProperty('--pen-x', (left + k2[0] - 30) + 'px');
      deco.style.setProperty('--pen-y', (top + k2[1] - 12) + 'px');
      deco.style.setProperty('--pen-dx', (messy[0] - k2[0]) + 'px');
      deco.style.setProperty('--pen-dy', (messy[1] - k2[1]) + 'px');
    }

    // Cruz en la esquina superior izquierda de la P
    var plusP = document.querySelector('.fl-plus-p');
    var p = chars[0].getBoundingClientRect();
    if (plusP) {
      plusP.style.left = (p.left - d.left - fs * 0.06) + 'px';
      plusP.style.top = (capTop - fs * 0.06) + 'px';
    }

    // Cruz en la esquina inferior de la i de "ui" (se descuenta el desplazamiento de su animación)
    var plusI = document.querySelector('.fl-plus-i');
    var sub = document.querySelector('.cover-sub');
    var xP = p ? p.left - d.left - fs * 0.06 : null;
    var xI = null;
    if (plusI && sub && sub.firstChild) {
      var node = sub.firstChild;
      var len = node.textContent.replace(/\s+$/, '').length;
      var range = document.createRange();
      range.setStart(node, len - 1);
      range.setEnd(node, len);
      var r = range.getBoundingClientRect();
      var m = new DOMMatrixReadOnly(getComputedStyle(sub).transform);
      var subFs = parseFloat(getComputedStyle(sub).fontSize);
      xI = r.right - m.m41 - d.left + subFs * 0.32;
      var subBottom = r.bottom - m.m42 - d.top;
      plusI.style.left = xI + 'px';
      plusI.style.top = (r.top - m.m42 - d.top + subFs * 1.12) + 'px';
    }

    // Escritorio: play + línea de tiempo ocupan lo mismo que PORTFOLIO, de cruz a cruz (cada cruz mide 12px)
    if (xI !== null && window.matchMedia('(min-width: 641px)').matches) {
      var from = xP - 6, to = xI + 6, playW = 56, gap = 14;
      var tlLeft = from + playW + gap;
      deco.style.setProperty('--tl-w', (to - tlLeft) + 'px');
      deco.style.setProperty('--tl-x', ((tlLeft + to) / 2) + 'px');
      deco.style.setProperty('--play-x', (from + playW / 2) + 'px');
      // Debajo del subtítulo, con aire, y por encima de las marcas de abajo (el bloque mide 60px; su centro está 40px abajo del borde)
      deco.style.setProperty('--tl-y', (subBottom + 44 + 40) + 'px');
    } else {
      ['--tl-w', '--tl-x', '--tl-y', '--play-x'].forEach(function (k) { deco.style.removeProperty(k); });
    }
    buildWaves();
  }

  // Puntos del recorrido del cursor que dependen del diseño: saludo, CapCut del dock y logo
  function placeTargets() {
    var deco = document.querySelector('.hero-deco');
    var cap = document.querySelector('.dock-capcut');
    var hi = document.querySelector('.hello-text');
    var hiCopy = document.querySelector('.hello-copy');
    if (!deco) return;
    var d = deco.getBoundingClientRect();
    if (cap) {
      var c = cap.getBoundingClientRect();
      deco.style.setProperty('--dock-x', (c.left + c.width / 2 - d.left) + 'px');
      deco.style.setProperty('--dock-y', (c.top + c.height / 2 - d.top) + 'px');
    }
    if (hi) {
      // El cursor aparece apenas debajo del final del saludo
      var h = hi.getBoundingClientRect();
      deco.style.setProperty('--hi-x', Math.min(h.right - 24 - d.left, d.width - 110) + 'px');
      var hb = hiCopy ? hiCopy.getBoundingClientRect().bottom : h.bottom;
      deco.style.setProperty('--hi-y', (hb + 8 - d.top) + 'px');
    }
    var logo = document.querySelector('.brand');
    if (logo) {
      var l = logo.getBoundingClientRect();
      deco.style.setProperty('--logo-x', (l.left + l.width / 2 - d.left) + 'px');
      deco.style.setProperty('--logo-y', (l.top + l.height / 2 - d.top) + 'px');
    }
  }
  // Formas de onda de las pistas de audio (alturas fijas pseudoaleatorias; se rearman si cambia el ancho)
  function buildWaves() {
    var seed = 7;
    var rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    document.querySelectorAll('.tl-wave').forEach(function (clip) {
      var n = Math.max(3, Math.floor(clip.offsetWidth / 2.5));
      if (clip.childElementCount === n) { for (var s = 0; s < n; s++) rnd(); return; }
      clip.textContent = '';
      for (var k = 0; k < n; k++) {
        var bar = document.createElement('i');
        bar.style.height = Math.round(25 + rnd() * 75) + '%';
        clip.appendChild(bar);
      }
    });
  }

  var placeAll = function () { placeAnchored(); placeTargets(); };

  // Secuencia: corre una vez (6.2 s tras 0.3 s de espera; al volver a la portada se reinicia de cero; mismos valores que --t0 y --T en styles.css).
  // La primera vez arma la portada (.is-built); al volver a la portada después de bajar,
  // repite solo el recorrido del cursor.
  var DELAY = 300, DURATION = 6200;
  var fixed = false;          // ¿la curva ya quedó acomodada en esta pasada?
  var t0 = 0, raf = 0;
  var deco = document.querySelector('.hero-deco');
  var cursorEl = document.querySelector('.fl-cursor');
  var hero = document.querySelector('.hero');

  function followDrag(now) {
    var p = (now - t0 - DELAY) / DURATION;
    if (curve && cursorEl) {
      if (p < 0.6694) {
        setKnob.apply(null, curve.messy);
      } else if (p <= 0.7581) {
        // La manija sigue la punta del cursor mientras la arrastra
        setKnob(cursorEl.offsetLeft - curve.left, cursorEl.offsetTop - curve.top);
      } else {
        fixed = true;
        setKnob.apply(null, curve.good);
      }
    }
    if (p < 1) raf = requestAnimationFrame(followDrag);
  }

  // Logo de la intro: su lugar arriba del saludo, medido desde su posición real en el nav
  function placeBrand() {
    var brand = document.querySelector('.brand');
    var copy = document.querySelector('.hello-copy');
    if (!brand || !copy) return;
    var b = brand.getBoundingClientRect();
    var c = copy.getBoundingClientRect();
    var scale = window.innerWidth < 641 ? 2 : 2.6;
    var half = b.height * scale / 2;
    brand.style.setProperty('--bs', scale);
    brand.style.setProperty('--bx', ((c.left + c.width / 2) - (b.left + b.width / 2)) + 'px');
    brand.style.setProperty('--by', (c.top - 26 - half - (b.top + b.height / 2)) + 'px');
  }

  function playSequence() {
    if (!deco || reduce) return;
    cancelAnimationFrame(raf);
    fixed = false;
    // Vuelve todo a cero: se ocultan las capas ya armadas y la intro arranca de nuevo
    deco.classList.remove('is-playing');
    document.documentElement.classList.remove('intro-wait');
    if (hero) hero.classList.remove('is-built');
    document.documentElement.classList.remove('is-built');
    void deco.offsetWidth;    // reinicia las animaciones CSS
    placeAll();
    placeBrand();
    if (hero) hero.classList.add('is-built');
    document.documentElement.classList.add('is-built');
    deco.classList.add('is-playing');
    t0 = performance.now();
    raf = requestAnimationFrame(followDrag);
  }

  placeAll();
  if (reduce) { fixed = true; placeAll(); }
  // Recarga a mitad de página: la posición la guardamos nosotros (el navegador la restaura
  // tarde, cuando la intro ya arrancó). Si estabas más abajo de la portada, volvés ahí sin intro:
  // el logo y el nav quedan en su lugar y la intro espera a que subas a la portada.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var savedY = 0;
  try { savedY = parseInt(sessionStorage.getItem('scrollY') || '0', 10) || 0; } catch (e) {}
  window.addEventListener('pagehide', function () {
    try { sessionStorage.setItem('scrollY', String(Math.round(window.scrollY))); } catch (e) {}
  });
  var waiting = !!(hero && (!location.hash || location.hash === '#inicio') && savedY > hero.offsetHeight * 0.5);
  var restore = function () { window.scrollTo({ top: savedY, behavior: 'instant' }); };
  if (waiting) {
    document.documentElement.classList.add('intro-wait');
    restore();
    window.addEventListener('load', restore, { once: true });
  }
  var start = function () {
    placeAll();
    if (!waiting) playSequence();
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
  window.addEventListener('resize', placeAll);
  window.addEventListener('load', placeAll);

  // Celular: las marcas de corte de abajo van justo arriba de la línea del pie.
  // El pie cambia de alto según el idioma y el ancho, así que se mide.
  var footEl = document.querySelector('.hero-foot');
  var measureFoot = function () {
    if (!deco || !hero || !footEl) return;
    var top = 0, n = footEl;
    while (n && n !== hero) { top += n.offsetTop; n = n.offsetParent; }
    if (n === hero) deco.style.setProperty('--foot-h', (hero.offsetHeight - top) + 'px');
  };
  measureFoot();
  window.addEventListener('load', measureFoot);
  if ('ResizeObserver' in window && footEl) new ResizeObserver(measureFoot).observe(footEl);
  else window.addEventListener('resize', measureFoot);

  // La intro corre una sola vez. Si recargaste más abajo, corre la primera vez que llegás a la portada.
  if (hero && 'IntersectionObserver' in window) {
    var heroIO = new IntersectionObserver(function (entries) {
      if (waiting && entries[0].intersectionRatio >= 0.3) {
        waiting = false;
        heroIO.disconnect();
        playSequence();
      }
    }, { threshold: [0, 0.3] });
    if (waiting) heroIO.observe(hero);
  }

  // Tocar el play de la línea de tiempo repite la intro desde cero
  var playBtn = document.querySelector('.fl-play');
  if (playBtn) {
    var replay = function (ev) {
      if (ev.type === 'keydown' && ev.key !== 'Enter' && ev.key !== ' ') return;
      ev.preventDefault();
      waiting = false;
      playSequence();
    };
    playBtn.addEventListener('click', replay);
    playBtn.addEventListener('keydown', replay);
  }

  // 3. Menú móvil
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu-movil');
  if (btn && menu) {
    var setMenu = function (open) {
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', window.LANG === 'en' ? (open ? 'Close menu' : 'Open menu') : (open ? 'Cerrar menú' : 'Abrir menú'));
      document.body.classList.toggle('menu-open', open);
      if (open) {
        menu.hidden = false;
        requestAnimationFrame(function () {
          menu.classList.add('is-open');
          var first = menu.querySelector('a');
          if (first) first.focus({ preventScroll: true });
        });
      } else {
        menu.classList.remove('is-open');
        setTimeout(function () {
          if (!menu.classList.contains('is-open')) menu.hidden = true;
        }, 550);
      }
    };
    btn.addEventListener('click', function () {
      setMenu(btn.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        btn.focus();
      }
    });
  }

  // 4. Nav fijo: arriba de todo es parte de la portada; al empezar a bajar se esconde,
  //    y reaparece ya como vidrio al pasar el texto del pie ("Edito videos que frenan el scroll…")
  var header = document.querySelector('.site-header');
  var heroFoot = document.querySelector('.hero-foot');
  if (header) {
    var ticking = false;
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        var limit = heroFoot ? heroFoot.getBoundingClientRect().bottom + y - header.offsetHeight : 600;
        header.classList.toggle('is-hidden', y > 8 && y <= limit && !document.body.classList.contains('menu-open'));
        header.classList.toggle('is-scrolled', y > limit);
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }


  // Cinta de formatos: se duplica el grupo para que el loop no tenga cortes, y se revela al entrar
  var marquee = document.querySelector('.marquee');
  if (marquee) {
    var track = marquee.querySelector('.marquee-track');
    var group = track && track.querySelector('.marquee-group');
    if (group) track.appendChild(group.cloneNode(true));
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries, obs) {
        if (entries[0].isIntersecting) {
          marquee.classList.add('is-visible');
          obs.disconnect();
        }
      }, { threshold: 0.4 }).observe(marquee);
    } else {
      marquee.classList.add('is-visible');
    }
  }

  // Trabajos: título y reels aparecen al scrollear; el video corre solo con el mouse encima
  // Títulos: se parten en letras para armarse una a una (las <br> se respetan)
  var splitTitle = function (el) {
    if (!el || reduce) return 0;
    var n = 0;
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (ch) {
        if (ch.nodeType === 3) {
          var frag = document.createDocumentFragment();
          // Cada palabra va en un bloque que no se corta: así nunca queda una letra sola abajo
          ch.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            var box = /^\s+$/.test(part) ? frag : document.createElement('span');
            if (box !== frag) { box.className = 'wd'; frag.appendChild(box); }
            part.split('').forEach(function (c) {
              var s = document.createElement('span');
              s.className = 'ch';
              s.textContent = c;
              s.style.setProperty('--cd', (n * 0.045).toFixed(3) + 's');
              n++;
              box.appendChild(s);
            });
          });
          node.replaceChild(frag, ch);
        } else if (ch.nodeType === 1 && ch.tagName !== 'BR') {
          walk(ch);
        }
      });
    };
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    walk(el);
    el.classList.add('split-title');
    return n;
  };
  var worksH2 = document.querySelector('.works-title h2');
  var worksChars = splitTitle(worksH2);
  splitTitle(document.querySelector('.tools-title'));

  // Subtítulo a máquina: el texto ocupa su lugar desde el principio (no salta) y se va mostrando
  // Sirve para cualquier subtítulo de sección con este estilo (Trabajos, UX/UI)
  var makeTyper = function (typeSub) {
    if (!typeSub || reduce) return function () {};
    var full = typeSub.textContent;
    typeSub.setAttribute('aria-label', full);
    typeSub.textContent = '';
    var tcs = full.split('').map(function (c) {
      var s = document.createElement('span');
      s.className = 'tc';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = c;
      typeSub.appendChild(s);
      return s;
    });
    var caret = document.createElement('span');
    caret.className = 'type-caret';
    caret.setAttribute('aria-hidden', 'true');
    typeSub.insertBefore(caret, typeSub.firstChild);
    typeSub.classList.add('is-typing');
    return function (delay) {
      setTimeout(function () {
        var i = 0;
        var step = function () {
          if (i >= tcs.length) {
            // al terminar vuelve a ser un solo texto: así el contorno de una letra no tapa a la de al lado
            tcs.forEach(function (t) { t.remove(); });
            typeSub.insertBefore(document.createTextNode(full), caret);
            caret.classList.add('is-done');
            return;
          }
          tcs[i].classList.add('on');
          tcs[i].parentNode.insertBefore(caret, tcs[i].nextSibling);
          i++;
          // ritmo humano: más pausa después de comas y espacios
          var c = tcs[i - 1].textContent;
          setTimeout(step, c === ',' ? 90 : c === ' ' ? 30 : 16 + Math.random() * 12);
        };
        step();
      }, delay);
    };
  };
  var typeIt = makeTyper(document.querySelector('.works-title:not(.ux-title) .works-sub'));

  // UX/UI y Sobre mí: mismo título que Trabajos — letras que se arman y subtítulo a máquina
  document.querySelectorAll('.ux-head, .about-head, .contact').forEach(function (head) {
    var h2 = head.querySelector('h2');
    var chars = splitTitle(h2);
    var type = makeTyper(head.querySelector('.works-sub'));
    var go = function () { h2.classList.add('is-in'); type(chars * 45 + 300); };
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { go(); obs.disconnect(); }
      }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
      obs.observe(head);
    } else go();
  });

  // Sobre mí: datos, tarjetas y frase entran en cascada
  document.querySelectorAll('.ux-hole, .about-cv, .about-notifs, .about-quote').forEach(function (el) {
    Array.prototype.forEach.call(el.children, function (c, i) { c.style.setProperty('--i', i); });
    if (!('IntersectionObserver' in window)) { el.classList.add('is-in'); return; }
    var o = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { el.classList.add('is-in'); o.disconnect(); }
    }, { threshold: 0.2 });
    o.observe(el);
  });

  var revealEls = document.querySelectorAll('.works-head, .reel, .tools-title');
  if ('IntersectionObserver' in window) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          if (en.target.classList.contains('works-head')) {
            if (worksH2) worksH2.classList.add('is-in');
            typeIt(worksChars * 45 + 300);   // empieza a escribir cuando el título terminó de armarse
          }
          revealObs.unobserve(en.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (n) { revealObs.observe(n); });
  } else {
    revealEls.forEach(function (n) { n.classList.add('is-in'); });
    if (worksH2) worksH2.classList.add('is-in');
    typeIt(0);
  }
  // Papel: alinea la grilla y el grano del rasgón de abajo con el alto real del papel
  var paper = document.querySelector('.paper');
  if (paper) {
    var syncPaper = function () {
      var hgt = paper.offsetHeight;
      // el rasgón de abajo arranca 1px antes del final: su grilla y su grano siguen exactos
      var g = paper.querySelector('.tear-bottom .tear-grid');
      var n = paper.querySelector('.tear-bottom .tear-noise');
      if (g) g.setAttribute('y', String((((1 - hgt) % 48) + 48) % 48));
      if (n) n.setAttribute('y', String((((1 - hgt) % 180) + 180) % 180));
    };
    syncPaper();
    if ('ResizeObserver' in window) new ResizeObserver(syncPaper).observe(paper);
  }

  // Reels: los 3 primeros se reproducen solos (sin sonido) cuando llegás a ellos.
  // El resto muestra su portada y arranca solo si tocás play. Fuera de pantalla, todo se pausa.
  var reelGrid = document.querySelector('.reels');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.reel'));
  var AUTO = 3;
  var visible = new Set();   // reels en pantalla
  var started = new Set();   // reels que el usuario puso en play

  var vid = function (i) { return cards[i] && cards[i].querySelector('video'); };
  var play = function (i) {
    var v = vid(i);
    if (!v || cards[i].classList.contains('no-video')) return;
    if (v.preload === 'none') { v.preload = 'metadata'; v.load(); }
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  };
  var sync = function () {
    cards.forEach(function (c, i) {
      var v = vid(i);
      if (!v) return;
      var should = visible.has(i) && (i < AUTO || started.has(i));
      if (should && v.paused) play(i);
      else if (!should && !v.paused) v.pause();
    });
  };
  var setSound = function (card, on) {
    var v = card.querySelector('video');
    var b = card.querySelector('.reel-sound');
    if (!v) return;
    v.muted = !on;
    if (b) {
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', window.LANG === 'en' ? (on ? 'Mute' : 'Unmute') : (on ? 'Silenciar' : 'Activar sonido'));
    }
  };

  cards.forEach(function (card, i) {
    var video = card.querySelector('video');
    if (!video) return;
    var bar = card.querySelector('.reel-bar i');
    video.loop = true;
    video.addEventListener('loadeddata', function () { card.classList.add('has-video'); });
    // La portada se carga aparte: cuando está lista se saca el skeleton
    card._poster = function () {
      card._poster = function () {};
      var src = video.getAttribute('data-poster');
      if (!src) { card.classList.add('is-ready'); return; }
      var img = new Image();
      img.onload = function () { video.poster = src; card.classList.add('is-ready'); };
      img.onerror = function () { card.classList.add('is-ready'); };
      img.src = src;
    };
    video.addEventListener('playing', function () { card.classList.add('is-playing'); });
    video.addEventListener('pause', function () { card.classList.remove('is-playing'); });
    video.addEventListener('error', function () { card.classList.add('no-video'); }, true);
    video.addEventListener('timeupdate', function () {
      if (!bar || !video.duration || bar.parentNode.classList.contains('is-scrubbing')) return;
      var p = (video.currentTime / video.duration).toFixed(3);
      bar.style.setProperty('--p', p);
      bar.parentNode.style.setProperty('--p', p);
    });

    // Línea de tiempo: tocar o arrastrar lleva el video a ese momento
    if (bar) {
      var track = bar.parentNode;
      var seekTo = function (ev) {
        if (!video.duration) return;
        var r = track.getBoundingClientRect();
        var p = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
        video.currentTime = p * video.duration;
        track.style.setProperty('--p', p.toFixed(3));
        bar.style.setProperty('--p', p.toFixed(3));
      };
      track.addEventListener('pointerdown', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        try { track.setPointerCapture(ev.pointerId); } catch (e) {}
        track.classList.add('is-scrubbing');
        video.pause();
        if (video.preload === 'none') { video.preload = 'metadata'; video.load(); }
        seekTo(ev);
      });
      track.addEventListener('pointermove', function (ev) {
        if (track.classList.contains('is-scrubbing')) seekTo(ev);
      });
      var endScrub = function () {
        if (!track.classList.contains('is-scrubbing')) return;
        track.classList.remove('is-scrubbing');
        started.add(i);            // el reel que manipulaste sigue reproduciéndose desde ahí
        visible.add(i);
        sync();
      };
      track.addEventListener('pointerup', endScrub);
      track.addEventListener('pointercancel', endScrub);
      track.addEventListener('click', function (ev) { ev.stopPropagation(); });
    }

    // Tocar la tarjeta: play/pausa. El parlante prende o apaga el sonido.
    var soundBtn = card.querySelector('.reel-sound');
    if (soundBtn) soundBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var on = video.muted;
      cards.forEach(function (c) { if (c !== card) setSound(c, false); });
      setSound(card, on);
      if (on) { started.add(i); visible.add(i); sync(); }
    });
    card.addEventListener('click', function () {
      if (card.classList.contains('no-video')) return;
      visible.add(i);
      if (video.paused) {
        started.add(i);
        cards.forEach(function (c) { if (c !== card) setSound(c, false); });
        if (i >= AUTO) setSound(card, true);   // los que se ponen en play a mano, con sonido
      } else {
        started.delete(i);
        if (i < AUTO) { video.pause(); return; }
      }
      sync();
    });
  });

  // Puntos del carrusel: muestran que hay más reels y cuál estás viendo; tocarlos lleva a ese reel
  var dotsBox = document.querySelector('.reel-dots');
  if (dotsBox && reelGrid) {
    var dots = cards.map(function (c, i) {
      var d = document.createElement('button');
      d.type = 'button';
      d.className = 'reel-dot';
      d.setAttribute('role', 'tab');
      d.setAttribute('aria-label', 'Reel ' + (i + 1));
      d.addEventListener('click', function () {
        reelGrid.scrollTo({ left: c.offsetLeft - reelGrid.offsetLeft - parseFloat(getComputedStyle(reelGrid).scrollPaddingLeft || 0), behavior: 'smooth' });
      });
      dotsBox.appendChild(d);
      return d;
    });
    var current = -1;
    var markDot = function () {
      var max = reelGrid.scrollWidth - reelGrid.clientWidth;
      var idx;
      if (reelGrid.scrollLeft >= max - 4) {
        idx = cards.length - 1;                         // al final del carrusel: el último
      } else {
        var step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 1;
        idx = Math.round(reelGrid.scrollLeft / step);
      }
      idx = Math.max(0, Math.min(cards.length - 1, idx));
      if (idx === current) return;
      if (dots[current]) { dots[current].classList.remove('is-active'); dots[current].setAttribute('aria-selected', 'false'); }
      dots[idx].classList.add('is-active');
      dots[idx].setAttribute('aria-selected', 'true');
      current = idx;
    };
    var dotTick = false;
    reelGrid.addEventListener('scroll', function () {
      if (dotTick) return;
      dotTick = true;
      requestAnimationFrame(function () { dotTick = false; markDot(); });
    }, { passive: true });
    window.addEventListener('resize', markDot);
    markDot();
  }

  if (cards.length && 'IntersectionObserver' in window) {
    var near = new IntersectionObserver(function (entries, obs) {
      if (!entries.some(function (en) { return en.isIntersecting; })) return;
      cards.forEach(function (c, i) {
        if (c._poster) c._poster();
        var v = c.querySelector('video');
        if (v && i < AUTO && v.preload === 'none') { v.preload = 'metadata'; v.load(); }
      });
      obs.disconnect();
    }, { rootMargin: '700px 0px' });
    near.observe(reelGrid);
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var i = cards.indexOf(en.target);
        if (en.isIntersecting) visible.add(i); else { visible.delete(i); }
      });
      sync();
    }, { threshold: 0.55 });
    cards.forEach(function (c) { seen.observe(c); });
  } else {
    cards.forEach(function (c) { if (c._poster) c._poster(); });
  }

  // Lo que se anima sin parar (portada, cinta) se pausa fuera de pantalla: menos trabajo al scrollear
  var offWatch = function (el) {
    if (!el || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (entries) {
      el.classList.toggle('is-off', !entries[0].isIntersecting);
    }).observe(el);
  };
  offWatch(document.querySelector('.hero'));
  offWatch(document.querySelector('.marquee'));
  offWatch(document.querySelector('.tools-marquee'));
  ['#trabajos', '#ux', '#sobre-mi', '#contacto'].forEach(function (s) { offWatch(document.querySelector(s)); });

  // 5. Timecode tipo cámara (HH:MM:SS:FF a 24 fps)
  var tc = document.querySelector('[data-timecode]');
  if (tc && !reduce) {
    var start = performance.now();
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var heroEl = document.querySelector('.hero');
    var lastFrame = -1;
    var tick = function (now) {
      var frames = Math.floor((now - start) / (1000 / 24));
      // Solo toca el texto cuando cambia el cuadro y la portada se ve
      if (heroEl && heroEl.classList.contains('is-off')) { setTimeout(function () { requestAnimationFrame(tick); }, 400); return; }
      if (frames !== lastFrame) {
        lastFrame = frames;
        var f = frames % 24;
        var s = Math.floor(frames / 24);
        tc.textContent = pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60) + ':' + pad(f);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
})();

// Cotizadores (debajo de los reels y en Contacto): la cantidad elegida viaja en el mensaje de WhatsApp
(function () {
  document.querySelectorAll('.quote').forEach(function (box) {
    var btn = box.querySelector('.wa-btn');
    var label = btn.querySelector('span');
    var num = box.getAttribute('data-wa');
    var opts = box.querySelectorAll('.quote-qty button');
    opts.forEach(function (b) {
      b.addEventListener('click', function () {
        opts.forEach(function (o) { o.setAttribute('aria-checked', o === b ? 'true' : 'false'); });
        var q = b.getAttribute('data-q');
        var one = q === '1';
        var en = window.LANG === 'en';
        var msg = en
          ? 'Hi David, I was looking at your portfolio and I would like a quote for ' + (q === '10' ? 'more than 10' : q) + (one ? ' video' : ' videos')
          : 'Hola David, estuve viendo tu portfolio y quiero cotizar ' + (q === '10' ? 'más de 10' : q) + (one ? ' video' : ' videos');
        btn.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent(msg);
        label.innerHTML = (en ? 'Quote' : 'Cotizar') + ' <b class="quote-n is-bump">' + (q === '10' ? '10+' : q) + '</b> ' + (one ? 'video' : 'videos');
      });
    });
  });
})();

// Resaltado tipo selección de texto: arranca cuando la frase entra en pantalla
// y se repite 4.5 s después de terminar, mientras siga a la vista
(function () {
  var hl = document.querySelector('.works-cta-text .hl');
  if (!hl) return;
  if (!('IntersectionObserver' in window)) { hl.classList.add('is-in'); return; }
  var CYCLE = 1050 + 4500;   // dura ~1 s en pintarse + 4.5 s de pausa
  var timer = null;
  var play = function () {
    hl.classList.add('is-reset');
    hl.classList.remove('is-in');
    void hl.offsetWidth;                 // vuelve al inicio sin animar
    hl.classList.remove('is-reset');
    hl.classList.add('is-in');
  };
  var io = new IntersectionObserver(function (en) {
    if (en[0].isIntersecting) {
      if (timer) return;
      play();
      timer = setInterval(play, CYCLE);
    } else if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }, { threshold: 1, rootMargin: '0px 0px -12% 0px' });
  io.observe(hl);
})();

// Skills: se desliza sola y se puede arrastrar para la izquierda o la derecha (con un poco de inercia al soltar)
(function () {
  var box = document.querySelector('.tools-marquee');
  var track = box && box.querySelector('.tools-track');
  var group = track && track.querySelector('.tools-group');
  if (!group) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  box.classList.add('is-draggable');
  var x = 0, vel = 0, last = 0, hover = false, drag = null;
  var gwCache = 0;
  var gw = function () { return gwCache || (gwCache = group.offsetWidth); };
  window.addEventListener('resize', function () { gwCache = 0; });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { gwCache = 0; });
  var speed = function () { return gw() / (window.innerWidth <= 640 ? 26 : 34); };   // px por segundo
  var wrap = function () { var w = gw(); if (!w) return; x = ((x % w) - w) % w; };
  var tick = function (t) {
    var dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
    last = t;
    if (box.classList.contains('is-off')) { last = 0; setTimeout(function () { requestAnimationFrame(tick); }, 300); return; }
    if (!drag) {
      if (Math.abs(vel) > 4) {                 // inercia después de soltar
        x += vel * dt;
        vel *= Math.pow(0.008, dt);
      } else if (!hover && !reduce) {
        x -= speed() * dt;
      }
      wrap();
      track.style.transform = 'translate3d(' + x + 'px,0,0)';
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  box.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
  box.addEventListener('pointerleave', function () { hover = false; });
  box.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag = { id: e.pointerId, x0: e.clientX, start: x, lastX: e.clientX, lastT: performance.now(), moved: false };
    vel = 0;
    box.classList.add('is-dragging');
    try { box.setPointerCapture(e.pointerId); } catch (err) {}
  });
  box.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var now = performance.now();
    var dx = e.clientX - drag.x0;
    if (Math.abs(dx) > 3) drag.moved = true;
    var step = now - drag.lastT;
    if (step > 0) vel = vel * 0.6 + ((e.clientX - drag.lastX) / step * 1000) * 0.4;
    drag.lastX = e.clientX;
    drag.lastT = now;
    x = drag.start + dx;
    wrap();
    track.style.transform = 'translate3d(' + x + 'px,0,0)';
  });
  var end = function (e) {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    if (performance.now() - drag.lastT > 90) vel = 0;   // si se quedó quieto antes de soltar, no hay envión
    drag = null;
    box.classList.remove('is-dragging');
  };
  box.addEventListener('pointerup', end);
  box.addEventListener('pointercancel', end);
  box.addEventListener('lostpointercapture', end);
  box.addEventListener('dragstart', function (e) { e.preventDefault(); });
})();

// UX: iPhone en 3D. Escala según el ancho, hora en vivo, entrada,
// inclinación con el mouse, notificaciones que abren la app y grupo del proceso
(function () {
  var stage = document.querySelector('.phone-stage');
  if (!stage) return;
  var phone = stage.querySelector('.phone');
  var screen = stage.querySelector('.ph-screen');
  var list = stage.querySelector('.ph-notifs');
  var app = document.getElementById('ph-app');
  var home = document.getElementById('ph-home');
  var PW = 372, PH = 780;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Tablet: teléfono doble. El de la izquierda tiene las notificaciones y el de la derecha muestra la app
  var duoMq = window.matchMedia('(min-width: 641px) and (max-width: 999px)');
  var phone2 = phone.cloneNode(true);
  phone2.removeAttribute('id');
  phone2.classList.add('phone-b');
  phone2.setAttribute('aria-hidden', 'true');
  var screen2 = phone2.querySelector('.ph-screen');
  screen2.innerHTML = '<div class="ph-app-body" id="ph-app-body2"></div><span class="ph-home-bar" aria-hidden="true"></span><span class="ph-glare" aria-hidden="true"></span>';
  phone.parentNode.appendChild(phone2);
  var body2 = screen2.firstChild;
  var duoKey = null;

  function fit() {
    var w = duoMq.matches ? PW * 2 + 14 : PW;
    var k = Math.min(1.26, (stage.clientWidth - 24) / w);
    stage.style.setProperty('--k', k.toFixed(4));
  }
  fit();
  window.addEventListener('resize', fit);

  // hora y fecha reales, como una pantalla bloqueada de verdad
  var clock = document.getElementById('ph-clock');
  var date = document.getElementById('ph-date');
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function tick() {
    var d = new Date();
    clock.textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
    date.textContent = window.LANG === 'en'
      ? d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
      : DIAS[d.getDay()] + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()];
  }
  tick();
  setInterval(tick, 15000);

  // entrada cuando aparece en pantalla
  function enter() {
    stage.classList.add('is-in');
    setTimeout(function () { stage.classList.add('is-live'); }, 900);
  }
  if (!('IntersectionObserver' in window) || reduce) enter();
  else {
    var io = new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { enter(); io.disconnect(); }
    }, { threshold: 0.12 });
    io.observe(stage);
  }

  // sin seguir al mouse (era pesado): con el mouse encima solo deja de flotar, para tocar tranquilo
  phone.addEventListener('pointerenter', function () { stage.classList.add('is-hold'); });
  phone.addEventListener('pointerleave', function () { stage.classList.remove('is-hold'); });

  // abrir la app: la pantalla crece desde la notificación tocada
  // Cada captura se desarma en piezas (franjas de la interfaz: encabezado, tarjetas, filas, barra)
  // que entran una tras otra. Al terminar quedan pegadas y se ve la pantalla exacta.
  // Cortes en px sobre la captura de 540 × 1169. back: zona del botón "volver" propio de la app.
  var APPS = {
    barber: { src: 'img/barber-agenda.jpg', bg: '#1E1E1E', cuts: [0, 75, 180, 240, 318, 560, 648, 732, 812, 892, 972, 1052, 1169] },
    shift:  { src: 'img/app-shifthub.jpg', bg: '#F7F7F7', cuts: [0, 66, 130, 215, 529, 833, 938, 1022, 1112, 1169], back: [18, 72, 76, 124] },
    dive:   { src: 'img/app-buceo.jpg', bg: '#E4EEFB', cuts: [0, 75, 135, 228, 325, 428, 528, 630, 668, 760, 865, 968, 1062, 1169] },
    growth: { src: 'img/app-habitos.jpg', bg: '#0E1513', cuts: [0, 75, 152, 228, 350, 420, 520, 640, 700, 760, 862, 962, 1062, 1169] }
  };
  var warm = function () { Object.keys(APPS).forEach(function (k) { var im = new Image(); im.src = APPS[k].src; }); };
  if ('IntersectionObserver' in window) {
    var wio = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { warm(); wio.disconnect(); } }, { rootMargin: '900px 0px' });
    wio.observe(stage);
  } else warm();
  var body = document.getElementById('ph-app-body');
  var back = document.getElementById('ph-back');
  var IH = 1169, SW = 352, SH = 760;
  var openFrom = null, anim = null;
  // tap(): responde al apretar y soltar dentro de un margen (no depende del "click" del navegador,
  // que se pierde si el teléfono se movió unos píxeles entre apretar y soltar). Teclado: click normal.
  function tap(el, fn) {
    var down = null;
    el.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      down = { x: e.clientX, y: e.clientY };
      e.stopPropagation();
    });
    el.addEventListener('pointerup', function (e) {
      if (!down) return;
      var moved = Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y);
      down = null;
      if (moved < 14) { e.preventDefault(); e.stopPropagation(); el._tapped = Date.now(); fn(); }
    });
    el.addEventListener('pointercancel', function () { down = null; });
    el.addEventListener('click', function (e) {
      if (el._tapped && Date.now() - el._tapped < 600) return;   // ya lo resolvió el pointerup
      fn();
    });
  }
  function build(key, target) {
    target = target || body;
    var cfg = APPS[key], c = cfg.cuts, html = '';
    for (var i = 0; i < c.length - 1; i++) {
      var top = c[i] / IH * SH, h = (c[i + 1] - c[i]) / IH * SH;
      html += '<div class="ph-piece" style="--k:' + i + ';top:' + top.toFixed(2) + 'px;height:' + (h + 0.6).toFixed(2) + 'px">' +
              '<img src="' + cfg.src + '" alt="" style="top:' + (-top).toFixed(2) + 'px"></div>';
    }
    if (cfg.back && target === body) {
      var bk = cfg.back, sx = SW / 540, sy = SH / IH;
      html += '<button type="button" class="ph-app-back" aria-label="' + (window.LANG === 'en' ? 'Back to notifications' : 'Volver a las notificaciones') + '" style="left:' + (bk[0] * sx) + 'px;top:' + (bk[1] * sy) + 'px;width:' + ((bk[2] - bk[0]) * sx) + 'px;height:' + ((bk[3] - bk[1]) * sy) + 'px"></button>';
    }
    target.style.background = cfg.bg;
    target.innerHTML = html;
    var ab = target.querySelector('.ph-app-back');
    if (ab) tap(ab, closeApp);
  }
  function rectIn(el) {
    var x = 0, y = 0, n = el;
    while (n && n !== screen) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x: x, y: y - list.scrollTop, w: el.offsetWidth, h: el.offsetHeight };
  }
  function clipFor(r) {
    var W = screen.clientWidth, H = screen.clientHeight;
    return 'inset(' + r.y + 'px ' + (W - r.x - r.w) + 'px ' + (H - r.y - r.h) + 'px ' + r.x + 'px round 22px)';
  }
  function showDuo(key) {
    if (key === duoKey) return;
    duoKey = key;
    build(key, body2);
    body2.classList.remove('is-in');
    void body2.offsetWidth;
    body2.classList.add('is-in');
    stage.querySelectorAll('.ph-card[data-app]').forEach(function (c) {
      c.classList.toggle('is-active', c.getAttribute('data-app') === key);
    });
  }
  function syncDuo() {
    fit();
    if (duoMq.matches) {
      if (app.classList.contains('is-open')) { screen.classList.remove('app-open'); app.classList.remove('is-open'); if (anim) anim.cancel(); anim = null; }
      if (!duoKey) showDuo('barber');
    }
  }
  if (duoMq.addEventListener) duoMq.addEventListener('change', syncDuo); else duoMq.addListener(syncDuo);

  function openApp(card) {
    var key = card.getAttribute('data-app');
    if (duoMq.matches) { showDuo(key); return; }
    build(key);
    body.classList.remove('is-in');
    void body.offsetWidth;
    body.classList.add('is-in');
    openFrom = card;
    var from = clipFor(rectIn(card));
    app.classList.add('is-open');
    app.setAttribute('aria-hidden', 'false');
    screen.classList.add('app-open');
    if (anim) anim.cancel();
    if (!reduce && app.animate) {
      anim = app.animate([
        { clipPath: from, opacity: 0.6 },
        { clipPath: 'inset(0px 0px 0px 0px round 42px)', opacity: 1 }
      ], { duration: 520, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)', fill: 'forwards' });
    }
    back.focus({ preventScroll: true });
  }
  function closeApp() {
    if (!app.classList.contains('is-open') || !screen.classList.contains('app-open')) return;
    screen.classList.remove('app-open');
    app.setAttribute('aria-hidden', 'true');
    var done = function () { if (screen.classList.contains('app-open')) return; app.classList.remove('is-open'); if (anim) anim.cancel(); anim = null; };
    if (!reduce && app.animate && openFrom) {
      if (anim) anim.cancel();
      anim = app.animate([
        { clipPath: 'inset(0px 0px 0px 0px round 42px)', opacity: 1 },
        { clipPath: clipFor(rectIn(openFrom)), opacity: 0 }
      ], { duration: 420, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' });
      anim.onfinish = done;
      setTimeout(function () { if (!screen.classList.contains('app-open')) done(); }, 480);   // por si la animación no corre
    } else done();
    if (openFrom) openFrom.focus({ preventScroll: true });
  }
  stage.querySelectorAll('.ph-card[data-app]').forEach(function (c) {
    tap(c, function () { openApp(c); });
  });
  syncDuo();
  tap(home, closeApp);
  tap(back, closeApp);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeApp(); });
  // deslizar para arriba desde abajo cierra la app, como en el iPhone
  var sy = null;
  app.addEventListener('pointerdown', function (e) { sy = e.clientY; });
  app.addEventListener('pointercancel', function () { sy = null; });
  app.addEventListener('pointerup', function (e) { if (sy !== null && sy - e.clientY > 40) closeApp(); sy = null; });

})();

// Títulos que bajan a dos líneas: el bloque se ajusta a la línea más ancha,
// así la cursiva queda pegada al final del título y no flotando en el borde
(function () {
  var titles = Array.prototype.slice.call(document.querySelectorAll('.works-title'));
  if (!titles.length) return;
  var fit = function () {
    titles.forEach(function (t) {
      var h = t.querySelector('h2');
      if (!h) return;
      t.style.width = '';
      t.classList.remove('is-fitted');
      var r = document.createRange();
      r.selectNodeContents(h);
      var rects = Array.prototype.slice.call(r.getClientRects()).filter(function (x) { return x.width > 1; });
      if (!rects.length) return;
      var lh = parseFloat(getComputedStyle(h).lineHeight) || 1;
      if (Math.round(h.getBoundingClientRect().height / lh) < 2) return;
      var L = Infinity, R = -Infinity;
      rects.forEach(function (x) { L = Math.min(L, x.left); R = Math.max(R, x.right); });
      t.style.width = Math.ceil(R - L + 2) + 'px';
      t.classList.add('is-fitted');
    });
  };
  var raf;
  var queue = function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); };
  window.addEventListener('resize', queue);
  window.addEventListener('load', queue);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
  queue();
})();
