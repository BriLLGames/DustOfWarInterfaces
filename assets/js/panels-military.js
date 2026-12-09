/* ==========================================================================
   Военные интерфейсы: мобилизация и усталость (раздел 9), армия и дивизии
   (ArmyDivisionUI), найм (CityRecruitUI), генералы (GeneralHireUI),
   планирование ударов (раздел 25.4) и ядерная программа (25.9а)
   ========================================================================== */
(function () {
  var U = DOW.ui;
  function D() { return DOW.data; }
  function unit(id) { return D().units.filter(function (u) { return u[0] === id; })[0]; }

  // ---------- Мобилизация и военная усталость ----------
  DOW.panels.mobilization = {
    title: 'Мобилизация и военная усталость', w: 880,
    render: function (b) {
      var d = D(), s = d.s;
      var cards = d.mobil.map(function (m, i) {
        var on = m[0] === s.mobilization, lock = i === 3;
        return '<div class="mob-lvl' + (on ? ' on' : '') + '" data-m="' + m[0] + '" style="' + (lock ? 'opacity:.55' : '') + '"><div class="flex"><b class="grow">' + m[1] + '</b>' + (on ? '<span class="badge gold">текущий</span>' : '') + (lock ? '<span class="badge">нужен декрет</span>' : '') + '</div>' +
          U.kv('Макс. армия', m[2] + ' % нас.') + U.kv('Стабильность', '<span class="' + U.cls(m[3]) + '">' + U.signed(m[3]) + '</span>') + U.kv('Счастье', '<span class="' + U.cls(m[4]) + '">' + U.signed(m[4], 1) + '</span>') + U.kv('Рабочая сила', '<span class="' + U.cls(m[5]) + '">' + U.signed(m[5]) + ' %</span>') +
          U.kv('Гражд. производство*', m[6]) + U.kv('Воен. производство*', m[7]) + U.kv('Содержание армии*', m[8]) + '</div>';
      }).join('');
      var ww = s.warWeariness;
      b.innerHTML = '<h4 style="margin-top:0">Уровень мобилизации</h4><div class="grid4">' + cards + '</div>' +
        '<p class="tiny muted">* — цель переработки (в игре пока не реализовано). Доступные уровни ограничены законом «Всеобщий призыв» (макс. уровень 3) и типом правительства. Переход — плавный: 2–6 мес.</p>' +
        '<div class="grid2"><div class="box"><h3>Военная усталость</h3><div class="flex"><div class="grow"><div class="gauge" data-tip="weariness"><div class="needle" style="left:' + ww + '%"></div></div>' +
        '<div class="flex tiny muted" style="justify-content:space-between;margin-top:4px"><span>Норма</span><span>Напряжение</span><span>Недовольство</span><span>Кризис</span></div></div><b style="font:600 28px var(--font-head)" class="warn">' + ww + '</b></div>' +
        '<div class="small" style="margin-top:8px"><b>Этап «Недовольство войной» (50–75):</b> стабильность −, антивоенные фракции, отказ от мобилизации выше уровня 2.</div>' +
        '<div class="small muted" style="margin-top:6px">Рост: потери, длительность войны, близость фронта к городам. Снижение: победы, пропаганда/цензура, идеология. При мире спадает на 3–5 / мес.</div>' +
        '<div class="small" style="margin-top:6px">Чувствительность: <b>×1,2</b> (либерализм) · Поддержка войны (режим): 48</div></div>' +
        '<div class="box"><h3>Живая сила и снабжение</h3><div class="small muted">Живая сила</div>' + U.bar(s.manpower / s.manpowerMax * 100, 'blue', U.short(s.manpower) + ' / ' + U.short(s.manpowerMax)) +
        '<div class="small muted" style="margin-top:8px">Обеспеченность армии (armySupplyRatio)</div>' + U.bar(s.armySupply * 100, s.armySupply < 0.9 ? 'orange' : 'green', Math.round(s.armySupply * 100) + ' %') +
        U.kv('Боеприпасы / мес.', '1 840 (запас 1 900)') + U.kv('Топливо / мес.', '<span class="neg">690 (запас 310)</span>') + U.kv('Снаряжение (найм)', '3 900') +
        '<h4>Уровень содержания армии</h4><div class="btn-row" id="mlvl">' + [['Low', 'Низкий', 'восстановление ×½'], ['Medium', 'Средний', '×1'], ['High', 'Высокий', '×2']].map(function (l) { return '<button class="btn sm' + (s.armyLevel === l[0] ? ' active' : '') + '" data-l="' + l[0] + '" data-tt="' + l[1] + '|Восстановление личного состава:' + l[2] + '|">' + l[1] + '</button>'; }).join('') + '</div></div></div>';
      U.$$('.mob-lvl', b).forEach(function (el) {
        el.onclick = function () {
          var id = el.getAttribute('data-m'); if (id === s.mobilization) return;
          if (id === 'TotalMobilization') { U.toast('Недоступно', 'Тотальная мобилизация требует декрета «Закон о мобилизации».', 'bad'); return; }
          U.confirm('Сменить уровень мобилизации', 'Переход займёт <b>3 мес.</b> (набор, перестройка заводов). Демобилизация вызывает послевоенный экономический шок.', 'Начать переход', function () { s.mobilization = id; DOW.open('mobilization'); U.toast('Мобилизация', 'Переход начат', 'good'); });
        };
      });
      U.$$('#mlvl button', b).forEach(function (bt) { bt.onclick = function () { s.armyLevel = bt.getAttribute('data-l'); DOW.open('mobilization'); }; });
    }
  };

  // ---------- Армия: список дивизий, генералы, найм ----------
  DOW.panels.army = {
    title: 'Вооружённые силы', w: 900,
    render: function (b, tab) {
      var d = D();
      U.tabs(b, [['div', 'Дивизии'], ['gen', 'Генералы'], ['queue', 'Очередь найма'], ['units', 'Справочник юнитов']], tab || 'div', function (k, box) {
        if (k === 'div') {
          var mine = d.divisions.filter(function (x) { return x.own === d.player; });
          box.innerHTML = '<div class="grid4" style="margin-bottom:10px">' + U.stat('Дивизии', mine.length, '') + U.stat('Полков', '28', 'пехота, техника, ПВО') + U.stat('Содержание', '386 млн / мес.', '') + U.stat('Лимит армии', '410 тыс. / 1 895 тыс.', 'расширенная мобилизация') + '</div>' +
            '<table class="tbl"><thead><tr><th>Дивизия</th><th>Где</th><th>Генерал</th><th class="num">Сила</th><th class="num">Орг.</th><th class="num">Снабж.</th><th>Состояние</th><th></th></tr></thead><tbody>' +
            mine.map(function (x) {
              var city = d.cities.filter(function (c) { return c[0] === x.city; })[0];
              return '<tr><td><b>' + x.n + '</b></td><td>' + city[1] + '</td><td class="small">' + x.gen + '</td><td class="num">' + x.str + ' %</td><td class="num">' + x.org + ' %</td><td class="num ' + (x.sup < 85 ? 'warn' : '') + '">' + x.sup + ' %</td><td>' + x.state + '</td><td><button class="btn sm" data-open="division:' + x.id + '">Открыть</button></td></tr>';
            }).join('') + '</tbody></table><div class="btn-row" style="margin-top:10px"><button class="btn" data-open="recruit:kharkiv">Найм в городе…</button><button class="btn" data-open="strike">Планирование удара…</button><button class="btn" data-open="nuclear">Ядерная программа…</button></div>';
        } else if (k === 'gen') {
          box.innerHTML = '<div class="grid2">' + d.generals.map(function (g, i) {
            var assigned = i < 2;
            return '<div class="card flex top">' + U.portrait(g.n.replace('Генерал ', ''), true) + '<div class="grow"><div class="ct"><span>' + g.n + '</span><span class="badge ' + (assigned ? 'ok' : '') + '">' + (assigned ? 'назначен' : 'резерв') + '</span></div><div class="tiny muted">' + g.age + ' лет · ' + g.trait + '</div>' +
              '<div class="grid3 small" style="margin-top:4px"><span>Атака ' + U.skill(g.atk) + '</span><span>Защита ' + U.skill(g.def) + '</span><span>Скорость ' + U.skill(g.spd) + '</span><span>Содерж. ' + U.skill(g.upk) + '</span><span>Мораль ' + U.skill(g.mor) + '</span><span>Дисципл. ' + U.skill(g.dis) + '</span></div></div></div>';
          }).join('') + '</div><button class="btn primary" style="margin-top:10px" data-open="generals">Нанять генерала…</button>';
        } else if (k === 'queue') {
          box.innerHTML = '<table class="tbl"><thead><tr><th>Юнит</th><th>Город</th><th class="num">Кол-во</th><th style="width:200px">Прогресс</th><th></th></tr></thead><tbody>' +
            [['Пехота', 'Киев', 3, 60, '6 дн.'], ['Танки', 'Харьков', 1, 24, '19 дн.'], ['ПВО', 'Днепр', 2, 80, '3 дн.'], ['Истребители', 'Львов', 1, 10, '41 дн.']].map(function (q) {
              return '<tr><td>' + q[0] + '</td><td>' + q[1] + '</td><td class="num">' + q[2] + '</td><td>' + U.bar(q[3], '', 'осталось ' + q[4]) + '</td><td><button class="btn sm ghost">Отменить</button></td></tr>';
            }).join('') + '</tbody></table>';
        } else {
          box.innerHTML = '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Юнит</th><th>Кат.</th><th class="num">Полк</th><th class="num">Деньги</th><th class="num">ЖС</th><th class="num">Снаряж.</th><th class="num">Дни</th><th class="num">Ат.</th><th class="num">Защ.</th><th class="num">Скор.</th><th class="num">Содерж.</th><th class="num">Боепр.</th><th class="num">Топл.</th><th>Здание</th></tr></thead><tbody>' +
            d.units.map(function (u) { return '<tr><td><b>' + u[1] + '</b></td><td>' + u[2] + '</td>' + u.slice(3, 14).map(function (v) { return '<td class="num">' + U.fmt(v, v % 1 ? 2 : 0) + '</td>'; }).join('') + '<td class="small">' + u[14] + '</td></tr>'; }).join('') +
            '</tbody></table></div><p class="tiny muted">Найм: деньги × (множитель богатства × armyCostModifier режима) × (1 − скидка построек) + живая сила + снаряжение. Содержание: деньги + боеприпасы и топливо на полк в месяц.</p>';
        }
      });
    }
  };

  // ---------- Окно дивизии (ArmyDivisionUI) ----------
  DOW.panels.division = {
    title: function (id) { var x = D().divisions.filter(function (q) { return q.id === (id || 'd1'); })[0]; return x ? x.n : 'Дивизия'; }, w: 620,
    render: function (b, id) {
      var d = D(), x = d.divisions.filter(function (q) { return q.id === (id || 'd1'); })[0];
      if (DOW.map && DOW.map.selectArmy) DOW.map.selectArmy(x.id);
      if (x.own !== d.player) {
        b.innerHTML = '<div class="flex">' + U.flag(x.own, 'lg') + '<div><h3 style="color:var(--text)">' + x.n + '</h3><div class="muted">' + U.cname(x.own) + ' · данные разведки</div></div></div><div class="sep"></div>' +
          U.kv('Оценка численности', '≈ 12–15 тыс.') + U.kv('Состояние', x.state) + U.kv('Сила (оценка)', '~' + x.str + ' %') + U.kv('Генерал', 'неизвестно') + '<p class="small muted">Точность растёт со спутниковой разведкой (mil_recon_2) и разведывательной авиацией.</p>' +
          '<div class="btn-row"><button class="btn danger" data-open="strike">Нанести удар…</button></div>';
        return;
      }
      var atk = 0, def = 0, spd = 9, upk = 0, ammo = 0, fuel = 0;
      x.regs.forEach(function (r) { var u = unit(r[0]); atk += u[8] * r[1]; def += u[9] * r[1]; spd = Math.min(spd, u[10]); upk += u[11] * r[1]; ammo += u[12] * r[1]; fuel += u[13] * r[1]; });
      var g = d.generals.filter(function (q) { return q.n === x.gen; })[0];
      b.innerHTML =
        '<div class="flex"><input type="text" value="' + x.n + '" style="flex:1;font-weight:700"><span class="badge info">' + x.state + '</span></div>' +
        '<div class="small muted" style="margin:4px 0 10px">Местоположение: ' + d.cities.filter(function (c) { return c[0] === x.city; })[0][1] + ' · Снабжение из кластера «Центр-Восток»</div>' +
        '<div class="grid2"><div class="box"><h3>Генерал</h3>' + (g ? '<div class="flex top">' + U.portrait(g.n.replace('Генерал ', ''), true) + '<div class="small"><b>' + g.n + '</b><div class="muted">' + g.trait + '</div>Атака ' + U.skill(g.atk) + '<br>Защита ' + U.skill(g.def) + '<br>Мораль ' + U.skill(g.mor) + '</div></div>' : '<div class="muted small">Не назначен</div>') +
        '<button class="btn sm" style="margin-top:6px" data-open="generals">Сменить генерала</button></div>' +
        '<div class="box"><h3>Показатели</h3>' + U.kv('Атака', atk) + U.kv('Защита', def) + U.kv('Скорость', U.fmt(spd, 2) + ' (по медленному)') + U.kv('Содержание / мес.', upk + ' млн') + U.kv('Боеприпасы / топливо', ammo + ' / ' + fuel) +
        '<div class="small muted" style="margin-top:4px">Сила</div>' + U.bar(x.str, 'green', x.str + ' %') + '<div class="small muted">Организация</div>' + U.bar(x.org, 'blue', x.org + ' %') + '<div class="small muted">Снабжение</div>' + U.bar(x.sup, x.sup < 85 ? 'orange' : 'green', x.sup + ' %') + '</div></div>' +
        '<h4>Полки</h4><table class="tbl"><thead><tr><th>Тип</th><th class="num">Полков</th><th class="num">Личный состав</th><th style="width:150px">Укомплектованность</th><th></th></tr></thead><tbody>' +
        x.regs.map(function (r) { var u = unit(r[0]); return '<tr><td><b>' + u[1] + '</b> <span class="tiny muted">' + u[2] + '</span></td><td class="num">' + r[1] + '</td><td class="num">' + U.fmt(u[3] * r[1] * r[2] / 100) + '</td><td>' + U.bar(r[2], r[2] < 85 ? 'orange' : 'green', r[2] + ' %') + '</td><td><button class="btn sm ghost">−</button></td></tr>'; }).join('') +
        '</tbody></table>' +
        '<div class="box tight" style="margin-top:10px"><b class="small">Погрузка на транспорт</b> <span class="small muted">— нужен порт и транспортные корабли (Одесса: 2 транспорта)</span> <button class="btn sm" style="float:right">Погрузить</button></div>';
    },
    foot: function (f, id) {
      var x = D().divisions.filter(function (q) { return q.id === (id || 'd1'); })[0];
      if (x.own !== D().player) return;
      f.innerHTML = '<button class="btn sm" data-open="recruit:' + x.city + '">Добавить полк</button><button class="btn sm">Разделить</button><button class="btn sm">Объединить</button><button class="btn sm">Окопаться</button><button class="btn sm">Отступить</button><button class="btn sm danger">Расформировать</button>';
    }
  };

  // ---------- Найм в городе (CityRecruitUI) ----------
  DOW.panels.recruit = {
    title: function (cid) { var c = D().cities.filter(function (q) { return q[0] === (cid || 'kharkiv'); })[0]; return 'Найм войск — ' + c[1]; }, w: 900,
    render: function (b, cid) {
      var d = D(), has = { 'Военная база': true, 'Аэродром': cid === 'lviv' || cid === 'kyiv', 'ВМ база': cid === 'odesa' };
      var qty = {};
      b.innerHTML = '<div class="flex small" style="margin-bottom:8px">' + Object.keys(has).map(function (k) { return '<span class="badge ' + (has[k] ? 'ok' : '') + '">' + k + (has[k] ? ' ✓' : ' — нет') + '</span>'; }).join('') +
        '<span class="grow"></span><span class="muted">Цена × богатство 1,4 × режим 1,05 × (1 − 5 % скидка)</span></div><div class="grid3" id="units"></div>' +
        '<div class="box" style="margin-top:10px"><div class="flex"><b class="grow">Итого в очередь</b><span id="rtotal" class="small"></span><button class="btn primary" id="rgo">Нанять</button></div></div>';
      var host = U.$('#units', b);
      d.units.forEach(function (u) {
        var ok = has[u[14]], mult = 1.4 * 1.05 * 0.95;
        var el = document.createElement('div'); el.className = 'card' + (ok ? '' : ' locked');
        el.innerHTML = '<div class="ct"><span>' + u[1] + '</span><span class="tiny muted">' + u[2] + '</span></div>' +
          '<div class="tiny muted">Полк: ' + u[3] + ' ед. · ' + u[7] + ' дн. · ' + u[14] + '</div>' +
          '<div class="grid3 tiny" style="margin:6px 0"><span>' + U.fmt(u[4] * mult) + ' млн</span><span>ЖС ' + U.short(u[5]) + '</span><span>Снар. ' + U.fmt(u[6]) + '</span><span>Ат. ' + u[8] + '</span><span>Защ. ' + u[9] + '</span><span>Ск. ' + u[10] + '</span></div>' +
          (ok ? '<div class="flex"><button class="btn sm" data-d="-1">−</button><b class="grow center" data-q>0</b><button class="btn sm" data-d="1">+</button></div>' : '<div class="tiny neg">Требуется: ' + u[14] + '</div>');
        if (ok) U.$$('[data-d]', el).forEach(function (bt) {
          bt.onclick = function () { qty[u[0]] = Math.max(0, (qty[u[0]] || 0) + (+bt.getAttribute('data-d'))); U.$('[data-q]', el).textContent = qty[u[0]]; total(); };
        });
        host.appendChild(el);
      });
      function total() {
        var m = 0, mp = 0, eq = 0;
        Object.keys(qty).forEach(function (k) { var u = unit(k); m += u[4] * 1.4 * 1.05 * 0.95 * qty[k]; mp += u[5] * qty[k]; eq += u[6] * qty[k]; });
        U.$('#rtotal', b).innerHTML = 'Деньги <b>' + U.fmt(m) + ' млн</b> · Живая сила <b>' + U.short(mp) + '</b> · Снаряжение <b class="' + (eq > 3900 ? 'neg' : '') + '">' + U.fmt(eq) + '</b> / 3 900';
      }
      total();
      U.$('#rgo', b).onclick = function () { U.toast('Найм начат', 'Юниты добавлены в очередь.', 'good'); };
    }
  };

  // ---------- Найм генералов (GeneralHireUI) ----------
  DOW.panels.generals = {
    title: 'Найм генералов', w: 640,
    render: function (b) {
      var pool = [{ n: 'Полковник Дмитрий Савчук', atk: 3, def: 3, spd: 2, upk: 1, mor: 3, dis: 2, age: 44, trait: 'Ветеран', cost: 110 }, { n: 'Генерал Олена Кравец', atk: 2, def: 3, spd: 4, upk: 2, mor: 3, dis: 3, age: 49, trait: 'Логист', cost: 150 }, { n: 'Полковник Юрий Марченко', atk: 4, def: 2, spd: 3, upk: 0, mor: 2, dis: 1, age: 38, trait: 'Импульсивный', cost: 95 }];
      b.innerHTML = '<p class="small muted" style="margin-top:0">Генералы генерируются по культуре страны (NamesDatabase). Бонусы: атака, защита, скорость, снижение содержания, мораль, дисциплина.</p>' +
        pool.map(function (g) {
          return '<div class="card flex top" style="margin-bottom:8px">' + U.portrait(g.n, true) + '<div class="grow"><div class="ct"><span>' + g.n + '</span><span class="gold">' + g.cost + ' млн</span></div><div class="tiny muted">' + g.age + ' лет · ' + g.trait + '</div>' +
            '<div class="grid3 small" style="margin-top:4px"><span>Атака ' + U.skill(g.atk) + '</span><span>Защита ' + U.skill(g.def) + '</span><span>Скорость ' + U.skill(g.spd) + '</span><span>Содерж. ' + U.skill(g.upk) + '</span><span>Мораль ' + U.skill(g.mor) + '</span><span>Дисципл. ' + U.skill(g.dis) + '</span></div>' +
            '<div class="flex" style="margin-top:6px"><select><option>Назначить: 3-я пехотная</option><option>В резерв</option></select><button class="btn sm primary hire">Нанять</button></div></div></div>';
        }).join('') + '<button class="btn sm">Обновить список (10 ДО)</button>';
      U.$$('.hire', b).forEach(function (bt) { bt.onclick = function () { bt.disabled = true; bt.textContent = 'Нанят'; U.toast('Генерал нанят', '', 'good'); }; });
    }
  };

  // ---------- Планирование удара (раздел 25.4) ----------
  var strike = { w: 4, launch: { odesa: 8, kyiv: 4 }, target: 'belgorod', cat: 'ПВО', wps: 1 };
  var SITES = [['kyiv', 'Аэродром (Киев)', 'Бомбардировщики', 6, [5]], ['odesa', 'Пусковая площадка (Одесса)', 'Крылатые ракеты', 12, [2, 3, 4]], ['dnipro', 'Пусковая площадка (Днепр)', 'Баллистические', 4, [2, 3]], ['lviv', 'Аэродром (Львов)', 'Бомбардировщики', 4, [5]]];
  function siteOk(k) { return SITES.some(function (s) { return s[0] === k && s[4].indexOf(strike.w) >= 0; }); }
  function drawStrike() {
    var M = DOW.map; if (!M || !M.cityPos) return;
    var t = M.cityPos(strike.target), s = '';
    [['belgorod', 40], ['rostov', 200], ['moscow', 600]].forEach(function (a) { var p = M.cityPos(a[0]); s += M.circle(p.x, p.y, Math.max(3, a[1] * 0.058), 'fill="rgba(196,71,59,.12)" stroke="#c4473b" stroke-dasharray="4 3" stroke-width="1.2"'); });
    Object.keys(strike.launch).forEach(function (k) {
      if (!strike.launch[k] || !siteOk(k)) return;
      var p = M.cityPos(k), pts = [[p.x, p.y]];
      for (var i = 0; i < strike.wps; i++) pts.push([p.x + (t.x - p.x) * (i + 1) / (strike.wps + 1) + (i % 2 ? -10 : 12), p.y + (t.y - p.y) * (i + 1) / (strike.wps + 1) + 8]);
      pts.push([t.x, t.y]);
      s += M.line(pts, 'stroke="#e6c873" stroke-width="2" stroke-dasharray="5 4"');
      pts.slice(1, -1).forEach(function (q) { s += M.circle(q[0], q[1], 2.2, 'fill="#e6c873"'); });
      s += M.circle(p.x, p.y, 4, 'fill="none" stroke="#d98a2b" stroke-width="2"');
    });
    s += M.circle(t.x, t.y, 6, 'fill="none" stroke="#ff4d3d" stroke-width="2.5"') + M.circle(t.x, t.y, 10, 'fill="none" stroke="#ff4d3d" stroke-width="1"');
    M.setExtra(s);
  }
  DOW.panels.strike = {
    title: 'Планирование атаки', w: 760, x: 140, y: 64,
    onClose: function () { if (DOW.map && DOW.map.setExtra) DOW.map.setExtra(''); },
    render: function (b) {
      var d = D(), W = d.weapons[strike.w];
      var n = 0; Object.keys(strike.launch).forEach(function (k) { if (siteOk(k)) n += strike.launch[k] || 0; });
      // Проход через ПВО (раздел 25.5): упрощённая оценка для макета
      var left = n, rows = [];
      [['ЗРК ближний (Белгород)', 8, 0.4, 2], ['ЗРК дальний (Ростов)', 12, 0.55, 1]].forEach(function (g) {
        var engaged = Math.min(left, g[1] * g[3]), down = Math.round(engaged * g[2] * 0.9);
        left -= down; rows.push([g[0], engaged, down]);
      });
      var arrive = Math.round(left * (1 - W[5] / 100));
      b.innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' +
        '<div><h4 style="margin-top:0">1. Оружие / носитель</h4>' + d.weapons.map(function (w, i) {
          return '<label class="flex small box tight" style="margin-bottom:4px;cursor:pointer;' + (w[7] ? '' : 'opacity:.45') + '"><input type="radio" name="wpn" value="' + i + '"' + (i === strike.w ? ' checked' : '') + (w[7] ? '' : ' disabled') + '><span class="grow"><b>' + w[0] + '</b><br><span class="muted">Tier ' + w[1] + ' · ' + U.fmt(w[2]) + ' км · отказ ' + w[5] + ' % · ' + w[6] + '</span></span><span class="gold">' + (w[4] || '—') + '</span></label>';
        }).join('') +
        '<h4>2. Пусковые точки</h4>' + SITES.map(function (s) {
          var ok = s[4].indexOf(strike.w) >= 0;
          return '<div class="flex small" style="margin-bottom:4px;' + (ok ? '' : 'opacity:.45') + '"><span class="grow">' + s[1] + '<br><span class="muted">' + s[2] + ' · лимит ' + s[3] + ' за цикл</span></span><input type="number" min="0" max="' + s[3] + '" value="' + (ok ? (strike.launch[s[0]] || 0) : 0) + '" data-site="' + s[0] + '" style="width:64px"' + (ok ? '' : ' disabled') + '></div>';
        }).join('') + '</div>' +
        '<div><h4 style="margin-top:0">3. Цель</h4><div class="grid2"><select id="st-t">' + [['belgorod', 'Белгород'], ['rostov', 'Ростов-на-Дону'], ['moscow', 'Москва']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === strike.target ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>' +
        '<select id="st-c">' + ['ПВО', 'Пусковые точки', 'Промышленность', 'Логистика', 'Порты', 'Энергетика', 'Группа юнитов'].map(function (c) { return '<option' + (c === strike.cat ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
        '<h4>4. Маршрут</h4><div class="flex small"><span class="grow">Точек поворота: <b>' + strike.wps + '</b> / ' + (W[6].indexOf('прямая') >= 0 ? '0 (прямая траектория)' : (W[6].match(/до (\d)/) || [0, 6])[1]) + '</span><button class="btn sm" id="wpm">−</button><button class="btn sm" id="wpp">+</button></div>' +
        '<div class="tiny muted">Маршрут показан на карте. Проход над третьими странами требует доступа к воздушному пространству.</div>' +
        '<h4>5. Предпросмотр</h4><div class="box tight">' + U.kv('Запущено', n) + rows.map(function (r) { return U.kv(r[0], 'вовлечено ' + r[1] + ', сбито <span class="neg">' + r[2] + '</span>'); }).join('') +
        U.kv('Технические отказы', W[5] + ' %') + U.kv('Ожидаемо достигнут цели', '<b class="' + (arrive > n / 2 ? 'pos' : 'warn') + '">' + arrive + ' из ' + n + '</b>') + U.kv('Стоимость', U.fmt(n * (W[4] || 40)) + ' ед.') +
        U.kv('Расход перехватчиков противника', '≈ ' + U.fmt((n - left) * 10) + ' ед.') + '</div>' +
        '<div class="box tight" style="margin-top:6px;border-color:var(--orange)"><b class="small">Риски эскалации</b><div class="small">' + U.flag('rus') + ' Россия — цель (война) · ' + U.flag('blr') + ' Беларусь — маршрут рядом с границей: <span class="warn">средний</span></div></div>' +
        '<h4>6. Запуск</h4><div class="btn-row"><label class="chk small"><input type="checkbox"> Залп по таймеру (одновременный подход)</label></div></div></div>' +
        '<p class="tiny muted">Лимит одновременно действующих ударов — 10 на страну. Данные о ПВО — по разведке.</p>';
      U.$$('input[name=wpn]', b).forEach(function (r) { r.onchange = function () { strike.w = +r.value; DOW.open('strike'); }; });
      U.$$('[data-site]', b).forEach(function (inp) { inp.oninput = function () { strike.launch[inp.getAttribute('data-site')] = Math.min(+inp.max, +inp.value); DOW.open('strike'); }; });
      U.$('#st-t', b).onchange = function () { strike.target = this.value; DOW.open('strike'); };
      U.$('#st-c', b).onchange = function () { strike.cat = this.value; };
      U.$('#wpm', b).onclick = function () { strike.wps = Math.max(0, strike.wps - 1); DOW.open('strike'); };
      U.$('#wpp', b).onclick = function () { strike.wps = Math.min(6, strike.wps + 1); DOW.open('strike'); };
      drawStrike();
      if (DOW.map && DOW.map.focusCity) DOW.map.focusCity('kharkiv', 2.2);
    },
    foot: function (f) {
      f.innerHTML = '<button class="btn" id="st-cancel">Отмена</button><button class="btn danger" id="st-go">Запустить удар</button>';
      U.$('#st-cancel', f).onclick = function () { DOW.ui.closeWin('strike'); };
      U.$('#st-go', f).onclick = function () { DOW.ui.closeWin('strike'); U.toast('Удар запущен', 'Результат — по прилёту (≈ 40 мин игрового времени).', 'bad'); };
    }
  };

  // ---------- Ядерная программа (25.9 / 25.9а) ----------
  DOW.panels.nuclear = {
    title: 'Ядерная программа', w: 560,
    render: function (b) {
      var st = DOW.techStatus;
      b.innerHTML = '<div class="box tight" style="border-color:var(--red)"><b>Цепочка:</b> eco_nuclear_1 → mil_missiles_1 → mil_nuke_1. <span class="badge crit">mil_nuke_1 закрыта</span></div>' +
        '<h4>Объекты</h4><table class="tbl"><thead><tr><th>Здание</th><th class="num">Цена</th><th class="num">Срок</th><th class="num">Содерж.</th><th>Статус</th></tr></thead><tbody>' +
        '<tr><td>Ядерный реактор</td><td class="num">550</td><td class="num">365 дн.</td><td class="num">20</td><td class="muted">нет (требует технологию)</td></tr>' +
        '<tr><td>Ядерная шахта</td><td class="num">380</td><td class="num">180 дн.</td><td class="num">15</td><td class="muted">нет</td></tr></tbody></table>' +
        '<h4>Боеголовки</h4>' + U.kv('В запасе', D().s.nukes) + U.kv('Производство', '5000 денег, 180 дней; не больше, чем реакторов') + U.kv('Запуск', 'только по стране в состоянии войны; нужна шахта') +
        '<p class="small muted">Применение требует декрета «Ядерная доктрина» и двойного подтверждения. Глобальная реакция: отношения −60…−100, санкции, коалиции. Перехват — ПРО до 50–60 %.</p>' +
        '<div class="btn-row"><button class="btn" data-open="tech:mil">Открыть военную ветку</button><button class="btn danger" disabled>Запуск (нет боеголовок)</button></div>';
      void st;
    }
  };
})();
