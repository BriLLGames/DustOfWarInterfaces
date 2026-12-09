/* ==========================================================================
   Окно страны (PlayerCountryUI) и панель проблем (раздел 10)
   ========================================================================== */
(function () {
  var U = DOW.ui;
  function D() { return DOW.data; }

  // Матрица совместимости тип × идеология (раздел 2.3)
  var COMPAT_COLS = ['Консерв.', 'Либерал.', 'Соц-дем', 'Коммун.', 'Национ.', 'Фундам.', 'Милит.', 'Технокр.', 'Популизм'];
  var COMPAT = [
    ['Абс. монархия', '✓✗✗✗✓✓~~~'], ['Конст. монархия', '✓✓✓✗~~✗✓~'], ['През. республика', '✓✓✓~✓~~✓✓'], ['Парл. республика', '✓✓✓~~✗✗✓✓'],
    ['Однопартийное', '~✗~✓✓~✓✓~'], ['Хунта', '~✗✗~✓~✓✓~'], ['Личная диктатура', '~✗✗✓✓~✓~✓'], ['Теократия', '✓✗✗✗~✓~✗~'], ['Олигархия', '✓✓✗✗~✗~✓✗'], ['Переходное', '✓✓✓~~~~✓✓']
  ];

  function header() {
    var d = D(), c = d.countries[d.player], g = d.govs[c.gov], r = d.ruler;
    return '<div class="flex top" style="margin-bottom:12px">' +
      U.flag(d.player, 'lg') +
      '<div class="grow"><h2 style="margin:0">' + c.name + '</h2>' +
      '<div class="muted small">' + g[0] + ' · ' + d.ideos[c.ideo].n + ' · <span class="badge gold">Tier ' + c.tier + '</span></div>' +
      '<div class="small" style="margin-top:4px">Столица: <b>Киев</b> · Культура: ' + c.culture + ' · Религия: ' + c.religion + '</div></div>' +
      '<div class="flex">' + U.portrait(r.name) + '<div class="small"><div class="gold" style="font-weight:700">' + r.title + '</div><div>' + r.name + '</div><div class="muted">' + r.age + ' лет · ' + r.ageCat + '</div>' +
      '<div style="margin-top:4px">Адм. ' + U.skill(r.skills.adm) + '</div><div>Дипл. ' + U.skill(r.skills.dip) + '</div><div>Воен. ' + U.skill(r.skills.mil) + '</div></div></div></div>';
  }

  function overview(box) {
    var s = D().s;
    box.innerHTML =
      '<div class="grid4">' +
      U.stat('Население', '37,9 млн', '−0,9 % / год', 'pop') +
      U.stat('Стабильность', s.stability, 'порог беспорядков 40', 'stability', s.stability < 50 ? 'warn' : '') +
      U.stat('Легитимность', s.legitimacy, 'режима', 'legitimacy') +
      U.stat('Счастье', s.happiness, 'взвеш. по стратам', 'happiness') +
      U.stat('Коррупция', s.corruption, 'налоги ×0,83', 'corruption', 'warn') +
      U.stat('Грамотность', s.literacy + ' %', 'наука, эффективность') +
      U.stat('Уровень жизни', s.living, 'еда, товары, медицина, жильё') +
      U.stat('Безработица', U.fmt(s.unemployment, 1) + ' %', 'трудоспособных 20,8 млн') +
      U.stat('Усталость от войны', s.warWeariness, 'недовольство войной', 'weariness', 'neg') +
      U.stat('Исследования', s.rp + ' RP', 'в месяц', 'rp') +
      U.stat('Инфляция', U.fmt(s.inflation, 1) + ' %', 'в год', 'inflation', 'warn') +
      U.stat('Курс валюты', U.fmt(s.fx, 2), 'рейтинг ' + s.rating, 'fx') +
      '</div><h4>Счастье и ожидания по стратам</h4>' +
      D().strata.map(function (st) {
        return '<div class="flex" style="margin:6px 0"><div style="width:130px">' + st.n + ' <span class="muted small">' + st.share + ' %</span></div><div class="grow">' + U.bar(st.happy, st.happy < 45 ? 'red' : 'green', 'счастье ' + st.happy + ' · ожидания ' + st.exp) + '</div></div>';
      }).join('') +
      '<p class="tiny muted">счастье группы = 50 + (удовлетворение − ожидания) × K + законы/события/религия. Ожидания растут к текущему уровню на 1–2 п. в год и падают в 2–3 раза быстрее при кризисе.</p>';
  }

  function government(box) {
    var d = D(), c = d.countries[d.player], g = d.govs[c.gov], ide = d.ideos[c.ideo], r = d.ruler;
    var compat = COMPAT.map(function (row) {
      var cur = row[0] === 'През. республика';
      return '<tr' + (cur ? ' class="sel"' : '') + '><td>' + row[0] + '</td>' + row[1].split('').map(function (ch, i) {
        var col = ch === '✓' ? 'pos' : (ch === '✗' ? 'neg' : 'warn');
        return '<td class="center ' + col + '" style="' + (cur && i === 1 ? 'outline:2px solid var(--gold);' : '') + '">' + ch + '</td>';
      }).join('') + '</tr>';
    }).join('');
    box.innerHTML =
      '<div class="grid2">' +
      '<div class="box"><h3>Тип правительства</h3><div class="flex" style="justify-content:space-between"><b style="font-size:16px">' + g[0] + '</b><span class="badge">' + g[1] + '</span></div>' +
      U.kv('Армия (стоимость)', '×' + U.fmt(g[2], 2)) + U.kv('Рост экономики', '×' + U.fmt(g[3], 2)) + U.kv('Поддержка войны (база)', g[4]) +
      U.kv('Стабильность (база)', g[5]) + U.kv('Коррупция (база)', g[6]) + U.kv('Терпимость к налогам', '×' + U.fmt(g[7], 2)) +
      U.kv('Преемственность', 'выборы раз в 4–6 лет') + U.kv('Параллельных законов', '2') + U.kv('Макс. мобилизация', 'тотальная (по закону)') +
      '<div class="btn-row" style="margin-top:8px"><button class="btn sm" data-open="laws:state">Конституционная реформа…</button></div></div>' +
      '<div class="box"><h3>Идеология</h3><div class="flex" style="justify-content:space-between"><b style="font-size:16px">' + ide.n + '</b><span class="badge ok">✓ совместима</span></div>' +
      U.kv('Приоритетные группы', ide.groups) + '<div class="small" style="margin:6px 0">' + ide.eff + '</div>' +
      '<div class="small muted">Сила приверженности</div>' + U.bar(d.s.ideoStrength, 'blue', d.s.ideoStrength + ' / 100') +
      '<div class="small" style="margin-top:8px"><span class="muted">Дрейф:</span> оппозиция (национализм) растёт +0,4 / мес. — возможна смена курса на выборах.</div>' +
      '<div class="small"><span class="muted">Любимые законы:</span> <span class="tag plus">Свободный рынок</span><span class="tag plus">Свобода слова</span><span class="tag plus">Открытая миграция</span></div>' +
      '<div class="small"><span class="muted">Конфликтные:</span> <span class="tag minus">Цензура</span><span class="tag minus">Трудовая повинность</span><span class="tag minus">Плановая экономика</span></div></div></div>' +
      '<div class="box" style="margin-top:12px"><h3>Правитель</h3><div class="flex top">' + U.portrait(r.name) +
      '<div class="grow"><div class="grid2"><div>' + U.kv('Титул', r.title + ' ' + c.gen) + U.kv('Имя', r.name) + U.kv('Возраст / пол', r.age + ' / ' + r.gender) + U.kv('Срок', r.term) + U.kv('Сроков', r.terms) + '</div><div>' +
      U.kv('Администрирование', U.skill(r.skills.adm)) + U.kv('Дипломатия', U.skill(r.skills.dip)) + U.kv('Военное дело', U.skill(r.skills.mil)) +
      U.kv('Популярность', r.popularity) + U.kv('Риск смерти / год', '1,1 %') + '</div></div>' +
      '<div style="margin-top:6px">' + r.traits.map(function (t) { return '<span class="tag plus"' + U.tt(t, [['Модификатор', t === 'Реформатор' ? 'цена законов −10 %' : 'популярность +10']]) + '>' + t + '</span>'; }).join('') + '</div>' +
      '<div class="small muted" style="margin-top:6px">' + r.succession + '. Во время войны выборы не проводятся; задержка > 2 лет — постепенный штраф легитимности.</div></div></div></div>' +
      '<h4>Совместимость тип × идеология</h4><div class="tbl-wrap" style="max-height:none"><table class="tbl"><thead><tr><th></th>' + COMPAT_COLS.map(function (h) { return '<th class="center">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + compat + '</tbody></table></div>' +
      '<p class="tiny muted">✓ — норма, ~ — штраф 5–10 легитимности, ✗ — только как следствие революции (штраф 20 и рост риска переворота).</p>';
  }

  function factions(box) {
    var f = D().factions, support = 0;
    f.forEach(function (x) { support += x.infl * x.appr / 100; });
    box.innerHTML =
      '<div class="flex" style="margin-bottom:10px"><div class="grow">' + U.stat('Поддержка режима', U.signed(Math.round(support)), 'Σ влияние × одобрение', null, support > 0 ? 'pos' : 'neg') + '</div><div class="grow">' + U.stat('Право вето', 'нет', 'в президентской республике') + '</div><div class="grow">' + U.stat('Риск переворота', '3 %', 'армия довольна (+41)') + '</div></div>' +
      '<table class="tbl"><thead><tr><th>Фракция</th><th style="width:130px">Влияние</th><th style="width:170px">Одобрение (−100…+100)</th><th>Любит / не любит</th></tr></thead><tbody>' +
      f.map(function (x) {
        return '<tr><td><b>' + x.n + '</b></td><td>' + U.bar(x.infl * 2.5, 'blue', x.infl + ' %') + '</td><td><div class="flex">' + U.zbar(x.appr) + '<b class="' + U.cls(x.appr) + '" style="width:34px;text-align:right">' + U.signed(x.appr) + '</b></div></td><td class="small"><span class="pos">' + x.likes + '</span><br><span class="neg">' + x.hates + '</span></td></tr>';
      }).join('') + '</tbody></table>' +
      '<h4>Последствия недовольства</h4><div class="grid2 small">' +
      '<div class="box tight">Одобрение влиятельной фракции &lt; −40 → рост оппозиции, штраф легитимности</div><div class="box tight">Армия &lt; −50 в военной стране → <b class="neg">переворот</b></div>' +
      '<div class="box tight">Рабочие &lt; −60 → забастовки и восстания</div><div class="box tight">Духовенство &lt; −50 → религиозные беспорядки</div>' +
      '<div class="box tight" style="border-color:var(--orange)">Национальные &lt; −50 → сепаратизм <span class="badge warn">сейчас −47</span></div><div class="box tight">Элита &lt; −50 → бегство капитала, саботаж</div></div>';
  }

  function population(box) {
    var d = D();
    box.innerHTML =
      '<div class="grid2"><div><h4 style="margin-top:0">Страты</h4><table class="tbl"><thead><tr><th>Группа</th><th class="num">Доля</th><th class="num">Счастье</th><th class="num">Ожид.</th><th class="num">Безраб.</th></tr></thead><tbody>' +
      d.strata.map(function (s, i) { return '<tr class="strata-row" data-i="' + i + '" style="cursor:pointer"><td>' + s.n + '</td><td class="num">' + s.share + ' %</td><td class="num">' + s.happy + '</td><td class="num">' + s.exp + '</td><td class="num">' + U.fmt(s.unemp, 1) + ' %</td></tr>'; }).join('') +
      '</tbody></table><div id="needs" style="margin-top:10px"></div></div>' +
      '<div><h4 style="margin-top:0">Этнический состав (страна происхождения)</h4><table class="tbl"><thead><tr><th>Группа</th><th class="num">Доля</th><th>Религия</th><th class="num">Лояльн.</th><th class="num">Ассим.</th></tr></thead><tbody>' +
      d.ethnic.map(function (e) { return '<tr><td>' + e[0] + '</td><td class="num">' + U.fmt(e[1], 1) + ' %</td><td>' + e[2] + '</td><td class="num">' + e[3] + '</td><td class="num">' + e[4] + ' %</td></tr>'; }).join('') +
      '</tbody></table><h4>Религии</h4><table class="tbl"><tbody>' +
      d.religions.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="num">' + U.fmt(r[1], 1) + ' %</td><td><span class="badge">' + r[2] + '</span></td></tr>'; }).join('') +
      '</tbody></table><h4>Миграция</h4>' + U.kv('Эмиграция / мес.', '<span class="neg">−21 000</span>') + U.kv('Иммиграция / мес.', '<span class="pos">+3 000</span>') + U.kv('Беженцы за рубежом', '6,3 млн') + U.kv('Внутренние переселенцы', '3,7 млн') + '</div></div>';
    function needs(i) {
      var s = d.strata[i];
      U.$('#needs', box).innerHTML = '<div class="box tight"><b>Потребности: ' + s.n + '</b>' + s.needs.map(function (n) {
        return '<div class="flex small" style="margin-top:3px"><span style="width:130px">' + n[0] + ' <span class="dim">×' + U.fmt(n[1], 2) + '</span></span><div class="grow">' + U.bar(n[2], n[2] < 50 ? 'red' : (n[2] < 75 ? 'orange' : 'green')) + '</div><span style="width:34px" class="right">' + n[2] + '%</span></div>';
      }).join('') + '</div>';
    }
    U.$$('.strata-row', box).forEach(function (tr) { tr.onclick = function () { needs(+tr.getAttribute('data-i')); }; });
    needs(0);
  }

  function status(box) {
    box.innerHTML = D().dipStatus.map(function (cat) {
      return '<div class="box tight" style="margin-bottom:6px"><div class="flex"><b class="grow">' + cat[0] + ': ' + cat[1].length + '</b></div>' +
        (cat[1].length ? '<div class="flex wrap" style="margin-top:4px">' + cat[1].map(function (id) { return '<span class="country-row" data-open="diplomacy:' + id + '">' + U.flag(id) + U.cname(id) + '</span>'; }).join('') + '</div>' : '<div class="muted small">Нет</div>') + '</div>';
    }).join('');
  }

  DOW.panels.country = {
    title: 'Страна', w: 820,
    render: function (b, tab) {
      b.innerHTML = header();
      var wrap = document.createElement('div'); b.appendChild(wrap);
      U.tabs(wrap, [['overview', 'Обзор'], ['gov', 'Правительство'], ['factions', 'Фракции'], ['pop', 'Население'], ['status', 'Дипл. статус']], tab || 'overview', function (k, box) {
        ({ overview: overview, gov: government, factions: factions, pop: population, status: status })[k](box);
      });
    }
  };

  // ---------- Панель проблем (полная) ----------
  var SEV = { crit: ['Критично', 'crit'], warn: ['Предупреждение', 'warn'], info: ['Информация', 'info'] };
  DOW.panels.problems = {
    title: 'Проблемы страны', w: 620,
    render: function (b) {
      var h = '<p class="small muted" style="margin-top:0">Проблемы генерируются автоматически при пересечении порогов. Клик — переход к причине (окно города / экономики / законов).</p>';
      ['crit', 'warn', 'info'].forEach(function (sv) {
        var list = D().problems.filter(function (p) { return p[0] === sv; });
        h += '<h4>' + SEV[sv][0] + ' <span class="badge ' + SEV[sv][1] + '">' + list.length + '</span></h4>';
        h += list.map(function (p) {
          return '<div class="prob box tight" style="margin-bottom:6px" data-open="' + (p[3] === 'city' ? 'city:kharkiv' : p[3]) + '"><span class="sv ' + sv + '"></span><div class="grow"><b>' + p[1] + '</b><div class="muted">' + p[2] + '</div><div class="small gold">→ ' + p[4] + '</div></div></div>';
        }).join('');
      });
      b.innerHTML = h;
    }
  };
})();
