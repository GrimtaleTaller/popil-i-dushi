// 06.12 (Влад: «промалюємо нагороди кланам за скорпіона» → «Вікно нагородження»): учасники 5 найкращих кланів гонки
// етапу Піщаного скорпіона (30.11–06.12) при першому вході після підсумків (нд 06.12 19:00 UTC) бачать на весь екран,
// як реліквія клану вилазить із піску: місце, назва, бонус Зали й відзнака на вимпелі. Лише кодом, з наявного арту.
// window.relicWin(p, X) кличе raceWinChk у game.js: p = V.pen ([назва клану, рамка, місце 1–5]) — ті самі рядки
// rating_rewards kind race, за якими тригер relic_cyc видає реліквію (1 Жало … 5 Серце піску, +(6 − місце)%).
// X = {T, penI, fxOn, haptic, go, lang} з game.js. Повертає true на тижні 06.12 19:00 – 13.12 19:00 UTC: тоді звичайне
// вікно відзнаки не показується (відзнака є тут). Показ — раз на клан і місце (localStorage relWin).
// Вимкнені «Ефекти» в грі або «менше руху» в телефоні — без анімації, одразу підсумок.
(function () {
  const FROM = Date.UTC(2026, 11, 6, 19, 0), TO = Date.UTC(2026, 11, 13, 19, 0);
  const RK = ['sting', 'claw', 'shell', 'eye', 'heart'];
  const TX = {
    uk: { tag: '🦂 Етап Піщаного скорпіона · 30.11–06.12', ttl: '🏆 {p} в гонці кланів!', sub: 'Реліквія клану', got: 'Клан «{c}» поставив її у Залу реліквій.', bon: '+{n}% золота з ворогів і +{n}% досвіду кожному учаснику клану — назавжди', ins: '«{i}» на вимпелі клану — на тиждень', go: '🏛️ До Зали реліквій', ok: 'Чудово', skip: 'торкнись, щоб пропустити',
      pl: ['1-ше місце', '2-ге місце', '3-тє місце', '4-те місце', '5-те місце'], rel: ['Жало Скорпіона', 'Клешня Скорпіона', 'Панцир Скорпіона', 'Око пустелі', 'Серце піску'] },
    ru: { tag: '🦂 Этап Песчаного скорпиона · 30.11–06.12', ttl: '🏆 {p} в гонке кланов!', sub: 'Реликвия клана', got: 'Клан «{c}» поставил её в Зал реликвий.', bon: '+{n}% золота с врагов и +{n}% опыта каждому участнику клана — навсегда', ins: '«{i}» на вымпеле клана — на неделю', go: '🏛️ В Зал реликвий', ok: 'Отлично', skip: 'коснись, чтобы пропустить',
      pl: ['1-е место', '2-е место', '3-е место', '4-е место', '5-е место'], rel: ['Жало Скорпиона', 'Клешня Скорпиона', 'Панцирь Скорпиона', 'Око пустыни', 'Сердце песка'] },
    en: { tag: '🦂 Sand Scorpion stage · 30.11–06.12', ttl: '🏆 {p} in the clan race!', sub: 'Clan relic', got: 'Clan «{c}» placed it in the Hall of Relics.', bon: '+{n}% gold from enemies and +{n}% XP for every clan member — forever', ins: '«{i}» on the clan banner — for a week', go: '🏛️ To the Hall of Relics', ok: 'Great', skip: 'tap to skip',
      pl: ['1st place', '2nd place', '3rd place', '4th place', '5th place'], rel: ['Scorpion’s Sting', 'Scorpion’s Claw', 'Scorpion’s Shell', 'Eye of the Desert', 'Heart of Sand'] }
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  const CSS = `.rfx{position:fixed;inset:0;z-index:9150;display:flex;flex-direction:column;overflow-x:hidden;overflow-y:auto;-webkit-overflow-scrolling:touch;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;--g:#ffc96b;color:#fff;font-family:inherit}
.rfx .bg{position:fixed;inset:0;background:#120c07 center/cover no-repeat;opacity:0;animation:rfxIn .5s ease-out forwards}
.rfx .bg::after{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 34%,#2b1a0a55 0,#0c0805e8 72%)}
.rfx .in{position:relative;margin:auto 0;padding:max(48px,calc(env(safe-area-inset-top) + 40px)) 0 max(14px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center}
.rfx .st{position:relative;flex:none;width:min(62vw,264px,36vh);height:min(62vw,264px,36vh)}
.rfx .rays{position:absolute;inset:-58%;border-radius:50%;background:repeating-conic-gradient(var(--g) 0deg 6deg,#0000 6deg 22deg);-webkit-mask:radial-gradient(circle,#000 12%,#0000 64%);mask:radial-gradient(circle,#000 12%,#0000 64%);opacity:0;animation:rfxRay .7s 1.75s forwards,rfxSpin 18s linear infinite}
.rfx .halo{position:absolute;inset:-26%;border-radius:50%;background:radial-gradient(circle,#ffe2a3cc 0,var(--g) 18%,#0000 62%);opacity:0;animation:rfxHalo 1.1s 1.7s ease-out forwards}
.rfx .dune{position:absolute;left:-34%;right:-34%;bottom:-4%;height:26%;border-radius:50% 50% 0 0/100% 100% 0 0;background:radial-gradient(ellipse at 50% 0,#d9a35a 0,#a8732f 38%,#5e3b14 78%,#2e1c09);box-shadow:0 -4px 16px #0007;opacity:0;animation:rfxIn .5s .2s forwards}
.rfx .vx{position:absolute;left:-12%;right:-12%;bottom:4%;height:34%;transform:scaleY(.34);opacity:0;animation:rfxIn .5s .25s ease-out forwards,rfxClose .7s 2s ease-in forwards}
.rfx .vx i{position:absolute;inset:0;border-radius:50%;background:repeating-conic-gradient(#c9924b 0deg 14deg,#7a4f22 14deg 30deg,#e8bb72 30deg 38deg,#5a3815 38deg 52deg);box-shadow:0 0 30px #000c inset,0 0 26px #e0a75a55;animation:rfxSpin 2.2s linear infinite}
.rfx .vx i+i{inset:22%;background:radial-gradient(circle,#1a0f06 0,#3d2610 55%,#0000 72%);box-shadow:none;animation:none}
.rfx .well{position:absolute;left:-20%;right:-20%;top:-30%;bottom:17%;overflow:hidden}
.rfx .rel{position:absolute;left:21%;right:21%;top:31%;bottom:-18%;transform:translateY(112%);animation:rfxRise 1.15s .85s cubic-bezier(.2,.9,.3,1.04) forwards}
.rfx .rel img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 0 14px var(--g)) drop-shadow(0 6px 10px #000a)}
.rfx .sp{position:absolute;left:50%;bottom:17%;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:#e9c07f;box-shadow:0 0 4px #ffd99a;opacity:0}
.rfx .fl{position:absolute;inset:-40%;border-radius:50%;background:radial-gradient(circle,#fff8e2 0,var(--g) 26%,#0000 66%);opacity:0;pointer-events:none;animation:rfxFlash .7s 1.8s ease-out forwards}
.rfx .cap{position:relative;flex:none;width:min(92vw,420px);margin-top:16px;text-align:center;opacity:0;transform:translateY(14px);animation:rfxCap .55s 2.15s ease-out forwards}
.rfx .tg{font-size:12px;font-weight:700;letter-spacing:.04em;color:#f0cf98;opacity:.9}
.rfx h3{margin:6px 0 2px;font-size:20px;font-weight:800;color:#fff;text-shadow:0 0 12px var(--g),0 2px 0 #000}
.rfx .nm{font-size:25px;font-weight:900;color:var(--g);text-shadow:0 0 16px #ff9f3a88,0 2px 0 #000;line-height:1.15}
.rfx .sb{font-size:12px;color:#fff9;margin-top:1px}
.rfx .gt{margin:8px 0 0;font-size:14px;color:#f3e6d2}
.rfx .bn{margin:9px auto 0;padding:8px 12px;border-radius:12px;background:linear-gradient(180deg,#3b2813e6,#21160ae6);border:1px solid #e3ae5f66;box-shadow:0 0 14px #ffb84a33 inset;font-size:14px;font-weight:700;color:#ffe3ad;max-width:360px}
.rfx .ins{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:8px;font-size:13px;color:#e9dcc6}
.rfx .ins .pen{flex:none;display:inline-flex}
.rfx .bt{display:flex;flex-direction:column;align-items:center;gap:8px;margin-top:14px}
.rfx .bt button{min-width:220px;padding:12px 20px;border:0;border-radius:12px;font:inherit;font-weight:800;font-size:16px;cursor:pointer}
.rfx .bt .p{color:#1b1206;background:linear-gradient(180deg,#ffe7a0,var(--g));box-shadow:0 0 18px #ffb84a99}
.rfx .bt .s{min-width:160px;padding:9px 18px;font-size:14px;color:#f3e6d2;background:#ffffff14;border:1px solid #ffffff2a}
.rfx .x{position:fixed;right:12px;top:max(12px,env(safe-area-inset-top));width:34px;height:34px;border:0;border-radius:50%;background:#b3262b;color:#fff;font:800 16px/34px system-ui,sans-serif;padding:0;box-shadow:0 2px 8px #0008;opacity:0;pointer-events:none;animation:rfxIn .3s 2.4s forwards;z-index:3}
.rfx .skip{position:fixed;left:0;right:0;bottom:max(14px,env(safe-area-inset-bottom));text-align:center;font-size:12px;color:#fff8;opacity:0;animation:rfxIn .4s .7s forwards,rfxOut .3s 2.1s forwards;pointer-events:none;z-index:2}
.rfx.out{animation:rfxOut .25s forwards}
.rfx.fin .bg,.rfx.fin .dune,.rfx.fin .x{animation:rfxIn .01s forwards!important}
.rfx.fin .x{pointer-events:auto}
.rfx.fin .cap{animation:rfxCap .01s forwards!important}
.rfx.fin .vx,.rfx.fin .skip,.rfx.fin .sp,.rfx.fin .fl{display:none}
.rfx.fin .rel{animation:none;transform:none}
.rfx.fin .rays{animation:rfxRay .01s forwards,rfxSpin 18s linear infinite}
.rfx.fin .halo{animation:rfxHalo .01s forwards}
.rfx.fin .rel img{animation:rfxBob 3.4s ease-in-out infinite}
.rfx.still .rays{animation:rfxRay .01s forwards!important}
.rfx.still .rel img{animation:none!important}
@keyframes rfxIn{to{opacity:1}}
@keyframes rfxOut{to{opacity:0}}
@keyframes rfxSpin{to{rotate:360deg}}
@keyframes rfxRay{to{opacity:.55}}
@keyframes rfxHalo{0%{opacity:0;transform:scale(.5)}60%{opacity:1;transform:scale(1.08)}100%{opacity:.8;transform:scale(1)}}
@keyframes rfxClose{to{opacity:0;transform:scaleY(.34) scale(.15)}}
@keyframes rfxRise{0%{transform:translateY(112%) rotate(-3deg)}55%{transform:translateY(18%) rotate(2deg)}80%{transform:translateY(-4%) rotate(-1deg)}100%{transform:none}}
@keyframes rfxBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3.5%)}}
@keyframes rfxFlash{0%{opacity:0;transform:scale(.4)}30%{opacity:.95}100%{opacity:0;transform:scale(1.15)}}
@keyframes rfxCap{to{opacity:1;transform:none}}
@keyframes rfxSp{0%{opacity:0;transform:translate(0,0)}12%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y))}}
@media (max-height:640px){.rfx .in{padding-top:max(44px,calc(env(safe-area-inset-top) + 36px))}.rfx .st{width:min(56vw,30vh);height:min(56vw,30vh)}.rfx .cap{margin-top:10px}.rfx h3{font-size:18px}.rfx .nm{font-size:21px}.rfx .gt,.rfx .bn{font-size:13px}.rfx .bt{margin-top:10px;gap:6px}.rfx .bt button{padding:10px 18px}.rfx .bt .s{padding:8px 16px}}`;

  let shownK = '';
  function busyFx() { return document.hidden || !!document.getElementById('boot') || !!document.querySelector('.hfx,.gtafx,.rfx') }
  function show(p, X, tries) {
    if (busyFx()) { if ((tries || 0) < 60) setTimeout(() => show(p, X, (tries || 0) + 1), 700); return }
    const L = TX[X.lang] || TX.uk, tx = (k, o) => { let s = L[k]; if (o) for (const a in o) s = s.split('{' + a + '}').join(o[a]); return s };
    const gT = (k, d) => { try { const s = X.T(k); return s && s !== k ? s : d } catch (e) { return d } }; // тексти гри (назви відзнак, місць, реліквій), інакше свої
    const hap = k => { try { X.haptic && X.haptic(k) } catch (e) { } };
    let anim = true; try { anim = X.fxOn ? !!X.fxOn() : true } catch (e) { } try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) anim = false } catch (e) { }
    const i = p[2] - 1, k = RK[i], n = 6 - p[2];
    if (!document.getElementById('rfxCss')) { const s = document.createElement('style'); s.id = 'rfxCss'; s.textContent = CSS; document.head.appendChild(s) }
    const ins = gT('race_ins_' + p[2], ''); let pen = ''; try { pen = X.penI ? X.penI(p, 36) : '' } catch (e) { }
    let sp = ''; if (anim) for (let j = 0; j < 16; j++) { const a = (j / 16) * Math.PI - Math.PI, d = 70 + Math.random() * 90; sp += `<i class="sp" style="--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d * 0.9 - 20).toFixed(0)}px;animation:rfxSp ${(0.7 + Math.random() * 0.5).toFixed(2)}s ${(0.9 + Math.random() * 0.6).toFixed(2)}s ease-out forwards"></i>` }
    const el = document.createElement('div'); el.className = 'rfx' + (anim ? '' : ' fin still'); el.setAttribute('role', 'dialog');
    el.innerHTML = `<div class="bg" style="background-image:url(assets/scorp/bg.jpg?v=1)"></div><button class="x" aria-label="✕">✕</button>
<div class="in"><div class="st"><div class="halo"></div><div class="rays"></div><div class="dune"></div><div class="vx"><i></i><i></i></div><div class="well"><div class="rel"><img src="assets/relic/${k}.webp?v=1" alt=""></div></div>${sp}<div class="fl"></div></div>
<div class="cap"><div class="tg">${tx('tag')}</div><h3>${tx('ttl', { p: esc(gT('race_pl_' + p[2], L.pl[i])) })}</h3><div class="nm">${esc(gT('rel_' + k, L.rel[i]))}</div><div class="sb">${tx('sub')}</div>
<p class="gt">${tx('got', { c: esc(p[0]) })}</p><div class="bn">✨ ${tx('bon', { n })}</div>${ins ? `<div class="ins">${pen}<span>${tx('ins', { i: esc(ins) })}</span></div>` : ''}
<div class="bt"><button class="p" data-go="1">${tx('go')}</button><button class="s">${tx('ok')}</button></div></div></div>${anim ? `<div class="skip">${tx('skip')}</div>` : ''}`;
    document.body.appendChild(el);
    const t1 = anim ? setTimeout(() => hap('medium'), 950) : 0, t2 = anim ? setTimeout(() => hap('heavy'), 1850) : (hap('heavy'), 0);
    const t3 = anim ? setTimeout(() => el.classList.add('fin'), 2750) : 0; // після анімації кнопки працюють звичайно
    const close = go => { if (!el.isConnected || el.classList.contains('out')) return; clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); el.classList.add('out'); setTimeout(() => el.remove(), 260);
      if (go && X.go) { try { X.go() } catch (e) { } } };
    el.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!el.classList.contains('fin')) { e.stopPropagation(); el.classList.add('fin'); clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); hap('light'); return } // під час анімації будь-який тап лише пропускає її
      if (!b) return; close(b.dataset.go === '1');
    });
  }
  window.relicWin = function (p, X) {
    const now = Date.now(); if (now < FROM || now >= TO) return false;
    if (!(p && p[0] && p[2] >= 1 && p[2] <= 5)) return false;
    X = X || {}; const k = 'sco|' + p[0] + '|' + p[2];
    if (shownK === k) return true; shownK = k; // кличеться на кожне оновлення гри — далі лише раз за сесію
    let seen = ''; try { seen = localStorage.getItem('relWin') || '' } catch (e) { }
    if (seen === k) return true;
    try { localStorage.setItem('relWin', k) } catch (e) { }
    setTimeout(() => show(p, X, 0), 900); return true;
  };
  window.relicFx = (p, X) => show(p, X || {}, 0); // для перевірок: relicFx(['Назва клану', 0, 2], {lang: 'ru'})
})();
