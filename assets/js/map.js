/* ==========================================================================
   DUST OF WAR — карта (world.png 2304×1280): панорама, зум, города, армии,
   режимы карты, линии дорог/фронта/ударов (SVG поверх изображения).
   ========================================================================== */
window.DOW = window.DOW || {};

(function () {
  var M = DOW.map = {};
  var W = 2304, H = 1280;
  var st = { s: 1, x: 0, y: 0 }, root, inner, img, svg, markers, mode = 'political';

  // Приблизительная проекция под world.png (долгота линейно, широта — близко к Миллеру).
  // Демо-города заданы сразу в пикселях карты; проекция нужна для новых точек.
  M.project = function (lat, lon) {
    var r = lat * Math.PI / 180;
    return { x: (lon + 169.4) * 6.4 - 6, y: 771.5 - 352.9 * 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * r)) };
  };
  M.cityPos = function (id) {
    var c = DOW.data.cities.filter(function (q) { return q[0] === id; })[0];
    return c ? { x: c[3], y: c[4] } : { x: 0, y: 0 };
  };
  function toScreen(p) { return { x: p.x * st.s + st.x, y: p.y * st.s + st.y }; }

  M.init = function (el) {
    root = el;
    root.innerHTML = '<div id="map-inner"><img id="map-img" src="world.png" alt="Карта мира" draggable="false"><svg id="map-svg" viewBox="0 0 ' + W + ' ' + H + '"></svg></div><div id="map-markers"></div>';
    inner = root.querySelector('#map-inner'); img = root.querySelector('#map-img'); svg = root.querySelector('#map-svg');
    markers = root.querySelector('#map-markers');
    img.onerror = function () {
      img.style.display = 'none';
      inner.style.background = 'repeating-linear-gradient(0deg, #0d141b 0 63px, #13202b 63px 64px), repeating-linear-gradient(90deg, #0d141b 0 63px, #13202b 63px 64px)';
      DOW.ui.toast('world.png не найден', 'Положите world.png рядом с game.html.', 'bad');
    };
    buildMarkers();
    M.focus(1285, 440, 2.4);
    bind();
    M.setMode('political');
  };

  function apply() {
    var minS = Math.max(root.clientWidth / W, root.clientHeight / H);
    st.s = Math.max(minS, Math.min(6, st.s));
    st.x = Math.min(0, Math.max(root.clientWidth - W * st.s, st.x));
    st.y = Math.min(0, Math.max(root.clientHeight - H * st.s, st.y));
    inner.style.transform = 'translate(' + st.x + 'px,' + st.y + 'px) scale(' + st.s + ')';
    placeMarkers();
  }
  M.focus = function (x, y, s) {
    if (s) st.s = s;
    st.x = root.clientWidth / 2 - x * st.s; st.y = root.clientHeight / 2 - y * st.s;
    apply();
  };
  M.focusCity = function (id, s) { var p = M.cityPos(id); M.focus(p.x, p.y, s || Math.max(st.s, 2.4)); };
  M.zoom = function (f, cx, cy) {
    cx = cx == null ? root.clientWidth / 2 : cx; cy = cy == null ? root.clientHeight / 2 : cy;
    var ns = Math.max(0.3, Math.min(6, st.s * f)), k = ns / st.s;
    st.x = cx - (cx - st.x) * k; st.y = cy - (cy - st.y) * k; st.s = ns;
    apply();
  };

  function bind() {
    var down = null;
    root.addEventListener('mousedown', function (e) {
      if (e.button !== 0 || e.target.closest('.city, .army')) return;
      down = { x: e.clientX, y: e.clientY, ox: st.x, oy: st.y, moved: false };
      root.classList.add('dragging');
    });
    window.addEventListener('mousemove', function (e) {
      if (!down) return;
      var dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) down.moved = true;
      st.x = down.ox + dx; st.y = down.oy + dy; apply();
    });
    window.addEventListener('mouseup', function () { down = null; root.classList.remove('dragging'); });
    root.addEventListener('wheel', function (e) {
      e.preventDefault();
      var r = root.getBoundingClientRect();
      M.zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
    window.addEventListener('resize', apply);
  }

  // ---------- Маркеры городов и армий ----------
  var cityEls = {}, armyEls = {};
  function buildMarkers() {
    markers.innerHTML = '';
    DOW.data.cities.forEach(function (c) {
      var d = document.createElement('div');
      d.className = 'city' + (c[6] ? ' capital' : '');
      d.innerHTML = '<div class="heat"></div><div class="dot"></div><div class="name">' + c[1] + '</div>';
      d.setAttribute('data-tt', c[1] + '|Страна:' + DOW.ui.cname(c[2]) + ';Население:' + DOW.ui.fmt(c[5]) + ' тыс.' + (c[6] ? ';Статус:столица' : '') + '|Клик — ' + (c[2] === DOW.data.player ? 'окно города' : 'дипломатия'));
      d.onclick = function () {
        M.select(c[0]);
        if (M.onCityClick) M.onCityClick(c);
      };
      markers.appendChild(d); cityEls[c[0]] = { el: d, p: { x: c[3], y: c[4] }, c: c };
    });
    DOW.data.divisions.forEach(function (a) {
      var d = document.createElement('div');
      var enemy = a.own !== DOW.data.player;
      d.className = 'army' + (enemy ? ' enemy' : '');
      d.innerHTML = '<span class="af" style="background:' + DOW.data.countries[a.own].flag + '"></span><span class="an">' + (enemy ? '?' : Math.round(a.regs.reduce(function (s, r) { return s + r[1]; }, 0))) + '</span><span class="mv" style="width:' + a.org + '%"></span>';
      d.setAttribute('data-tt', a.n + '|Состояние:' + a.state + ';Сила:' + a.str + ' %;Организация:' + a.org + ' %;Снабжение:' + a.sup + ' %|' + (enemy ? 'Данные разведки' : 'Клик — окно дивизии'));
      d.onclick = function () { if (M.onArmyClick) M.onArmyClick(a); };
      markers.appendChild(d); armyEls[a.id] = { el: d, a: a };
    });
  }
  function placeMarkers() {
    var showNames = st.s > 1.15;
    Object.keys(cityEls).forEach(function (k) {
      var o = cityEls[k], s = toScreen(o.p);
      o.el.style.left = s.x + 'px'; o.el.style.top = s.y + 'px';
      o.el.querySelector('.name').style.display = (showNames || o.c[6]) ? '' : 'none';
    });
    Object.keys(armyEls).forEach(function (k) {
      var o = armyEls[k], p = cityEls[o.a.city].p, s = toScreen(p);
      o.el.style.left = (s.x + o.a.dx * Math.min(st.s, 2.5)) + 'px'; o.el.style.top = (s.y + o.a.dy * Math.min(st.s, 2.5)) + 'px';
      o.el.style.display = st.s > 0.9 ? '' : 'none';
    });
  }
  M.select = function (id) {
    Object.keys(cityEls).forEach(function (k) { cityEls[k].el.classList.toggle('sel', k === id); });
  };
  M.selectArmy = function (id) {
    Object.keys(armyEls).forEach(function (k) { armyEls[k].el.classList.toggle('sel', k === id); });
  };

  // ---------- SVG-слои ----------
  // Точки — в пикселях карты [[x, y], ...]
  function line(pts, attrs) {
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' ');
    return '<path d="' + d + '" fill="none" vector-effect="non-scaling-stroke" ' + attrs + '/>';
  }
  function circle(x, y, r, attrs) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" vector-effect="non-scaling-stroke" ' + attrs + '/>'; }
  M.line = line; M.circle = circle;
  var layers = { front: '', mode: '', extra: '' };
  function redrawSvg() { svg.innerHTML = layers.front + layers.mode + layers.extra; }
  // Линия фронта (демо)
  var FRONT = DOW.data.front;
  layers.front = line(FRONT, 'stroke="rgba(255,77,61,.25)" stroke-width="10"') + line(FRONT, 'stroke="#ff4d3d" stroke-width="2.5" stroke-dasharray="6 3"');
  M.setExtra = function (svgStr) { layers.extra = svgStr || ''; redrawSvg(); };

  // ---------- Режимы карты ----------
  var ROADS = [['kyiv', 'chernihiv', 'Шоссе', 88], ['kyiv', 'poltava', 'Железная дорога', 95], ['poltava', 'kharkiv', 'Шоссе', 88], ['kharkiv', 'dnipro', 'Железная дорога', 61], ['dnipro', 'zap', 'Железная дорога', 74],
    ['kyiv', 'vinnytsia', 'Железная дорога', 97], ['vinnytsia', 'lviv', 'Шоссе', 100], ['vinnytsia', 'odesa', 'Железная дорога', 83], ['odesa', 'dnipro', 'Шоссе', 70], ['lviv', 'krakow', 'Железная дорога', 100], ['krakow', 'warsaw', 'Железная дорога', 100], ['kharkiv', 'belgorod', 'Шоссе', 0]];
  var MODES = {
    political: { n: 'Политическая', legend: [['#d8b000', 'Украина'], ['#8aa838', 'Россия (война)'], ['#e0503a', 'Польша'], ['#ff4d3d', 'Линия фронта']] },
    stability: { n: 'Стабильность', heat: function (c) { return c[2] === 'ukr' ? (c[0] === 'kharkiv' || c[0] === 'zap' ? 30 : (c[0] === 'lviv' ? 70 : 50)) : 60; }, legend: [['#2f8f3a', '≥ 60 стабильно'], ['#b7a11e', '40–60'], ['#c4473b', '< 40 беспорядки']] },
    economy: { n: 'Экономика', heat: function (c) { return Math.min(90, 20 + c[5] / 60); }, legend: [['#2f8f3a', 'Высокий ВВП города'], ['#b7a11e', 'Средний'], ['#c4473b', 'Низкий']] },
    logistics: { n: 'Логистика', legend: [['#7fcf79', 'Шоссе / ЖД исправны'], ['#d98a2b', 'Повреждено'], ['#c4473b', 'Заблокировано'], ['#4a86c5', 'Логистический кластер']] },
    supply: { n: 'Снабжение', heat: function (c) { return c[0] === 'kharkiv' ? 45 : (c[0] === 'zap' ? 55 : 85); }, legend: [['#2f8f3a', 'Снабжение ≥ 80 %'], ['#b7a11e', '50–80 %'], ['#c4473b', '< 50 %']] },
    disease: { n: 'Болезни', heat: function (c) { return c[0] === 'cairo' ? 10 : (c[0] === 'odesa' ? 55 : 90); }, legend: [['#2f8f3a', 'Нет вспышек'], ['#b7a11e', 'Локальная вспышка'], ['#c4473b', 'Эпидемия / карантин']] },
    airdef: { n: 'ПВО', legend: [['#4a86c5', 'Своё покрытие ПВО'], ['#c4473b', 'Известное ПВО противника'], ['#d98a2b', 'Пусковые точки']] },
    diplomacy: { n: 'Дипломатия', heat: function (c) { var r = DOW.data.countries[c[2]].rel; return c[2] === 'ukr' ? 100 : 50 + r / 2; }, legend: [['#2f8f3a', 'Союзники / друзья'], ['#b7a11e', 'Нейтральные'], ['#c4473b', 'Враги / война']] }
  };
  M.modes = MODES;
  function heatColor(v) { return v >= 60 ? 'rgba(47,143,58,.85)' : (v >= 40 ? 'rgba(183,161,30,.85)' : 'rgba(196,71,59,.9)'); }
  M.setMode = function (m) {
    mode = m; var def = MODES[m];
    root.classList.toggle('mode-on', !!def.heat);
    img.style.filter = m === 'political' ? '' : 'grayscale(.75) brightness(.55)';
    Object.keys(cityEls).forEach(function (k) {
      var o = cityEls[k], h = o.el.querySelector('.heat');
      if (def.heat) { var v = def.heat(o.c); h.style.background = 'radial-gradient(circle, ' + heatColor(v) + ' 0 35%, transparent 70%)'; }
    });
    var s = '';
    if (m === 'logistics') {
      ROADS.forEach(function (r) {
        var a = cityEls[r[0]].c, b = cityEls[r[1]].c, col = r[3] === 0 ? '#c4473b' : (r[3] < 75 ? '#d98a2b' : '#7fcf79');
        s += line([[a[3], a[4]], [b[3], b[4]]], 'stroke-linecap="round" stroke="' + col + '" stroke-width="' + (r[2] === 'Железная дорога' ? 4 : 2.5) + '"' + (r[2] === 'Железная дорога' ? ' stroke-dasharray="10 4"' : ''));
      });
    }
    if (m === 'airdef') {
      // радиус в км -> пиксели (≈ 0,058 px/км на широте Украины)
      [['kyiv', 200], ['lviv', 40], ['odesa', 40], ['dnipro', 40], ['kharkiv', 15]].forEach(function (a) { var c = cityEls[a[0]].c; s += circle(c[3], c[4], Math.max(3, a[1] * 0.058), 'fill="rgba(74,134,197,.18)" stroke="#4a86c5" stroke-width="1.5"'); });
      [['belgorod', 200], ['rostov', 200], ['moscow', 600]].forEach(function (a) { var c = cityEls[a[0]].c; s += circle(c[3], c[4], Math.max(3, a[1] * 0.058), 'fill="rgba(196,71,59,.14)" stroke="#c4473b" stroke-width="1.5" stroke-dasharray="4 3"'); });
    }
    layers.mode = s; redrawSvg();
    var lg = document.getElementById('legend');
    if (lg) lg.innerHTML = '<b class="gold">Режим: ' + def.n + '</b>' + def.legend.map(function (l) { return '<div class="lg-row"><i style="background:' + l[0] + '"></i>' + l[1] + '</div>'; }).join('');
    if (M.onModeChange) M.onModeChange(m);
  };
  M.getMode = function () { return mode; };
  M.cities = function () { return cityEls; };
})();
