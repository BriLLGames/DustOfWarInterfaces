/* ==========================================================================
   События (раздел 23), выборы (23.6), новости (GlobalNewsUI), статистика
   (StatisticsUI), пауза (PauseMenu), сохранения (SaveMenuUI), настройки
   (SettingsUI / GameSettingsUI), консоль разработчика, конец игры (22.8а)
   ========================================================================== */
(function () {
  var U = DOW.ui;
  function D() { return DOW.data; }

  // ---------- События ----------
  var EVENTS = {
    strike: { t: 'Забастовка в Харькове', cat: 'ЭКОНОМИКА', txt: 'Рабочие металлургического завода прекратили работу: безработица в городе превысила 18 %, стабильность — ниже 45. Профсоюзы требуют повышения зарплат и гарантий занятости.', cond: 'безработица > 18 %, стабильность < 45',
      opts: [['Переговоры', '−25 млн; счастье рабочих +5; стабильность города +3'], ['Полиция', 'стабильность +4; счастье −6; одобрение рабочих −10'], ['Игнорировать', 'выпуск завода −50 % на 2 мес.; риск восстания +5']] },
    conspiracy: { t: 'Слухи о заговоре', cat: 'ПОЛИТИКА', txt: 'Служба безопасности докладывает о контактах группы генералов с оппозицией. Риск переворота оценивается в 21 %.', cond: 'риск переворота ≥ 20 %',
      opts: [['Чистка', '−20 ДО; стабильность −3; одобрение армии −15; иммунитет 24 мес.'], ['Подкуп', '−60 млн; одобрение армии +10'], ['Игнорировать', 'риск переворота сохраняется']] },
    harvest: { t: 'Неурожай', cat: 'АГРАРНЫЙ СЕКТОР', txt: 'Засуха и боевые действия в аграрных районах сократили урожай пшеницы на 30 %.', cond: 'засуха / война в аграрной зоне',
      opts: [['Закупить еду', '−80 млн; продовольствие +4 000'], ['Ввести нормирование', 'счастье −4; потребление еды −15 % на 6 мес.'], ['Ничего не делать', 'сытость −12 %; рост смертности']] },
    science: { t: 'Научный прорыв', cat: 'НАУКА', txt: 'Исследователи Харьковского университета добились прорыва в микроэлектронике.', cond: 'высокая грамотность, много НИИ',
      opts: [['Усилить финансирование', '+200 RP в текущий слот; −30 млн'], ['Засекретить', '+300 RP в военную ветку; интеллигенция −5']] },
    airspace: { t: 'Инцидент в воздушном пространстве', cat: 'ДИПЛОМАТИЯ', txt: 'Беспилотник неизвестной принадлежности нарушил воздушное пространство Румынии и упал на её территории.', cond: 'чужой самолёт/ракета/дрон нарушил режим',
      opts: [['Выразить протест', 'отношения с Россией −5'], ['Предложить компенсацию', '−10 млн; отношения с Румынией +5'], ['Эскалация', 'усталость от войны −3; риск эскалации +']] },
    epidemic: { t: 'Эпидемия гриппа', cat: 'ЗДРАВООХРАНЕНИЕ', txt: 'В Одессе зафиксирована вспышка гриппа. Больницы перегружены.', cond: 'низкое здравоохранение, плотность населения',
      opts: [['Карантин', 'экономика города −20 % на 2 мес.; распространение −80 %'], ['Закупить медикаменты', '−40 млн; медикаменты +200'], ['Игнорировать', 'риск распространения на соседние города']] },
    loan: { t: 'Предложение займа', cat: 'ФИНАНСЫ', txt: 'США предлагают кредит 5 000 млн под 3,2 % на 10 лет.', cond: 'дефицит бюджета, хорошие отношения',
      opts: [['Принять', '+5 000 млн; долг +5 000; отношения с США +5'], ['Отказаться', '—']] }
  };
  DOW.events = EVENTS;
  DOW.panels.event = {
    modal: function (id) {
      var e = EVENTS[id || 'strike'];
      U.modal({ title: 'Событие', width: 560, noClose: true,
        render: function (b, close) {
          b.innerHTML = '<div class="event-img">' + e.cat + '</div><h3 style="color:var(--text);font-size:18px;text-transform:none">' + e.t + '</h3><p>' + e.txt + '</p><div class="tiny muted">Условие: ' + e.cond + '</div>' +
            e.opts.map(function (o, i) { return '<button class="btn event-opt" data-o="' + i + '">' + o[0] + '<span class="eff">' + o[1] + '</span></button>'; }).join('');
          U.$$('[data-o]', b).forEach(function (bt) { bt.onclick = function () { close(); U.toast(e.t, 'Выбрано: ' + e.opts[+bt.getAttribute('data-o')][0]); }; });
        } });
    }
  };

  // ---------- Выборы (23.6) ----------
  DOW.panels.event_election = {
    modal: function () {
      var cands = D().candidates, sponsor = { i: -1, tier: 0 };
      U.modal({ title: 'Скоро выборы — Украина', width: 900,
        render: function (b, close) {
          function draw() {
            var mult = [1, 1.2, 1.4], w = cands.map(function (c, i) { return c.chance * (i === sponsor.i ? mult[sponsor.tier] : 1); }), sum = w.reduce(function (a, x) { return a + x; }, 0);
            b.innerHTML = '<div class="event-img">ПОЛИТИКА · ВЫБОРЫ</div><p style="margin-top:0">Срок полномочий президента истекает. Выборы через <b>120 дней</b> (15.05.2024). Спонсирование возможно до <b>30 дней</b> до выборов. Исход в основном определяется случайностью.</p>' +
              '<div class="grid4">' + cands.map(function (c, i) {
                var p = Math.round(w[i] / sum * 100);
                return '<div class="card" style="' + (i === sponsor.i ? 'border-color:var(--gold)' : '') + '"><div class="flex top">' + U.portrait(c.n, true) + '<div class="grow small"><b>' + c.n + '</b><div class="muted">' + c.age + ' лет</div><div class="gold">' + c.ideo + '</div></div></div>' +
                  '<div class="small" style="margin-top:6px">Адм. ' + U.skill(c.skills[0]) + '<br>Дипл. ' + U.skill(c.skills[1]) + '<br>Воен. ' + U.skill(c.skills[2]) + '</div>' +
                  '<div style="margin:4px 0">' + c.traits.map(function (t) { return '<span class="tag">' + t + '</span>'; }).join('') + '</div><div class="tiny muted">Поддержка: ' + c.fac + '</div>' +
                  '<div style="margin-top:6px">' + U.bar(p * 2, 'blue', 'шанс ' + p + ' %') + '</div>' +
                  (c.ideo !== 'Либерализм' ? '<div class="tiny warn" style="margin-top:4px">Смена курса → замена страны (новое название/флаг)</div>' : '') +
                  '<div class="btn-row" style="margin-top:6px"><button class="btn sm" data-s="' + i + ':1">Малая (+6 п.п.)</button><button class="btn sm" data-s="' + i + ':2">Крупная (+12)</button></div></div>';
              }).join('') + '</div><p class="tiny muted">Цена: малая ≈ 25 млн, крупная ≈ 70 млн (масштабируется как цена закона). Поддержать можно только одного кандидата; потолок +15 п.п. Действующий правитель: срок 1 из 3.</p>';
            U.$$('[data-s]', b).forEach(function (bt) { bt.onclick = function () { var p = bt.getAttribute('data-s').split(':'); sponsor = { i: +p[0], tier: +p[1] }; draw(); U.toast('Спонсорство', cands[+p[0]].n + ': ' + (p[1] === '1' ? 'малая' : 'крупная') + ' поддержка', 'good'); }; });
          }
          draw(); void close;
        },
        foot: function (f, close) { var x = document.createElement('button'); x.className = 'btn primary'; x.textContent = 'Понятно'; x.onclick = close; f.appendChild(x); }
      });
    }
  };

  // ---------- Мировые новости ----------
  var NCAT = { politics: 'Политика', diplomacy: 'Дипломатия', war: 'Война', economy: 'Экономика', tech: 'Технологии', disease: 'Болезни' };
  DOW.panels.news = {
    title: 'Мировые новости', w: 620,
    render: function (b) {
      var f = 'all';
      function draw() {
        b.innerHTML = '<div class="btn-row" style="margin-bottom:8px"><button class="btn sm' + (f === 'all' ? ' active' : '') + '" data-f="all">Все</button>' + Object.keys(NCAT).map(function (k) { return '<button class="btn sm' + (f === k ? ' active' : '') + '" data-f="' + k + '">' + NCAT[k] + '</button>'; }).join('') + '</div>' +
          D().news.filter(function (n) { return f === 'all' || n[2] === f; }).map(function (n) { return '<div class="box tight" style="margin-bottom:6px"><div class="flex"><span class="badge ' + (n[2] === 'war' ? 'crit' : (n[2] === 'economy' ? 'warn' : 'info')) + '">' + NCAT[n[2]] + '</span><span class="tiny muted grow right">' + n[0] + '</span></div><div style="margin-top:4px">' + n[1] + '</div></div>'; }).join('');
        U.$$('[data-f]', b).forEach(function (bt) { bt.onclick = function () { f = bt.getAttribute('data-f'); draw(); }; });
      }
      draw();
    }
  };

  // ---------- Статистика ----------
  DOW.panels.stats = {
    title: 'Мировая статистика', w: 900,
    render: function (b) {
      var d = D(), k = 'gdp', dir = -1;
      U.tabs(b, [['rank', 'Рейтинг стран'], ['hist', 'Наша динамика']], 'rank', function (t, box) {
        if (t === 'hist') {
          var series = [['ВВП, млрд', [172, 171, 173, 174, 175, 176, 176, 177, 178, 178, 179, 179]], ['Стабильность', [52, 51, 51, 50, 50, 49, 49, 48, 48, 47, 47, 47]], ['Военная усталость', [41, 43, 44, 46, 48, 49, 51, 53, 54, 56, 57, 58]], ['Инфляция, %', [14, 13.6, 13.1, 12.8, 12.4, 12.1, 11.9, 11.7, 11.5, 11.4, 11.3, 11.2]]];
          box.innerHTML = '<div class="grid2">' + series.map(function (s) {
            var mx = Math.max.apply(null, s[1]), mn = Math.min.apply(null, s[1]) * 0.9;
            return '<div class="box"><h3>' + s[0] + '</h3><div class="flex" style="align-items:flex-end;height:110px;gap:4px">' + s[1].map(function (v, i) { return '<div class="grow" title="' + v + '" style="background:var(--gold);opacity:' + (0.45 + i / 22) + ';height:' + Math.max(4, (v - mn) / (mx - mn || 1) * 100) + '%"></div>'; }).join('') + '</div><div class="flex tiny muted" style="justify-content:space-between"><span>02.2023</span><span>01.2024</span></div></div>';
          }).join('') + '</div>';
          return;
        }
        function draw() {
          var ids = Object.keys(d.countries).sort(function (a, c) { return (d.countries[a][k] - d.countries[c][k]) * dir; });
          var mx = Math.max.apply(null, ids.map(function (i) { return d.countries[i][k]; }));
          box.innerHTML = '<table class="tbl"><thead><tr><th>#</th><th>Страна</th>' + [['pop', 'Население, млн'], ['gdp', 'ВВП, млрд'], ['army', 'Армия, тыс.']].map(function (h) { return '<th class="num" data-k="' + h[0] + '" style="cursor:pointer">' + h[1] + (k === h[0] ? ' ▼' : '') + '</th>'; }).join('') + '<th style="width:200px"></th></tr></thead><tbody>' +
            ids.map(function (i, n) { var c = d.countries[i]; return '<tr' + (i === d.player ? ' class="sel"' : '') + '><td>' + (n + 1) + '</td><td>' + U.flag(i) + ' ' + c.name + '</td><td class="num">' + U.fmt(c.pop, 1) + '</td><td class="num">' + U.fmt(c.gdp) + '</td><td class="num">' + U.fmt(c.army) + '</td><td>' + U.bar(c[k] / mx * 100, i === d.player ? '' : 'blue') + '</td></tr>'; }).join('') + '</tbody></table>';
          U.$$('[data-k]', box).forEach(function (th) { th.onclick = function () { k = th.getAttribute('data-k'); draw(); }; });
        }
        draw();
      });
    }
  };

  // ---------- Пауза ----------
  DOW.panels.pause = {
    modal: function () {
      if (DOW.hud) DOW.hud.setSpeed(0);
      U.modal({ title: 'Пауза', width: 320,
        render: function (b, close) {
          b.innerHTML = '<div class="menu-btns" style="width:100%">' + [['Продолжить', 'resume'], ['Сохранить игру', 'save'], ['Загрузить игру', 'load'], ['Настройки', 'settings'], ['В главное меню', 'menu'], ['Выйти из игры', 'quit']].map(function (x) { return '<button class="btn" data-p="' + x[1] + '">' + x[0] + '</button>'; }).join('') + '</div>';
          U.$$('[data-p]', b).forEach(function (bt) {
            bt.onclick = function () {
              var a = bt.getAttribute('data-p'); close();
              if (a === 'save' || a === 'load') DOW.open('saves', a);
              else if (a === 'settings') DOW.open('settings');
              else if (a === 'menu' || a === 'quit') U.confirm(a === 'menu' ? 'Выйти в главное меню?' : 'Выйти из игры?', 'Несохранённый прогресс будет потерян.', 'Выйти', function () { location.href = 'menu.html'; });
            };
          });
        } });
    }
  };

  // ---------- Сохранения ----------
  DOW.panels.saves = {
    title: 'Сохранения', w: 620,
    render: function (b, tab) {
      U.tabs(b, [['save', 'Сохранить'], ['load', 'Загрузить']], tab || 'save', function (k, box) {
        box.innerHTML = (k === 'save' ? '<div class="flex" style="margin-bottom:10px"><input type="text" class="grow" value="Украина — 12.01.2024"><button class="btn primary" id="sv">Сохранить</button></div>' : '') +
          '<table class="tbl"><thead><tr><th>Название</th><th>Дата игры</th><th>Страна</th><th>Сохранено</th><th></th></tr></thead><tbody>' +
          D().saves.map(function (s) { return '<tr><td><b>' + s[0] + '</b></td><td>' + s[1] + '</td><td>' + s[2] + '</td><td class="small muted">' + s[3] + '</td><td class="nowrap">' + (k === 'load' ? '<button class="btn sm primary">Загрузить</button> ' : '<button class="btn sm">Перезаписать</button> ') + '<button class="btn sm ghost">Удалить</button></td></tr>'; }).join('') + '</tbody></table>';
        var sv = U.$('#sv', box); if (sv) sv.onclick = function () { U.toast('Игра сохранена', '', 'good'); };
      });
    }
  };

  // ---------- Настройки ----------
  function row(label, ctl) { return '<div class="kv" style="align-items:center"><span>' + label + '</span>' + ctl + '</div>'; }
  function sel(opts, i) { return '<select>' + opts.map(function (o, k) { return '<option' + (k === i ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select>'; }
  function rng(v) { return '<input type="range" min="0" max="100" value="' + v + '" style="width:180px">'; }
  function chk(on) { return '<label class="chk"><input type="checkbox"' + (on ? ' checked' : '') + '></label>'; }
  DOW.panels.settings = {
    title: 'Настройки', w: 620,
    render: function (b) {
      U.tabs(b, [['gfx', 'Графика'], ['snd', 'Звук'], ['game', 'Игра и ИИ'], ['keys', 'Управление']], 'gfx', function (k, box) {
        if (k === 'gfx') box.innerHTML = row('Разрешение', sel(['1920×1080', '2560×1440', '3840×2160'], 0)) + row('Режим окна', sel(['Полноэкранный', 'Окно без рамки', 'Оконный'], 0)) + row('Ограничение FPS', sel(['60', '120', '144', 'Без ограничения'], 3)) + row('Вертикальная синхронизация', chk(false)) + row('Облака над картой', chk(true)) + row('Масштаб интерфейса', sel(['90 %', '100 %', '110 %', '125 %'], 1)) + row('Показ счётчика FPS', chk(true));
        else if (k === 'snd') box.innerHTML = row('Общая громкость', rng(80)) + row('Музыка', rng(55)) + row('Эффекты', rng(70)) + row('Интерфейс', rng(60)) + row('Музыка по эпохе / ситуации', chk(true));
        else if (k === 'game') box.innerHTML = row('Язык', sel(['Русский', 'English', 'Українська'], 0)) + row('Автосохранение', sel(['Каждый месяц', 'Каждые 3 месяца', 'Каждый год', 'Выкл.'], 0)) + row('Случайные события', chk(true)) + row('Частота событий', sel(['Редко', 'Нормально', 'Часто'], 1)) + row('LLM-ИИ для великих держав', chk(true)) + row('Сложность ИИ', sel(['Лёгкая', 'Нормальная', 'Сложная', 'Безжалостная'], 1)) + row('Пауза при событиях', chk(true)) + row('Подтверждение ядерного удара', chk(true));
        else box.innerHTML = [['Пробел', 'Пауза / продолжить'], ['1–5', 'Скорость времени'], ['Q / W / E', 'Страна / Экономика / Ресурсы'], ['L / T', 'Законы / Технологии'], ['M / A / D', 'Мобилизация / Армия / Дипломатия'], ['P', 'Проблемы страны'], ['N / S', 'Новости / Статистика'], ['F1–F8', 'Режимы карты'], ['Esc', 'Закрыть окно / меню паузы'], ['~', 'Консоль разработчика']].map(function (h) { return row(h[1], '<span class="badge">' + h[0] + '</span>'); }).join('');
      });
    },
    foot: function (f) { f.innerHTML = '<button class="btn">По умолчанию</button><button class="btn primary" id="sok">Применить</button>'; U.$('#sok', f).onclick = function () { U.closeWin('settings'); U.toast('Настройки применены', ''); }; }
  };

  // ---------- Консоль разработчика ----------
  DOW.panels.console = {
    title: 'Консоль разработчика', w: 560, x: 20, y: 380,
    render: function (b) {
      b.innerHTML = '<div class="console" id="clog">DustOfWar dev console. Введите help.<br></div><input type="text" id="cin" style="width:100%;margin-top:6px;font-family:Consolas,monospace" placeholder="&gt;">';
      var log = U.$('#clog', b), inp = U.$('#cin', b);
      inp.focus();
      inp.onkeydown = function (e) {
        e.stopPropagation();
        if (e.key !== 'Enter') return;
        var t = inp.value.trim(), out = 'Неизвестная команда';
        if (t === 'help') out = 'money &lt;n&gt; · dip &lt;n&gt; · event &lt;id&gt; · tag &lt;id&gt; · fps · election';
        else if (/^money /.test(t)) { D().s.money += +t.split(' ')[1] || 0; out = 'Казна: ' + D().s.money; if (DOW.hud) DOW.hud.update(); }
        else if (/^dip /.test(t)) { D().s.dip = Math.min(150, D().s.dip + (+t.split(' ')[1] || 0)); out = 'ДО: ' + D().s.dip; if (DOW.hud) DOW.hud.update(); }
        else if (/^event /.test(t)) { var id = t.split(' ')[1]; if (EVENTS[id]) { DOW.open('event', id); out = 'OK'; } else out = 'События: ' + Object.keys(EVENTS).join(', '); }
        else if (t === 'election') { DOW.open('event_election'); out = 'OK'; }
        else if (t === 'fps') out = 'FPS: 144 · кадр 6,9 мс · города 11 000 (слот 12/30)';
        log.innerHTML += '&gt; ' + U.esc(t) + '<br>' + out + '<br>'; log.scrollTop = log.scrollHeight; inp.value = '';
      };
    }
  };

  // ---------- Конец игры / правительство в изгнании (22.8а) ----------
  DOW.panels.gameover = {
    modal: function (kind) {
      var exile = kind === 'exile';
      U.modal({ title: exile ? 'Правительство в изгнании' : 'Конец игры', width: 560, noClose: !exile,
        render: function (b) {
          b.innerHTML = '<div class="event-img" style="background:linear-gradient(135deg,rgba(196,71,59,.35),transparent 60%),repeating-linear-gradient(45deg,#1a1416 0 12px,#201618 12px 24px)">' + (exile ? 'ИЗГНАНИЕ' : 'ПОРАЖЕНИЕ') + '</div>' +
            (exile ? '<p>Столица потеряна, но под нашим контролем остались города. Управление сохраняется.</p>' + U.kv('Легитимность', '<span class="neg">−30</span>') + U.kv('Поступление ДО', '50 %') + U.kv('Налоги и снабжение', 'только с оставшихся городов') + U.kv('Признание', 'зависит от отношений с преемником') + '<p class="small muted">Цель — вернуть города. Потеря последнего города — конец игры.</p>'
              : '<p>Под вашим контролем не осталось ни одного города.</p><div class="grid3">' + U.stat('Лет у власти', '7') + U.stat('Пик ВВП', '214 млрд') + U.stat('Принято законов', '23') + '</div><p class="small muted">Выбор другой страны недоступен. В режиме наблюдателя симуляция продолжается: все карты и режимы, управление временем и камерой, новости и статистика.</p>');
        },
        foot: function (f, close) {
          f.innerHTML = exile ? '<button class="btn primary" id="gx">Продолжить борьбу</button>' : '<button class="btn" id="gm">Главное меню</button><button class="btn" id="gn">Новая игра</button><button class="btn primary" id="go">Режим наблюдателя</button>';
          var x = U.$('#gx', f); if (x) x.onclick = close;
          var m = U.$('#gm', f); if (m) m.onclick = function () { location.href = 'menu.html'; };
          var n = U.$('#gn', f); if (n) n.onclick = function () { location.href = 'scenario.html'; };
          var o = U.$('#go', f); if (o) o.onclick = function () { close(); document.body.classList.add('observer'); U.toast('Режим наблюдателя', 'Действия недоступны.'); };
        } });
    }
  };
})();
