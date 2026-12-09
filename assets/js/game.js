/* ==========================================================================
   Игровой HUD (GameHUD): верхняя панель, меню слева, проблемы, режимы карты,
   время и скорость, горячие клавиши, уведомления, маршрутизация по #hash.
   ========================================================================== */
(function () {
  var U = DOW.ui, D = DOW.data, hud = DOW.hud = {};
  var speed = 2, lastSpeed = 2, timer = null, dayCount = 0, eventShown = false;
  var MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var NAV = [['country', 'Страна', 'Q', 'СТ'], ['economy', 'Экономика', 'W', 'ЭК'], ['resources', 'Ресурсы', 'E', 'РС'], ['laws', 'Законы', 'L', 'ЗК'], ['tech', 'Технологии', 'T', 'ТХ'],
    ['mobilization', 'Мобилизация', 'M', 'МБ'], ['army', 'Армия', 'A', 'АР'], ['diplomacy', 'Дипломатия', 'D', 'ДП'], ['stats', 'Статистика', 'S', 'СТ'], ['news', 'Новости', 'N', 'НВ']];
  var MODEKEYS = ['political', 'stability', 'economy', 'logistics', 'supply', 'disease', 'airdef', 'diplomacy'];

  function res(key, label, color, val, tip) {
    return '<div class="tb-res" data-tip="' + tip + '" id="r-' + key + '"><div class="k"><i style="background:' + color + '"></i>' + label + '</div><div class="v">' + val + '</div></div>';
  }

  hud.update = function () {
    var s = D.s, bal = s.income - s.expense, c = D.countries[D.player];
    U.$('#topbar').innerHTML =
      '<div class="tb-country" data-open="country">' + U.flag(D.player, '') + '<div><b>' + c.name.toUpperCase() + '</b><small>' + D.govs[c.gov][0] + '</small></div></div>' +
      res('money', 'Казна', '#c9a54a', U.fmt(s.money) + '<small class="' + U.cls(bal) + '">' + U.signed(bal) + '</small>', 'money') +
      res('dip', 'ДО', '#9a6fc4', s.dip + '<small class="pos">+' + U.fmt(s.dipGrowth, 1) + '</small>', 'dip') +
      res('mp', 'Живая сила', '#4a86c5', U.short(s.manpower), 'manpower') +
      res('stab', 'Стабильность', '#5ea35a', '<span class="' + (s.stability < 50 ? 'warn' : '') + '">' + s.stability + '</span>', 'stability') +
      res('leg', 'Легитимность', '#3fa7a3', s.legitimacy, 'legitimacy') +
      res('ww', 'Усталость', '#c4473b', '<span class="neg">' + s.warWeariness + '</span>', 'weariness') +
      res('rp', 'Наука', '#3f8fd0', s.rp + '<small>RP</small>', 'rp') +
      res('inf', 'Инфляция', '#d98a2b', U.fmt(s.inflation, 1) + '%', 'inflation') +
      '<div class="tb-spacer"></div><span class="tiny dim" style="margin-right:6px">FPS 144</span>' +
      '<button class="tb-icon" data-open="problems" title="Проблемы (P)">!<span class="cnt">' + D.problems.filter(function (p) { return p[0] === 'crit'; }).length + '</span></button> ' +
      '<button class="tb-icon" data-open="requests" title="Дипломатические запросы">✉' + (D.dipRequests.length ? '<span class="cnt">' + D.dipRequests.length + '</span>' : '') + '</button> ' +
      '<button class="tb-icon" data-open="news" title="Новости (N)">≡</button>' +
      '<div class="datebox"><div class="date" id="date"></div><div class="speed">' +
      '<button class="pause' + (speed === 0 ? ' on' : '') + '" data-sp="0" title="Пауза (Пробел)">❚❚</button>' + [1, 2, 3, 4, 5].map(function (i) { return '<button class="' + (speed >= i ? 'on' : '') + '" data-sp="' + i + '">' + i + '</button>'; }).join('') + '</div></div>' +
      '<button class="tb-icon" data-open="pause" title="Меню (Esc)">☰</button>';
    U.$('#date').textContent = D.date.d + ' ' + MONTHS[D.date.m - 1] + ' ' + D.date.y;
    U.$$('[data-sp]').forEach(function (b) { b.onclick = function () { hud.setSpeed(+b.getAttribute('data-sp')); }; });
  };

  hud.setSpeed = function (sp) {
    if (sp > 0) lastSpeed = sp;
    speed = sp;
    if (timer) clearInterval(timer);
    if (sp > 0) timer = setInterval(tick, [0, 1000, 500, 250, 120, 50][sp]);
    hud.update();
  };

  function tick() {
    var d = D.date, dim = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][d.m - 1];
    d.d++; dayCount++;
    if (d.d > dim) {
      d.d = 1; d.m++; if (d.m > 12) { d.m = 1; d.y++; }
      D.s.money += D.s.income - D.s.expense; D.s.dip = Math.min(D.s.dipMax, Math.round(D.s.dip + D.s.dipGrowth));
      U.toast('Новый месяц', 'Бюджет: ' + U.signed(D.s.income - D.s.expense) + ' млн · ДО +' + U.fmt(D.s.dipGrowth, 1));
    }
    if (dayCount === 6) U.toast('Стройка завершена', 'Харьков: Больница (ур. 1)', 'good');
    if (dayCount === 11) U.toast('Ракетный удар', 'Харьков: Электростанция повреждена (HP 66 %)', 'bad');
    if (dayCount === 16 && !eventShown) { eventShown = true; hud.setSpeed(0); DOW.open('event', 'strike'); return; }
    var el = U.$('#date'); if (el) el.textContent = d.d + ' ' + MONTHS[d.m - 1] + ' ' + d.y;
    if (d.d === 1) hud.update();
  }

  function buildNav() {
    U.$('#sidenav').innerHTML = NAV.map(function (n) { return '<button data-nav="' + n[0] + '"><span class="ic">' + n[3] + '</span>' + n[1] + '<span class="hot">' + n[2] + '</span></button>'; }).join('') +
      '<button data-nav="strike" style="margin-top:8px"><span class="ic">УД</span>Удары</button><button data-nav="roads"><span class="ic">ДР</span>Дороги</button>';
    U.$$('[data-nav]').forEach(function (b) { b.onclick = function () { toggle(b.getAttribute('data-nav')); }; });
  }
  function toggle(name, arg) { if (U.isOpen(name)) U.closeWin(name); else DOW.open(name, arg); }
  U.onWinChange = function () { U.$$('[data-nav]').forEach(function (b) { b.classList.toggle('on', U.isOpen(b.getAttribute('data-nav'))); }); };

  function buildProblems() {
    var p = D.problems, cnt = { crit: 0, warn: 0, info: 0 };
    p.forEach(function (x) { cnt[x[0]]++; });
    var box = U.$('#problems');
    box.innerHTML = '<div class="ph"><span class="grow">Проблемы страны</span><span class="badge crit">' + cnt.crit + '</span><span class="badge warn">' + cnt.warn + '</span><span class="badge info">' + cnt.info + '</span><span class="muted">▾</span></div><div class="pl">' +
      p.map(function (x, i) { return '<div class="prob" data-pi="' + i + '"' + U.tt(x[1], [['Причина', x[2]], ['Рекомендация', x[4]]], 'Клик — переход к причине') + '><span class="sv ' + x[0] + '"></span><span class="grow">' + x[1] + '</span></div>'; }).join('') + '</div>';
    U.$('.ph', box).onclick = function () { box.classList.toggle('collapsed'); };
    U.$$('[data-pi]', box).forEach(function (el) {
      el.onclick = function () {
        var x = p[+el.getAttribute('data-pi')];
        if (x[3] === 'city') { DOW.map.focusCity('kharkiv'); DOW.open('city', 'kharkiv'); }
        else DOW.open(x[3]);
      };
    });
  }

  function buildModes() {
    U.$('#mapmodes').innerHTML = MODEKEYS.map(function (k, i) { return '<button data-mode="' + k + '" title="F' + (i + 1) + '">' + DOW.map.modes[k].n + '</button>'; }).join('');
    U.$$('[data-mode]').forEach(function (b) { b.onclick = function () { hud.setMode(b.getAttribute('data-mode')); }; });
  }
  hud.setMode = function (m) { DOW.map.setMode(m); U.$$('[data-mode]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-mode') === m); }); };

  function buildMisc() {
    U.$('#zoomctl').innerHTML = '<button id="zin" title="Приблизить">+</button><button id="zout" title="Отдалить">−</button><button id="zhome" title="К столице">⌂</button>';
    U.$('#zin').onclick = function () { DOW.map.zoom(1.3); };
    U.$('#zout').onclick = function () { DOW.map.zoom(1 / 1.3); };
    U.$('#zhome').onclick = function () { DOW.map.focusCity('kyiv', 2.4); };
    var tracks = ['Тревожный рассвет', 'Стальной горизонт', 'Тишина перед бурей'], ti = 0, playing = true;
    function drawMusic() { U.$('#music').innerHTML = '<button class="btn sm ghost" id="mp">' + (playing ? '❚❚' : '▶') + '</button><span>♪ ' + tracks[ti] + ' <span class="dim">· военное время</span></span><button class="btn sm ghost" id="mn">»</button>'; U.$('#mp').onclick = function () { playing = !playing; drawMusic(); }; U.$('#mn').onclick = function () { ti = (ti + 1) % tracks.length; drawMusic(); }; }
    drawMusic();
  }

  function keys() {
    document.addEventListener('keydown', function (e) {
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.code === 'Space') { e.preventDefault(); hud.setSpeed(speed ? 0 : lastSpeed); return; }
      if (e.key === 'Escape') { if (!U.closeTop()) DOW.open('pause'); return; }
      if (e.code === 'Backquote') { e.preventDefault(); toggle('console'); return; }
      if (/^F[1-8]$/.test(e.key)) { e.preventDefault(); hud.setMode(MODEKEYS[+e.key.slice(1) - 1]); return; }
      if (/^[1-5]$/.test(e.key)) { hud.setSpeed(+e.key); return; }
      var map = { KeyQ: 'country', KeyW: 'economy', KeyE: 'resources', KeyL: 'laws', KeyT: 'tech', KeyM: 'mobilization', KeyA: 'army', KeyD: 'diplomacy', KeyS: 'stats', KeyN: 'news', KeyP: 'problems' };
      if (map[e.code]) toggle(map[e.code]);
    });
  }

  function route() {
    var h = decodeURIComponent((location.hash || '').slice(1));
    if (!h) return;
    var p = h.split(':');
    if (p[0] === 'mode') { hud.setMode(p[1]); return; }
    if (p[0] === 'city' && p[1]) DOW.map.focusCity(p[1]);
    if (DOW.panels[p[0]]) DOW.open(p[0], p[1]);
  }

  document.addEventListener('DOMContentLoaded', function () {
    DOW.map.init(U.$('#map'));
    DOW.map.onCityClick = function (c) { DOW.open('city', c[0]); };
    DOW.map.onArmyClick = function (a) { DOW.map.selectArmy(a.id); DOW.open('division', a.id); };
    hud.update(); buildNav(); buildProblems(); buildModes(); buildMisc(); keys();
    hud.setMode('political');
    if (location.hash) { hud.setSpeed(0); route(); } else hud.setSpeed(2);
    window.addEventListener('hashchange', route);
  });
})();
