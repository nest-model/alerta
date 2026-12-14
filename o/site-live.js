/* Alerta · мост для резервных ссылок на сайте (iPhone без ПК).
   Страницы /o/top/ и /o/goal/ на сайте — это ТЕ ЖЕ файлы top.html и goal.html, что отдаёт программа (копирует tools/gen-site-widgets.cjs),
   поэтому дизайн, анимации и настройки совпадают один в один. Вместо канала программы данные берутся с сервера Alerta (overlay-stats)
   и раз в 30 с, а по донату — сразу (Realtime). Настройки виджета приходят в ссылке: &look=<JSON настроек>. */
(function () {
  'use strict';
  var SUPA = 'https://mutxeactljgbuygzfhim.supabase.co';
  var ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im11dHhlYWN0bGpnYnV5Z3pmaGltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQwMTA1NDksImV4cCI6MjEwOTU4NjU0OX0.lwSM8bbJglO5mdsZYJjrOKLaIfj6aPnVdN2H1uECnjQ';
  var q = new URLSearchParams(location.search);
  var KIND = document.documentElement.getAttribute('data-site-widget') || 'top';
  var K = q.get('k') || '';
  var look = {};
  try { look = JSON.parse(q.get('look') || '{}') || {}; } catch (_) { look = {}; }
  // старые ссылки без look: style/title из параметров
  if (q.get('style') && !look.style) look.style = q.get('style');
  if (q.get('title') && !look.title) look.title = q.get('title');
  var PER = { day: 'today', today: 'today', week: 'week', month: 'month', all: 'all', session: 'today' };
  var per = PER[q.get('period')] || PER[look.period] || 'today';
  var srvPer = { today: 'day', week: 'week', month: 'month', all: 'all' }[per];

  window.liveSource = function () {
    var src = { onmessage: null, onerror: null, readyState: 1, close: function () { this.readyState = 2; } };
    var deliver = function (o) { if (src.onmessage) try { src.onmessage({ data: JSON.stringify(o) }); } catch (e) { console.error(e); } };
    var state = function (d) {
      var o = { type: 'state', v: 'site', widgets: {} };
      if (KIND === 'top') {
        var list = (d && d.top || []).map(function (t) { return { name: String(t.name || 'Аноним'), amount: Number(t.amount) || 0 }; });
        o.top = list; o.tops = {}; o.tops[per] = list; o.widgets.top = look;
      } else {
        var target = Math.max(1, Math.round(Number(q.get('target') || look.target) || 50000));
        o.goal = { enabled: true, title: (q.get('title') || look.title || 'Цель').slice(0, 60), target: target, current: Number(d && d.total) || 0 };
        o.widgets.goal = look;
      }
      deliver(o);
    };
    if (q.has('demo')) {
      setTimeout(function () { state({ top: [{ name: 'Айгерим', amount: 30000 }, { name: 'Руслан', amount: 10000 }, { name: 'Данияр', amount: 2000 }], total: 31000 }); }, 50);
      return src;
    }
    if (!/^[0-9a-f]{24}$/.test(K)) { console.warn('Alerta: нет ключа в ссылке (?k=…)'); return src; }
    var busy = false, again = false;
    var body = KIND === 'top' ? { period: srvPer, limit: 10 } : { period: 'all', since: q.get('since') && !isNaN(Date.parse(q.get('since'))) ? new Date(q.get('since')).toISOString() : undefined, limit: 1 };
    var load = function () {
      if (busy) { again = true; return; } busy = true;
      fetch(SUPA + '/functions/v1/overlay-stats', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ k: K }, body)) })
        .then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { if (d) state(d); })
        .catch(function () {}).then(function () { busy = false; if (again) { again = false; setTimeout(load, 1500); } });
    };
    load(); setInterval(load, 30000);
    import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(function (m) {
      m.createClient(SUPA, ANON).channel('overlay:' + K).on('broadcast', { event: 'donation' }, function () { setTimeout(load, 1200); }).subscribe();
    }).catch(function () {});
    return src;
  };
})();
