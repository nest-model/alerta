// Общий код iPhone-виджетов «Топ» и «Цель»: данные функции overlay-stats, обновление по донату (Realtime) и раз в 30 с.
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const SUPA = 'https://mutxeactljgbuygzfhim.supabase.co';
const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im11dHhlYWN0bGpnYnV5Z3pmaGltIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQwMTA1NDksImV4cCI6MjEwOTU4NjU0OX0.lwSM8bbJglO5mdsZYJjrOKLaIfj6aPnVdN2H1uECnjQ';
export const q = new URLSearchParams(location.search);
export const fmt = n => Number(n || 0).toLocaleString('ru-RU').replace(/ /g, ' ');
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function watch(body, draw, demo) {
  const K = q.get('k') || '', dbg = t => { if (q.has('debug')) { const d = document.getElementById('dbg'); d.hidden = false; d.textContent = t; } };
  if (q.has('demo')) { draw(demo); return; }
  if (!/^[0-9a-f]{24}$/.test(K)) { dbg('нет ключа в ссылке (?k=…)'); return; }
  let busy = false, again = false;
  const load = async () => {
    if (busy) { again = true; return; } busy = true;
    try {
      const r = await fetch(`${SUPA}/functions/v1/overlay-stats`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ k: K, ...body }) });
      if (r.ok) { draw(await r.json()); dbg('обновлено ' + new Date().toLocaleTimeString('ru-RU')); } else dbg('сервер: ' + r.status);
    } catch (e) { dbg('нет связи: ' + e.message); }
    finally { busy = false; if (again) { again = false; setTimeout(load, 1500); } }
  };
  load(); setInterval(load, 30000);
  // донат приходит сигналом в тот же канал, что и алерт: обновляемся чуть позже записи
  createClient(SUPA, ANON).channel('overlay:' + K).on('broadcast', { event: 'donation' }, () => setTimeout(load, 1200)).subscribe();
}
