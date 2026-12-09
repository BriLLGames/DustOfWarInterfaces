/* ==========================================================================
   Дипломатия (DiplomacyUI, раздел 14), запросы (DiplomacyRequestListUI),
   мирный договор, чат с правителем (CountryChatWindowController)
   ========================================================================== */
(function () {
  var U = DOW.ui;
  function D() { return DOW.data; }
  var sel = 'pol';

  DOW.tipFns = DOW.tipFns || {};
  DOW.tipFns.rel = function (el) {
    var id = el.getAttribute('data-c'), c = D().countries[id];
    if (id === 'pol') return D().tips.relation;
    var r = c.rel;
    return { t: 'Отношения: ' + c.name + ' ' + U.signed(r), rows: [['История', U.signed(Math.round(r * 0.2))], ['Идеологическая дистанция', U.signed(Math.round(r * 0.3))], ['Торговая взаимозависимость', U.signed(Math.round(r * 0.15))], ['Религия/культура', U.signed(Math.round(r * 0.15))], ['Споры/войны/договоры', U.signed(r - Math.round(r * 0.2) - Math.round(r * 0.3) - Math.round(r * 0.15) * 2)]], total: U.signed(r) };
  };

  function relCls(r) { return r >= 30 ? 'pos' : (r <= -30 ? 'neg' : 'warn'); }

  function actionDialog(a, cid) {
    var c = D().countries[cid];
    U.modal({
      title: a[0] + ' — ' + c.name, width: 480,
      render: function (b) {
        var extra = '';
        if (/Союз|Пакт/.test(a[0])) extra = '<div class="field"><span>Срок: <b id="yrs">5</b> лет</span><input type="range" min="1" max="20" value="5" id="yr"></div><div id="cst" class="small"></div>';
        if (/Помощь|Кредит/.test(a[0])) extra = '<div class="field"><span>Сумма, млн</span><input type="number" value="100"></div>';
        if (/Объявить войну/.test(a[0])) extra = '<label class="chk"><input type="checkbox" checked> Призвать союзников (callAllies)</label><p class="small neg">Цель — Россия уже в войне с нами.</p>';
        if (/Санкции|Закрыть границу|Миграционный/.test(a[0])) extra = '<div class="box tight small"><b>Состав населения цели и наши диаспоры</b>' + U.kv('Наши этнические группы в ' + c.gen, '312 тыс.') + U.kv('Их группы у нас', 'см. окно страны → Население') + U.kv('Беженцы из страны / мес.', '1 200') + U.kv('Торговля с ними / мес.', '6,1 млн') + '</div>';
        b.innerHTML = '<div class="flex">' + U.flag(cid, 'lg') + '<div><b>' + c.name + '</b><div class="small muted">Отношения: <span class="' + relCls(c.rel) + '">' + U.signed(c.rel) + '</span></div></div></div><p>' + a[3] + '</p>' +
          U.kv('Стоимость', a[1] + ' ДО') + U.kv('Доступно ДО', D().s.dip) + U.kv('Шанс согласия ИИ', c.rel > 40 ? '<span class="pos">высокий</span>' : '<span class="warn">низкий</span>') + extra +
          (a[2] ? '' : '<p class="tiny muted">Новое действие из диздока (в игре пока нет).</p>');
        var yr = U.$('#yr', b);
        if (yr) { var f = function () { U.$('#yrs', b).textContent = yr.value; U.$('#cst', b).innerHTML = U.kv('Итоговая цена', (/Союз/.test(a[0]) ? 30 + 2 * yr.value : 15 + +yr.value) + ' ДО'); }; yr.oninput = f; f(); }
      },
      foot: function (f, close) {
        var x = document.createElement('button'); x.className = 'btn'; x.textContent = 'Отмена'; x.onclick = close;
        var ok = document.createElement('button'); ok.className = 'btn primary'; ok.textContent = 'Отправить';
        ok.onclick = function () { close(); U.toast('Дипломатия', a[0] + ': предложение отправлено — ' + c.name, 'good'); };
        f.appendChild(x); f.appendChild(ok);
      }
    });
  }

  DOW.panels.diplomacy = {
    title: 'Дипломатия', w: 980,
    render: function (b, cid) {
      if (cid && cid !== D().player) sel = cid;
      var d = D(), c = d.countries[sel], g = d.govs[c.gov];
      var ids = Object.keys(d.countries).filter(function (k) { return k !== d.player; });
      b.innerHTML = '<div style="display:grid;grid-template-columns:240px 1fr;gap:12px">' +
        '<div><input type="text" id="dsearch" placeholder="Поиск страны…" style="width:100%;margin-bottom:6px"><div id="dlist" style="max-height:560px;overflow:auto"></div></div>' +
        '<div><div class="flex top">' + U.flag(sel, 'lg') + '<div class="grow"><h2 style="margin:0">' + c.name + '</h2><div class="small muted">' + g[0] + ' · ' + d.ideos[c.ideo].n + ' · Tier ' + c.tier + '</div>' +
        '<div class="small">Правитель: <b>' + c.ruler + '</b> · Культура: ' + c.culture + ' · Религия: ' + c.religion + '</div></div>' +
        '<div class="stat" data-tip="rel" data-c="' + sel + '" style="min-width:130px"><div class="lbl">Отношения к нам</div><div class="val ' + relCls(c.rel) + '">' + U.signed(c.rel) + '</div><div class="sub">' + (c.war ? '<span class="neg">ВОЙНА</span>' : 'наведите для разбивки') + '</div></div></div>' +
        '<div class="grid4" style="margin:10px 0">' + U.stat('Население', U.fmt(c.pop, 1) + ' млн') + U.stat('ВВП', U.fmt(c.gdp) + ' млрд') + U.stat('Армия', U.fmt(c.army) + ' тыс.') + U.stat('Сюзерен / марионетки', '— / 0') + '</div>' +
        '<div id="dtabs"></div></div></div>';
      var list = U.$('#dlist', b);
      function drawList(q) {
        list.innerHTML = ids.filter(function (k) { return !q || d.countries[k].name.toLowerCase().indexOf(q) >= 0; }).map(function (k) {
          var x = d.countries[k];
          return '<div class="country-row' + (k === sel ? ' on' : '') + '" data-k="' + k + '">' + U.flag(k) + '<span class="grow">' + x.name + '</span><b class="' + relCls(x.rel) + '">' + U.signed(x.rel) + '</b></div>';
        }).join('');
        U.$$('.country-row', list).forEach(function (r) { r.onclick = function () { DOW.open('diplomacy', r.getAttribute('data-k')); }; });
      }
      drawList('');
      U.$('#dsearch', b).oninput = function () { drawList(this.value.toLowerCase()); };
      U.tabs(U.$('#dtabs', b), [['act', 'Действия'], ['deals', 'Договоры'], ['pop', 'Население и миграция'], ['trade', 'Торговля']], 'act', function (k, box) {
        if (k === 'act') {
          box.innerHTML = '<div class="grid2">' + d.dipActions.map(function (a, i) {
            var na = (c.war && /Объявить|Пакт|Союз|Торгов/.test(a[0])) || (!c.war && /Предложить мир/.test(a[0]));
            return '<div class="dip-act' + (na ? ' na' : '') + '" data-i="' + i + '"' + U.tt(a[0], [['Цена', a[1] + ' ДО'], ['Эффект', a[3]]], a[2] ? 'Есть в игре (август)' : 'Новое — цель переработки') + '><span>' + a[0] + (a[2] ? '' : ' <span class="badge info">новое</span>') + '</span><span class="cost">' + a[1] + ' ДО</span></div>';
          }).join('') + '</div><div class="btn-row" style="margin-top:10px"><button class="btn" data-open="chat:' + sel + '">Чат с правителем (ИИ)</button>' + (c.war ? '<button class="btn danger" data-open="peace:' + sel + '">Мирные переговоры…</button>' : '') + '</div>';
          U.$$('.dip-act', box).forEach(function (el) {
            el.onclick = function () { if (el.classList.contains('na')) return; var a = d.dipActions[+el.getAttribute('data-i')]; if (/Предложить мир/.test(a[0])) DOW.open('peace', sel); else actionDialog(a, sel); };
          });
        } else if (k === 'deals') {
          var deals = sel === 'pol' ? [['Военный доступ', 'бессрочно', 'Можно расторгнуть'], ['Торговое соглашение', 'до 2027', 'Пошлины −50 %'], ['Миграционный договор', 'до 2026', 'Квота 5 000 чел./мес.']] : (sel === 'tur' || sel === 'rou' ? [['Пакт о ненападении', 'до 2029', '15 + 1 ДО/год']] : (c.war ? [['Война', '23 мес.', 'Счёт войны −12']] : []));
          box.innerHTML = deals.length ? '<table class="tbl"><thead><tr><th>Договор</th><th>Срок</th><th>Примечание</th><th></th></tr></thead><tbody>' + deals.map(function (x) { return '<tr><td><b>' + x[0] + '</b></td><td>' + x[1] + '</td><td class="small">' + x[2] + '</td><td><button class="btn sm ghost">' + (x[0] === 'Война' ? 'Мир…' : 'Расторгнуть') + '</button></td></tr>'; }).join('') + '</tbody></table>' : '<p class="muted">Нет активных договоров.</p>';
        } else if (k === 'pop') {
          box.innerHTML = '<p class="small muted" style="margin-top:0">Состав населения при дипломатических действиях (санкции, закрытие границ, миграционные квоты) — раздел 20.</p><div class="grid2"><div class="box">' +
            '<h3>Население ' + c.gen + '</h3>' + U.kv('Титульная нация', '86 %') + U.kv('Наши этнические группы', '0,8 % (≈ ' + U.fmt(c.pop * 8, 0) + ' тыс.)') + U.kv('Прочие', '13,2 %') + U.kv('Религия большинства', c.religion) + '</div>' +
            '<div class="box"><h3>Миграционные потоки</h3>' + U.kv('Из ' + c.gen + ' к нам / мес.', '+' + U.fmt(Math.max(0, c.rel) * 12)) + U.kv('От нас в ' + c.name + ' / мес.', U.fmt(Math.max(0, c.rel) * 140)) + U.kv('Беженцы у них (наши)', sel === 'pol' ? '960 тыс.' : '—') + U.kv('Граница', '<span class="pos">открыта</span>') + '</div></div>';
        } else {
          var tr = d.contracts.filter(function (x) { return x[2] === sel; });
          box.innerHTML = (tr.length ? '<table class="tbl"><tbody>' + tr.map(function (x) { return '<tr><td>' + x[0] + '</td><td>' + x[1] + '</td><td class="num">' + x[3] + '/мес.</td><td class="num">' + x[5] + ' мес.</td></tr>'; }).join('') + '</tbody></table>' : '<p class="muted">Нет контрактов.</p>') + '<button class="btn sm" data-open="resources:trade">Новый контракт…</button>';
        }
      });
    }
  };

  // ---------- Входящие запросы (колокольчик) ----------
  DOW.panels.requests = {
    title: 'Дипломатические запросы', w: 560,
    render: function (b) {
      var r = D().dipRequests;
      b.innerHTML = r.length ? r.map(function (q, i) {
        return '<div class="box flex" style="margin-bottom:8px">' + U.flag(q[0], '') + '<div class="grow"><b>' + U.cname(q[0]) + '</b> — ' + q[1] + '<div class="small muted">' + q[2] + '</div><div class="tiny muted">Истекает через ' + (12 - i * 3) + ' дн.</div></div><div class="flex" style="flex-direction:column;gap:4px"><button class="btn sm good" data-a="' + i + '">Принять</button><button class="btn sm danger" data-r="' + i + '">Отклонить</button></div></div>';
      }).join('') : '<p class="muted">Нет новых запросов.</p>';
      function done(i, ok) { var q = r.splice(i, 1)[0]; U.toast(ok ? 'Принято' : 'Отклонено', U.cname(q[0]) + ': ' + q[1], ok ? 'good' : 'bad'); DOW.open('requests'); if (DOW.hud) DOW.hud.update(); }
      U.$$('[data-a]', b).forEach(function (x) { x.onclick = function () { done(+x.getAttribute('data-a'), true); }; });
      U.$$('[data-r]', b).forEach(function (x) { x.onclick = function () { done(+x.getAttribute('data-r'), false); }; });
    }
  };

  // ---------- Мирный договор ----------
  DOW.panels.peace = {
    title: 'Мирные переговоры', w: 620,
    render: function (b, cid) {
      cid = cid || 'rus';
      var types = [['Белый мир', 'Возврат к довоенному статусу', 40], ['Текущие границы', 'Фиксация линии фронта', 55], ['Аннексия', 'Передача выбранных городов', 5], ['Марионетка', 'Страна становится нашим вассалом', 1]];
      b.innerHTML = '<div class="flex">' + U.flag(D().player, 'lg') + '<div class="grow center"><div class="muted small">Счёт войны</div><div style="font:600 26px var(--font-head)" class="neg">−12</div>' + U.zbar(-12) + '</div>' + U.flag(cid, 'lg') + '</div>' +
        '<div class="grid2" style="margin-top:10px">' + U.kv('Длительность', '23 мес.') + U.kv('Потери (наши / их)', '≈ 1 : 1,4') + U.kv('Военная усталость', '58 / 71') + U.kv('Оккупировано у нас', '6 городов') + '</div>' +
        '<h4>Тип мира</h4>' + types.map(function (t, i) {
          return '<label class="flex box tight" style="margin-bottom:6px;cursor:pointer"><input type="radio" name="pt"' + (i === 0 ? ' checked' : '') + '><span class="grow"><b>' + t[0] + '</b><br><span class="small muted">' + t[1] + '</span></span><span class="small">Шанс: <b class="' + (t[2] > 30 ? 'pos' : 'neg') + '">' + t[2] + ' %</b></span></label>';
        }).join('') + '<p class="tiny muted">Во время войны выборы не проводятся. Победа повышает легитимность и популярность правителя.</p>';
    },
    foot: function (f) {
      f.innerHTML = '<button class="btn" id="pc">Закрыть</button><button class="btn primary" id="po">Предложить мир</button>';
      U.$('#pc', f).onclick = function () { DOW.ui.closeWin('peace'); };
      U.$('#po', f).onclick = function () { DOW.ui.closeWin('peace'); U.toast('Предложение отклонено', 'Россия: «Условия неприемлемы».', 'bad'); };
    }
  };

  // ---------- Чат с правителем (LLM-ИИ великих держав, раздел 17.4) ----------
  DOW.panels.chat = {
    title: function (cid) { return 'Переговоры — ' + U.cname(cid || 'pol'); }, w: 480,
    render: function (b, cid) {
      cid = cid || 'pol';
      var c = D().countries[cid];
      b.innerHTML = '<div class="flex" style="margin-bottom:8px">' + U.portrait(c.ruler, true) + '<div><b>' + c.ruler + '</b><div class="small muted">' + U.cname(cid) + ' · ИИ великой державы (LLM)</div></div></div>' +
        '<div id="chatlog" class="box" style="height:260px;overflow:auto;font-size:13px"><div><b class="gold">' + c.ruler + ':</b> Приветствую. ' + (c.rel > 30 ? 'Мы готовы обсудить сотрудничество.' : 'Чего вы хотите?') + '</div></div>' +
        '<div class="flex" style="margin-top:8px"><input type="text" id="chatin" class="grow" placeholder="Сообщение… (например: предлагаю торговое соглашение)"><button class="btn primary" id="chatgo">Отправить</button></div>' +
        '<div class="tiny muted" style="margin-top:4px">Сообщения могут менять отношения; договорённости превращаются в дипломатические действия.</div>';
      function send() {
        var inp = U.$('#chatin', b), t = inp.value.trim(); if (!t) return;
        var log = U.$('#chatlog', b);
        log.innerHTML += '<div style="margin-top:6px"><b>Вы:</b> ' + U.esc(t) + '</div>';
        inp.value = '';
        setTimeout(function () {
          var ans = /торг/i.test(t) ? 'Торговое соглашение возможно, если вы снизите пошлины на сталь. Отправьте официальное предложение.' : (/союз/i.test(t) ? 'Союз — серьёзный шаг. Сначала пакт о ненападении.' : 'Мы обдумаем ваши слова. Отношения: без изменений.');
          log.innerHTML += '<div style="margin-top:6px"><b class="gold">' + c.ruler + ':</b> ' + ans + '</div>'; log.scrollTop = log.scrollHeight;
        }, 500);
      }
      U.$('#chatgo', b).onclick = send;
      U.$('#chatin', b).onkeydown = function (e) { if (e.key === 'Enter') send(); e.stopPropagation(); };
    }
  };
})();
