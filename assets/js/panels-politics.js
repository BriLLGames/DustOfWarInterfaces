/* ==========================================================================
   Законы (раздел 6) и Технологии (раздел 8)
   ========================================================================== */
(function () {
  var U = DOW.ui;
  function D() { return DOW.data; }

  // ---------- Законы ----------
  var lawSel = 'econ';
  function lawCat(id) { return D().laws.filter(function (c) { return c[0] === id; })[0]; }

  function adoptLaw(cat, lvl, i) {
    var q = D().lawQueue;
    U.modal({
      title: 'Принять закон', width: 520,
      render: function (b) {
        b.innerHTML = '<h3 style="color:var(--text)">' + lvl[0] + '</h3><div class="muted small">' + cat[1] + '</div><p>' + lvl[1] + '</p>' +
          '<div class="box"><h3>Цена</h3>' + U.kv('Базовая', lvl[2]) + U.kv('× (население / 1 млн)^0,5', '×6,16') + U.kv('× инфляция', '×1,11') + U.kv('× тип правительства (law_cost_mult)', '×1,0') + U.kv('× (1 + оппозиция × 0,2)', '×1,08') +
          U.kv('Время прохождения', (2 + i) + ' мес. (× law_time_mult 1,0)') + U.kv('Выход эффекта (ramp)', '6 мес.') + U.kv('Перезарядка категории', '12 мес.') + '</div>' +
          '<h4>Ожидаемая реакция фракций</h4><div class="small"><span class="tag plus">за: ' + (lvl[3] || '—') + '</span> <span class="tag minus">против: ' + (lvl[4] || '—') + '</span></div>' +
          '<p class="small muted">Если закон противоречит идеологии — штраф легитимности; если его любят влиятельные фракции — бонус. Фракция с правом вето может заблокировать закон.</p>' +
          (q.length >= 2 ? '<div class="box tight" style="border-color:var(--red)">Очередь занята (2 из 2 законопроектов). Дождитесь окончания или отзовите законопроект.</div>' : '');
      },
      foot: function (f, close) {
        var c = document.createElement('button'); c.className = 'btn'; c.textContent = 'Отмена'; c.onclick = close;
        var ok = document.createElement('button'); ok.className = 'btn primary'; ok.textContent = 'Внести законопроект';
        if (q.length >= 2) ok.disabled = true;
        ok.onclick = function () { q.push([lvl[0], cat[1], 0, 2 + i, 55]); close(); U.toast('Законопроект внесён', lvl[0] + ' — голосование ' + (2 + i) + ' мес.', 'good'); DOW.refresh('laws', cat[0]); };
        f.appendChild(c); f.appendChild(ok);
      }
    });
  }

  DOW.panels.laws = {
    title: 'Законы и декреты', w: 1000,
    render: function (b, arg) {
      if (arg) lawSel = arg;
      var d = D(), cat = lawCat(lawSel);
      b.innerHTML = '<div style="display:grid;grid-template-columns:240px 1fr 260px;gap:12px">' +
        '<div><h4 style="margin-top:0">Категории</h4><div id="lawcats"></div></div>' +
        '<div><div class="flex" style="justify-content:space-between"><h3 style="margin:0">' + cat[1] + '</h3><span class="small muted">ступенчатая политика — всегда действует один уровень</span></div><div id="lawlvls" style="margin-top:10px"></div></div>' +
        '<div><div class="box tight" data-tip="dip"><div class="small muted">Дипломатические очки</div><div style="font:600 20px var(--font-head)">' + d.s.dip + ' / ' + d.s.dipMax + ' <span class="small pos">+' + U.fmt(d.s.dipGrowth, 1) + '/мес.</span></div></div>' +
        '<h4>Очередь законопроектов (' + d.lawQueue.length + ' / 2)</h4><div id="lawq"></div><h4>Декреты (кампании)</h4><div id="decrees"></div></div></div>';
      U.$('#lawcats', b).innerHTML = d.laws.map(function (c) {
        return '<div class="law-cat' + (c[0] === lawSel ? ' on' : '') + '" data-c="' + c[0] + '"><span>' + c[1] + '</span><span class="tiny muted" style="text-align:right">' + (c[3][c[2]] ? c[3][c[2]][0] : '') + '</span></div>';
      }).join('');
      U.$$('.law-cat', b).forEach(function (el) { el.onclick = function () { lawSel = el.getAttribute('data-c'); DOW.open('laws'); }; });
      var lv = U.$('#lawlvls', b);
      cat[3].forEach(function (l, i) {
        var cur = i === cat[2], pend = l[5] === 'pending', locked = l[5] === 'locked';
        var el = document.createElement('div');
        el.className = 'law-lvl' + (cur ? ' cur' : '') + (pend ? ' pending' : '') + (locked ? ' locked' : '');
        el.innerHTML = '<div class="flex"><b class="grow">' + l[0] + '</b>' + (cur ? '<span class="badge ok">действует</span>' : '') + (pend ? '<span class="badge gold">голосование</span>' : '') + (locked ? '<span class="badge">закрыт</span>' : '') + '</div>' +
          '<div class="small" style="margin:4px 0 6px">' + l[1] + '</div>' +
          '<div class="flex small"><span class="grow"><span class="tag plus">+ ' + l[3] + '</span><span class="tag minus">− ' + l[4] + '</span></span><span class="gold nowrap">' + l[2] + '</span></div>' +
          (locked ? '<div class="tiny muted" style="margin-top:4px">Требует технологию / тип правительства / Tier</div>' : '');
        if (!cur && !pend && !locked) {
          var btn = document.createElement('button'); btn.className = 'btn sm primary'; btn.style.marginTop = '6px'; btn.textContent = l[0].indexOf('декрет') >= 0 ? 'Запустить декрет' : 'Принять';
          btn.onclick = function () { adoptLaw(cat, l, i); };
          el.appendChild(btn);
        }
        if (cur && i > 0) {
          var rb = document.createElement('div'); rb.className = 'tiny muted'; rb.style.marginTop = '4px'; rb.textContent = 'Отмена ≈ 30–40 % цены; фракции, которым закон нравился, теряют лояльность.'; el.appendChild(rb);
        }
        lv.appendChild(el);
      });
      U.$('#lawq', b).innerHTML = d.lawQueue.map(function (q) {
        return '<div class="box tight" style="margin-bottom:6px"><b class="small">' + q[0] + '</b><div class="tiny muted">' + q[1] + ' · ' + q[2] + ' / ' + q[3] + ' мес.</div>' + U.bar(q[2] / q[3] * 100, '', '') + '<div class="tiny" style="margin-top:3px">Поддержка: <b class="' + (q[4] >= 50 ? 'pos' : 'neg') + '">' + q[4] + ' %</b></div></div>';
      }).join('') || '<div class="muted small">Пусто</div>';
      U.$('#decrees', b).innerHTML = d.decrees.map(function (x) {
        return '<div class="box tight" style="margin-bottom:6px' + (x[3] === 'locked' ? ';opacity:.5' : '') + '"><div class="flex"><b class="small grow">' + x[0] + '</b>' + (x[3] === 'active' ? '<span class="badge ok">активен</span>' : '') + '</div><div class="tiny muted">' + x[1] + '</div><div class="tiny gold">' + x[2] + '</div>' +
          (x[3] === '' ? '<button class="btn sm" style="margin-top:4px" data-tt="' + U.esc(x[0]) + '|Цена:' + U.esc(x[2]) + '|Декрет: разовая/временная программа с перезарядкой">Запустить</button>' : '') + '</div>';
      }).join('');
    }
  };

  // ---------- Технологии ----------
  var ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  var ERAS = ['', 'Раннее Средневековье', 'Высокое Средневековье', 'Позднее Средневековье', 'Раннее Новое время', 'Индустриальная эпоха', 'Эпоха мировых войн', 'Холодная война', 'Информационная эпоха', 'Автоматизация'];
  var BR = { mil: ['Военная', 'Сухопутные силы · Авиация и ПВО · Флот и дальний удар'], eco: ['Экономическая', 'Добыча и с/х · Промышленность и энергетика · Торговля и финансы'], inf: ['Инфраструктурная', 'Транспорт · Склады и логистика · Энергетика и связь'], soc: ['Социальная / законодательная', 'Образование и наука · Здравоохранение · Государство и право'] };
  var CONDS = ['', '—', 'грамотность ≥ 5 %', 'грамотность ≥ 10 %', 'грамотность ≥ 18 %, университет', 'грамотность ≥ 30 %, академия', 'грамотность ≥ 45 %, электростанции в 3 городах', 'грамотность ≥ 60 %, электроника', 'грамотность ≥ 75 %, сеть связи', 'грамотность ≥ 85 %, индустрия электроники'];

  function techStatus(t) {
    var d = D();
    if (d.techResearch.some(function (r) { return r[0] === t[0]; })) return 'research';
    if (d.techLocked.indexOf(t[0]) >= 0) return 'locked';
    if (t[2] <= 7 || d.techDone.indexOf(t[0]) >= 0) return 'done';
    var all = [].concat(d.tech.mil, d.tech.eco, d.tech.inf, d.tech.soc);
    var req = t[3] ? all.filter(function (x) { return x[0] === t[3]; })[0] : null;
    if (req && techStatus(req) !== 'done') return 'locked';
    return 'avail';
  }
  DOW.techStatus = techStatus;

  DOW.panels.tech = {
    title: 'Технологии', w: 1120,
    render: function (b, branch) {
      var d = D();
      var all = [].concat(d.tech.mil, d.tech.eco, d.tech.inf, d.tech.soc);
      var slots = d.techResearch.map(function (r) {
        var t = all.filter(function (x) { return x[0] === r[0]; })[0];
        return '<div class="box tight grow"><div class="flex"><b class="grow small">' + t[1] + '</b><span class="badge gold">' + r[1] + ' %</span></div><div class="tiny muted">Tier ' + ROMAN[t[2]] + ' · ' + t[4] + ' RP · ≈ ' + Math.ceil(t[4] * (100 - r[2]) / 100 / (d.s.rp * r[1] / 100)) + ' мес.</div>' + U.bar(r[2], '', r[2] + ' %') + '</div>';
      }).join('');
      b.innerHTML = '<div class="flex" style="margin-bottom:10px">' + U.stat('RP / мес.', d.s.rp, 'финансирование 90 %', 'rp') + slots + '<div class="box tight" style="width:150px"><div class="tiny muted">Слоты</div><b>3 / 5</b><div class="tiny muted">Приоритеты 50 / 30 / 20</div></div></div><div id="ttabs"></div>';
      U.tabs(U.$('#ttabs', b), Object.keys(BR).map(function (k) { return [k, BR[k][0]]; }), branch || 'mil', function (k, box) {
        var cols = '';
        for (var tier = 1; tier <= 9; tier++) {
          var list = d.tech[k].filter(function (t) { return t[2] === tier; });
          cols += '<div class="tech-col"><div class="tier" data-tt="Tier ' + ROMAN[tier] + ': ' + ERAS[tier] + '|Условия:' + CONDS[tier] + '|">TIER ' + ROMAN[tier] + '<div class="tiny" style="font-family:var(--font);letter-spacing:0">' + ERAS[tier] + '</div></div>' +
            list.map(function (t) {
              var st = techStatus(t);
              var tip = U.tt(t[1], [['ID', t[0]], ['Цена', t[4] + ' RP'], ['Требуется', t[3] || '—'], ['Открывает', t[5]], ['Статус', { done: 'изучено', avail: 'доступно', research: 'исследуется', locked: 'закрыто' }[st]]], t[6] ? 'Ключевая: без неё нет следующего Tier' : 'Опциональная (специализация)');
              return '<div class="tech ' + st + (t[6] ? ' key' : '') + '" data-id="' + t[0] + '"' + tip + '><div class="tn">' + t[1] + '</div><div class="tr">' + t[4] + ' RP · ' + t[5] + '</div></div>';
            }).join('') + '</div>';
        }
        box.innerHTML = '<div class="small muted" style="margin-bottom:8px">Направления: ' + BR[k][1] + '. <span class="badge ok">изучено</span> <span class="badge gold">исследуется</span> <span class="badge">доступно</span> <span class="badge" style="opacity:.5">закрыто</span></div><div class="tech-tree">' + cols + '</div>';
        var tree = U.$('.tech-tree', box); setTimeout(function () { tree.scrollLeft = tree.scrollWidth; }, 0);
        U.$$('.tech.avail', box).forEach(function (el) {
          el.onclick = function () {
            var t = all.filter(function (x) { return x[0] === el.getAttribute('data-id'); })[0];
            U.confirm('Начать исследование', '<b>' + t[1] + '</b> (' + t[4] + ' RP).<br>Все слоты заняты — заменить слот с приоритетом 20 % («Информационная безопасность»)? Прогресс сохраняется.', 'Заменить', function () {
              d.techResearch[2] = [t[0], 20, 0]; DOW.open('tech', k); U.toast('Исследование начато', t[1], 'good');
            });
          };
        });
      });
    }
  };
})();
