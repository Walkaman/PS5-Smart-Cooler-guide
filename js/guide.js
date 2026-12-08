/* =====================================================================
   PS5 Smart Cooler — страница руководства
   Загружает README.md, превращает его в оформленную страницу:
   шапка, главы-карточки, навигация, поиск, блоки-предупреждения,
   просмотр картинок, копирование кода, раскрывающиеся FAQ.
   Весь текст руководства по-прежнему живёт только в README.md.
   ===================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var content = document.getElementById('content');
  var tocEl = document.getElementById('toc');

  /* ------------------------------------------------------------------
     Иконки (inline SVG)
     ------------------------------------------------------------------ */
  var ICON = {
    info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 3v10M12 17h.01"/><circle cx="12" cy="12" r="9"/></svg>',
    warn: '<svg viewBox="0 0 24 24"><path d="M10.3 4.2 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>',
    copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>',
    download: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    zoom: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/></svg>',
    chevron: '<svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>',
    link: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
    // для карточек быстрого старта
    shield: '<svg viewBox="0 0 24 24"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="M12 8v5M12 16h.01"/></svg>',
    chip: '<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>',
    solder: '<svg viewBox="0 0 24 24"><path d="M4 20 14 10M14 10l3-3 3 3-3 3zM4 20h4"/></svg>',
    wifi: '<svg viewBox="0 0 24 24"><path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01"/></svg>',
    fan: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-7 4-7 2 0 3 2 2 4-1 1.5-3 3-6 3zM14 12c4 0 7 1 7 4 0 2-2 3-4 2-1.5-1-3-3-3-6zM12 14c0 4-1 7-4 7-2 0-3-2-2-4 1-1.5 3-3 6-3zM10 12c-4 0-7-1-7-4 0-2 2-3 4-2 1.5 1 3 3 3 6z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
    wrench: '<svg viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 8-8M14.7 6.3 13 4.6a4 4 0 0 0-5.6 5.6l1.7 1.7"/><path d="m3 21 6-6"/></svg>',
    gauge: '<svg viewBox="0 0 24 24"><path d="M4.5 17a9 9 0 1 1 15 0"/><path d="m12 13 4-4"/><circle cx="12" cy="13" r="1.5"/></svg>',
    pulse: '<svg viewBox="0 0 24 24"><path d="M3 12h4l2-6 4 12 2-6h6"/></svg>',
    rgb: '<svg viewBox="0 0 24 24"><circle cx="9" cy="9" r="5"/><circle cx="15" cy="9" r="5"/><circle cx="12" cy="15" r="5"/></svg>',
    reset: '<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01"/></svg>'
  };

  /* Карточки быстрого перехода в шапке (показываются, только если раздел существует) */
  var QUICK = [
    { id: 'safety',          icon: 'shield', text: 'Что важно знать до начала работ' },
    { id: 'firmware',        icon: 'chip',   text: 'Прошивка ESP32-C3 и обновление' },
    { id: 'installation',    icon: 'solder', text: 'Распиновка, схемы, точки пайки' },
    { id: 'wifi',            icon: 'wifi',   text: 'Точка доступа и домашний роутер' },
    { id: 'main-screen',     icon: 'gauge',  text: 'Температура, график, значки, V2 и V3' },
    { id: 'fan-modes',       icon: 'fan',    text: 'MANUAL, OFFSET, TARGET, GRAPH' },
    { id: 'monitoring',      icon: 'pulse',  text: 'Advanced Settings, PMBus, уровень PWM' },
    { id: 'voltage-control', icon: 'bolt',   text: 'Андервольт и PMBus' },
    { id: 'rgb',             icon: 'rgb',    text: 'Подключение, режимы, эффекты' },
    { id: 'reset',           icon: 'reset',  text: 'Сброс и сохранение настроек в файл' },
    { id: 'troubleshooting', icon: 'wrench', text: 'Если что-то не работает' },
    { id: 'faq',             icon: 'help',   text: 'Частые вопросы' }
  ];

  /* Разделы, где подзаголовки превращаются в раскрывающиеся блоки */
  var ACCORDION_SECTIONS = ['troubleshooting', 'faq'];

  /* ------------------------------------------------------------------
     Тема
     ------------------------------------------------------------------ */
  document.getElementById('themeBtn').addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('sc-theme', next); } catch (e) {}
  });
  // Если пользователь сам не выбирал тему — следуем за системой
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  var onSystemTheme = function (e) {
    var saved = null;
    try { saved = localStorage.getItem('sc-theme'); } catch (err) {}
    if (!saved) root.dataset.theme = e.matches ? 'dark' : 'light';
  };
  if (mq.addEventListener) mq.addEventListener('change', onSystemTheme);
  else if (mq.addListener) mq.addListener(onSystemTheme);

  /* ------------------------------------------------------------------
     Мобильное меню
     ------------------------------------------------------------------ */
  function setNav(open) { document.body.classList.toggle('nav-open', open); }
  document.getElementById('menuBtn').addEventListener('click', function () {
    setNav(!document.body.classList.contains('nav-open'));
  });
  document.getElementById('scrim').addEventListener('click', function () { setNav(false); });

  /* ------------------------------------------------------------------
     Вспомогательные функции
     ------------------------------------------------------------------ */
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function slugify(text) {
    return text.toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 60) || 'section';
  }

  function uniqueId(base) {
    var id = base, n = 2;
    while (document.getElementById(id)) id = base + '-' + n++;
    return id;
  }

  // Пустой якорь <a id="..."></a> (сам по себе или внутри <p>)
  function isEmptyAnchor(node) {
    return node && node.tagName === 'A' && node.id && !node.getAttribute('href') && !node.textContent.trim();
  }
  function anchorHolder(a) {
    var p = a.parentElement;
    if (p && p.tagName === 'P' && p.children.length === 1 && !p.textContent.trim()) return p;
    return a;
  }

  /* ------------------------------------------------------------------
     1. Якоря из README → id заголовков
     ------------------------------------------------------------------ */
  function moveAnchorsToHeadings() {
    var anchors = Array.prototype.slice.call(content.querySelectorAll('a[id]')).filter(isEmptyAnchor);
    anchors.forEach(function (a) {
      var holder = anchorHolder(a);
      var id = a.id;
      if (id === 'top') { holder.remove(); return; }

      // ищем ближайший следующий заголовок, пропуская <hr> и другие якоря
      var next = holder.nextElementSibling;
      while (next && (next.tagName === 'HR' || isEmptyAnchor(next) ||
             (next.tagName === 'P' && next.querySelector('a[id]') && !next.textContent.trim()))) {
        next = next.nextElementSibling;
      }
      if (next && /^H[1-6]$/.test(next.tagName) && !next.id) {
        next.id = id;
        holder.remove();
      } else {
        // заголовок уже занят — оставляем якорь, но делаем его невидимым маркером
        a.classList.add('anchor-mark');
        if (holder !== a) holder.classList.add('anchor-holder');
      }
    });

    // Остальным заголовкам — читаемые id
    content.querySelectorAll('h2, h3, h4').forEach(function (h) {
      if (!h.id) h.id = uniqueId(slugify(h.textContent));
    });
  }

  /* ------------------------------------------------------------------
     2. Шапка (hero) из начала README
     ------------------------------------------------------------------ */
  function buildHero() {
    var h1 = content.querySelector('h1');
    if (!h1) return;

    var hero = el('section', 'hero');
    var glow = el('div', 'hero-glow');
    hero.appendChild(glow);

    var inner = el('div', 'hero-inner');
    hero.appendChild(inner);

    var badges = el('div', 'hero-badges');
    inner.appendChild(badges);

    var title = el('h1', 'hero-title');
    title.innerHTML = 'PS5 <span>Smart Cooler</span>';
    if (!/smart\s*cooler/i.test(h1.textContent)) title.textContent = h1.textContent;
    inner.appendChild(title);

    // Собираем всё между h1 и первым h2
    var nodes = [];
    var n = h1.nextElementSibling;
    while (n && n.tagName !== 'H2') { nodes.push(n); n = n.nextElementSibling; }

    var credits = el('dl', 'hero-credits');
    nodes.forEach(function (node) {
      var text = node.textContent.trim();
      if (!text) { node.remove(); return; }

      // «Актуализировано: …» → бейдж
      var upd = text.match(/^Актуализировано:?\s*(.+)$/i);
      if (upd) {
        badges.appendChild(el('span', 'badge badge-accent', '<i class="dot"></i>Обновлено ' + upd[1]));
        node.remove();
        return;
      }
      // Строки вида «**Автор:** Имя» → список авторов
      if (node.querySelector('strong') && /^[^:]{2,20}:/.test(text)) {
        node.innerHTML.split(/<br\s*\/?>/i).forEach(function (line) {
          var tmp = el('div', null, line);
          var label = tmp.querySelector('strong');
          if (!label) return;
          var name = tmp.textContent.replace(label.textContent, '').trim();
          var row = el('div', 'credit');
          row.appendChild(el('dt', null, label.textContent.replace(':', '').trim()));
          row.appendChild(el('dd', null, name));
          credits.appendChild(row);
        });
        node.remove();
        return;
      }
      // Остальное — вводный текст
      node.classList.add('hero-lead');
      inner.appendChild(node);
    });

    badges.insertAdjacentHTML('afterbegin',
      '<span class="badge">Fat · Slim · Pro</span><span class="badge">ESP32-C3 SuperMini</span>');

    // Кнопки скачивания установщиков (берём ссылки из README)
    var seen = {};
    var dl = el('div', 'hero-downloads');
    content.querySelectorAll('a[href$=".exe"]').forEach(function (a) {
      var href = a.getAttribute('href');
      var file = href.split('/').pop();
      if (seen[file]) return;
      seen[file] = true;
      var full = /full/i.test(file);
      var btn = el('a', 'dl-btn' + (full ? ' dl-primary' : ''));
      btn.href = href;
      btn.innerHTML = ICON.download +
        '<span><b>' + (full ? 'Полная версия' : 'Бесплатная версия') + '</b>' +
        '<small>' + (full ? 'вентилятор, напряжения, мониторинг, RGB' : 'мониторинг и RGB-подсветка') + '</small></span>';
      dl.appendChild(btn);
    });
    if (dl.children.length) {
      inner.appendChild(dl);
      inner.appendChild(el('p', 'hero-note',
        'Установщики для Windows. Перед первой прошивкой прочитайте раздел ' +
        '<a href="#firmware-safety">о необратимой защите ESP32-C3</a>.'));
    }

    if (credits.children.length) inner.appendChild(credits);

    h1.replaceWith(hero);

    // Убираем «Содержание» из README — его заменяет боковая навигация
    content.querySelectorAll('h2').forEach(function (h) {
      if (/^содержание$/i.test(h.textContent.trim())) {
        var list = h.nextElementSibling;
        if (list && (list.tagName === 'UL' || list.tagName === 'OL')) list.remove();
        h.remove();
      }
    });

    // Карточки быстрого старта
    var grid = el('nav', 'quick-grid');
    grid.setAttribute('aria-label', 'Основные разделы');
    QUICK.forEach(function (q) {
      var target = document.getElementById(q.id);
      if (!target) return;
      var title = target.textContent.replace(/^\d+\.\s*/, '').trim();
      var num = (target.textContent.match(/^(\d+)\./) || [])[1];
      var card = el('a', 'quick-card');
      card.href = '#' + q.id;
      card.innerHTML = '<span class="qc-icon">' + ICON[q.icon] + '</span>' +
        '<span class="qc-body"><b>' + (num ? '<em>' + num + '</em>' : '') + title + '</b><small>' + q.text + '</small></span>';
      grid.appendChild(card);
    });
    if (grid.children.length) hero.after(grid);
  }

  /* ------------------------------------------------------------------
     3. Блоки «Примечание / Важно / Внимание»
     ------------------------------------------------------------------ */
  function buildCallouts() {
    var types = [
      { re: /^примечание/i, cls: 'note',      icon: ICON.info, title: 'Примечание' },
      { re: /^важно/i,      cls: 'important', icon: ICON.star, title: 'Важно' },
      { re: /^внимание/i,   cls: 'warning',   icon: ICON.warn, title: 'Внимание' }
    ];
    content.querySelectorAll('blockquote').forEach(function (bq) {
      var strong = bq.querySelector('p > strong:first-child');
      var label = strong ? strong.textContent.trim() : '';
      var t = null;
      types.forEach(function (x) { if (!t && x.re.test(label)) t = x; });
      if (!t) { bq.classList.add('callout', 'callout-note'); return; }

      bq.classList.add('callout', 'callout-' + t.cls);
      // убираем «**Важно:**» из текста — он уйдёт в заголовок блока
      var after = strong.nextSibling;
      strong.remove();
      if (after && after.nodeType === 3) {
        var s = after.textContent.replace(/^\s*:?\s*/, '');
        after.textContent = s.charAt(0).toUpperCase() + s.slice(1);
      }
      var head = el('div', 'callout-title', t.icon + '<span>' + t.title + '</span>');
      bq.insertBefore(head, bq.firstChild);
    });
  }

  /* ------------------------------------------------------------------
     4. Картинки → фигуры с подписью и увеличением
     ------------------------------------------------------------------ */
  function buildFigures() {
    content.querySelectorAll('p').forEach(function (p) {
      var imgs = p.querySelectorAll('img');
      if (imgs.length !== 1 || p.textContent.trim()) return;
      var img = imgs[0];

      var fig = el('figure', 'figure');
      var btn = el('button', 'figure-img');
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Увеличить: ' + (img.alt || 'изображение'));
      img.loading = 'lazy';
      img.decoding = 'async';
      // мелкие картинки показываем в полтора раза крупнее и без увеличения по клику
      var markSmall = function () {
        if (img.naturalWidth && img.naturalWidth < 260 && img.naturalHeight < 260) {
          fig.classList.add('figure-small');
          img.style.width = Math.round(img.naturalWidth * 1.5) + 'px';
        }
      };
      if (img.complete) markSmall(); else img.addEventListener('load', markSmall);
      btn.appendChild(img);
      btn.insertAdjacentHTML('beforeend', '<span class="zoom-hint">' + ICON.zoom + '</span>');
      fig.appendChild(btn);

      // подпись — следующий абзац, целиком набранный курсивом
      var next = p.nextElementSibling;
      if (next && next.tagName === 'P' && next.children.length === 1 &&
          next.firstElementChild.tagName === 'EM' &&
          next.textContent.trim() === next.firstElementChild.textContent.trim()) {
        var cap = el('figcaption', null, next.firstElementChild.innerHTML);
        fig.appendChild(cap);
        next.remove();
      }
      p.replaceWith(fig);
    });
  }

  /* ------------------------------------------------------------------
     Просмотр картинок: два уровня
       1) картинка целиком на экране;
       2) клик по ней (или кнопка «+») — крупно, двигать мышью / пальцем.
     ------------------------------------------------------------------ */
  var lb = document.getElementById('lightbox');
  var lbStage = lb.querySelector('.lb-stage');
  var lbImg = lb.querySelector('img');
  var lbCap = lb.querySelector('figcaption');
  var lbZoomBtn = lb.querySelector('.lb-zoom');
  var lbHint = lb.querySelector('.lb-hint');
  var zoomed = false, fitW = 0, zoomW = 0;
  var touch = window.matchMedia('(hover: none)').matches;

  function calcSizes() {
    var nw = lbImg.naturalWidth, nh = lbImg.naturalHeight;
    if (!nw || !nh) return false;
    var maxW = window.innerWidth - 48, maxH = window.innerHeight - 180;
    fitW = Math.round(nw * Math.min(maxW / nw, maxH / nh, 2));
    // крупный вид: оригинальный размер, но минимум вдвое больше, чем «целиком»
    zoomW = Math.round(Math.max(nw, fitW * 2));
    return true;
  }

  function setHint() {
    var canZoom = zoomW > fitW * 1.15;
    lbZoomBtn.hidden = !canZoom;
    if (!canZoom) { lbHint.textContent = ''; return; }
    lbHint.textContent = zoomed
      ? (touch ? 'Двигайте пальцем · нажмите, чтобы уменьшить' : 'Перетаскивайте мышью · клик — уменьшить · Esc — закрыть')
      : (touch ? 'Нажмите на картинку, чтобы увеличить' : 'Клик по картинке — увеличить');
  }

  // Переключение масштаба; (fx, fy) — точка картинки (0…1), которая останется под курсором
  function setZoom(on, fx, fy, clientX, clientY) {
    if (!calcSizes()) return;
    if (on && zoomW <= fitW * 1.15) return;
    zoomed = on;
    lb.classList.toggle('zoomed', on);
    lbImg.style.width = (on ? zoomW : fitW) + 'px';
    setHint();
    if (!on) { lbStage.scrollTop = 0; lbStage.scrollLeft = 0; return; }
    if (fx == null) { fx = .5; fy = .5; clientX = window.innerWidth / 2; clientY = window.innerHeight / 2; }
    var r = lbImg.getBoundingClientRect();
    lbStage.scrollLeft += (r.left + fx * r.width) - clientX;
    lbStage.scrollTop += (r.top + fy * r.height) - clientY;
  }

  function onImgReady() {
    if (!calcSizes()) return;
    lbImg.style.width = fitW + 'px';
    zoomed = false;
    lb.classList.remove('zoomed');
    setHint();
  }
  lbImg.addEventListener('load', onImgReady);
  window.addEventListener('resize', function () {
    if (!lb.hidden && calcSizes()) lbImg.style.width = (zoomed ? zoomW : fitW) + 'px';
  });

  function openLightbox(img, caption) {
    lbImg.style.width = '';
    zoomed = false;
    lb.classList.remove('zoomed');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.innerHTML = caption || img.alt || '';
    lb.hidden = false;
    document.body.classList.add('lb-open');
    if (lbImg.complete) onImgReady();
    lbStage.scrollTop = 0; lbStage.scrollLeft = 0;
    requestAnimationFrame(function () { lb.classList.add('show'); });
  }
  function closeLightbox() {
    lb.classList.remove('show');
    document.body.classList.remove('lb-open');
    setTimeout(function () { lb.hidden = true; lbImg.removeAttribute('src'); lb.classList.remove('zoomed'); }, 200);
  }

  // Перетаскивание мышью в увеличенном виде (на телефоне — обычная прокрутка пальцем)
  var drag = null, moved = false;
  lbStage.addEventListener('pointerdown', function (e) {
    moved = false;
    if (!zoomed || e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, sl: lbStage.scrollLeft, st: lbStage.scrollTop };
    lb.classList.add('dragging');
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
    lbStage.scrollLeft = drag.sl - dx;
    lbStage.scrollTop = drag.st - dy;
  });
  window.addEventListener('pointerup', function () {
    drag = null;
    lb.classList.remove('dragging');
  });

  lbStage.addEventListener('click', function (e) {
    if (moved) { moved = false; return; }   // это было перетаскивание, а не клик
    if (e.target === lbImg) {
      var r = lbImg.getBoundingClientRect();
      setZoom(!zoomed, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, e.clientX, e.clientY);
      return;
    }
    if (e.target.closest('figcaption')) return;
    if (zoomed) setZoom(false); else closeLightbox();   // клик по фону
  });
  lbZoomBtn.addEventListener('click', function () { setZoom(!zoomed); });
  lb.querySelector('.lb-close').addEventListener('click', closeLightbox);

  document.addEventListener('keydown', function (e) {
    if (!lb.hidden) {
      if (e.key === 'Escape') { if (zoomed) setZoom(false); else closeLightbox(); }
      else if (e.key === '+' || e.key === '=') setZoom(true);
      else if (e.key === '-') setZoom(false);
      return;
    }
    if (e.key === 'Escape') setNav(false);
  });
  content.addEventListener('click', function (e) {
    var btn = e.target.closest('.figure-img');
    if (!btn) return;
    var fig = btn.closest('figure');
    if (fig.classList.contains('figure-small')) return;
    var cap = fig.querySelector('figcaption');
    openLightbox(btn.querySelector('img'), cap ? cap.innerHTML : '');
  });

  /* ------------------------------------------------------------------
     5. Таблицы и код
     ------------------------------------------------------------------ */
  function buildTables() {
    content.querySelectorAll('table').forEach(function (t) {
      var wrap = el('div', 'table-wrap');
      t.before(wrap);
      wrap.appendChild(t);
      // подписи столбцов — для «карточного» вида таблиц на телефоне
      var heads = Array.prototype.map.call(t.querySelectorAll('thead th'), function (th) { return th.textContent.trim(); });
      t.querySelectorAll('tbody tr').forEach(function (tr) {
        Array.prototype.forEach.call(tr.children, function (td, i) {
          if (heads[i]) td.dataset.label = heads[i];
        });
      });
      // подсвечиваем «доступно / недоступно», «да / нет»
      t.querySelectorAll('td').forEach(function (td) {
        var s = td.textContent.trim().toLowerCase();
        var yes = /^(доступн|да$)/.test(s), no = /^(недоступн|нет$)/.test(s);
        if (!yes && !no) return;
        td.classList.add(yes ? 'yes' : 'no');
        td.insertAdjacentHTML('afterbegin', '<span class="mark">' + (yes ? '✓' : '✕') + '</span>');
      });
    });
  }

  function buildCode() {
    content.querySelectorAll('pre').forEach(function (pre) {
      var wrap = el('div', 'code-block');
      pre.before(wrap);
      wrap.appendChild(pre);
      var btn = el('button', 'copy-btn', ICON.copy + '<span>Копировать</span>');
      btn.type = 'button';
      btn.addEventListener('click', function () {
        var text = pre.textContent.replace(/\n$/, '');
        var done = function () {
          btn.classList.add('done');
          btn.innerHTML = ICON.check + '<span>Скопировано</span>';
          setTimeout(function () {
            btn.classList.remove('done');
            btn.innerHTML = ICON.copy + '<span>Копировать</span>';
          }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
        } else { fallbackCopy(text); done(); }
      });
      wrap.appendChild(btn);
    });
  }
  function fallbackCopy(text) {
    var ta = el('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
  }

  /* ------------------------------------------------------------------
     6. Ссылки
     ------------------------------------------------------------------ */
  function buildLinks() {
    content.querySelectorAll('a[href]').forEach(function (a) {
      var href = a.getAttribute('href');
      if (href.charAt(0) === '#') return;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      if (/\.exe$/i.test(href) && !a.closest('.hero')) {
        a.classList.add('file-link');
        a.insertAdjacentHTML('afterbegin', ICON.download);
      }
    });
  }

  /* ------------------------------------------------------------------
     7. Главы: <hr> + <h2> → карточка <section>
     ------------------------------------------------------------------ */
  function buildChapters() {
    content.querySelectorAll('hr').forEach(function (hr) { hr.remove(); });

    var children = Array.prototype.slice.call(content.children);
    var current = null;
    children.forEach(function (node) {
      if (node.tagName === 'H2') {
        current = el('section', 'chapter');
        current.dataset.chapter = node.id;
        node.before(current);
      }
      if (current) current.appendChild(node);
    });

    // Номера глав и подразделов — в отдельный «бейдж»
    content.querySelectorAll('.chapter > h2').forEach(function (h) {
      var m = h.textContent.match(/^(\d+)\.\s*(.+)$/);
      if (m && h.children.length === 0) {
        h.innerHTML = '<span class="h-num">' + m[1] + '</span><span class="h-text">' + m[2] + '</span>';
      }
    });
    content.querySelectorAll('.chapter h3').forEach(function (h) {
      var m = h.textContent.match(/^(\d+(?:\.\d+)+)\.?\s+(.+)$/);
      if (m && h.children.length === 0) {
        h.innerHTML = '<span class="h-num">' + m[1] + '</span><span class="h-text">' + m[2] + '</span>';
      }
    });
  }

  /* ------------------------------------------------------------------
     8. Раскрывающиеся блоки для «Устранения проблем» и FAQ
     ------------------------------------------------------------------ */
  function buildAccordions() {
    ACCORDION_SECTIONS.forEach(function (id) {
      var chapter = content.querySelector('.chapter[data-chapter="' + id + '"]');
      if (!chapter) return;
      chapter.classList.add('chapter-accordion');
      var heads = chapter.querySelectorAll(':scope > h3');
      heads.forEach(function (h3) {
        var det = el('details', 'acc');
        var sum = el('summary');
        h3.before(det);
        det.appendChild(sum);
        // собираем всё до следующего h3 / h2
        var body = el('div', 'acc-body');
        var n = h3.nextElementSibling;
        while (n && n.tagName !== 'H3' && n.tagName !== 'H2' && n.tagName !== 'DETAILS') {
          var next = n.nextElementSibling;
          body.appendChild(n);
          n = next;
        }
        sum.appendChild(h3);
        sum.insertAdjacentHTML('beforeend', '<span class="acc-chev">' + ICON.chevron + '</span>');
        det.appendChild(body);
      });

      // кнопка «раскрыть все»
      if (heads.length > 3) {
        var bar = el('div', 'acc-tools');
        var b = el('button', 'text-btn', 'Раскрыть все');
        b.type = 'button';
        b.addEventListener('click', function () {
          var all = chapter.querySelectorAll('details.acc');
          var open = Array.prototype.some.call(all, function (d) { return !d.open; });
          all.forEach(function (d) { d.open = open; });
          b.textContent = open ? 'Свернуть все' : 'Раскрыть все';
        });
        bar.appendChild(b);
        var first = chapter.querySelector('details.acc');
        first.before(bar);
      }
    });
  }

  /* Ссылки-«якорьки» у заголовков */
  function buildHeadingLinks() {
    content.querySelectorAll('.chapter > h2, .chapter > h3').forEach(function (h) {
      var a = el('a', 'h-anchor', ICON.link);
      a.href = '#' + h.id;
      a.setAttribute('aria-label', 'Ссылка на раздел');
      h.appendChild(a);
    });
  }

  /* ------------------------------------------------------------------
     9. Боковая навигация, подсветка текущего раздела, поиск
     ------------------------------------------------------------------ */
  var tocItems = [];   // { li, link, heading, sub: [...], text }
  var spyTargets = []; // { heading, link, parentLi }

  function headingTitle(h) {
    var t = h.querySelector('.h-text');
    return (t ? t.textContent : h.textContent).trim();
  }
  function headingNum(h) {
    var n = h.querySelector('.h-num');
    return n ? n.textContent : '';
  }

  // Текст подраздела: заголовок + всё до следующего заголовка того же уровня
  function sectionText(h3) {
    var holder = h3.closest('details');
    if (holder) return holder.textContent;
    var txt = h3.textContent;
    var n = h3.nextElementSibling;
    while (n && n.tagName !== 'H3' && n.tagName !== 'H2') { txt += ' ' + n.textContent; n = n.nextElementSibling; }
    return txt;
  }

  function buildToc() {
    var ul = el('ul', 'toc-list');
    content.querySelectorAll('.chapter').forEach(function (ch) {
      var h2 = ch.querySelector('h2');
      if (!h2) return;
      var li = el('li', 'toc-ch');
      var a = el('a', 'toc-link');
      a.href = '#' + h2.id;
      var num = headingNum(h2);
      a.innerHTML = (num ? '<span class="toc-num">' + num + '</span>' : '') + '<span>' + headingTitle(h2) + '</span>';
      li.appendChild(a);

      var item = { li: li, link: a, heading: h2, sub: [], text: ch.textContent.toLowerCase(), title: headingTitle(h2).toLowerCase() };
      spyTargets.push({ heading: h2, link: a, parentLi: li });

      var subs = ch.querySelectorAll('h3');
      if (subs.length) {
        var sul = el('ul', 'toc-sub');
        subs.forEach(function (h3) {
          var sli = el('li');
          var sa = el('a', 'toc-link');
          sa.href = '#' + h3.id;
          var sn = headingNum(h3);
          sa.innerHTML = (sn ? '<span class="toc-num">' + sn + '</span>' : '') + '<span>' + headingTitle(h3) + '</span>';
          sli.appendChild(sa);
          sul.appendChild(sli);
          item.sub.push({ li: sli, text: sectionText(h3).toLowerCase() });
          spyTargets.push({ heading: h3.closest('summary') || h3, link: sa, parentLi: li });
        });
        li.appendChild(sul);
        li.classList.add('has-sub');
      }
      ul.appendChild(li);
      tocItems.push(item);
    });
    tocEl.appendChild(ul);
  }

  // Подсветка текущего раздела при прокрутке
  var activeLink = null;
  function updateSpy() {
    var offset = 110;
    var current = null;
    for (var i = 0; i < spyTargets.length; i++) {
      var top = spyTargets[i].heading.getBoundingClientRect().top;
      if (top - offset <= 0) current = spyTargets[i];
      else break;
    }
    var link = current ? current.link : null;
    if (link === activeLink) return;
    if (activeLink) activeLink.classList.remove('active');
    tocEl.querySelectorAll('.toc-ch.current').forEach(function (li) { li.classList.remove('current'); });
    activeLink = link;
    if (!link) return;
    link.classList.add('active');
    current.parentLi.classList.add('current');
    // держим активный пункт в видимой области боковой панели
    var sb = document.getElementById('sidebar');
    var r = link.getBoundingClientRect();
    var sr = sb.getBoundingClientRect();
    if (r.top < sr.top + 80 || r.bottom > sr.bottom - 20) {
      sb.scrollTop += r.top - sr.top - sr.height / 3;
    }
  }

  // Индикатор прочитанного и кнопка «наверх»
  var progress = document.getElementById('progress');
  var toTop = document.getElementById('backToTop');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')';
      toTop.classList.toggle('show', window.scrollY > 600);
      updateSpy();
      rememberPlace();
      ticking = false;
    });
  }
  /* Сохраняем место чтения при повороте телефона.
     После поворота текст переносится иначе, высота страницы меняется,
     и браузер оставляет ту же прокрутку в пикселях — читатель «улетает».
     Запоминаем абзац у верхнего края и после поворота возвращаем его туда же. */
  var readAnchor = null, anchorTop = 0, anchorW = window.innerWidth, restoring = false;
  var BLOCKS = 'p, li, h2, h3, h4, figure, pre, .table-wrap, details, blockquote, .hero, .quick-card, .callout';

  function rememberPlace() {
    if (restoring || window.innerWidth !== anchorW || document.body.classList.contains('nav-open')) return;
    if (window.scrollY < 10) { readAnchor = null; return; }
    var main = document.getElementById('main').getBoundingClientRect();
    var x = main.left + Math.min(main.width / 2, 200);
    var y = document.querySelector('.topbar').getBoundingClientRect().bottom + 12;
    var hit = document.elementFromPoint(x, y);
    var block = hit && hit.closest && hit.closest(BLOCKS);
    if (block && content.contains(block)) {
      readAnchor = block;
      anchorTop = block.getBoundingClientRect().top;
    }
  }

  function restorePlace() {
    if (!readAnchor) return;
    var delta = readAnchor.getBoundingClientRect().top - anchorTop;
    if (Math.abs(delta) > 1) window.scrollTo({ top: window.scrollY + delta, behavior: 'instant' });
  }

  function onResize() {
    if (window.innerWidth === anchorW) { onScroll(); return; }   // сменилась только высота (панели Safari)
    restoring = true;
    pinned = null;
    // повторяем, пока браузер доигрывает анимацию поворота и подгружает картинки
    [0, 120, 300, 600].forEach(function (ms) {
      setTimeout(function () {
        restorePlace();
        if (ms === 600) { anchorW = window.innerWidth; restoring = false; onScroll(); }
      }, ms);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  // Поиск
  var searchInput = document.getElementById('searchInput');
  var tocEmpty = document.getElementById('tocEmpty');
  var hlSupported = typeof CSS !== 'undefined' && CSS.highlights && typeof Highlight !== 'undefined';
  var firstHit = null;

  function highlight(q) {
    firstHit = null;
    if (!hlSupported) return;
    CSS.highlights.delete('search');
    if (q.length < 2) return;
    var ranges = [];
    var walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode()) && ranges.length < 800) {
      var s = node.textContent.toLowerCase();
      var idx = s.indexOf(q);
      while (idx !== -1 && ranges.length < 800) {
        var r = new Range();
        r.setStart(node, idx);
        r.setEnd(node, idx + q.length);
        ranges.push(r);
        if (!firstHit) firstHit = r;
        idx = s.indexOf(q, idx + q.length);
      }
    }
    if (ranges.length) {
      var h = new Highlight();
      ranges.forEach(function (r) { h.add(r); });
      CSS.highlights.set('search', h);
    }
  }

  function runSearch() {
    var q = searchInput.value.trim().toLowerCase();
    document.body.classList.toggle('searching', !!q);
    var any = false;
    tocItems.forEach(function (it) {
      if (!q) {
        it.li.hidden = false;
        it.li.classList.remove('match');
        it.sub.forEach(function (s) { s.li.hidden = false; });
        return;
      }
      var subHit = false;
      it.sub.forEach(function (s) {
        var hit = s.text.indexOf(q) !== -1;
        s.li.hidden = !hit;
        if (hit) subHit = true;
      });
      var show = subHit || it.text.indexOf(q) !== -1 || it.title.indexOf(q) !== -1;
      it.li.hidden = !show;
      it.li.classList.toggle('match', show);
      if (show) any = true;
    });
    tocEmpty.hidden = !q || any;
    highlight(q);
  }
  searchInput.addEventListener('input', runSearch);
  searchInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && firstHit) {
      var target = firstHit.startContainer.parentElement;
      openParents(target);
      setNav(false);
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (e.key === 'Escape') { searchInput.value = ''; runSearch(); searchInput.blur(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== searchInput &&
        !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
      e.preventDefault();
      if (window.innerWidth < 1024) setNav(true);
      searchInput.focus();
    }
  });

  /* ------------------------------------------------------------------
     10. Переходы по якорям
     ------------------------------------------------------------------ */
  function openParents(node) {
    var d = node.closest && node.closest('details');
    while (d) { d.open = true; d = d.parentElement && d.parentElement.closest('details'); }
  }

  /* Картинки грузятся лениво и могут сдвинуть страницу уже после перехода.
     Пока пользователь сам не начал прокрутку, «доводим» экран до цели. */
  var pinned = null, pinTimer = null;
  function pin(id) {
    pinned = id;
    clearTimeout(pinTimer);
    pinTimer = setTimeout(function () { pinned = null; }, 4000);
  }
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) {
    window.addEventListener(ev, function (e) {
      if (e.target && e.target.closest && e.target.closest('a[href^="#"]')) return;
      pinned = null;
    }, { passive: true });
  });
  content.addEventListener('load', function (e) {
    if (pinned && e.target.tagName === 'IMG') {
      var t = document.getElementById(pinned);
      if (t) (t.closest('summary') || t).scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  }, true);

  function goTo(id, smooth, push) {
    var target = document.getElementById(id);
    if (!target) return false;
    pin(id);
    openParents(target);
    var scrollEl = target.closest('summary') || target;
    scrollEl.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant', block: 'start' });
    if (push) history.pushState(null, '', '#' + id);
    if (target.closest('details')) {
      var det = target.closest('details');
      det.classList.remove('flash');
      void det.offsetWidth;
      det.classList.add('flash');
    }
    return true;
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = decodeURIComponent(a.getAttribute('href').slice(1));
    if (!id) return;
    if (id === 'top') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      history.pushState(null, '', location.pathname + location.search);
      setNav(false);
      return;
    }
    if (goTo(id, true, true)) {
      e.preventDefault();
      setNav(false);
    }
  });
  window.addEventListener('popstate', function () {
    if (location.hash) goTo(decodeURIComponent(location.hash.slice(1)), true, false);
  });

  /* ------------------------------------------------------------------
     Подвал
     ------------------------------------------------------------------ */
  function buildFooter() {
    var f = document.getElementById('pageFooter');
    var credits = content.querySelector('.hero-credits');
    var names = credits ? Array.prototype.map.call(credits.querySelectorAll('.credit'), function (c) {
      return '<span><small>' + c.querySelector('dt').textContent + '</small> ' + c.querySelector('dd').textContent + '</span>';
    }).join('') : '';
    f.innerHTML = '<div class="footer-credits">' + names + '</div>' +
      '<a href="#top" class="text-btn">Наверх ↑</a>';
    f.hidden = false;
  }

  /* ------------------------------------------------------------------
     Загрузка README.md
     ------------------------------------------------------------------ */
  marked.setOptions({ gfm: true, breaks: true });

  // Офлайн-версия кладёт README и картинки прямо в страницу
  var source = typeof window.README_INLINE === 'string'
    ? Promise.resolve(window.README_INLINE)
    : fetch('README.md?t=' + Date.now()).then(function (r) {
        if (!r.ok) throw new Error('README.md не найден (HTTP ' + r.status + ')');
        return r.text();
      });

  source
    .then(function (md) {
      content.innerHTML = marked.parse(md);

      if (window.MEDIA_INLINE) {
        content.querySelectorAll('img').forEach(function (img) {
          var src = img.getAttribute('src');
          if (window.MEDIA_INLINE[src]) img.src = window.MEDIA_INLINE[src];
        });
      }

      moveAnchorsToHeadings();
      buildHero();
      buildCallouts();
      buildFigures();
      buildTables();
      buildCode();
      buildLinks();
      buildChapters();
      buildAccordions();
      buildHeadingLinks();
      buildToc();
      buildFooter();

      document.body.classList.add('ready');
      onScroll();

      if (location.hash) {
        var id = decodeURIComponent(location.hash.slice(1));
        // ждём, пока раскладка устаканится
        requestAnimationFrame(function () { goTo(id, false, false); });
      }
    })
    .catch(function (err) {
      content.innerHTML =
        '<div class="load-error">' + ICON.warn +
        '<h3>Не удалось загрузить руководство</h3>' +
        '<p>' + err.message + '</p>' +
        '<p class="muted">Файл README.md должен лежать рядом с index.html. ' +
        'При открытии страницы прямо с диска (file://) браузер блокирует загрузку — ' +
        'используйте GitHub Pages или локальный сервер.</p></div>';
    });
})();
