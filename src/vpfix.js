/* 25.12 (Влад: «Екран злітає, і не тільки у підземелі»): гра обрізана по висоті, нижче — чорна смуга.
   Так буває в Telegram на Android, коли він і далі тримає місце під уже закриту клавіатуру (BotWebViewSheet: відступ keyboardInset).
   Сама сторінка висоту свого вікна не міняє, тому просимо Telegram перерахувати її. Сходинки, лише коли екран справді обрізаний:
   1) прибрати фокус + expand; 2) на мить повний екран і назад (Telegram 8.0+) — тоді він заново питає в Android розмір клавіатури;
   3) плашка: дотик відкриває клавіатуру й одразу закриває її. На справному екрані модуль нічого не робить. */
(function () {
  const w = window.Telegram && window.Telegram.WebApp;
  if (!w || !/^android/.test(w.platform || '')) return;
  const LOW = .65, HOLD = 1500, STEP = 1500, PULSES = 2;
  const TX = { uk: ['Екран обрізався', 'Торкнись, щоб розгорнути'], ru: ['Экран обрезался', 'Коснись, чтобы развернуть'],
    en: ['The screen got cut off', 'Tap to restore it'], es: ['La pantalla se ha cortado', 'Toca para restaurarla'] };
  const tx = () => TX[document.documentElement.lang] || TX.en;
  const typing = () => { const a = document.activeElement; return !!a && (a.tagName === 'TEXTAREA' || a.isContentEditable || (a.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|range|color|file)$/.test(a.type))); };
  const awake = () => !document.hidden && w.isActive !== false;
  const cut = () => screen.height > screen.width && window.innerHeight > 0 && window.innerHeight < screen.height * LOW;
  let since = 0, step = 0, next = 0, pulses = 0, back = 0, bar = null, tapped = false;

  function leaveFull() { // з повного екрана виходимо завжди, навіть якщо перша спроба не вдалась
    if (!back) return;
    if (w.isFullscreen) { try { w.exitFullscreen(); } catch (e) { /* повторимо на наступному кроці */ } }
    else if (Date.now() - back > 4000) back = 0;
  }
  function pulse() {
    if (pulses >= PULSES || w.isFullscreen || !(w.isVersionAtLeast && w.isVersionAtLeast('8.0')) || !w.requestFullscreen) return false;
    pulses++; back = Date.now();
    try { w.requestFullscreen(); } catch (e) { back = 0; return false; }
    setTimeout(leaveFull, 700);
    return true;
  }
  function hideBar() { if (bar) bar.remove(); bar = null; }
  function showBar() {
    if (bar) return;
    bar = document.createElement('button'); bar.id = 'vpfix'; bar.type = 'button';
    bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9998;padding:12px 14px;border:1px solid #e2b97a;border-radius:14px;background:#1d1922;color:#f5d9a6;font:700 14px/1.35 system-ui,sans-serif;text-align:center;box-shadow:0 6px 24px #000c';
    const t = tx(), b = document.createElement('span'); b.textContent = t[0]; const s = document.createElement('small');
    s.textContent = t[1]; s.style.cssText = 'display:block;font-weight:400;opacity:.85'; bar.append(b, s);
    bar.onclick = () => {
      const i = document.createElement('input'); i.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';
      document.body.appendChild(i); i.focus({ preventScroll: true }); hideBar();
      setTimeout(() => { i.blur(); setTimeout(() => i.remove(), 300); }, 700);
      tapped = true; // не допомогло (або це справді розділений екран) — більше не набридаємо
    };
    document.body.appendChild(bar);
  }
  function tick() {
    if (back) { if (Date.now() - back > 700) leaveFull(); if (w.isFullscreen) return; }
    if (!awake() || typing() || !cut()) { since = 0; if (!cut()) { step = 0; tapped = false; hideBar(); } return; }
    const n = Date.now();
    if (!since) { since = n; return; }
    if (n - since < HOLD || n < next) return;
    next = n + STEP; step++;
    if (step === 1) { try { document.activeElement && document.activeElement.blur && document.activeElement.blur(); w.expand(); } catch (e) { /* старий клієнт */ } return; }
    if (step === 2 && pulse()) { next = n + 3000; return; }
    if (!tapped) showBar();
  }
  setInterval(tick, 500);
})();
