// Башня босів: малюнки кодом (Влад 20.12 19:07 — боси й вигляд башні кодом, без Higgsfield).
// TWA.boss(f, {img}) — малюнок боса гри з ефектами теми поверху, TWA.variant(f, lang) — назва теми. Розріз башні прибрано 20.12 19:41 (Влад: поверхи двічі) — екран башні як Болото відьми.
(function () {
  const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // Влад 20.12 19:25: боси — мальований арт гри, а кодом — перефарбування під поверх, сяйво, частинки, срібна рамка на 10-х (корону прибрано 19:35), золота — світових.
  // 19 тем: [поворот відтінку, насиченість, колір сяйва, частинки, назва uk/en/ru]; тема = (f-1)/8 — 8 сусідніх поверхів мають різних босів гри, кожне коло — нова тема
  const TH = [
    [0, 1, '#e07a52', 'ash', 'Попіл', 'Ash', 'Пепел'], [-25, 1.35, '#e0484e', 'ember', 'Кров', 'Blood', 'Кровь'], [175, .9, '#7fd4ff', 'snow', 'Крига', 'Frost', 'Лёд'],
    [80, 1.2, '#8bea5a', 'spore', 'Отрута', 'Venom', 'Яд'], [240, .7, '#a97bff', 'ash', 'Тінь', 'Shadow', 'Тень'], [25, 1.4, '#f2c14e', 'ember', 'Золото', 'Gold', 'Золото'],
    [150, .8, '#5ff0d0', 'snow', 'Примара', 'Spectre', 'Призрак'], [300, 1.1, '#e05ad0', 'spore', 'Чума', 'Plague', 'Чума'], [15, .85, '#d08a4a', 'ash', 'Іржа', 'Rust', 'Ржавчина'],
    [205, 1.2, '#8fb0ff', 'star', 'Зорі', 'Stars', 'Звёзды'], [100, .9, '#7fbf5a', 'spore', 'Болото', 'Bog', 'Болото'], [-10, 1.5, '#ff7a2a', 'ember', 'Полум\'я', 'Flame', 'Пламя'],
    [225, .6, '#6a5aff', 'star', 'Безодня', 'Abyss', 'Бездна'], [40, .5, '#e8dcc0', 'ash', 'Кістка', 'Bone', 'Кость'], [190, 1.3, '#5ad0ff', 'spark', 'Гроза', 'Storm', 'Гроза'],
    [270, .9, '#d0c8ff', 'star', 'Місяць', 'Moon', 'Луна'], [-5, 1.6, '#ff5a1a', 'ember', 'Магма', 'Magma', 'Магма'], [120, 1.1, '#4ae0a0', 'spark', 'Нефрит', 'Jade', 'Нефрит'],
    [-35, 1.3, '#c02040', 'ember', 'Багрянець', 'Crimson', 'Багрянец']];
  const LI = { uk: 0, en: 1, ru: 2 };
  const theme = (f) => TH[Math.floor((f - 1) / 8) % TH.length];
  const variant = (f, lang) => theme(f)[4 + (LI[lang] ?? 0)];
  // частинки над малюнком (SVG 100×100, анімація CSS)
  function parts(kind, col, n, seed) {
    const R = rng(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const x = (R() * 100).toFixed(1), y = (40 + R() * 60).toFixed(1), r = (kind === 'snow' ? .6 + R() * .9 : kind === 'star' ? .4 + R() * .6 : .5 + R() * 1).toFixed(2), d = (R() * 4).toFixed(2), t = (3 + R() * 4).toFixed(2);
      const c = kind === 'snow' ? '#eaf6ff' : kind === 'ash' ? '#bfb4ac' : col;
      s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" class="twa-p twa-${kind}" style="animation-delay:-${d}s;animation-duration:${t}s"/>`;
    }
    return s;
  }
  // o: {img, k, small}; повертає HTML: малюнок гри з фільтром теми + накладка SVG
  function boss(f, o) {
    const T = theme(f), wb = f % 25 === 0, ten = f % 10 === 0, id = 'twa' + f + (o.k || ''), sm = o.small;
    const filt = wb ? 'contrast(1.08) saturate(1.15)' : `hue-rotate(${T[0]}deg) saturate(${T[1]}) contrast(1.06)`;
    return `<div class="twa-bx${wb ? ' wb' : ten ? ' t10' : ''}${o.cls ? ' ' + o.cls : ''}" style="--gc:${T[2]}"><img src="${o.img}" alt="" ${sm ? 'loading="lazy"' : ''} style="filter:${filt}">
<svg viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="${id}v" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient>
<linearGradient id="${id}f" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${T[2]}" stop-opacity="${wb ? .55 : ten ? .5 : .4}"/><stop offset=".45" stop-color="${T[2]}" stop-opacity="0"/></linearGradient></defs>
<rect width="100" height="100" fill="url(#${id}f)" class="twa-gl"/><rect width="100" height="100" fill="url(#${id}v)"/>${sm ? '' : parts(T[3], T[2], wb ? 26 : 16, f)}
<g class="twa-sh"><ellipse cx="50" cy="55" rx="46" ry="44" fill="${T[2]}" fill-opacity=".14" stroke="${T[2]}" stroke-width="1.2"/></g></svg></div>`;
  }
  const CSS = `.twa-bx{position:relative;width:100%;height:100%;overflow:hidden;background:#0b090d}.twa-bx>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform-origin:50% 90%;animation:twaBr 3.4s ease-in-out infinite}
.twa-bx>svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.twa-bx.wb{box-shadow:inset 0 0 0 2px #f2c14e,inset 0 0 18px #f2c14e88}.twa-bx.t10{box-shadow:inset 0 0 0 2px #c9d2dc,inset 0 0 16px var(--gc)}
.twa-gl{animation:twaEg 2.8s ease-in-out infinite}.twa-p{animation:twaUp 5s linear infinite}.twa-snow{animation-name:twaDn}.twa-star,.twa-spark{animation-name:twaTw}
.twa-sh{opacity:0;transition:opacity .25s}.sh>.twa-bx .twa-sh{opacity:1}.hit>.twa-bx>img{animation:twaHit .28s ease-out}.wind>.twa-bx>img{animation:twaWind .5s ease-in-out infinite alternate;filter:sepia(.4) saturate(2) hue-rotate(-20deg)!important}
@keyframes twaBr{50%{transform:scale(1.012,.992)}}@keyframes twaEg{50%{opacity:.55}}@keyframes twaUp{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(-45px);opacity:0}}
@keyframes twaDn{0%{transform:translateY(-50px);opacity:0}15%{opacity:1}100%{transform:translateY(5px);opacity:0}}@keyframes twaTw{50%{opacity:.15}}
@keyframes twaHit{20%{transform:translateX(-4px);filter:brightness(2)}60%{transform:translateX(3px)}}@keyframes twaWind{to{transform:translateY(-3px) scale(1.04)}}`;
  if (typeof document !== 'undefined' && !document.getElementById('twa-css')) { const st = document.createElement('style'); st.id = 'twa-css'; st.textContent = CSS; document.head.appendChild(st); }
  window.TWA = { boss, variant };
})();
