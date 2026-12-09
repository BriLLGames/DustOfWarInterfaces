/* ==========================================================================
   Город (CityInfoUI), строительство (CityBuildUI), дороги и ЖД (раздел 1.5)
   ========================================================================== */
(function () {
  var U = DOW.ui;
  function D() { return DOW.data; }
  function cityRow(id) { return D().cities.filter(function (c) { return c[0] === id; })[0]; }
  var LVL = [[1, 1, 1, 1, 1], [1.35, 1.3, 1.25, 1.3, 1.8], [1.75, 1.6, 1.55, 1.7, 3.2], [2.25, 1.9, 1.9, 2.2, 5.8], [3, 2.2, 2.4, 3, 10]];

  function cityData(id) {
    var c = D().city, row = cityRow(id);
    if (id === c.id) return c;
    // Для остальных городов игрока — те же демо-данные с подменой имени и населения
    var o = JSON.parse(JSON.stringify(c));
    o.id = id; o.name = row[1]; o.pop = row[5] * 1000; o.frontline = id === 'zap'; o.revoltRisk = id === 'zap' ? 14 : 4; o.stability = id === 'lviv' ? 68 : 55;
    return o;
  }

  function overview(box, c) {
    box.innerHTML = '<div class="grid4">' +
      U.stat('Стабильность', c.stability, 'наведите для разбивки', 'cityStab', c.stability < 50 ? 'warn' : '') + U.stat('Счастье', c.happiness, '') + U.stat('Риск восстания', c.revoltRisk + ' %', 'порог события 25 %', null, c.revoltRisk >= 15 ? 'neg' : '') + U.stat('Коррупция', c.corruption, 'дистанция до столицы') +
      U.stat('Грамотность', c.literacy + ' %', '') + U.stat('Здоровье', c.health, 'больницы, медикаменты') + U.stat('Безработица', U.fmt(c.unemployment, 1) + ' %', '', null, 'warn') + U.stat('ВВП города', c.gdp, 'economyValue') + '</div>' +
      '<div class="grid2" style="margin-top:12px"><div class="box"><h3>Население</h3>' + U.kv('Всего', U.fmt(c.pop)) +
      U.kv('Прирост / год', '<span class="' + U.cls(c.growth) + '">' + U.signed(c.growth, 1) + ' %</span>') +
      '<div class="tiny muted" style="margin:4px 0" ' + U.tt('Прирост населения', [['Рождаемость − смертность', '−0,6 %'], ['Еда (сытость 96 %)', '×0,98'], ['Здравоохранение', '×1,02'], ['Уровень жизни', '×0,95'], ['Война (прифронтовой город)', '−1,2 %']]) + '>Прирост = (рождаемость − смертность) × еда × здоровье × уровень жизни × война (наведите)</div>' +
      U.kv('Рабочие / средний / элита', c.strata.join(' / ') + ' %') +
      '<h4>Группы происхождения</h4>' + c.origin.map(function (o) { return U.kv(o[0] + ' ' + o[1] + ' %', '<span class="small">' + o[2] + '</span>'); }).join('') + '</div>' +
      '<div class="box"><h3>Местность и ресурсы</h3>' + U.kv('Рельеф', c.terrain) + U.kv('Модификатор', 'фермы +, дороги дешевле') + U.kv('Месторождения', c.deposits.join(', ')) + U.kv('Болезни', c.disease) +
      U.kv('Фронт', c.frontline ? '<span class="neg">прифронтовой город (бомбардировки)</span>' : 'тыл') + U.kv('Бомбоубежища', c.shelters) +
      '<h4>Риск восстания</h4>' + U.bar(c.revoltRisk * 2, c.revoltRisk >= 15 ? 'red' : 'orange', c.revoltRisk + ' %') + '<div class="tiny muted" style="margin-top:4px">Причина: безработица и прифронтовой статус. Цель восстания: смена власти (низкая вероятность).</div></div></div>';
  }

  function buildings(box, c) {
    var slots = '';
    c.buildings.forEach(function (bd) {
      var bad = bd[3] < 60;
      slots += '<div class="slot full" style="' + (bad ? 'border-color:var(--red)' : '') + '"><b>' + bd[0] + '</b><span class="badge gold">ур. ' + bd[2] + '</span><div style="margin:4px 0">' + U.bar(bd[3], bad ? 'red' : (bd[3] < 80 ? 'orange' : 'green')) + '</div><span class="' + (bad ? 'neg' : 'muted') + '">' + bd[4] + '</span></div>';
    });
    c.queue.forEach(function (q) { slots += '<div class="slot build"><b>' + q[0] + '</b><span class="tiny muted">' + q[1] + '</span><div style="margin:4px 0">' + U.bar(q[2] / q[3] * 100) + '</div><span class="tiny">' + q[2] + ' / ' + q[3] + ' дн.</span></div>'; });
    var free = c.slots - c.buildings.length;
    for (var i = 0; i < free; i++) slots += '<div class="slot center" style="display:flex;align-items:center;justify-content:center;cursor:pointer" data-open="build:' + c.id + '"><span class="muted">+ свободный слот</span></div>';
    box.innerHTML = '<div class="flex" style="margin-bottom:8px"><span class="grow small">Слоты: <b>' + c.buildings.length + ' / ' + c.slots + '</b> <span class="muted">(3 + население / 50 000; в игре сейчас: 2 + уровень инфраструктуры)</span></span><button class="btn primary sm" data-open="build:' + c.id + '">Строительство…</button></div>' +
      '<div class="slots">' + slots + '</div><h4>Постройки</h4><table class="tbl"><thead><tr><th>Постройка</th><th class="num">Ур.</th><th class="num">HP</th><th>Состояние</th><th>Выпуск / эффект</th><th></th></tr></thead><tbody>' +
      c.buildings.map(function (bd, i) {
        var l = LVL[Math.min(4, bd[2])] || LVL[4];
        var tip = U.tt('Улучшение до ур. ' + (bd[2] + 1), [['Производство', '×' + U.fmt(l[0], 2)], ['Раб. места', '×' + U.fmt(l[1], 2)], ['Вход', '×' + U.fmt(l[2], 2)], ['Содержание', '×' + U.fmt(l[3], 2)], ['Стоимость', 'база ×' + U.fmt(l[4], 1)]], 'Верхние уровни требуют грамотности и энергии');
        return '<tr><td><b>' + bd[0] + '</b> <span class="tiny dim">' + bd[1] + '</span></td><td class="num">' + bd[2] + '</td><td class="num ' + (bd[3] < 60 ? 'neg' : '') + '">' + bd[3] + ' %</td><td class="small">' + bd[4] + '</td><td class="small">' + bd[5] + '</td><td class="nowrap">' +
          (bd[3] < 100 ? '<button class="btn sm" data-rep="' + i + '">Ремонт</button> ' : '') + (bd[2] < 5 ? '<button class="btn sm"' + tip + '>Улучшить</button> ' : '') + '<button class="btn sm ghost">Консерв.</button> <button class="btn sm ghost">Снести</button></td></tr>';
      }).join('') + '</tbody></table>' +
      '<p class="tiny muted">Эффективность = заполненность раб. мест × входные ресурсы × электроэнергия × (1 − коррупция/300) × грамотность × логистика × (1 + законы/технологии). Постройка «рабочая» только при HP &gt; 60 %.</p>';
    U.$$('[data-rep]', box).forEach(function (bt) { bt.onclick = function () { U.toast('Ремонт поставлен в очередь', 'Деньги + стройматериалы', 'good'); bt.disabled = true; }; });
  }

  function employment(box, c) {
    var staff = Math.min(1, c.workforce / c.jobs);
    box.innerHTML = '<div class="grid3">' + U.stat('Трудоспособные', U.short(c.workforce), 'население × 0,55 × участие') + U.stat('Рабочие места', U.short(c.jobs), 'Σ jobs × уровень') + U.stat('Безработица', U.fmt(c.unemployment, 1) + ' %', 'рабочие и средний класс', null, 'warn') + '</div>' +
      '<h4>Квалификация рабочих мест</h4><table class="tbl"><thead><tr><th>Тип</th><th class="num">Мест</th><th class="num">Занято</th><th style="width:200px">Заполненность</th></tr></thead><tbody>' +
      [['Неквалифицированные', 260000, 260000], ['Квалифицированные', 190000, 171000], ['Образованные (наука, high-tech)', 62000, 49000]].map(function (r) { return '<tr><td>' + r[0] + '</td><td class="num">' + U.fmt(r[1]) + '</td><td class="num">' + U.fmt(r[2]) + '</td><td>' + U.bar(r[2] / r[1] * 100, r[2] < r[1] ? 'orange' : 'green', Math.round(r[2] / r[1] * 100) + ' %') + '</td></tr>'; }).join('') +
      '</tbody></table><div class="grid2" style="margin-top:10px">' + U.kv('Мобилизовано из города', '41 000') + U.kv('Миграция безработных', 'в Полтаву, Днепр (нужны дороги)') + U.kv('staff_ratio построек', Math.round(staff * 100) + ' % (не ниже 20 %)') + U.kv('Последствия', 'недовольство рабочих, риск забастовки') + '</div>';
  }

  function infra(box, c) {
    box.innerHTML = '<div class="grid3">' + U.stat('Логистический кластер', 'Центр-Восток', '9 городов') + U.stat('Склад города', '12 400 / 15 000', 'буфер от дефицита') + U.stat('Пропускная способность', '1 100 ед./мес.', 'исходящие рёбра') + '</div>' +
      '<h4>Дороги и ЖД</h4><table class="tbl"><thead><tr><th>Связь</th><th>Тип</th><th class="num">Пропуск.</th><th style="width:160px">Состояние</th><th>Сегменты</th></tr></thead><tbody>' +
      c.roads.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td class="num">' + r[2] + '</td><td>' + U.bar(r[3], r[3] < 30 ? 'red' : (r[3] < 75 ? 'orange' : 'green'), r[3] + ' %') + '</td><td class="small">' + (r[3] < 30 ? '<span class="neg">заблокирован (противник)</span>' : (r[3] < 75 ? '<span class="warn">повреждён</span>' : 'проходим')) + '</td></tr>'; }).join('') +
      '</tbody></table><div class="btn-row" style="margin-top:10px"><button class="btn" data-open="roads:' + c.id + '">Построить дорогу / ЖД…</button><button class="btn" id="showlog">Показать на карте</button></div>';
    U.$('#showlog', box).onclick = function () { if (DOW.hud) DOW.hud.setMode('logistics'); };
  }

  function defense(box, c) {
    box.innerHTML = '<div class="grid3">' + U.stat('Оборона города', '+10 %', 'Военная база') + U.stat('Урон от бомб', '−50 %', 'Бомбоубежище') + U.stat('ПВО над городом', 'ЗА', 'радиус 15 км, 6 каналов') + '</div>' +
      '<h4>Гарнизон и найм</h4>' + U.kv('Дивизии в городе', '1-я танковая дивизия') + U.kv('Доступный найм', 'сухопутные (Военная база)') + U.kv('Скидка найма', '5 %') +
      '<div class="btn-row" style="margin-top:10px"><button class="btn" data-open="recruit:' + c.id + '">Найм войск…</button><button class="btn" data-open="division:d1">Открыть дивизию</button></div>' +
      '<h4>Последние удары</h4><table class="tbl"><tbody><tr><td>08.01.2024</td><td>Ракетный удар</td><td>Завод боеприпасов −46 % HP</td></tr><tr><td>02.01.2024</td><td>Дроны (14, сбито 11)</td><td>Электростанция −34 % HP</td></tr></tbody></table>';
  }

  DOW.panels.city = {
    title: function (id) { var r = cityRow(id || 'kharkiv'); return 'Город — ' + r[1]; }, w: 900,
    render: function (b, id) {
      id = id || 'kharkiv';
      var row = cityRow(id), d = D();
      if (DOW.map && DOW.map.select) DOW.map.select(id);
      if (row[2] !== d.player) {
        b.innerHTML = '<div class="flex">' + U.flag(row[2], 'lg') + '<div><h2 style="margin:0">' + row[1] + '</h2><div class="muted">' + U.cname(row[2]) + (row[6] ? ' · столица' : '') + '</div></div></div><div class="sep"></div>' +
          U.kv('Население', U.fmt(row[5]) + ' тыс.') + U.kv('Стабильность (разведка)', '≈ 55') + U.kv('Постройки', 'неизвестно') + '<div class="btn-row" style="margin-top:10px"><button class="btn" data-open="diplomacy:' + row[2] + '">Дипломатия</button>' + (d.countries[row[2]].war ? '<button class="btn danger" data-open="strike">Удар по городу…</button>' : '') + '</div>';
        return;
      }
      var c = cityData(id);
      b.innerHTML = '<div class="flex" style="margin-bottom:10px"><div class="grow"><h2 style="margin:0">' + c.name + (row[6] ? ' <span class="badge gold">столица</span>' : '') + (c.frontline ? ' <span class="badge crit">прифронтовой</span>' : '') + '</h2><div class="small muted">' + c.region + ' · ' + c.terrain + ' · население ' + U.fmt(c.pop) + '</div></div>' +
        '<button class="btn sm" id="cprev">◀</button><button class="btn sm" id="cnext">▶</button></div><div id="ctabs"></div>';
      var own = d.cities.filter(function (q) { return q[2] === d.player; }).map(function (q) { return q[0]; }), i = own.indexOf(id);
      U.$('#cprev', b).onclick = function () { var n = own[(i - 1 + own.length) % own.length]; DOW.open('city', n); if (DOW.map) DOW.map.focusCity(n); };
      U.$('#cnext', b).onclick = function () { var n = own[(i + 1) % own.length]; DOW.open('city', n); if (DOW.map) DOW.map.focusCity(n); };
      U.tabs(U.$('#ctabs', b), [['ov', 'Обзор'], ['bld', 'Постройки'], ['emp', 'Занятость'], ['inf', 'Инфраструктура'], ['def', 'Оборона']], 'ov', function (k, box) {
        ({ ov: overview, bld: buildings, emp: employment, inf: infra, def: defense })[k](box, c);
      });
    }
  };

  // ---------- Строительство (CityBuildUI) ----------
  DOW.panels.build = {
    title: function (id) { return 'Строительство — ' + cityRow(id || 'kharkiv')[1]; }, w: 860,
    render: function (b, id) {
      var c = cityData(id || 'kharkiv'), cats = ['Добыча', 'Переработка', 'Инфраструктура', 'Социальные', 'Административные', 'Военные', 'Научные'];
      b.innerHTML = '<div class="flex small" style="margin-bottom:8px"><span class="grow">Свободно слотов: <b>' + (c.slots - c.buildings.length) + '</b> · Мощность стройки: 2 объекта одновременно · Казна: <b>2 340 млн</b> · Стройматериалы: <b>2 400</b></span><span class="muted">Цена × множитель богатства страны</span></div><div id="btabs"></div>';
      U.tabs(U.$('#btabs', b), cats.map(function (x) { return [x, x]; }), 'Переработка', function (k, box) {
        var list = D().buildCat.filter(function (x) { return x[2] === k; });
        box.innerHTML = '<div class="grid2">' + list.map(function (x, i) {
          var needRes = x[8] && x[8] !== 'locked' && c.deposits.map(function (z) { return z.toLowerCase(); }).indexOf(x[8]) < 0;
          var locked = x[8] === 'locked' || needRes, built = c.buildings.some(function (q) { return q[1] === x[1]; });
          return '<div class="card' + (locked ? ' locked' : '') + '"><div class="ct"><span>' + x[0] + '</span>' + (built ? '<span class="badge ok">построено</span>' : '') + '</div>' +
            '<div class="small" style="margin:4px 0"><span class="pos">' + x[6] + '</span>' + (x[7] !== '—' ? ' · <span class="muted">вход: ' + x[7] + '</span>' : '') + '</div>' +
            '<div class="flex tiny muted"><span>Цена ' + U.fmt(x[3] * 1.4) + '</span><span>' + x[4] + ' дн.</span><span>Содерж. ' + U.fmt(x[5], 1) + '/мес.</span>' + (x[8] && x[8] !== 'locked' ? '<span>нужен ресурс: ' + x[8] + '</span>' : '') + '</div>' +
            (locked ? '<div class="tiny neg" style="margin-top:4px">' + (x[8] === 'locked' ? 'Требует технологию' : 'Нет месторождения в городе') + '</div>' : '<button class="btn sm primary" data-b="' + i + '" style="margin-top:6px">Построить</button>') + '</div>';
        }).join('') + '</div>';
        U.$$('[data-b]', box).forEach(function (bt) {
          bt.onclick = function () { var x = list[+bt.getAttribute('data-b')]; U.toast('Стройка начата', x[0] + ' — ' + x[4] + ' дн.', 'good'); bt.disabled = true; bt.textContent = 'В очереди'; };
        });
      });
    }
  };

  // ---------- Строительство дорог (раздел 1.5) ----------
  var ROAD_TYPES = [['Дорога (грунтовка)', 100, '×1,0', 20, '10 стройматериалов', '8 %'], ['Мощёная дорога', 180, '×1,2', 35, '20 стройматериалов', '6 %'], ['Шоссе', 300, '×1,5', 60, '30 стройматериалов + топливо', '4 %'], ['Железная дорога', 800, '×2,5', 150, '40 стали + 20 стройматериалов', '1,5 %'], ['Электрифицированная ЖД', 1500, '×3', 250, '70 стали + электроника', '1 %']];
  DOW.panels.roads = {
    title: 'Строительство дорог и ЖД', w: 640,
    render: function (b, from) {
      var own = D().cities.filter(function (q) { return q[2] === D().player; });
      var opt = function (s) { return own.map(function (q) { return '<option value="' + q[0] + '"' + (q[0] === s ? ' selected' : '') + '>' + q[1] + '</option>'; }).join(''); };
      b.innerHTML = '<div class="grid3"><label class="field"><span>Откуда</span><select id="rf">' + opt(from || 'kharkiv') + '</select></label><label class="field"><span>Куда</span><select id="rt">' + opt('dnipro') + '</select></label>' +
        '<label class="field"><span>Тип</span><select id="rty">' + ROAD_TYPES.map(function (t, i) { return '<option value="' + i + '"' + (i === 3 ? ' selected' : '') + '>' + t[0] + '</option>'; }).join('') + '</select></label></div><div id="rres"></div>' +
        '<h4>Типы соединений</h4><table class="tbl small"><thead><tr><th>Тип</th><th class="num">Пропуск.</th><th>Скорость</th><th class="num">Цена/100 км</th><th>Потери</th></tr></thead><tbody>' + ROAD_TYPES.map(function (t) { return '<tr><td>' + t[0] + '</td><td class="num">' + t[1] + '</td><td>' + t[2] + '</td><td class="num">' + t[3] + '</td><td>' + t[5] + '</td></tr>'; }).join('') + '</tbody></table>';
      function upd() {
        var a = cityRow(U.$('#rf', b).value), z = cityRow(U.$('#rt', b).value), t = ROAD_TYPES[+U.$('#rty', b).value];
        var km = Math.round(Math.sqrt(Math.pow(a[3] - z[3], 2) + Math.pow(a[4] - z[4], 2)) * 17.2 * 1.25);
        U.$('#rres', b).innerHTML = '<div class="box">' + U.kv('Длина по рельефу', U.fmt(km) + ' км (' + Math.ceil(km / 45) + ' сегм.)') + U.kv('Стоимость', U.fmt(t[3] * km / 100) + ' млн') + U.kv('Ресурсы', t[4] + ' × ' + U.fmt(km / 100, 1)) + U.kv('Пропускная способность', t[1] + ' ед./мес.') + U.kv('Скорость доставки / армий', t[2]) + U.kv('Время', Math.ceil(km / 45) * 20 + ' дн. (по сегментам)') + U.kv('Содержание', U.fmt(km * 0.004, 1) + ' млн / мес.') + '</div>';
        if (DOW.map && DOW.map.setExtra) DOW.map.setExtra(DOW.map.line([[a[3], a[4]], [z[3], z[4]]], 'stroke="#e6c873" stroke-width="3" stroke-dasharray="8 4"'));
      }
      ['#rf', '#rt', '#rty'].forEach(function (s) { U.$(s, b).onchange = upd; });
      upd();
    },
    onClose: function () { if (DOW.map && DOW.map.setExtra) DOW.map.setExtra(''); },
    foot: function (f) {
      f.innerHTML = '<button class="btn" id="rcan">Отмена</button><button class="btn primary" id="rok">Строить</button>';
      U.$('#rcan', f).onclick = function () { U.closeWin('roads'); };
      U.$('#rok', f).onclick = function () { U.closeWin('roads'); U.toast('Строительство дороги начато', 'Сегменты строятся последовательно.', 'good'); };
    }
  };
})();
