/* ==========================================================================
   DUST OF WAR — общие UI-утилиты: окна, тултипы, вкладки, тосты, модалки.
   Без зависимостей; работает при открытии файла напрямую (file://).
   ========================================================================== */
window.DOW = window.DOW || {};
DOW.panels = DOW.panels || {};

(function () {
  var U = DOW.ui = {};
  var D = function () { return DOW.data; };

  U.$ = function (s, r) { return (r || document).querySelector(s); };
  U.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  U.esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  // Число с пробелами-разделителями и десятичной запятой
  U.fmt = function (n, d) {
    if (typeof n !== 'number') return n;
    var neg = n < 0, s = Math.abs(n).toFixed(d == null ? 0 : d).split('.');
    s[0] = s[0].replace(/(\d)(?=(\d{3})+$)/g, '$1 ');
    return (neg ? '−' : '') + s.join(',');
  };
  U.signed = function (n, d) { return (n > 0 ? '+' : '') + U.fmt(n, d); };
  U.cls = function (n) { return n > 0 ? 'pos' : (n < 0 ? 'neg' : ''); };
  U.short = function (n) {
    if (Math.abs(n) >= 1e6) return U.fmt(n / 1e6, 2) + ' млн';
    if (Math.abs(n) >= 1e3) return U.fmt(n / 1e3, 0) + ' тыс.';
    return U.fmt(n);
  };
  U.flag = function (cid, size) {
    var c = D().countries[cid];
    return '<span class="flag ' + (size || 'sm') + '" style="background:' + U.esc(c ? c.flag : '#333') + '"></span>';
  };
  U.cname = function (cid) { var c = D().countries[cid]; return c ? c.name : cid; };
  U.bar = function (pct, cls, txt) {
    pct = Math.max(0, Math.min(100, pct));
    return '<div class="bar ' + (cls || '') + (txt ? ' lg' : '') + '"><i style="width:' + pct + '%"></i>' + (txt ? '<span class="bar-txt">' + txt + '</span>' : '') + '</div>';
  };
  // Шкала −100…+100 с нулём по центру
  U.zbar = function (v) {
    var w = Math.min(50, Math.abs(v) / 2), left = v >= 0 ? 50 : 50 - w;
    return '<div class="bar center-zero"><i style="left:' + left + '%;width:' + w + '%;background:' + (v >= 0 ? 'var(--green)' : 'var(--red)') + '"></i></div>';
  };
  U.kv = function (k, v, tip) { return '<div class="kv"' + (tip ? ' data-tip="' + tip + '"' : '') + '><span>' + k + '</span><b>' + v + '</b></div>'; };
  U.stat = function (lbl, val, sub, tip, cls) {
    return '<div class="stat"' + (tip ? ' data-tip="' + tip + '"' : '') + '><div class="lbl">' + lbl + '</div><div class="val ' + (cls || '') + '">' + val + '</div>' + (sub ? '<div class="sub">' + sub + '</div>' : '') + '</div>';
  };
  U.skill = function (n) { var s = '<span class="skill">'; for (var i = 0; i < 5; i++) s += '<i class="' + (i < n ? 'on' : '') + '"></i>'; return s + '</span>'; };
  U.portrait = function (name, sm) { return '<div class="portrait' + (sm ? ' sm' : '') + '"><span>' + U.esc(name.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2)) + '</span></div>'; };
  U.tt = function (title, rows, note) {
    // Компактная запись тултипа прямо в атрибуте: data-tt="Заголовок|строка:значение;строка:значение|примечание"
    return ' data-tt="' + U.esc(title + '|' + (rows || []).map(function (r) { return r[0] + ':' + r[1]; }).join(';') + '|' + (note || '')) + '"';
  };
  U.dateStr = function (d) { return ('0' + d.d).slice(-2) + '.' + ('0' + d.m).slice(-2) + '.' + d.y; };

  // ---------- Тултипы (раздел 20) ----------
  var tipEl;
  function tipHtml(o) {
    var h = '<div class="tt-title">' + o.t + '</div>';
    (o.rows || []).forEach(function (r) {
      var v = String(r[1]), c = v.charAt(0) === '+' ? 'pos' : (v.charAt(0) === '−' || v.charAt(0) === '-' ? 'neg' : '');
      h += '<div class="tt-row"><span>' + r[0] + '</span><b class="' + c + '">' + v + '</b></div>';
    });
    if (o.total) h += '<div class="tt-row total"><span>Итого</span><b>' + o.total + '</b></div>';
    if (o.note) h += '<div class="tt-note">' + o.note + '</div>';
    return h;
  }
  U.tipHtml = tipHtml;
  function findTip(el) {
    while (el && el !== document) {
      if (el.getAttribute && (el.getAttribute('data-tip') || el.getAttribute('data-tt'))) return el;
      el = el.parentNode;
    }
    return null;
  }
  document.addEventListener('mouseover', function (e) {
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.id = 'tooltip'; document.body.appendChild(tipEl); }
    var el = findTip(e.target);
    if (!el) { tipEl.style.display = 'none'; return; }
    var key = el.getAttribute('data-tip'), o = null;
    if (key) o = (DOW.data.tips && DOW.data.tips[key]) || (DOW.tipFns && DOW.tipFns[key] && DOW.tipFns[key](el));
    else {
      var p = el.getAttribute('data-tt').split('|');
      o = { t: p[0], rows: p[1] ? p[1].split(';').map(function (r) { var i = r.lastIndexOf(':'); return [r.slice(0, i), r.slice(i + 1)]; }) : [], note: p[2] };
    }
    if (!o) { tipEl.style.display = 'none'; return; }
    tipEl.innerHTML = tipHtml(o);
    tipEl.style.display = 'block';
  });
  document.addEventListener('mousemove', function (e) {
    if (!tipEl || tipEl.style.display === 'none') return;
    var x = e.clientX + 16, y = e.clientY + 14, w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    if (x + w > window.innerWidth - 8) x = e.clientX - w - 12;
    if (y + h > window.innerHeight - 8) y = e.clientY - h - 10;
    tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px';
  });

  // ---------- Окна ----------
  var zTop = 300, cascade = 0;
  U.openWin = function (id, o) {
    var host = document.getElementById('windows') || document.body;
    var w = document.getElementById('win-' + id), fresh = !w;
    if (fresh) {
      w = document.createElement('div');
      w.className = 'win'; w.id = 'win-' + id;
      w.innerHTML = '<div class="win-head"><div class="win-title"></div><button class="win-close" title="Закрыть (Esc)">✕</button></div><div class="win-body"></div><div class="win-foot hidden"></div>';
      host.appendChild(w);
      w.style.width = (o.width || 560) + 'px';
      var left = o.x != null ? o.x : Math.max(150, (window.innerWidth - (o.width || 560)) / 2 + (cascade % 5) * 24 - 60);
      var top = o.y != null ? o.y : 70 + (cascade % 5) * 22;
      cascade++;
      w.style.left = left + 'px'; w.style.top = top + 'px';
      w.querySelector('.win-close').onclick = function () { U.closeWin(id); };
      drag(w, w.querySelector('.win-head'));
      w.addEventListener('mousedown', function () { w.style.zIndex = ++zTop; });
    }
    w.style.zIndex = ++zTop;
    w.querySelector('.win-title').innerHTML = o.title || '';
    var body = w.querySelector('.win-body'), foot = w.querySelector('.win-foot');
    var scroll = body.scrollTop;
    body.innerHTML = '';
    if (o.render) o.render(body, w);
    if (!fresh) body.scrollTop = scroll;
    if (o.foot) { foot.classList.remove('hidden'); foot.innerHTML = ''; o.foot(foot, w); } else foot.classList.add('hidden');
    if (U.onWinChange) U.onWinChange();
    return w;
  };
  U.closeWin = function (id) {
    var w = document.getElementById('win-' + id);
    if (w) w.parentNode.removeChild(w);
    if (w && DOW.panels[id] && DOW.panels[id].onClose) DOW.panels[id].onClose();
    if (U.onWinChange) U.onWinChange();
  };
  U.isOpen = function (id) { return !!document.getElementById('win-' + id); };
  U.closeTop = function () {
    var wins = U.$$('#windows .win');
    if (!wins.length) return false;
    wins.sort(function (a, b) { return (+b.style.zIndex) - (+a.style.zIndex); });
    U.closeWin(wins[0].id.replace('win-', ''));
    return true;
  };
  function drag(w, handle) {
    handle.addEventListener('mousedown', function (e) {
      if (e.target.closest('button')) return;
      var sx = e.clientX, sy = e.clientY, ox = w.offsetLeft, oy = w.offsetTop;
      function mv(ev) { w.style.left = Math.max(0, ox + ev.clientX - sx) + 'px'; w.style.top = Math.max(52, oy + ev.clientY - sy) + 'px'; }
      function up() { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); }
      document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
      e.preventDefault();
    });
  }

  // ---------- Вкладки ----------
  // tabs: [[key, label], ...]; render(key, container)
  U.tabs = function (root, tabs, active, render) {
    var bar = document.createElement('div'); bar.className = 'tabs';
    var box = document.createElement('div');
    root.appendChild(bar); root.appendChild(box);
    function sel(k) {
      U.$$('.tab', bar).forEach(function (t) { t.classList.toggle('active', t.getAttribute('data-k') === k); });
      box.innerHTML = ''; render(k, box);
    }
    tabs.forEach(function (t) {
      var b = document.createElement('div'); b.className = 'tab'; b.textContent = t[1]; b.setAttribute('data-k', t[0]);
      b.onclick = function () { sel(t[0]); };
      bar.appendChild(b);
    });
    sel(active || tabs[0][0]);
    return sel;
  };

  // ---------- Тосты ----------
  U.toast = function (title, text, cls) {
    var host = document.getElementById('toasts');
    if (!host) { host = document.createElement('div'); host.id = 'toasts'; document.body.appendChild(host); }
    var t = document.createElement('div'); t.className = 'toast ' + (cls || '');
    t.innerHTML = '<b>' + title + '</b>' + (text || '');
    host.appendChild(t);
    setTimeout(function () { t.style.transition = 'opacity .4s'; t.style.opacity = '0'; }, 4200);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 4700);
  };

  // ---------- Модальное окно (события, подтверждения) ----------
  U.modal = function (o) {
    var back = document.createElement('div'); back.className = 'modal-back';
    back.innerHTML = '<div class="win" style="width:' + (o.width || 520) + 'px"><div class="win-head" style="cursor:default"><div class="win-title">' + (o.title || '') + '</div>' + (o.noClose ? '' : '<button class="win-close">✕</button>') + '</div><div class="win-body"></div><div class="win-foot hidden"></div></div>';
    document.body.appendChild(back);
    var close = function () { if (back.parentNode) back.parentNode.removeChild(back); };
    var cb = back.querySelector('.win-close'); if (cb) cb.onclick = close;
    o.render(back.querySelector('.win-body'), close);
    if (o.foot) { var f = back.querySelector('.win-foot'); f.classList.remove('hidden'); o.foot(f, close); }
    return close;
  };
  U.confirm = function (title, text, okLabel, onOk) {
    U.modal({ title: title, width: 420, render: function (b) { b.innerHTML = '<p>' + text + '</p>'; },
      foot: function (f, close) {
        var c = document.createElement('button'); c.className = 'btn'; c.textContent = 'Отмена'; c.onclick = close;
        var ok = document.createElement('button'); ok.className = 'btn primary'; ok.textContent = okLabel || 'Подтвердить';
        ok.onclick = function () { close(); if (onOk) onOk(); };
        f.appendChild(c); f.appendChild(ok);
      } });
  };

  // Делегирование кликов: data-open="panel:arg"
  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-open]') : null;
    if (!el || !DOW.open) return;
    var p = el.getAttribute('data-open').split(':');
    DOW.open(p[0], p[1]);
  });

  // Открыть панель по имени
  DOW.open = function (name, arg) {
    var p = DOW.panels[name];
    if (!p) { U.toast('Нет панели', name, 'bad'); return; }
    if (p.modal) { p.modal(arg); return; }
    U.openWin(name, {
      title: typeof p.title === 'function' ? p.title(arg) : p.title, width: p.w, x: p.x, y: p.y,
      render: function (b, w) { p.render(b, arg, w); }, foot: p.foot ? function (f, w) { p.foot(f, arg, w); } : null
    });
  };
  DOW.refresh = function (name, arg) { if (U.isOpen(name)) DOW.open(name, arg); };
})();
