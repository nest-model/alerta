/* Alerta · пошаговая инструкция для iPhone («Команды» + уведомления банков КЗ).
 * Один файл для сайта (/ios/, /ios/help/) и для программы на ПК (alerta-pc/ui/ios-guide.js — точная копия).
 * AlertaIosGuide.render(el, { token, shortcut, getToken, test, check, open })
 *   token    — токен пользователя (на /ios/); без него шаг 1 ведёт на страницу получения токена
 *   shortcut — ссылка iCloud на команду
 *   test()   — отправить тестовый донат → Promise<{ ok, text }>; check() — проверить связь с iPhone
 *   open(url)— как открыть внешнюю ссылку (в программе — системный браузер)
 */
(function () {
  'use strict';
  // запасная ссылка iCloud на команду; основная — в assets/config.js (ALERTA.ios.shortcut). Программа на ПК берёт эту.
  const SHORTCUT = 'https://www.icloud.com/shortcuts/66a33589f57c40b7b8bfafc6a2770462';
  const APPSTORE = 'https://apps.apple.com/app/id915249334';   // «Команды» в App Store
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ── схемы экранов iPhone (не скриншоты: подписи по-русски, как в iOS) ── */
  function phone(title, rows, note) {
    const W = 240, H = 420; let y = 92, body = '';
    for (const r of rows) {
      if (r.gap) { y += r.gap; continue; }
      if (r.head) { body += `<text x="22" y="${y + 14}" font-size="11" fill="#8e8e93">${esc(r.head.toUpperCase())}</text>`; y += 24; continue; }
      const h = r.big ? 54 : 40;
      if (r.btn) {
        body += `<rect x="18" y="${y}" width="${W - 36}" height="${h - 4}" rx="12" fill="${r.btn === 'blue' ? '#0a84ff' : '#2c2c2e'}"/>`
          + `<text x="${W / 2}" y="${y + h / 2 + 2}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${esc(r.t)}</text>`;
      } else {
        body += `<rect x="14" y="${y}" width="${W - 28}" height="${h - 2}" rx="10" fill="#1c1c1e"${r.hl ? ' stroke="#f5c542" stroke-width="2.5"' : ''}/>`;
        if (r.icon) body += `<rect x="24" y="${y + h / 2 - 12}" width="24" height="24" rx="6" fill="${r.icon}"/>` + (r.iconT ? `<text x="36" y="${y + h / 2 + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">${esc(r.iconT)}</text>` : '');
        const tx = r.icon ? 58 : 26;
        body += `<text x="${tx}" y="${y + (r.sub ? h / 2 - 3 : h / 2 + 4)}" font-size="${r.small ? 11 : 13}" fill="#fff" font-weight="${r.bold ? 700 : 500}">${esc(r.t)}</text>`;
        if (r.sub) body += `<text x="${tx}" y="${y + h / 2 + 13}" font-size="11" fill="#8e8e93">${esc(r.sub)}</text>`;
        if (r.toggle != null) body += `<rect x="${W - 66}" y="${y + h / 2 - 12}" width="42" height="24" rx="12" fill="${r.toggle ? '#30d158' : '#3a3a3c'}"/><circle cx="${r.toggle ? W - 36 : W - 54}" cy="${y + h / 2}" r="10" fill="#fff"/>`;
        else if (r.check) body += `<path d="M${W - 46} ${y + h / 2} l6 6 l12 -13" stroke="#0a84ff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
        else if (r.right) body += `<text x="${W - 30}" y="${y + h / 2 + 4}" text-anchor="end" font-size="12" fill="#8e8e93">${esc(r.right)}</text>`;
        else if (r.chev !== false) body += `<path d="M${W - 32} ${y + h / 2 - 6} l6 6 l-6 6" stroke="#5a5a5e" stroke-width="2" fill="none"/>`;
        if (r.tap) body += `<circle cx="${W - 70}" cy="${y + h / 2 + 2}" r="13" fill="rgba(245,197,66,.35)" stroke="#f5c542" stroke-width="2"/>`;
      }
      y += h + 6;
    }
    return `<svg class="ig-ph" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}"><rect x="2" y="2" width="${W - 4}" height="${H - 4}" rx="34" fill="#000" stroke="#3a3a3c" stroke-width="3"/>
      <rect x="${W / 2 - 40}" y="14" width="80" height="22" rx="11" fill="#1c1c1e"/>
      <text x="22" y="72" font-size="19" font-weight="800" fill="#fff">${esc(title)}</text>${body}
      ${note ? `<text x="${W / 2}" y="${H - 18}" text-anchor="middle" font-size="11" fill="#f5c542">${esc(note)}</text>` : ''}</svg>`;
  }
  const BANKS_IOS = ['Kaspi.kz', 'Halyk', 'Freedom', 'Jusan', 'Forte', 'BCC', 'Bereke', 'Home Credit', 'Евразийский', 'Bank RBK', 'Altyn'];
  const PICS = {
    add: phone('Alerta', [{ head: 'Быстрая команда' }, { t: 'Содержимое URL', sub: 'smart-worker · POST', small: true, icon: '#0a84ff', iconT: '↗', chev: false }, { gap: 6 },
      { head: 'Настройка при добавлении' }, { t: 'Токен Alerta', sub: 'нажми и держи → «Вставить»', hl: true, chev: false, tap: true }, { gap: 8 }, { t: 'Добавить быструю команду', btn: 'blue' }], 'iCloud → вставь токен → «Добавить»'),
    run: phone('Мои команды', [{ t: 'Alerta', icon: '#e11d48', iconT: 'A', hl: true, tap: true, chev: false, right: '▶' }, { gap: 12 },
      { head: 'Результат' }, { t: 'Подключено ✓', sub: 'тестовый донат ушёл в оверлей', bold: true, chev: false, icon: '#30d158', iconT: '✓' },
      { t: 'Осталось создать автоматизацию', sub: 'откроется «Команды»', small: true, chev: false }], 'нажми на команду один раз'),
    auto1: phone('Автоматизация', [{ t: 'Новая автоматизация', bold: true, chev: false, right: '+', hl: true, tap: true }, { gap: 6 }, { head: 'Личные' },
      { t: 'Будильник', icon: '#ff9f0a', chev: false }, { t: 'Приложение', icon: '#5e5ce6', chev: false }], '1 · вкладка «Автоматизация» → «+»'),
    auto2: phone('Выбери событие', [{ t: 'Время суток', icon: '#ff9f0a' }, { t: 'Сообщение', icon: '#30d158' }, { t: 'Эл. почта', icon: '#0a84ff' },
      { t: 'Уведомление', icon: '#ff453a', iconT: '!', hl: true, tap: true }, { t: 'Приложение', icon: '#5e5ce6' }], '2 · «Уведомление»'),
    auto3: phone('Приложения', [{ head: 'Выбери свои банки' }, { t: 'Kaspi.kz', icon: '#f14635', iconT: 'K', check: true, hl: true },
      { t: 'Halyk', icon: '#00805f', iconT: 'H', check: true }, { t: 'Freedom', icon: '#64b42d', iconT: 'F', check: true }, { t: 'Jusan', icon: '#ff6b00', iconT: 'J', check: true },
      { t: 'Другие банки…', small: true }], '3 · отметь все свои банки'),
    auto4: phone('Запуск', [{ t: 'Выполнять сразу', check: true, hl: true, tap: true }, { t: 'Спрашивать перед запуском', chev: false },
      { t: 'Уведомлять при запуске', toggle: false, small: true }, { gap: 6 }, { head: 'Действие' }, { t: 'Alerta', icon: '#e11d48', iconT: 'A', check: true, hl: true }], '4 · «Выполнять сразу» → Alerta'),
  };

  const CSS = `.ig{--ig-gold:#f5c542;--ig-ok:#30d158;--ig-bad:#ff6b5e;font-size:15px;line-height:1.55}
  .ig h2{display:flex;align-items:center;gap:10px;margin:0 0 10px;font-size:18px;font-weight:800}
  .ig .ig-n{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#e11d48;color:#fff;font-size:15px;font-weight:800;flex:none}
  .ig-step{background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.1);border-radius:18px;padding:18px;margin-top:14px}
  .ig-cols{display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap}.ig-cols>div{flex:1 1 260px;min-width:0}
  .ig-pics{display:flex;gap:12px;flex-wrap:wrap}.ig-ph{width:180px;max-width:46%;height:auto;flex:none}
  .ig ol,.ig ul{margin:6px 0 0;padding-left:20px}.ig li{margin-bottom:6px}
  .ig-token{font:700 clamp(17px,4.6vw,24px)/1.25 ui-monospace,Consolas,monospace;letter-spacing:.02em;word-break:break-all;background:#0b0b10;border:2px dashed var(--ig-gold);border-radius:14px;padding:16px;margin:8px 0 10px;user-select:all;-webkit-user-select:all}
  .ig-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:14px;padding:14px 20px;font:800 16px inherit;font-family:inherit;cursor:pointer;color:#fff;background:#e11d48;text-decoration:none}
  .ig-btn.ghost{background:transparent;border:1.5px solid rgba(255,255,255,.25)}.ig-btn.wide{width:100%}.ig-btn.big{padding:18px 22px;font-size:18px}
  .ig-row{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}
  .ig-res{margin-top:10px;min-height:22px;font-weight:700}.ig-res.ok{color:var(--ig-ok)}.ig-res.bad{color:var(--ig-bad)}
  .ig-req li b{color:#fff}.ig-mut{color:#9a9aa8;font-size:13px}
  .ig details{margin-top:8px;border-top:1px solid rgba(255,255,255,.08);padding-top:8px}.ig summary{cursor:pointer;font-weight:800}
  .ig a:not(.ig-btn){color:var(--ig-gold)}
  .ig code{background:#0b0b10;padding:1px 6px;border-radius:6px;font-size:13px}
  .ig-banks{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.ig-banks span{background:#1c1c1e;border:1px solid rgba(255,255,255,.12);border-radius:999px;padding:3px 10px;font-size:13px}
  .ig-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99;background:#30d158;color:#04130a;font-weight:800;padding:14px 18px;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.45);max-width:92vw;text-align:center}`;

  function toast(text) {
    const t = document.createElement('div'); t.className = 'ig-toast'; t.setAttribute('role', 'status'); t.textContent = text;
    document.body.appendChild(t); setTimeout(() => t.remove(), 3200);
  }

  function render(el, o = {}) {
    if (!document.getElementById('ig-css')) { const s = document.createElement('style'); s.id = 'ig-css'; s.textContent = CSS; document.head.appendChild(s); }
    const open = o.open || (u => window.open(u, '_blank', 'noopener'));
    // ссылку на команду меняют в assets/config.js (ALERTA.ios.shortcut), без правки кода
    const cfgLink = window.ALERTA && window.ALERTA.ios && window.ALERTA.ios.shortcut;
    o = Object.assign({ shortcut: cfgLink || SHORTCUT }, o);
    const banks = BANKS_IOS.map(b => `<span>${esc(b)}</span>`).join('');
    const tokenBox = o.token
      ? `<div class="ig-token" id="igTok">${esc(o.token)}</div><div class="ig-row"><button class="ig-btn ghost" id="igCopy">Скопировать токен</button></div>
         <div class="ig-mut" style="margin-top:8px">Сохрани токен в «Заметки». Никому не показывай: с ним можно слать алерты на твой стрим.</div>`
      : `<p>Токен выдаёт страница <b>Alerta для iPhone</b>. Открой её на этом iPhone в Safari: там токен и кнопка «Установить команду», которая сама его скопирует.</p>
         <div class="ig-row"><a class="ig-btn" data-ext="${esc(o.tokenPage || 'https://nest-model.github.io/alerta/ios/')}" href="${esc(o.tokenPage || 'https://nest-model.github.io/alerta/ios/')}">Получить токен</a></div>`;
    el.innerHTML = `<div class="ig">
      <div class="ig-step ig-req"><h2>Что нужно</h2><ul>
        <li><b>iPhone с iOS 27 или новее</b>: Настройки → Основные → Об этом устройстве → Версия iOS.</li>
        <li><b>Приложение «Команды»</b> (Shortcuts). Удалил? <a href="${APPSTORE}" data-ext="${APPSTORE}">Скачать в App Store</a> бесплатно.</li>
        <li><b>Уведомления банков включены</b>: Настройки → Уведомления → твой банк → «Допуск уведомлений». В самом банке уведомления о поступлениях тоже должны быть включены. Подходят все банки Казахстана:<div class="ig-banks">${banks}<span>и другие</span></div></li>
        <li>Интернет на iPhone во время стрима.</li>
        <li><b>Компьютер не нужен.</b> iPhone отправляет донат на сервер Alerta, а алерт показывает ссылка оверлея в OBS или TikTok LIVE Studio. Если запущена Alerta для ПК в режиме iPhone, донаты придут и в неё: топы, цели, озвучка.</li></ul></div>

      <div class="ig-step"><h2><span class="ig-n">1</span>Установи команду — одна кнопка</h2>${tokenBox}<div class="ig-cols"><div>
        <div class="ig-row"><a class="ig-btn wide big" id="igInstall" href="${esc(o.shortcut || '#')}">Установить команду</a></div>
        <ol>
          <li>Нажми «Установить команду».${o.token ? ' Токен скопируется сам.' : ''} Откроется iCloud.</li>
          <li>Нажми <b>«Добавить быструю команду»</b> (или «Настроить команду»).</li>
          <li>В поле <b>«Токен Alerta»</b> нажми и держи → <b>«Вставить»</b> → <b>«Добавить»</b>.</li>
        </ol></div><div class="ig-pics">${PICS.add}</div></div></div>

      <div class="ig-step"><h2><span class="ig-n">2</span>Запусти команду один раз</h2><div class="ig-cols"><div>
        <ol>
          <li>Открой «Команды» → «Мои команды» → нажми на <b>Alerta</b>.</li>
          <li>iOS спросит, можно ли отправить данные на <code>supabase.co</code> — нажми <b>«Всегда разрешать»</b>.</li>
          <li>Появится <b>«Подключено ✓»</b>, а в оверлее — тестовый алерт на 100 ₸. Потом команда покажет «Осталось создать автоматизацию» и откроет «Команды».</li>
        </ol></div><div class="ig-pics">${PICS.run}</div></div></div>

      <div class="ig-step"><h2><span class="ig-n">3</span>Автоматизация на уведомления банков</h2>
        <p class="ig-mut" style="margin-top:0">Apple не разрешает ставить автоматизацию по ссылке, поэтому этот шаг делается руками — 4 касания.</p>
        <ol>
          <li>«Команды» → вкладка <b>«Автоматизация»</b> → <b>«+»</b>.</li>
          <li>Выбери событие <b>«Уведомление»</b>.</li>
          <li>Приложение: отметь <b>все свои банки</b> (Kaspi.kz, Halyk, Freedom…).</li>
          <li><b>«Выполнять сразу»</b>, выключи «Уведомлять при запуске» → «Далее» → команда <b>Alerta</b> → «Готово».</li>
        </ol>
        <div class="ig-pics" style="margin-top:12px">${PICS.auto1}${PICS.auto2}${PICS.auto3}${PICS.auto4}</div>
        <p style="margin-bottom:0"><b>Можно выбрать только одно приложение?</b> Тогда сделай одну такую автоматизацию на каждый банк: те же 4 шага, меняется только банк. Команда Alerta у всех одна.</p></div>

      <div class="ig-step"><h2><span class="ig-n">4</span>Проверь</h2>
        ${o.test ? `<div class="ig-row"><button class="ig-btn" id="igTest">Отправить тестовый донат</button>${o.check ? '<button class="ig-btn ghost" id="igCheck">Проверить связь с iPhone</button>' : ''}</div><div class="ig-res" id="igRes"></div>`
          : `<p>На странице с токеном нажми <b>«Отправить тестовый донат»</b>: должен появиться ответ <b>«Подключено ✓»</b> и алерт в оверлее.</p>`}
        <p class="ig-mut">Тест проверяет токен и оверлей. Полную проверку даст настоящий перевод, например 100 ₸ себе с другой карты: алерт появится через 1–3 секунды. Покупки, оплаты, коды и реклама банков донатом не считаются.</p></div>

      <div class="ig-step"><h2>Если не работает</h2>
        <details open><summary>Нет уведомлений банка</summary><ul>
          <li>Настройки → Уведомления → твой банк: «Допуск уведомлений», «Заблокированный экран», «Баннеры».</li>
          <li>В приложении банка: Профиль → Настройки → Уведомления → поступления включены.</li>
          <li>«Сводка уведомлений» (Настройки → Уведомления): банк <b>не</b> должен быть в сводке, иначе уведомление придёт позже.</li></ul></details>
        <details><summary>Автоматизация спрашивает перед запуском</summary><ul>
          <li>Открой автоматизацию → <b>«Выполнять сразу»</b> вместо «Спрашивать перед запуском».</li>
          <li>Выключи «Уведомлять при запуске».</li></ul></details>
        <details><summary>Включён «Фокус» или «Не беспокоить»</summary><ul>
          <li>В режиме фокуса уведомления банка не приходят, и команда не запускается.</li>
          <li>Настройки → Фокусирование → твой фокус → «Приложения» → добавь свои банки. Или выключи фокус на время стрима.</li></ul></details>
        <details><summary>Команда пишет «Нет токена» или «Токен не найден»</summary><ul>
          <li>Удали команду Alerta и нажми «Установить команду» ещё раз (шаг 1). Вставь токен целиком: <code>ak_</code> и 32 символа.</li>
          <li>Токен с другого телефона или браузера — другой. Восстанови свой на странице с токеном.</li>
          <li>Кнопка «Проверить связь с iPhone» покажет, когда команда обращалась к Alerta.</li></ul></details>
        <details><summary>Старая версия iOS</summary><ul>
          <li>Автоматизация по уведомлению приложения есть в iOS 27 и новее. Настройки → Основные → Обновление ПО.</li></ul></details>
        <details><summary>Всё настроено, но алерта нет</summary><ul>
          <li>Оверлей (ссылка алерта) должен быть открыт в OBS / TikTok LIVE Studio во время доната.</li>
          <li>Режим энергосбережения и «Экранное время → Ограничения» могут блокировать «Команды». Проверь, что iPhone в сети.</li>
          <li>Запусти «Команды» → Alerta вручную: если iPhone пишет об ошибке сети, разреши «Командам» мобильные данные (Настройки → Сотовая связь).</li></ul></details>
      </div></div>`;
    el.querySelectorAll('[data-ext]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(a.dataset.ext); }));
    const copy = async () => {
      try { await navigator.clipboard.writeText(o.token); return true; }
      catch (_) {
        const r = document.createRange(); r.selectNodeContents(el.querySelector('#igTok')); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
        try { return document.execCommand('copy'); } catch (__) { return false; }
      }
    };
    const cb = el.querySelector('#igCopy');
    if (cb) cb.onclick = async () => { const ok = await copy(); cb.textContent = ok ? 'Скопировано ✓' : 'Выдели и скопируй вручную'; setTimeout(() => cb.textContent = 'Скопировать токен', 1800); };
    // одна кнопка: токен в буфер → всплывашка → iCloud-ссылка в этой же вкладке (Safari не блокирует переход)
    el.querySelector('#igInstall').addEventListener('click', async e => {
      e.preventDefault();
      const ok = o.token ? await copy() : false;
      if (o.token) toast(ok ? 'Токен скопирован — вставь при установке' : 'Скопируй токен вручную и вставь при установке');
      setTimeout(() => (o.open ? open(o.shortcut) : location.assign(o.shortcut)), o.token ? 1100 : 0);
    });
    const res = el.querySelector('#igRes'), show = (r) => { res.className = 'ig-res ' + (r.ok ? 'ok' : 'bad'); res.textContent = r.text; };
    const tb = el.querySelector('#igTest'); if (tb) tb.onclick = async () => { res.className = 'ig-res'; res.textContent = 'Отправляю…'; tb.disabled = true; try { show(await o.test()); } finally { tb.disabled = false; } };
    const ck = el.querySelector('#igCheck'); if (ck) ck.onclick = async () => { res.className = 'ig-res'; res.textContent = 'Проверяю…'; show(await o.check()); };
  }
  window.AlertaIosGuide = { render, SHORTCUT, toast };
})();
