/* ==========================================================================
   Экономика (EconomyPanelUI) и Ресурсы/Торговля (разделы 7, 15)
   ========================================================================== */
(function () {
  var U = DOW.ui;
  function D() { return DOW.data; }

  function listBars(items, max, cls) {
    return items.map(function (r) {
      return '<div class="flex small" style="margin:4px 0"><span class="grow">' + r[0] + '</span><div style="width:140px">' + U.bar(r[1] / max * 100, cls) + '</div><b style="width:56px" class="right">' + U.fmt(r[1]) + '</b></div>';
    }).join('');
  }

  function budget(box) {
    var b = D().budget, s = D().s;
    var inc = b.inc.reduce(function (a, r) { return a + r[1]; }, 0), exp = b.exp.reduce(function (a, r) { return a + r[1]; }, 0);
    box.innerHTML =
      '<div class="grid3">' + U.stat('Доходы / мес.', U.fmt(inc) + ' млн', '', null, 'pos') + U.stat('Расходы / мес.', U.fmt(exp) + ' млн', '', null, 'neg') + U.stat('Баланс', U.signed(inc - exp) + ' млн', 'резерв → облигации → эмиссия', 'money', inc - exp < 0 ? 'neg' : 'pos') + '</div>' +
      '<div class="grid2" style="margin-top:12px"><div class="box"><h3>Доходы</h3>' + listBars(b.inc, 420, 'green') + '</div><div class="box"><h3>Расходы</h3>' + listBars(b.exp, 420, 'red') + '</div></div>' +
      '<div class="box" style="margin-top:12px"><h3>Налоги</h3><div class="grid2"><div>' +
      '<div class="field"><span>Ставка налога: <b id="taxv">' + s.taxRate + ' %</b> <span class="dim">(закон: 10–35 %)</span></span><input id="tax" type="range" min="10" max="35" value="' + s.taxRate + '"></div>' +
      '<div id="taxfx" class="small"></div></div><div>' +
      U.kv('Налоговая база', '3 720 млн', '') + U.kv('Эффективность сбора', '×0,83', 'corruption') + U.kv('— коррупция 34', '×(1 − 34/200)') + U.kv('— администрация, грамотность', '+4 %') + U.kv('Терпимость к налогам (режим)', '×1,15') +
      '<div class="small muted" style="margin-top:6px">Источники: подоходный (по стратам), производственный, таможенный, рентный.</div></div></div></div>';
    var inp = U.$('#tax', box);
    function upd() {
      var v = +inp.value, inc2 = Math.round(412 * v / s.taxRate), hap = ((s.taxRate - v) * 0.6 * 1.15);
      U.$('#taxv', box).textContent = v + ' %';
      U.$('#taxfx', box).innerHTML = U.kv('Подоходный налог', U.fmt(inc2) + ' млн <span class="' + U.cls(inc2 - 412) + '">(' + U.signed(inc2 - 412) + ')</span>') +
        U.kv('Счастье (все страты)', '<span class="' + U.cls(hap) + '">' + U.signed(hap, 1) + '</span>') + U.kv('Скрытая экономика', (8 + Math.max(0, v - 20) * 0.6).toFixed(1).replace('.', ',') + ' %');
    }
    inp.oninput = upd; upd();
  }

  function science(box) {
    var s = D().s;
    box.innerHTML =
      '<div class="box"><h3>Финансирование науки</h3><div class="field"><span>Уровень: <b id="scv"></b> <span class="dim">(0–150 %; выше 100 % — убывающая отдача)</span></span><input id="sc" type="range" min="0" max="150" value="' + s.science + '"></div><div id="scfx"></div></div>' +
      '<div class="grid2" style="margin-top:12px"><div class="box"><h3>Источники RP</h3>' + U.kv('Научные здания (НИИ, университеты)', '121') + U.kv('Фоновая наука (грамотность²)', '75') + U.kv('Закон: государственные НИИ', '+10 %') + U.kv('Коррупция', '×0,90') + U.kv('Идеология: либерализм', '×1,1') + '</div>' +
      '<div class="box"><h3>Слоты исследований</h3>' + U.kv('Активно', '3 из 3') + U.kv('Формула', '1 + уровни научных зданий / 6') + U.kv('Максимум', '5') + U.kv('Приоритеты', '50 / 30 / 20') + '<button class="btn sm" style="margin-top:8px" data-open="tech">Открыть технологии</button></div></div>';
    var inp = U.$('#sc', box);
    function upd() {
      var v = +inp.value, f = v <= 100 ? v / 100 : 1 + Math.sqrt((v - 100) / 100) * 0.35, rp = Math.round(196 * f * 0.9 * 1.05), cost = Math.round(53 * v / 100 * (v > 100 ? 1 + (v - 100) / 80 : 1));
      U.$('#scv', box).textContent = v + ' %';
      U.$('#scfx', box).innerHTML = '<div class="grid3">' + U.stat('RP / мес.', rp, 'было 186') + U.stat('Расходы / мес.', cost + ' млн', 'было 48 млн') + U.stat('Цена 1 RP', U.fmt(cost / Math.max(rp, 1), 2) + ' млн', '') + '</div>';
    }
    inp.oninput = upd; upd();
  }

  function debt(box) {
    var s = D().s;
    box.innerHTML =
      '<div class="grid4">' + U.stat('Госдолг', U.fmt(s.debt) + ' млн', s.debtGdp + ' % ВВП', null, 'warn') + U.stat('Проценты / мес.', '61 млн', '7,4 % доходов') + U.stat('Инфляция', U.fmt(s.inflation, 1) + ' %', 'в год', 'inflation', 'warn') + U.stat('Курс (fx)', U.fmt(s.fx, 2), 'рейтинг ' + s.rating, 'fx') + '</div>' +
      '<h4>Облигации и займы</h4><table class="tbl"><thead><tr><th>Выпуск</th><th class="num">Сумма, млн</th><th class="num">Ставка</th><th class="num">Погашение</th><th></th></tr></thead><tbody>' +
      D().bonds.map(function (b) { return '<tr><td>' + b[0] + '</td><td class="num">' + U.fmt(b[1]) + '</td><td class="num">' + U.fmt(b[2], 1) + ' %</td><td class="num">' + b[3] + '</td><td class="right"><button class="btn sm ghost">Погасить</button></td></tr>'; }).join('') +
      '</tbody></table>' +
      '<div class="grid2" style="margin-top:12px"><div class="box"><h3>Выпустить облигации</h3>' +
      '<div class="field"><span>Сумма: <b id="bv">2 000 млн</b></span><input id="bamt" type="range" min="500" max="10000" step="500" value="2000"></div>' +
      '<div class="field"><span>Срок</span><select id="bterm"><option value="1">1 год</option><option value="5" selected>5 лет</option><option value="10">10 лет</option></select></div>' +
      '<div id="bres" class="small"></div><button class="btn primary sm" id="bissue" style="margin-top:8px">Выпустить</button></div>' +
      '<div class="box"><h3>Денежная политика</h3>' + U.kv('Закон о ЦБ', 'Независимый центробанк') + U.kv('Эмиссия', 'ограничена') +
      '<div class="btn-row" style="margin-top:8px"><button class="btn sm" data-tt="Валютная интервенция|Стоимость:≈ 2 % годового бюджета;Эффект:fx +0,05…0,10 на 3 мес.|Повтор ограничен">Валютная интервенция</button><button class="btn sm" data-tt="Контроль капитала|fx:падение ограничено;Торговля:−10 %;Иностранные инвестиции:−|">Контроль капитала</button></div>' +
      '<h4>Дефолт</h4><p class="small muted" style="margin:0">Доступно при процентах &gt; 40 % доходов: реструктуризация · дефолт · эмиссия. Сейчас: 7,4 %.</p>' +
      '<div class="btn-row" style="margin-top:6px"><button class="btn sm" disabled>Реструктуризация</button><button class="btn sm danger" disabled>Дефолт</button></div></div></div>';
    function upd() {
      var a = +U.$('#bamt', box).value, t = +U.$('#bterm', box).value, rate = 6.0 + (s.debtGdp - 60) * 0.05 + 2.5 + (s.inflation - 3) * 0.2 + (t === 1 ? 1.2 : (t === 10 ? -0.4 : 0));
      U.$('#bv', box).textContent = U.fmt(a) + ' млн';
      U.$('#bres', box).innerHTML = U.kv('Ставка', U.fmt(rate, 1) + ' %') + U.kv('Платёж / мес.', U.fmt(a * rate / 100 / 12, 1) + ' млн') + U.kv('Премия риска', 'долг/ВВП, война, инфляция') + U.kv('Долг/ВВП после', U.fmt(s.debtGdp + a / 528, 1) + ' %');
    }
    U.$('#bamt', box).oninput = upd; U.$('#bterm', box).onchange = upd; upd();
    U.$('#bissue', box).onclick = function () { U.toast('Облигации размещены', U.$('#bv', box).textContent + ' поступят в казну 1-го числа.', 'good'); };
  }

  function priorities(box) {
    var list = D().supplyPriority.slice();
    function draw() {
      box.innerHTML = '<p class="small muted" style="margin-top:0">Порядок снабжения при нехватке ресурсов (у ИИ — по умолчанию; при плановой экономике задаётся государством).</p>' +
        list.map(function (p, i) { return '<div class="flex box tight" style="margin-bottom:6px"><b class="gold" style="width:22px">' + (i + 1) + '</b><span class="grow">' + p + '</span><button class="btn sm" data-up="' + i + '"' + (i === 0 ? ' disabled' : '') + '>▲</button><button class="btn sm" data-dn="' + i + '"' + (i === list.length - 1 ? ' disabled' : '') + '>▼</button></div>'; }).join('') +
        '<h4>Обеспеченность</h4><table class="tbl"><thead><tr><th>Уровень</th><th>Состояние</th><th>Последствия</th></tr></thead><tbody>' +
        '<tr><td>≥ 100 %</td><td><span class="badge ok">норма</span></td><td>—</td></tr><tr><td>80–100 %</td><td><span class="badge info">лёгкий дефицит</span></td><td>счастье −, цены растут</td></tr>' +
        '<tr><td>50–80 %</td><td><span class="badge warn">серьёзный дефицит</span></td><td>эффективность построек −, смертность (еда), стабильность −</td></tr><tr><td>&lt; 50 %</td><td><span class="badge crit">кризис</span></td><td>голод, миграция, восстания, дезертирство</td></tr></tbody></table>';
      U.$$('[data-up]', box).forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-up'); var t = list[i - 1]; list[i - 1] = list[i]; list[i] = t; draw(); }; });
      U.$$('[data-dn]', box).forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-dn'); var t = list[i + 1]; list[i + 1] = list[i]; list[i] = t; draw(); }; });
    }
    draw();
  }

  DOW.panels.economy = {
    title: 'Экономика', w: 860,
    render: function (b, tab) {
      U.tabs(b, [['budget', 'Бюджет и налоги'], ['science', 'Наука'], ['debt', 'Долг, инфляция, курс'], ['prio', 'Приоритеты снабжения']], tab || 'budget', function (k, box) {
        ({ budget: budget, science: science, debt: debt, prio: priorities })[k](box);
      });
    }
  };

  // ---------- Ресурсы и торговля ----------
  function stock(box) {
    var filter = 'all', sortK = 5, dir = -1;
    function draw() {
      var rows = D().resources.filter(function (r) {
        if (filter === 'def') return r[5] - r[6] < 0;
        if (filter === 'nat') return r[1] === 'природ.';
        if (filter === 'prod') return r[1] === 'произв.';
        return true;
      }).map(function (r) { return r.concat([r[5] - r[6], r[6] > r[5] ? r[4] / (r[6] - r[5]) : 99]); });
      rows.sort(function (a, b) { var x = a[sortK], y = b[sortK]; return (typeof x === 'string' ? x.localeCompare(y) : x - y) * dir; });
      box.innerHTML = '<div class="flex" style="margin-bottom:8px"><div class="btn-row grow">' +
        [['all', 'Все (32)'], ['def', 'Дефицит'], ['nat', 'Природные'], ['prod', 'Производимые']].map(function (f) { return '<button class="btn sm' + (filter === f[0] ? ' active' : '') + '" data-f="' + f[0] + '">' + f[1] + '</button>'; }).join('') +
        '</div><span class="small muted">Национальный склад страны · цены мирового рынка</span></div>' +
        '<div class="tbl-wrap" style="max-height:440px"><table class="tbl"><thead><tr>' +
        [['Ресурс', 0], ['Класс', 1], ['Запас', 4], ['Произв./мес.', 5], ['Потр./мес.', 6], ['Баланс', 7], ['Запас, мес.', 8], ['Цена', 2], ['Торг.', 3]].map(function (h) { return '<th class="' + (h[1] >= 2 && h[1] !== 3 ? 'num' : '') + '" data-s="' + h[1] + '" style="cursor:pointer">' + h[0] + (sortK === h[1] ? (dir < 0 ? ' ▼' : ' ▲') : '') + '</th>'; }).join('') +
        '</tr></thead><tbody>' + rows.map(function (r) {
          var m = r[8] >= 99 ? '∞' : U.fmt(r[8], 1);
          return '<tr><td><b>' + r[0] + '</b></td><td class="muted">' + r[1] + '</td><td class="num">' + U.fmt(r[4]) + '</td><td class="num">' + U.fmt(r[5]) + '</td><td class="num">' + U.fmt(r[6]) + '</td><td class="num ' + U.cls(r[7]) + '">' + U.signed(r[7]) + '</td><td class="num ' + (r[8] < 3 ? 'neg' : '') + '">' + m + '</td><td class="num">' + U.fmt(r[2]) + '</td><td class="center">' + (r[3] ? '✓' : '<span class="neg">✗</span>') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
      U.$$('[data-f]', box).forEach(function (b) { b.onclick = function () { filter = b.getAttribute('data-f'); draw(); }; });
      U.$$('[data-s]', box).forEach(function (th) { th.onclick = function () { var k = +th.getAttribute('data-s'); if (k === sortK) dir = -dir; else { sortK = k; dir = -1; } draw(); }; });
    }
    draw();
  }

  function trade(box) {
    var d = D();
    var opts = d.resources.filter(function (r) { return r[3]; }).map(function (r) { return '<option>' + r[0] + '</option>'; }).join('');
    var partners = Object.keys(d.countries).filter(function (k) { return k !== d.player && !d.countries[k].war; }).map(function (k) { return '<option value="' + k + '">' + d.countries[k].name + '</option>'; }).join('');
    box.innerHTML =
      '<div class="grid4">' + U.stat('Контракты', d.contracts.length + ' / 12', 'лимит: технологии, порты') + U.stat('Экспорт / мес.', '41 млн', '', null, 'pos') + U.stat('Импорт / мес.', '23 млн', '', null, 'neg') + U.stat('Торговый баланс', '+18 млн', 'импортозависимость 31 %') + '</div>' +
      '<h4>Активные контракты</h4><table class="tbl"><thead><tr><th>Ресурс</th><th>Тип</th><th>Партнёр</th><th class="num">Объём/мес.</th><th class="num">Цена</th><th class="num">Осталось</th><th>Маршрут</th><th></th></tr></thead><tbody>' +
      d.contracts.map(function (c) {
        return '<tr><td><b>' + c[0] + '</b></td><td><span class="badge ' + (c[1] === 'импорт' ? 'info' : 'ok') + '">' + c[1] + '</span></td><td>' + U.flag(c[2]) + ' ' + U.cname(c[2]) + '</td><td class="num">' + U.fmt(c[3]) + '</td><td class="num">' + U.fmt(c[4], 1) + '</td><td class="num">' + c[5] + ' мес.</td><td class="small">' + (c[2] === 'egy' || c[2] === 'esp' ? 'море (Одесса)' : 'ЖД / граница') + '</td><td><button class="btn sm ghost">Расторгнуть</button></td></tr>';
      }).join('') + '</tbody></table>' +
      '<div class="box" style="margin-top:12px"><h3>Новый торговый контракт</h3><div class="grid3">' +
      '<label class="field"><span>Ресурс</span><select id="tr-res">' + opts + '</select></label>' +
      '<label class="field"><span>Тип</span><select id="tr-dir"><option>Импорт</option><option>Экспорт</option></select></label>' +
      '<label class="field"><span>Партнёр</span><select id="tr-p">' + partners + '</select></label>' +
      '<label class="field"><span>Объём / мес.</span><input id="tr-v" type="number" value="200"></label>' +
      '<label class="field"><span>Цена (рынок ± договор)</span><input id="tr-pr" type="number" value="30"></label>' +
      '<label class="field"><span>Срок</span><select><option>6 мес.</option><option selected>12 мес.</option><option>24 мес.</option></select></label></div>' +
      '<div class="small muted">Ограничения: дипломатия (санкции/эмбарго/война), логистика (порт, ЖД до границы, пропускная способность), лимит контрактов, пошлины, транзит через третьи страны.</div>' +
      '<div class="flex" style="margin-top:8px"><span class="grow small" id="tr-sum"></span><button class="btn primary" id="tr-go">Предложить</button></div></div>';
    function sum() { U.$('#tr-sum', box).innerHTML = 'Итого: <b>' + U.fmt(+U.$('#tr-v', box).value * +U.$('#tr-pr', box).value / 1000, 1) + ' млн / мес.</b> · Пропускная способность маршрута: 800 ед. · Шанс согласия: <b class="pos">72 %</b>'; }
    U.$('#tr-v', box).oninput = sum; U.$('#tr-pr', box).oninput = sum; sum();
    U.$('#tr-go', box).onclick = function () { U.toast('Предложение отправлено', U.$('#tr-res', box).value + ' → ' + U.$('#tr-p', box).selectedOptions[0].text, 'good'); };
  }

  function chains(box) {
    var ch = [['Продовольствие', 'пшеница + кукуруза + рис + скот + рыба', 'Пищевой комбинат'], ['Сталь', 'железная руда + уголь', 'Металлургический завод'], ['Боеприпасы', 'сталь + уголь', 'Завод боеприпасов'], ['Снаряжение', 'сталь + алюминий', 'Оружейный завод'],
      ['Топливо', 'нефть', 'НПЗ'], ['Товары потребления', 'скот + сахар + бумага', 'Мастерская / автоматизированный завод'], ['Бумага', 'древесина', 'Бумажная фабрика'], ['Стройматериалы', 'камень + древесина', 'Цементный завод'],
      ['Электроника', 'медь + алюминий + золото', 'Завод электроники'], ['Медикаменты', 'какао + сахар (заглушка → химия)', 'Фармацевтический завод']];
    box.innerHTML = '<table class="tbl"><thead><tr><th>Продукт</th><th>Вход</th><th>Постройка</th></tr></thead><tbody>' + ch.map(function (c) { return '<tr><td><b>' + c[0] + '</b></td><td>' + c[1] + '</td><td class="muted">' + c[2] + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<p class="small muted">Не расходуются ни одним зданием: природный газ, соль, алмазы, чай, кофе, подсолнечник, уран. Не торгуются: уран, рыба, боеприпасы, снаряжение.</p>' +
      '<p class="small">Цепочка последствий нехватки: производство падает → армия распускается → стабильность падает → голод и убыль населения → миграция → восстания → распад страны.</p>';
  }

  DOW.panels.resources = {
    title: 'Ресурсы и торговля', w: 900,
    render: function (b, tab) {
      U.tabs(b, [['stock', 'Склад (32 ресурса)'], ['trade', 'Торговля'], ['chains', 'Цепочки производства']], tab || 'stock', function (k, box) {
        ({ stock: stock, trade: trade, chains: chains })[k](box);
      });
    }
  };
})();
