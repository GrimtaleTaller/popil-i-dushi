// 11.12 (Влад: «хочеться, щоб герой махав мечем, ногами пересувався, і монстри так само, а не перетягувалась картинка»):
// «лялька на шарнірах» — картинка бійця натягується на сітку з кістками (як у Spine), кістки крутяться за ключовими кадрами.
// Без нових малюнків і кредитів: та сама картинка (і скіни героя — у них та сама поза), WebGL, одна сітка на бійця.
// Для показу — ?rig=1 («лялька» для всіх) або ?rig=2 (мальовані кадри з ШІ-відео там, де вони є: герой без скіна, Вовк; решта — «лялька»). Немає WebGL, вимкнено «✨ Анімації» або «менше руху» — як раніше (картинка й CSS-випад).
// window.RIGFX: lv(), attach(spriteEl, key) — оживити бійця (#hs — 'hero', #ms — ключ ворога), act(spriteEl, 'attack'|'hurt'|'enter'),
// on(spriteEl) — чи бієць оживлений (тоді CSS-випад не потрібен).
(function () {
  const q = new URLSearchParams(location.search);
  const LV = q.has('rig') ? +(q.get('rig') || 1) : 0;
  let rm = false; try { rm = matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) { }
  function lv() { if (!LV || rm) return 0; try { if (localStorage.getItem('gt_fx') === '0') return 0 } catch (e) { } return LV }
  // RUN: 1 — до ворога й назад на кожен удар (як просив Влад), 2 — герой підходить один раз і б'є, додому — після перемоги; вороги чекають на місці; 0 — удар на місці
  const RUN = q.has('run') ? +q.get('run') : 1;
  (function () { const st = document.createElement('style'); st.textContent = `.rg-sh{position:absolute;height:12px;pointer-events:none;border-radius:50%;background:radial-gradient(closest-side,#000c,#0000);z-index:-1}
.rg-dust{position:absolute;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;pointer-events:none;z-index:3;background:radial-gradient(circle,#d9c9a8cc,#d9c9a800 70%);animation:rgdust .6s ease-out forwards}
@keyframes rgdust{0%{transform:translate(0,0) scale(.4);opacity:.9}100%{transform:translate(var(--dx),-10px) scale(2.2);opacity:0}}
.rg-pr{position:absolute;left:0;top:0;pointer-events:none;z-index:6;will-change:transform}
.rg-pr.arrow{width:46px;height:5px;margin:-2px 0 0 -40px;border-radius:2px;background:linear-gradient(90deg,#f0d9a033 0,#cfa66a 30%,#5b3a1e 80%,#e8e8e8 80%,#9aa 100%);box-shadow:0 0 4px #ffd98a88}
.rg-pr.orb{width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:radial-gradient(circle at 40% 40%,#fff6c8,#ffb43c 45%,#e2541b 75%,#e2541b00 100%);box-shadow:0 0 14px 4px #ff7a2a99}
.rg-pr.soul{width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:radial-gradient(circle at 45% 40%,#eafffb,#5ff0d6 45%,#17907f 75%,#17907f00 100%);box-shadow:0 0 14px 5px #3fe6c899}
.rg-pr.flask{width:18px;height:21px;margin:-10px 0 0 -9px;border-radius:45% 45% 50% 50%;background:radial-gradient(circle at 35% 35%,#eaffd0,#7fd14a 45%,#2f7a1f 90%);box-shadow:0 0 10px 3px #8fe05a88;border-top:3px solid #b98a4a}
.rg-pr.tr{opacity:.45;filter:blur(1.5px)}
.rg-mz{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;pointer-events:none;z-index:6;animation:rgim .22s ease-out forwards}
.rg-im{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;pointer-events:none;z-index:6;animation:rgim .32s ease-out forwards}
@keyframes rgim{0%{transform:scale(.3);opacity:1}100%{transform:scale(1.9);opacity:0}}`; document.head.appendChild(st) })();

  // ---------- кістки й рухи (координати — у пікселях картинки 340×340; кут > 0 — за годинниковою стрілкою) ----------
  // кістка: [ім'я, батько, x, y, кінець x, кінець y, σ впливу, шар]
  const HERO = {
    bones: [['root', -1, 170, 332, 170, 332, 1, 0], ['hips', 0, 176, 205, 184, 125, 26, 1], ['spine', 1, 184, 125, 188, 84, 26, 1], ['head', 2, 188, 84, 188, 30, 22, 2],
      ['cloak', 2, 120, 105, 40, 235, 34, 0], ['armL', 2, 108, 122, 112, 188, 18, 1], ['armU', 2, 212, 112, 231, 157, 14, 3], ['armF', 6, 231, 157, 240, 182, 14, 4],
      ['thighL', 1, 145, 208, 116, 250, 16, 1], ['shinL', 8, 116, 250, 90, 306, 15, 1], ['thighR', 1, 208, 206, 238, 240, 16, 2], ['shinR', 10, 238, 240, 231, 305, 15, 2],
      ['footL', 9, 90, 306, 64, 328, 10, 1], ['footR', 11, 231, 305, 266, 322, 10, 2]],
    // рука з мечем — окремо від тулуба: усе в цій області (передпліччя, кисть, меч) крутиться з ліктем
    regions: [['armF', [[218, 148], [244, 126], [284, 156], [342, 202], [342, 262], [300, 262], [256, 214], [246, 198], [228, 188]]],
      ['head', [[160, 15], [220, 15], [226, 90], [158, 92]]],
      // ступні — тверді: стоять рівно на землі, поки гомілка нахиляється
      // задня нога — одним твердим шматком на стегні: інакше край плаща (широка кістка) тягнув її за собою, і нога кривилась, коли плащ гойдається
      ['thighL', [[108, 199], [153, 200], [156, 222], [131, 250], [117, 280], [105, 307], [79, 307], [79, 262], [97, 241], [103, 214]]],
      ['footL', [[48, 313], [104, 309], [110, 345], [42, 345]]], ['footR', [[210, 313], [252, 307], [284, 316], [284, 340], [206, 340]]]],
    // хода: ноги [стегно, гомілка, фаза], нахил, «хвіст» на пружині (плащ), напрям обличчя, розмах ноги, ступня (частки картинки)
    // хода: ноги ставляться на землю й переставляються кроками (ступня стоїть, поки тіло йде, потім крок дугою), коліна гнуться самі (IK)
    // steps.legs: t — стегно, s — гомілка (дві кістки → коліно) або лише t (одна кістка — лапа), a — де ступня в спокої, g — пара (ходять по черзі)
    loco: { lean: 'spine', trail: 'cloak', face: 1, feet: [.5, .96],
      steps: { legs: [{ t: 'thighR', s: 'shinR', f: 'footR', a: [231, 305], p: 0, n: .3 }, { t: 'thighL', s: 'shinL', f: 'footL', a: [90, 306], p: .5, stiff: 1, sr: .55 }],
        stride: [46, 70], lift: [11, 19], bob: 3, crouch: 4 } },
    clips: {
      idle: { d: 1900, loop: 1, tr: { spine: [[0, 0], [.5, -1.2], [1, 0]], head: [[0, 0], [.5, 1], [1, 0]], cloak: [[0, 0], [.5, 2.5], [1, 0]], armU: [[0, 0], [.5, -2], [1, 0]], armF: [[0, 0], [.5, -2.5], [1, 0]], armL: [[0, 0], [.5, 2], [1, 0]],
        root: [[0, 0, 0, 0, 1, 1], [.5, 0, 0, 0, 1, 1.012], [1, 0, 0, 0, 1, 1]] } },
      // удар (Влад 11.12, 20:42 — «рухатись до противника, замахуватись і бити, після удару повертатись»; 20:59 — «розбіг занадто неконтрольований»).
      // Тепер переміщення й ноги рахує «хода» (див. Locomotion): плавний старт і зупинка, кроки в такт швидкості, плащ на пружині.
      // Тут лише руки й корпус: готовність → замах над головою на підході → удар (0,42) → затримка удару → меч у стійку.
      // go: [[початок, тривалість, куди]] у частках d; 'opp' — до суперника, 0 — додому.
      attack: { d: 900, hit: .42, go: [[.04, .3, 'opp'], [.58, .34, 0]], tr: {
        armU: [[0, 0], [.1, 8], [.26, -48], [.36, -66], [.42, -12], [.5, -10], [.6, 8], [.74, 4], [1, 0]],
        armF: [[0, 0], [.1, 6], [.26, -56], [.36, -76], [.42, -16], [.5, -14], [.6, 10], [.74, 5], [1, 0]],
        spine: [[0, 0], [.08, -2], [.36, -5], [.42, 7], [.5, 7], [.6, 2], [1, 0]], head: [[0, 0], [.36, 3], [.42, -4], [.5, -4], [.62, 0], [1, 0]],
        armL: [[0, 0], [.36, 8], [.42, -10], [.5, -10], [.62, 0], [1, 0]], hips: [[0, 0], [.42, 3], [.5, 3], [.62, 0], [1, 0]],
        root: [[0, 0, 0, 0, 1, 1], [.04, 0, 0, 2, 1.02, .97], [.12, 0, 0, 0, 1, 1], [.4, 0, 0, 0, 1, 1], [.42, 0, 0, 1, 1.03, .97], [.5, 0, 0, 1, 1.03, .97], [.58, 0, 0, 0, 1, 1], [1, 0, 0, 0, 1, 1]] } },
      // удар на місці (старий, без розбігу) — запас
      swing: { d: 540, hit: .42, tr: {
        armU: [[0, 0], [.28, -62], [.42, -14], [.56, 10], [.72, 6], [1, 0]], armF: [[0, 0], [.28, -72], [.42, -18], [.56, 12], [.72, 8], [1, 0]],
        spine: [[0, 0], [.3, -6], [.42, 9], [.62, 6], [1, 0]], hips: [[0, 0], [.3, -2], [.42, 4], [1, 0]], head: [[0, 0], [.3, 4], [.42, -5], [1, 0]],
        cloak: [[0, 0], [.3, -6], [.45, 10], [.7, 4], [1, 0]], armL: [[0, 0], [.3, 10], [.42, -14], [1, 0]],
        thighR: [[0, 0], [.3, 4], [.42, -16], [.62, -12], [1, 0]], shinR: [[0, 0], [.3, -4], [.42, 10], [.62, 8], [1, 0]],
        thighL: [[0, 0], [.3, -3], [.42, 9], [.62, 7], [1, 0]], shinL: [[0, 0], [.42, -6], [1, 0]],
        root: [[0, 0, 0, 0, 1, 1], [.3, 0, -5, 1, 1, 1], [.42, 0, 16, 2, 1.03, .98], [.62, 0, 13, 1, 1, 1], [1, 0, 0, 0, 1, 1]] } },
      hurt: { d: 320, tr: { spine: [[0, 0], [.12, -8], [1, 0]], head: [[0, 0], [.12, -7], [1, 0]], root: [[0, 0, 0, 0], [.12, 0, -9, 0], [1, 0, 0, 0]], cloak: [[0, 0], [.12, 7], [1, 0]] } },
      // крок на місці (між ворогами): ноги по черзі, тулуб гойдається
      walk: { d: 720, tr: { thighR: [[0, 0], [.25, -14], [.5, 0], [.75, 12], [1, 0]], shinR: [[0, 0], [.25, 12], [.5, 0], [.75, 2], [1, 0]],
        thighL: [[0, 0], [.25, 12], [.5, 0], [.75, -14], [1, 0]], shinL: [[0, 0], [.25, 2], [.5, 0], [.75, 12], [1, 0]],
        spine: [[0, 0], [.25, 2], [.5, 0], [.75, 2], [1, 0]], cloak: [[0, 0], [.25, -5], [.5, 0], [.75, -5], [1, 0]], armL: [[0, 0], [.25, -8], [.75, 8], [1, 0]],
        root: [[0, 0, 0, 0], [.25, 0, 0, -4], [.5, 0, 0, 0], [.75, 0, 0, -4], [1, 0, 0, 0]] } } }
  };
  const WOLF = {
    bones: [['root', -1, 170, 332, 170, 332, 1, 0], ['hips', 0, 220, 190, 150, 185, 30, 1], ['chest', 1, 140, 185, 80, 185, 30, 1], ['head', 2, 80, 180, 15, 205, 24, 3],
      ['tail', 1, 262, 205, 332, 222, 20, 0], ['legFL', 2, 92, 222, 56, 266, 10, 2], ['legFR', 2, 128, 230, 114, 272, 10, 1], ['legBL', 1, 222, 235, 198, 274, 10, 2], ['legBR', 1, 250, 225, 266, 269, 10, 1],
      ['pawFL', 5, 56, 266, 28, 316, 9, 2], ['pawFR', 6, 114, 272, 108, 318, 9, 1], ['pawBL', 7, 198, 274, 165, 306, 9, 2], ['pawBR', 8, 266, 269, 272, 316, 9, 1]],
    regions: [['head', [[8, 115], [70, 110], [100, 160], [92, 230], [10, 235]]]],
    loco: { lean: 'chest', trail: 'tail', face: -1, feet: [.5, .95],
      steps: { legs: [{ t: 'legFL', s: 'pawFL', a: [28, 316], p: 0, n: 0 }, { t: 'legBR', s: 'pawBR', a: [272, 316], p: .06, n: 0 }, { t: 'legFR', s: 'pawFR', a: [108, 318], p: .5, n: 0 }, { t: 'legBL', s: 'pawBL', a: [165, 306], p: .56, n: 0 }],
        stride: [34, 60], lift: [7, 12], bob: 3, crouch: 3 } }, // рись: діагональні пари
    clips: {
      idle: { d: 1500, loop: 1, tr: { chest: [[0, 0], [.5, 1.2], [1, 0]], head: [[0, 0], [.5, -2], [1, 0]], tail: [[0, 0], [.25, -6], [.75, 6], [1, 0]], root: [[0, 0, 0, 0, 1, 1], [.5, 0, 0, 0, 1, 1.015], [1, 0, 0, 0, 1, 1]] } },
      // укус: присів → біг до героя (хода) → стрибок з укусом (0,45) → назад (хода)
      attack: { d: 1100, hit: .45, go: [[.08, .3, 'opp'], [.6, .32, 0]], tr: {
        root: [[0, 0, 0, 0, 1, 1], [.08, 0, 4, 4, 1.03, .95], [.16, 0, 0, 0, 1, 1], [.38, 0, 2, 3, 1.03, .96], [.45, -5, -6, -5, 1.05, .97], [.52, -3, -3, 0, 1, 1], [.6, 0, 0, 0, 1, 1], [1, 0, 0, 0, 1, 1]],
        chest: [[0, 0], [.08, 5], [.16, 0], [.38, 6], [.45, -8], [.55, -3], [.66, 0], [1, 0]],
        head: [[0, 0], [.08, 8], [.38, 10], [.45, -18], [.55, -8], [.68, 0], [1, 0]], hips: [[0, 0], [.38, -3], [.45, 4], [.6, 0], [1, 0]],
        legFL: [[0, 0], [.38, -6], [.45, 16], [.55, 6], [.64, 0], [1, 0]], legFR: [[0, 0], [.38, -4], [.45, 12], [.55, 4], [.64, 0], [1, 0]],
        legBL: [[0, 0], [.38, 6], [.45, -10], [.55, -3], [.64, 0], [1, 0]], legBR: [[0, 0], [.38, 5], [.45, -9], [.55, -3], [.64, 0], [1, 0]] } },
      bite: { d: 560, hit: .45, tr: {
        chest: [[0, 0], [.3, 6], [.45, -7], [.65, -4], [1, 0]], head: [[0, 0], [.3, 12], [.45, -16], [.6, -10], [1, 0]], hips: [[0, 0], [.3, -3], [.45, 4], [1, 0]],
        legFL: [[0, 0], [.3, -6], [.45, 18], [.65, 10], [1, 0]], legFR: [[0, 0], [.3, -4], [.45, 14], [1, 0]], legBL: [[0, 0], [.3, 6], [.45, -12], [1, 0]], legBR: [[0, 0], [.3, 4], [.45, -10], [1, 0]],
        tail: [[0, 0], [.3, -10], [.45, 14], [.7, -6], [1, 0]],
        root: [[0, 0, 0, 0, 1, 1], [.3, 0, 8, 4, 1.03, .96], [.45, 0, -22, -3, 1.04, .98], [.65, 0, -16, 0, 1, 1], [1, 0, 0, 0, 1, 1]] } },
      hurt: { d: 320, tr: { chest: [[0, 0], [.12, 8], [1, 0]], head: [[0, 0], [.12, 9], [1, 0]], root: [[0, 0, 0, 0], [.12, 0, 10, 0], [1, 0, 0, 0]] } },
      walk: { d: 560, tr: { legFL: [[0, 0], [.25, 14], [.5, 0], [.75, -12], [1, 0]], legFR: [[0, 0], [.25, -12], [.5, 0], [.75, 14], [1, 0]],
        legBL: [[0, 0], [.25, -12], [.5, 0], [.75, 12], [1, 0]], legBR: [[0, 0], [.25, 12], [.5, 0], [.75, -12], [1, 0]], head: [[0, 0], [.25, 3], [.75, -3], [1, 0]],
        tail: [[0, 0], [.5, 8], [1, 0]], root: [[0, 0, 0, 0], [.25, 0, 0, -3], [.5, 0, 0, 0], [.75, 0, 0, -3], [1, 0, 0, 0]] } } }
  };
  // будь-який інший ворог: кістки з рамки силуету (обличчям уліво) — нахил, присідання, удар корпусом, ноги
  // ft — де силует торкається землі (дві найширші опори знизу): там і ноги. Немає двох опор (привид, кажан, слиз) — ніг не вигадуємо, лише гойдання.
  function autoRig(b, ft) {
    const [x0, y0, x1, y1] = b, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, two = ft && ft.length === 2;
    const leg = x => [x + (cx - x) * .25, y1 - .3 * h, x, y1];
    return {
      bones: [['root', -1, cx, y1, cx, y1, 1, 0], ['body', 0, cx, y1 - .2 * h, cx, y0 + .5 * h, .32 * w, 1], ['top', 1, cx - .04 * w, y0 + .5 * h, x0 + .28 * w, y0 + .18 * h, .3 * w, 2]]
        .concat(two ? [['legF', 0, ...leg(ft[0]), .08 * w, 1], ['legB', 0, ...leg(ft[1]), .08 * w, 1]] : []),
      regions: [], loco: { lean: 'body', trail: null, face: -1, feet: [(x0 + x1) / 680, y1 / 340],
        steps: { legs: two ? [{ t: 'legF', a: [ft[0], y1], p: 0, n: 0 }, { t: 'legB', a: [ft[1], y1], p: .5, n: 0 }] : [], stride: [.12 * w, .2 * w], lift: [.035 * h, .06 * h], bob: (two ? .012 : .02) * h, crouch: .015 * h } },
      clips: {
        idle: { d: 1700, loop: 1, tr: { body: [[0, 0], [.5, 1.2], [1, 0]], top: [[0, 0], [.5, -1.6], [1, 0]], root: [[0, 0, 0, 0, 1, 1], [.5, 0, 0, 0, 1, 1.016], [1, 0, 0, 0, 1, 1]] } },
        // біг до героя (хода) → замах назад → удар корпусом (0,45) → назад (хода)
        attack: { d: 1100, hit: .45, go: [[.06, .3, 'opp'], [.6, .32, 0]], tr: {
          root: [[0, 0, 0, 0, 1, 1], [.06, 0, 0, 2, 1.02, .97], [.14, 0, 0, 0, 1, 1], [.38, 0, 0, 0, 1, 1], [.45, 0, -4, 2, 1.04, .96], [.52, 0, -2, 1, 1, 1], [.6, 0, 0, 0, 1, 1], [1, 0, 0, 0, 1, 1]],
          body: [[0, 0], [.06, 3], [.36, 8], [.45, -12], [.55, -6], [.68, 0], [1, 0]], top: [[0, 0], [.06, 3], [.36, 10], [.45, -16], [.55, -8], [.68, 0], [1, 0]],
          legF: [[0, 0], [.38, 4], [.45, 10], [.55, 4], [.64, 0], [1, 0]], legB: [[0, 0], [.38, -3], [.45, -7], [.55, -3], [.64, 0], [1, 0]] } },
        lunge: { d: 560, hit: .45, tr: { body: [[0, 0], [.3, 7], [.45, -11], [.65, -7], [1, 0]], top: [[0, 0], [.3, 8], [.45, -14], [.65, -8], [1, 0]],
          legF: [[0, 0], [.3, -5], [.45, 12], [.65, 8], [1, 0]], legB: [[0, 0], [.3, 4], [.45, -8], [1, 0]],
          root: [[0, 0, 0, 0, 1, 1], [.3, 0, 7, 2, 1.03, .96], [.45, 0, -18, 0, 1.05, .97], [.65, 0, -13, 0, 1, 1], [1, 0, 0, 0, 1, 1]] } },
        hurt: { d: 320, tr: { body: [[0, 0], [.12, 8], [1, 0]], top: [[0, 0], [.12, 7], [1, 0]], root: [[0, 0, 0, 0], [.12, 0, 10, 0], [1, 0, 0, 0]] } },
        walk: { d: 560, tr: { legF: [[0, 0], [.25, 12], [.5, 0], [.75, -12], [1, 0]], legB: [[0, 0], [.25, -12], [.5, 0], [.75, 12], [1, 0]], body: [[0, 0], [.25, -2], [.75, 2], [1, 0]],
          root: [[0, 0, 0, 0], [.25, 0, 0, -3], [.5, 0, 0, 0], [.75, 0, 0, -3], [1, 0, 0, 0]] } } }
    };
  }
  const RIG = { hero: HERO, wolf: WOLF }, SRCK = []; // SRCK: [частина шляху картинки, ключ ляльки] — герой у класі чи скіні з іншою позою
  // ---------- людиноподібна лялька за точками малюнка (герої класів) ----------
  // L: hip, chest, neck, top — центр таза, груди, шия, маківка; legs: [{hip, a (щиколотка), r (тверда область)}] або robe: [таз, поділ];
  // wa / oa — рука з ударом і друга рука: {sh (плече), h (кисть), r: [області]}; cloak: [x0, y0, x1, y1]; mn — слуга {a, b, r};
  // atk — кліп удару (d, hit, go, tr), shot — снаряд {k: 'arrow'|'orb'|'soul'|'flask', b: кістка, p: точка, at: частка кліпу}
  function humanoid(L) {
    const B = [['root', -1, L.hip[0], 332, L.hip[0], 332, 1, 0], ['hips', 0, ...L.hip, ...L.chest, 30, 1], ['spine', 1, ...L.chest, ...L.neck, 28, 1], ['head', 2, ...L.neck, ...L.top, 22, 2]], R = [];
    const legs = (L.legs || []).map((g, i) => { B.push(['leg' + i, 1, ...g.hip, ...g.a, 12, g.front ? 2 : 1]); if (g.r) R.push(['leg' + i, g.r]);
      return { t: 'leg' + i, a: g.a, p: i ? .5 : 0, stiff: 1, rb: 22, rf: 22 } });
    if (L.robe) B.push(['robe', 1, ...L.robe, 40, 1]);
    if (L.cloak) B.push(['cloak', 2, ...L.cloak, 34, 0]);
    const own = n => (L.parts || []).some(q => q.b === n); // кістка з вирізаною частиною — тіло під нею не тягне (σ = 0)
    for (const [n, A, ly] of [['wa', L.wa, 4], ['oa', L.oa, 3]]) if (A) { B.push([n, 2, ...A.sh, ...A.h, own(n) ? 0 : 12, ly]); for (const r of A.r || []) R.push([n, r]) }
    if (L.mn) { B.push(['mn', 0, ...L.mn.a, ...L.mn.b, own('mn') ? 0 : 10, 3]); if (L.mn.r) R.push(['mn', L.mn.r]) }
    for (const x of L.extra || []) { B.push([x[0], B.findIndex(b => b[0] === x[1]), ...x.slice(2, 8)]); if (x[8]) R.push([x[0], x[8]]) }
    const cl = { idle: { d: 1900, loop: 1, tr: { spine: [[0, 0], [.5, -1.2], [1, 0]], head: [[0, 0], [.5, 1], [1, 0]], wa: [[0, 0], [.5, -2], [1, 0]], oa: [[0, 0], [.5, 2], [1, 0]],
        cloak: [[0, 0], [.5, 2.5], [1, 0]], robe: [[0, 0], [.5, 1.5], [1, 0]], mn: [[0, 0, 0, 0], [.5, 0, 0, -1.5], [1, 0, 0, 0]], root: [[0, 0, 0, 0, 1, 1], [.5, 0, 0, 0, 1, 1.012], [1, 0, 0, 0, 1, 1]] } },
      hurt: { d: 320, tr: { spine: [[0, 0], [.12, -8], [1, 0]], head: [[0, 0], [.12, -7], [1, 0]], root: [[0, 0, 0, 0], [.12, 0, -9, 0], [1, 0, 0, 0]], cloak: [[0, 0], [.12, 7], [1, 0]], robe: [[0, 0], [.12, 5], [1, 0]] } } };
    cl.attack = Object.assign({ d: 760, hit: .55 }, L.atk || {}); if (L.shot) cl.attack.shot = L.shot;
    return { bones: B, regions: R, clips: cl, body: L.body, parts: L.parts, trail: L.trail, loco: { lean: 'spine', trail: L.cloak ? 'cloak' : L.robe ? 'robe' : null, face: 1, feet: [L.hip[0] / 340, .96],
      steps: legs.length ? { legs, stride: [32, 46], lift: [9, 14], bob: 3, crouch: 3 } : { legs: [], stride: [40, 60], lift: [0, 0], bob: 2.5, crouch: 2 } } };
  }

  // ---------- мальовані кадри (rig=2): аркуш з ШІ-відео; поза спокою = картинка гри, тож між ударами — звичайна картинка ----------
  // fw×fh — кадр у пікселях аркуша, sc — пікселів аркуша на піксель картинки 340, ox/oy — де в кадрі (у пікселях 340) початок картинки, d — мс кадрів, hit — мс до удару
  const FR = { hero: { src: 'assets/hero.webp', attack: { src: 'assets/anim/hero_atk.webp?v=1', fw: 312, fh: 268, cols: 6, n: 23, sc: .62, ox: 24, oy: 88,
    d: [40, 35, 35, 35, 35, 35, 35, 40, 40, 40, 40, 40, 45, 50, 60, 60, 60, 50, 50, 50, 50, 50, 50], hit: 370 } },
    wolf: { src: 'assets/wolf.webp', attack: { src: 'assets/anim/wolf_atk.webp?v=1', fw: 405, fh: 234, cols: 6, n: 21, sc: 0.62, ox: 298, oy: 0,
    d: [45, 45, 45, 45, 45, 45, 40, 35, 35, 35, 35, 40, 40, 45, 50, 50, 50, 50, 50, 50, 50], hit: 450 } } };
  const sheets = {};
  function sheet(src) { if (!sheets[src]) { const i = new Image(); i.src = src; sheets[src] = i } return sheets[src] }
  class Frames {
    constructor(host, img, key) { this.host = host; this.img = img; this.key = key; this.cfg = FR[key];
      const cv = this.cv = document.createElement('canvas'); cv.className = 'rigcv'; cv.style.cssText = 'position:absolute;pointer-events:none;left:0;top:0;display:none';
      this.x = cv.getContext('2d'); for (const n in this.cfg) if (this.cfg[n].src && n !== 'src') sheet(this.cfg[n].src) }
    ok() { const s = this.img.getAttribute('src') || ''; return !this.cfg.src || s.indexOf(this.cfg.src) === 0 } // скін — кадрів немає
    lead(name) { const c = this.cfg[name]; return c && this.ok() ? c.hit : 0 }
    play(name) { const c = this.cfg[name]; if (!c || !this.ok()) return 0; const sh = sheet(c.src); if (!sh.complete || !sh.naturalWidth) return 0;
      this.cur = { c, sh, t: performance.now(), tot: c.d.reduce((a, b) => a + b, 0) }; live.add(this); kick(); return c.hit }
    draw(now) {
      const cu = this.cur, im = this.img, cv = this.cv, rg = this.host._rig && live.has(this.host._rig), end = () => { this.cur = null; cv.style.display = 'none'; im.style.visibility = rg ? 'hidden' : ''; if (rg) this.host._rig.cv.style.visibility = ''; live.delete(this) };
      if (!cu) { end(); return }
      let t = now - cu.t, i = 0; if (t >= cu.tot) { end(); return }
      while (i < cu.c.d.length - 1 && t >= cu.c.d[i]) { t -= cu.c.d[i]; i++ }
      const c = cu.c, h = im.offsetHeight; if (!h) return; const k = h / 340, dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = c.fw / c.sc * k, H = c.fh / c.sc * k;
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px' }
      cv.style.left = (im.offsetLeft - c.ox * k) + 'px'; cv.style.top = (im.offsetTop - c.oy * k) + 'px';
      const x = this.x; x.clearRect(0, 0, cv.width, cv.height); const sx = (i % c.cols) * c.fw, sy = Math.floor(i / c.cols) * c.fh;
      x.drawImage(cu.sh, sx, sy, c.fw, c.fh, 0, 0, cv.width, cv.height); cv.style.display = ''; im.style.visibility = 'hidden';
    }
    kill() { live.delete(this); try { this.cv.remove() } catch (e) { } this.img.style.visibility = ''; if (this.host._fr === this) this.host._fr = null }
  }

  // ---------- математика: афінні 2D [a b c d e f] — x' = a x + c y + e, y' = b x + d y + f ----------
  const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  function local(hx, hy, a, dx, dy, sx, sy) { const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); // навколо голови кістки
    const A = c * sx, B = s * sx, C = -s * sy, D = c * sy; return [A, B, C, D, hx + dx - (A * hx + C * hy), hy + dy - (B * hx + D * hy)] }
  function segD(px, py, ax, ay, bx, by) { const vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy; let t = l ? ((px - ax) * vx + (py - ay) * vy) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = ax + t * vx - px, dy = ay + t * vy - py; return Math.sqrt(dx * dx + dy * dy) }
  function inPoly(x, y, p) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c } return c }
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function sample(keys, t, hit) { // ключі [t, a, dx, dy, sx, sy]; відрізок, що приходить у момент удару (hit), — з розгоном: удар «клацає», а не підповзає
    let i = 0; while (i < keys.length - 2 && keys[i + 1][0] <= t) i++;
    const k0 = keys[i], k1 = keys[Math.min(i + 1, keys.length - 1)], span = k1[0] - k0[0], p = span > 0 ? Math.min(1, Math.max(0, (t - k0[0]) / span)) : 0;
    const u = hit && Math.abs(k1[0] - hit) < .005 && k1[0] > k0[0] ? p * p * p : ease(p);
    const g = (k, j, d) => k[j] === undefined ? d : k[j];
    return [g(k0, 1, 0) + (g(k1, 1, 0) - g(k0, 1, 0)) * u, g(k0, 2, 0) + (g(k1, 2, 0) - g(k0, 2, 0)) * u, g(k0, 3, 0) + (g(k1, 3, 0) - g(k0, 3, 0)) * u,
      g(k0, 4, 1) + (g(k1, 4, 1) - g(k0, 4, 1)) * u, g(k0, 5, 1) + (g(k1, 5, 1) - g(k0, 5, 1)) * u];
  }

  // ---------- WebGL ----------
  const VS = 'attribute vec2 p;attribute vec2 u;uniform vec2 r;varying vec2 v;void main(){v=u;gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);}';
  const FS = 'precision mediump float;varying vec2 v;uniform sampler2D t;uniform float f;void main(){vec4 c=texture2D(t,v);gl_FragColor=vec4(mix(c.rgb,vec3(c.a),f),c.a);}'; // f — білий спалах при влучанні
  const HS = 70; // стоп-кадр удару, мс
  function prog(gl) { const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); return o };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null }

  const live = new Set(); let raf = 0;
  function loop(now) { raf = 0; for (const r of live) { if (!r.cv.isConnected) { r.kill(); continue } r.draw(now) } if (live.size) raf = requestAnimationFrame(loop) }
  const kick = () => { if (!raf && live.size) raf = requestAnimationFrame(loop) };

  class Rig {
    constructor(host, img, key) {
      this.host = host; this.img = img; this.key = key; this.acts = []; this.t0 = performance.now() - (key.length * 397 % 1500); // без Math.random — не зсуває випадковість бою
      const cv = this.cv = document.createElement('canvas'); cv.className = 'rigcv';
      cv.style.cssText = 'position:absolute;pointer-events:none;left:0;top:0';
      const gl = this.gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: true });
      if (!gl) throw new Error('nogl');
      this.pg = prog(gl); if (!this.pg) throw new Error('noprog');
      this.build();
    }
    build() {
      let img = this.img; const gl = this.gl; this.ft = null; // нова картинка (скін, клас) — ходу рахувати заново
      { const sk0 = SRCK.find(q => (img.getAttribute('src') || '').includes(q[0])), c0 = RIG[sk0 ? sk0[1] : this.key]; this.prt = [];
        // тверді частини (зброя з рукою) — окремі картинки 340×340 у тому ж кадрі: рухаються, не тягнучи за собою плащ і тіло; під ними — дозаповнене тіло
        if (c0 && c0.body) { const bi = this.ld(c0.body); if (bi) { img = bi; for (const q of c0.parts || []) { const pi = this.ld(q.src); if (pi) this.prt.push({ b: q.b, img: pi, z: q.z || 0 }) } } } }
      const N = img.naturalWidth, H = img.naturalHeight;
      // альфа картинки — щоб сітка покривала лише бійця
      const c2 = document.createElement('canvas'); c2.width = N; c2.height = H; const x2 = c2.getContext('2d'); x2.drawImage(img, 0, 0); const al = x2.getImageData(0, 0, N, H).data;
      let bx0 = N, by0 = H, bx1 = 0, by1 = 0; for (let y = 0; y < H; y += 2) for (let x = 0; x < N; x += 2) if (al[(y * N + x) * 4 + 3] > 20) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y }
      const sk = SRCK.find(q => (this.img.getAttribute('src') || '').includes(q[0])), sc = N / 340, cfg = this.cfg = RIG[sk ? sk[1] : this.key] || autoRig([bx0 / sc, by0 / sc, bx1 / sc, by1 / sc], (() => { // опори: стовпчики, що торкаються нижніх 5% силуету
        const band = Math.max(2, Math.round((by1 - by0) * .05)), col = []; for (let x = bx0; x <= bx1; x++) { let on = 0; for (let y = by1; y > by1 - band && !on; y--) if (al[(y * N + x) * 4 + 3] > 60) on = 1; col.push(on) }
        const cl = []; let st = -1, gap = 0; for (let i = 0; i <= col.length; i++) { if (col[i]) { if (st < 0) st = i; gap = 0 } else if (st >= 0 && ++gap > 3 * sc) { cl.push([st, i - gap]); st = -1; gap = 0 } }
        const bw = bx1 - bx0, big = cl.filter(c => c[1] - c[0] >= bw * .03).sort((a, b) => (b[1] - b[0]) - (a[1] - a[0])).slice(0, 2).map(c => (bx0 + (c[0] + c[1]) / 2) / sc).sort((a, b) => a - b);
        return big.length === 2 && big[1] - big[0] >= bw / sc * .12 ? big : null })());
      const G = Math.max(6, Math.round(9 * N / 340)), nx = Math.ceil(N / G), ny = Math.ceil(H / G), used = new Uint8Array(nx * ny);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let any = 0; for (let y = j * G; y < Math.min(H, (j + 1) * G) && !any; y += 3) for (let x = i * G; x < Math.min(N, (i + 1) * G); x += 3) if (al[(y * N + x) * 4 + 3] > 8) { any = 1; break } used[j * nx + i] = any }
      const keep = new Uint8Array(nx * ny); // + сусідні клітинки, щоб краї не різались при русі
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (used[j * nx + i]) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const I = i + a, J = j + b; if (I >= 0 && J >= 0 && I < nx && J < ny) keep[J * nx + I] = 1 }
      const vid = new Int32Array((nx + 1) * (ny + 1)).fill(-1), P = [], tri = [];
      const vtx = (i, j) => { const k = j * (nx + 1) + i; if (vid[k] < 0) { vid[k] = P.length / 2; P.push(Math.min(N, i * G) / sc, Math.min(H, j * G) / sc) } return vid[k] };
      const B = cfg.bones, nb = B.length;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (keep[j * nx + i]) { const a = vtx(i, j), b = vtx(i + 1, j), c = vtx(i, j + 1), d = vtx(i + 1, j + 1); tri.push([a, b, c], [b, d, c]) }
      const nv = P.length / 2, W = new Float32Array(nv * 3), BI = new Uint8Array(nv * 3);
      for (let v = 0; v < nv; v++) {
        const x = P[2 * v], y = P[2 * v + 1]; let forced = -1;
        for (const [bn, poly] of cfg.regions) if (inPoly(x, y, poly)) { forced = B.findIndex(q => q[0] === bn); break }
        const ws = [];
        if (forced >= 0) ws.push([forced, 1]);
        else for (let k = 1; k < nb; k++) { const b = B[k], s = b[6]; if (!(s > 0)) continue; const d = segD(x, y, b[2], b[3], b[4], b[5]); ws.push([k, Math.exp(-(d * d) / (2 * s * s)) + 1e-6]) }
        ws.sort((p, q) => q[1] - p[1]); const top = ws.slice(0, 3); let sum = top.reduce((s, w) => s + w[1], 0); if (!(sum > 0)) { top.length = 0; top.push([1, 1]); sum = 1 }
        for (let k = 0; k < 3; k++) { BI[v * 3 + k] = top[k] ? top[k][0] : 0; W[v * 3 + k] = top[k] ? top[k][1] / sum : 0 }
      }
      // порядок малювання: шар головної кістки трикутника (рука з мечем — поверх тулуба)
      const lay = t => { let best = 0, bl = -1; for (const v of t) { const b = BI[v * 3]; if (W[v * 3] > bl) { bl = W[v * 3]; best = b } } return B[best][7] };
      tri.sort((a, b) => lay(a) - lay(b));
      this.P = P; this.W = W; this.BI = BI; this.nv = nv; this.N = N; this.H = H; this.sc = sc;
      this.idx = new Uint16Array(tri.flat()); this.pos = new Float32Array(nv * 2);
      const uv = new Float32Array(nv * 2); for (let v = 0; v < nv; v++) { uv[2 * v] = P[2 * v] * sc / N; uv[2 * v + 1] = P[2 * v + 1] * sc / H }
      gl.useProgram(this.pg);
      this.bu = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.bu); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
      this.bp = gl.createBuffer(); this.bi = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.idx, gl.STATIC_DRAW);
      const tx = this.tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      for (const q of this.prt) { q.bi = B.findIndex(b => b[0] === q.b); q.tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, q.tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, q.img);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        q.sx = q.img.naturalWidth / sc; q.sy = q.img.naturalHeight / sc }
      if (this.prt.length && !this.qu) { this.qu = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.qu); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); this.qp = gl.createBuffer() }
      this.src = this.img.getAttribute('src');
    }
    ld(u) { const L = this.lds || (this.lds = {}); let i = L[u]; if (!i) { i = L[u] = new Image(); i.onload = () => { this.src = null; kick() }; i.src = u } return i.complete && i.naturalWidth ? i : null }
    place() { // полотно ширше за картинку — замах і стрибок не обрізаються
      const im = this.img, w = im.offsetWidth, h = im.offsetHeight; if (!w || !h) return false;
      const k = h / 340, m = .45, dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.round(w * (1 + 2 * m)), Hh = Math.round(h * (1 + 2 * m));
      if (this.k !== k || this.cw !== W) { this.k = k; this.cw = W; this.ch = Hh; this.mx = w * m; this.my = h * m; this.cv.width = Math.round(W * dpr); this.cv.height = Math.round(Hh * dpr); this.cv.style.width = W + 'px'; this.cv.style.height = Hh + 'px'; this.dpr = dpr }
      this.cv.style.left = (im.offsetLeft - this.mx) + 'px'; this.cv.style.top = (im.offsetTop - this.my) + 'px';
      return true;
    }
    // суперник: для героя (#hs) — ворог (#ms), для ворога — герой
    opp() { const o = document.getElementById(this.host.id === 'hs' ? 'ms' : 'hs'); return o && o.querySelector('img') ? o : null }
    // куди стати перед суперником (зсув від «дому», css px): передній край бійця — у передню чверть суперника; суперник теж може стояти не вдома
    reach() { const o = this.opp(), oi = o && o.querySelector('img'), a = this.img.getBoundingClientRect(), b = oi && oi.getBoundingClientRect(), cur = this.lx || 0, ot = (o && o._rig && o._rig.lx) || 0;
      if (!b || !b.width || !a.width) return 0;
      const d = this.host.id === 'hs' ? (b.left + .25 * b.width) - (a.left - cur + .9 * a.width) : (b.left + .75 * b.width) - (a.left - cur + .1 * a.width);
      return this.host.id === 'hs' ? Math.max(0, d) : Math.min(0, d) }
    // переміщення: плавний старт і зупинка (smootherstep); до суперника — ціль живе (рахується щокадру)
    moveTo(to, dur, at) { this.mv = { x0: null, to, dur: Math.max(60, dur), at: at || this.clock() }; kick() }
    play(name) { const c = this.cfg.clips[name]; if (!c) return 0; const now = this.clock(); if (name === 'hurt') this.fl = now; // спалах при влучанні
      this.acts = this.acts.filter(a => a.n !== name); this.acts.push({ n: name, c, t: now }); kick();
      if (c.go && RUN && !(RUN === 2 && this.host.id !== 'hs')) { this.plan = c.go.map(g => ({ at: now + g[0] * c.d, dur: g[1] * c.d, to: g[2] })).filter(g => !(RUN === 2 && g.to === 0)); // RUN=2: лише підійти, додому — після перемоги
        if (RUN === 2 && Math.abs(this.reach() - (this.lx || 0)) < 8) this.plan = [] } // вже стоїть перед суперником
      return c.d * (c.hit || 0) }
    home(ms) { this.plan = []; if (Math.abs(this.lx || 0) > 1) this.moveTo(0, ms || 420) }
    loco(now, add) { // хода: де стоїть, швидкість, кроки, нахил, плащ/хвіст
      const L = this.cfg.loco, B = this.cfg.bones; if (!L) return;
      const dt = Math.min(.05, Math.max(.001, ((now - (this.lt || now)) / 1000) || .016)); this.lt = now;
      if (this.plan && this.plan.length && now >= this.plan[0].at) { const g = this.plan.shift(); this.moveTo(g.to, g.dur, g.at) }
      let x = this.lx || 0; const m = this.mv;
      if (m && now >= m.at) { if (m.x0 === null) { m.x0 = x; this.dust() }
        const p = Math.min(1, (now - m.at) / m.dur), e = p * p * p * (p * (p * 6 - 15) + 10), to = m.to === 'opp' ? this.reach() : m.to;
        x = m.x0 + (to - m.x0) * e; if (p >= 1) { this.mv = null; this.dust() } }
      const v = (x - (this.lx || 0)) / dt; this.lx = x;
      this.lv = (this.lv || 0) * .7 + v * .3; const vv = this.lv, h = this.img.offsetHeight || 100;
      const vref = h * 1.35; // «звичайна» швидкість бігу, css px/с
      const bi = n => B.findIndex(b => b[0] === n);
      this.gait(now, dt, x, v, add, bi);
      const fw = vv * L.face / vref, ln = bi(L.lean); if (ln >= 0) add[ln][0] += L.face * Math.max(-2, Math.min(5, fw * 5));
      if (L.trail) { const tk = bi(L.trail), tg = Math.max(-22, Math.min(22, 18 * vv / vref)); // плащ/хвіст відстає на пружині
        this.ta = this.ta || 0; this.tv = this.tv || 0; this.tv += (150 * (tg - this.ta) - 18 * this.tv) * dt; this.ta += this.tv * dt; if (tk >= 0) add[tk][0] += this.ta }
      this.sj = Math.max(0, -add[0][2]); // для тіні: наскільки відірвався від землі
    }
    // хода за фазою: цикл кроку крутиться від пройденої відстані (не від часу), тож опорна ступня стоїть на землі нерухомо.
    // Ступня: опора (duty частини циклу) — їде назад відносно тіла рівно на стільки, на скільки тіло йде вперед; мах — дугою вперед.
    // Повільно — крок (довша опора, низький мах), швидко — біг (коротка опора, довгий крок, тіло нижче, є політ).
    // Рушаючи й зупиняючись, ноги по черзі переходять між бойовою стійкою (як на картинці) і ходою — це читається як перший і останній крок.
    gait(now, dt, xCss, vCss, add, bi) {
      const S = this.cfg.loco.steps; if (!S) return; const k = (this.img.offsetHeight || 100) / 340, bx = xCss / k, v = vCss / k, B = this.cfg.bones;
      if (!this.ft) { this.ph = 0; this.mw = 0; this.px = bx;
        this.ft = S.legs.map(l => { const tb = B[bi(l.t)], sb = l.s && B[bi(l.s)], L1 = Math.hypot(tb[4] - tb[2], tb[5] - tb[3]), L2 = sb ? Math.hypot(sb[4] - sb[2], sb[5] - sb[3]) : 0;
          const dy = Math.max(1, l.a[1] - tb[3]), rr = sb ? Math.sqrt(Math.max(0, Math.pow((L1 + L2) * .985, 2) - dy * dy)) : L1 * .45; // як далеко від стегна ступня ще дістає землю
          const fb = l.f ? B[bi(l.f)] : null;
          if (l.stiff) return { l, hx: tb[2], lo: l.a[0] - (l.rb || 20), hi: l.a[0] + (l.rf || 30), hm: l.a[0], wx: bx + l.a[0], lift: 0, q: -1, pq: -1, fd: fb ? Math.sign(fb[4] - fb[2]) || 1 : 0 };
          return { l, hx: tb[2], lo: tb[2] - rr, hi: tb[2] + rr, hm: l.a[0] + (tb[2] - l.a[0]) * (l.n == null ? .6 : l.n), wx: bx + l.a[0], lift: 0, q: -1, pq: -1,
            fd: fb ? Math.sign(fb[4] - fb[2]) || 1 : 0 } }) }
      const sp = Math.abs(v), moving = sp > 20 || !!(this.mv && now >= this.mv.at);
      this.mw += ((moving ? 1 : 0) - this.mw) * Math.min(1, dt * (moving ? 13 : 7));
      const m = this.mw, rf = Math.max(0, Math.min(1, (sp - 120) / 580)), duty = .62 - .3 * rf, st0 = S.stride[0] + (S.stride[1] - S.stride[0]) * rf;
      this.ph += (bx - this.px) / (st0 / duty); this.px = bx;
      const lift = S.lift[0] + (S.lift[1] - S.lift[0]) * rf; let up = 0;
      const sm = u => u * u * (3 - 2 * u);
      for (const f of this.ft) { const l = f.l, p = ((this.ph + l.p) % 1 + 1) % 1, st = st0 * (l.sr || 1);
        let rel, ly = 0, q = -1;
        if (p < duty) rel = st * (.5 - p / duty);
        else { q = (p - duty) / (1 - duty); rel = st * (sm(q) - .5); ly = Math.sin(Math.PI * Math.pow(q, .8)) }
        const c0 = f.lo + st / 2 <= f.hi - st / 2 ? Math.max(f.lo + st / 2, Math.min(f.hi - st / 2, f.hm)) : (f.lo + f.hi) / 2; // середина кроку — там, де нога дістає обидва кінці
        const cx = Math.max(f.lo, Math.min(f.hi, c0 + rel));
        // друга пара ніг рушає й зупиняється на пів кроку пізніше
        const o = l.p >= .25 && l.p < .75 ? .45 : 0, w = Math.max(0, Math.min(1, (m - o) / .55)), we = sm(w);
        f.wx = bx + l.a[0] + (cx - l.a[0]) * we;
        const hop = Math.sin(Math.PI * w) * Math.min(1, Math.abs(cx - l.a[0]) / 18) * S.lift[0] * .7; // перший / останній крок — теж дугою
        f.lift = lift * ly * we + (w > 0 && w < 1 ? hop : 0);
        f.q = we > .5 ? q : -1; f.w = we;
        if (q >= 0) up = Math.max(up, Math.sin(Math.PI * q) * we);
        if (f.pq > .8 && q < 0 && rf > .3 && we > .8) this.puff(f, bx); // ступня стала на землю на бігу — пилок
        f.pq = q }
      this.jy = Math.min(0, add[0][2]); // стрибок з кліпу — ступні летять разом з тілом
      if (!this.ft.length) up = Math.abs(Math.sin(Math.PI * 2 * this.ph)) * m; // без ніг — тіло гойдається в такт ході
      add[0][2] += (S.crouch || 0) * rf * m - S.bob * up * (.5 + .5 * rf);
      this.fb = bx;
    }
    puff(f, bx) { const a = document.getElementById('arena'), im = this.img; if (!a || !im.offsetWidth) return; const r = im.getBoundingClientRect(), ar = a.getBoundingClientRect(), s = r.width / 340;
      const d = document.createElement('div'); d.className = 'rg-dust'; d.style.left = (r.left - ar.left + (f.wx - bx) * s) + 'px'; d.style.top = (r.top - ar.top + f.l.a[1] * s + 4) + 'px';
      d.style.setProperty('--dx', (this.lv > 0 ? -7 : 7) + 'px'); d.style.transform = 'scale(.7)'; a.appendChild(d); setTimeout(() => d.remove(), 650) }
    // IK: стегно й гомілка повертаються так, щоб щиколотка стала в ціль (коліно гнеться в той самий бік, що й на картинці); лапа з однієї кістки — просто дивиться на ціль.
    // Рухи ніг з кліпу (стрибок Вовка) додаються лише в повітрі, на землі ноги ставить хода.
    ik(M, add) {
      const S = this.cfg.loco && this.cfg.loco.steps; if (!S || !this.ft) return false; const B = this.cfg.bones, bi = n => B.findIndex(b => b[0] === n), D = 180 / Math.PI;
      const ap = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]], ang = (x, y) => Math.atan2(y, x) * D, wj = Math.max(0, Math.min(1, -(this.jy || 0) / 4));
      for (const f of this.ft) { const l = f.l, ti = bi(l.t); if (ti < 0) continue; const tb = B[ti], Mp = M[tb[1]], ph = Math.atan2(Mp[1], Mp[0]) * D, c1 = add[ti][0];
        const T = [f.wx - this.fb, l.a[1] - (f.lift || 0) + (this.jy || 0)], H = ap(Mp, tb[2], tb[3]);
        if (!l.s && !l.stiff) { add[ti][0] = ang(T[0] - H[0], T[1] - H[1]) - ang(tb[4] - tb[2], tb[5] - tb[3]) - ph + c1 * wj; continue }
        // «жорстка» нога (задня нога героя: на картинці вона розставлена й майже пряма) — не гнеться в коліні, а ходить маятником від стегна,
        // ступня піднімається тим, що нога трохи коротшає; так коліно не виламується назад і нога не розмазується
        if (l.stiff) { const x0 = l.a[0] - tb[2], y0 = Math.max(20, l.a[1] - tb[3]), Ld = Math.hypot(T[0] - H[0], T[1] - H[1]);
          const sy = Math.max(.8, Math.min(1.04, Math.sqrt(Math.max(1, Ld * Ld - x0 * x0)) / y0)); // довжина ноги рівно до ступні: не провалюється під землю і не висить
          add[ti][0] = ang(T[0] - H[0], T[1] - H[1]) - ang(x0, y0 * sy) - ph + c1 * wj; add[ti][4] *= sy; continue }
        const si = bi(l.s); if (si < 0) continue; const sb = B[si], c2 = add[si][0];
        const hx = tb[2], hy = tb[3], kx = sb[2], ky = sb[3], ax = sb[4], ay = sb[5], L1 = Math.hypot(kx - hx, ky - hy), L2 = Math.hypot(ax - kx, ay - ky);
        const side = l.kd || Math.sign((kx - hx) * (ay - hy) - (ky - hy) * (ax - hx)) || 1; // kd: коліно завжди в бік руху (а не «жаб'ячі» коліна врізнобіч)
        let dx = T[0] - H[0], dy = T[1] - H[1], d = Math.hypot(dx, dy); const dc = Math.max(Math.abs(L1 - L2) + 1, Math.min(L1 + L2 - .5, d));
        const b = Math.atan2(dy, dx), a = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + dc * dc - L2 * L2) / (2 * L1 * dc))));
        let K = null; for (const sg of [1, -1]) { const c = [H[0] + L1 * Math.cos(b + sg * a), H[1] + L1 * Math.sin(b + sg * a)]; if (Math.sign((c[0] - H[0]) * dy - (c[1] - H[1]) * dx) === side) { K = c; break } }
        if (!K) K = [H[0] + L1 * Math.cos(b + a), H[1] + L1 * Math.sin(b + a)];
        const Tr = [H[0] + dc * Math.cos(b), H[1] + dc * Math.sin(b)]; // недосяжну ціль — по прямій, на скільки дістає нога
        const t1 = ang(K[0] - H[0], K[1] - H[1]) - ang(kx - hx, ky - hy) - ph, t2 = ang(Tr[0] - K[0], Tr[1] - K[1]) - ang(ax - kx, ay - ky) - ph - t1;
        add[ti][0] = t1 + c1 * wj; add[si][0] = t2 + c2 * wj }
      return true;
    }
    // ступні стоять рівно (як на картинці), у маху носок трохи опускається
    feet(M, add) { if (!this.ft) return false; const B = this.cfg.bones, D = 180 / Math.PI; let any = false;
      for (const f of this.ft) { if (!f.l.f) continue; const fi = B.findIndex(b => b[0] === f.l.f); if (fi < 0) continue; const si = B[fi][1];
        const pitch = f.q >= 0 ? f.fd * 14 * Math.sin(Math.PI * f.q) * (f.w || 0) : 0;
        add[fi][0] += pitch - Math.atan2(M[si][1], M[si][0]) * D; any = true }
      return any }
    dust() { // пилок з-під ніг на старті й зупинці
      const a = document.getElementById('arena'), im = this.img; if (!a || !im.offsetWidth) return; const r = im.getBoundingClientRect(), ar = a.getBoundingClientRect(), F = this.cfg.loco.feet;
      const fx = r.left - ar.left + r.width * F[0], fy = r.top - ar.top + r.height * F[1];
      for (let i = 0; i < 4; i++) { const d = document.createElement('div'); d.className = 'rg-dust'; d.style.left = (fx + (i - 1.5) * r.width * .12) + 'px'; d.style.top = fy + 'px';
        d.style.setProperty('--dx', ((i - 1.5) * 9) + 'px'); d.style.animationDelay = (i * 25) + 'ms'; a.appendChild(d); setTimeout(() => d.remove(), 700) }
    }
    // снаряд з точки кістки (лук, посох, ліхтар, долоня) — у ворога; долітає рівно в момент шкоди (hit кліпу)
    fire(c, M) { const sh = c.shot, B = this.cfg.bones, bi = B.findIndex(b => b[0] === sh.b), m = M[bi < 0 ? 0 : bi], a = document.getElementById('arena'), o = this.opp(); if (!a || !o) return;
      const X = m[0] * sh.p[0] + m[2] * sh.p[1] + m[4], Y = m[1] * sh.p[0] + m[3] * sh.p[1] + m[5], cr = this.cv.getBoundingClientRect(), ar = a.getBoundingClientRect(), oi = o.querySelector('img').getBoundingClientRect();
      const x0 = cr.left - ar.left + X * this.k + this.mx, y0 = cr.top - ar.top + Y * this.k + this.my, x1 = oi.left - ar.left + oi.width * .42, y1 = oi.top - ar.top + oi.height * .48;
      const dur = Math.max(90, (c.hit - sh.at) * c.d), ang = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI, arc = sh.k === 'flask' ? -Math.max(40, Math.abs(x1 - x0) * .35) : sh.k === 'orb' ? -12 : 0;
      const fr = []; for (let i = 0; i <= 8; i++) { const t = i / 8, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + arc * 4 * t * (1 - t), dy = (y1 - y0) + arc * 4 * (1 - 2 * t);
        const r = sh.k === 'flask' ? t * 540 : sh.k === 'arrow' ? Math.atan2(dy, x1 - x0) * 180 / Math.PI : 0; fr.push({ transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg)` }) }
      const mk = (cls, delay, sc) => { const d = document.createElement('div'); d.className = 'rg-pr ' + sh.k + cls; if (sc) d.style.scale = sc; a.appendChild(d);
        const an = d.animate(fr, { duration: dur, delay, easing: sh.k === 'arrow' ? 'linear' : 'cubic-bezier(.3,0,.7,1)', fill: 'both' }); an.onfinish = () => d.remove(); return an };
      if (sh.k !== 'arrow') { mk(' tr', 14, .75); mk(' tr', 7, .9) } const an = mk('', 0);
      const col = { arrow: '#ffe3a0', orb: '#ffb43c', soul: '#5ff0d6', flask: '#8fe05a' }[sh.k];
      { const z = document.createElement('div'); z.className = 'rg-mz'; z.style.left = x0 + 'px'; z.style.top = y0 + 'px'; z.style.background = `radial-gradient(circle,#fff,${col} 40%,${col}00 70%)`; a.appendChild(z); setTimeout(() => z.remove(), 260) } // спалах у точці пострілу
      setTimeout(() => { const im = document.createElement('div'); im.className = 'rg-im'; im.style.left = x1 + 'px'; im.style.top = y1 + 'px'; im.style.background = `radial-gradient(circle,#fff,${col} 35%,${col}00 70%)`; a.appendChild(im); setTimeout(() => im.remove(), 360) }, dur);
      void ang; void an }
    stop(ms) { this.hs = Math.max(this.hs || 0, performance.now() + ms) } // стоп-кадр: годинник бійця стоїть
    clock() { return performance.now() - (this.toff || 0) }
    pose(now) {
      const B = this.cfg.bones, nb = B.length, add = B.map(() => [0, 0, 0, 1, 1]);
      const apply = (c, u) => { for (const bn in c.tr) { const k = B.findIndex(b => b[0] === bn); if (k < 0) continue; const s = sample(c.tr[bn], u, c.hit), a = add[k]; a[0] += s[0]; a[1] += s[1]; a[2] += s[2]; a[3] *= s[3]; a[4] *= s[4] } };
      const id = this.cfg.clips.idle; apply(id, ((now - this.t0) % id.d) / id.d);
      this.acts = this.acts.filter(a => { const u = (now - a.t) / a.c.d; if (u >= 1) return false; apply(a.c, Math.max(0, u));
        if (a.c.shot && !a.sd && u >= a.c.shot.at) { a.sd = 1; this.pend = a.c }
        if (a.c.hit && !a.hd && u >= a.c.hit) { a.hd = 1; const o = this.opp(), or = o && o._rig; this.stop(HS); if (or && live.has(or)) or.stop(HS) } return true });
      this.loco(now, add); this.tvx = this.lx || 0;
      const build = () => { const M = []; for (let k = 0; k < nb; k++) { const b = B[k], a = add[k], L = local(b[2], b[3], a[0], a[1], a[2], a[3], a[4]); M.push(b[1] < 0 ? L : mul(M[b[1]], L)) } return M };
      let M = build(); if (this.ik(M, add)) { M = build(); if (this.feet(M, add)) M = build() } // ноги стають туди, де стоять ступні
      return M;
    }
    draw(now) {
      const im = this.img; if (im.getAttribute('src') !== this.src && im.complete && im.naturalWidth) { try { this.build() } catch (e) { } } // скін змінився
      if (!this.place()) return;
      const dn = now - (this.ln || now); this.ln = now; if (now < (this.hs || 0)) this.toff = (this.toff || 0) + dn; const lc = now - (this.toff || 0);
      const M = this.pose(lc); if (this.pend) { const c = this.pend; this.pend = null; try { this.fire(c, M) } catch (e) { } }
      const tv = this.tvx, fl = this.fl ? Math.max(0, 1 - (lc - this.fl) / 140) : 0;
      if (tv !== this.tvs) { this.tvs = tv; this.host.style.transform = tv ? `translateX(${tv.toFixed(1)}px)` : ''; this.host.style.zIndex = Math.abs(tv) > 1 ? '4' : '' }
      if (!this.sh) { this.sh = document.createElement('div'); this.sh.className = 'rg-sh'; this.host.appendChild(this.sh) }
      { const im = this.img, F = this.cfg.loco ? this.cfg.loco.feet : [.5, .95], w = im.offsetWidth * (this.host.id === 'hs' ? .62 : .7), j = Math.min(1, (this.sj || 0) / 14);
        this.sh.style.cssText = `left:${im.offsetLeft + im.offsetWidth * F[0] - w / 2}px;top:${im.offsetTop + im.offsetHeight * F[1] - 6}px;width:${w}px;transform:scale(${1 - .3 * j});opacity:${.75 - .35 * j}` }
      const P = this.P, W = this.W, BI = this.BI, pos = this.pos, k = this.k, mx = this.mx, my = this.my, d = this.dpr;
      for (let v = 0; v < this.nv; v++) { const x = P[2 * v], y = P[2 * v + 1]; let X = 0, Y = 0;
        for (let j = 0; j < 3; j++) { const w = W[v * 3 + j]; if (!w) continue; const m = M[BI[v * 3 + j]]; X += w * (m[0] * x + m[2] * y + m[4]); Y += w * (m[1] * x + m[3] * y + m[5]) }
        pos[2 * v] = (X * k + mx) * d; pos[2 * v + 1] = (Y * k + my) * d }
      const gl = this.gl, cv = this.cv; gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(this.pg);
      const lp = gl.getAttribLocation(this.pg, 'p'), lu = gl.getAttribLocation(this.pg, 'u');
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bp); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bu); gl.enableVertexAttribArray(lu); gl.vertexAttribPointer(lu, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(gl.getUniformLocation(this.pg, 'r'), cv.width, cv.height); gl.uniform1f(gl.getUniformLocation(this.pg, 'f'), .75 * fl * fl); gl.bindTexture(gl.TEXTURE_2D, this.tx);
      const part = q => { const m = M[q.bi < 0 ? 0 : q.bi], c = [[0, 0], [q.sx, 0], [0, q.sy], [q.sx, q.sy]], qp = new Float32Array(8);
        c.forEach(([x, y], i) => { qp[2 * i] = ((m[0] * x + m[2] * y + m[4]) * k + mx) * d; qp[2 * i + 1] = ((m[1] * x + m[3] * y + m[5]) * k + my) * d });
        gl.bindBuffer(gl.ARRAY_BUFFER, this.qp); gl.bufferData(gl.ARRAY_BUFFER, qp, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.qu); gl.vertexAttribPointer(lu, 2, gl.FLOAT, false, 0, 0); gl.bindTexture(gl.TEXTURE_2D, q.tx); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) };
      for (const q of this.prt || []) if (q.z < 0) part(q); // позаду тіла
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, this.bu); gl.vertexAttribPointer(lu, 2, gl.FLOAT, false, 0, 0); gl.bindTexture(gl.TEXTURE_2D, this.tx);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bi); gl.drawElements(gl.TRIANGLES, this.idx.length, gl.UNSIGNED_SHORT, 0);
      for (const q of this.prt || []) if (!(q.z < 0)) part(q); // попереду
      this.swoosh(M);
    }
    // слід зброї: тонка світла дуга за вістрям за останні ~80 мс (реальний час — гасне й під час стоп-кадру); лише на швидкому замаху
    swoosh(M) { const now = performance.now(); const T = this.cfg.trail; if (!T) return; const gl = this.gl, B = this.cfg.bones, bi = B.findIndex(b => b[0] === T.b), m = M[bi < 0 ? 0 : bi], k = this.k, d = this.dpr;
      const P = ([x, y]) => [((m[0] * x + m[2] * y + m[4]) * k + this.mx) * d, ((m[1] * x + m[3] * y + m[5]) * k + this.my) * d];
      const tr = this.trl || (this.trl = []); tr.push([now, ...P(T.p), ...P(T.q)]); while (tr.length && now - tr[0][0] > 80) tr.shift();
      if (tr.length < 3) return; let len = 0; for (let i = 1; i < tr.length; i++) len += Math.hypot(tr[i][1] - tr[i - 1][1], tr[i][2] - tr[i - 1][2]);
      const sp = len / (this.k * d * Math.max(16, now - tr[0][0])); if (sp < .9) return; // повільно — сліду немає
      if (!this.pg2) { const sh = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); return o }, p2 = gl.createProgram();
        gl.attachShader(p2, sh(gl.VERTEX_SHADER, 'attribute vec2 p;attribute float a;uniform vec2 r;varying float v;void main(){v=a;gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);}'));
        gl.attachShader(p2, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying float v;uniform vec3 c;void main(){gl_FragColor=vec4(c*v,v);}')); gl.linkProgram(p2); this.pg2 = p2; this.tb = gl.createBuffer() }
      const n = tr.length, V = new Float32Array(n * 6), op = Math.min(1, (sp - .9) / 1.2);
      tr.forEach((e, i) => { const f = Math.pow(1 - (now - e[0]) / 80, 1.5) * op; V.set([e[1], e[2], .9 * f, e[3], e[4], 0], i * 6) });
      const p2 = this.pg2; gl.useProgram(p2); const la = gl.getAttribLocation(p2, 'p'), lb = gl.getAttribLocation(p2, 'a');
      gl.bindBuffer(gl.ARRAY_BUFFER, this.tb); gl.bufferData(gl.ARRAY_BUFFER, V, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 12, 0);
      gl.enableVertexAttribArray(lb); gl.vertexAttribPointer(lb, 1, gl.FLOAT, false, 12, 8);
      gl.uniform2f(gl.getUniformLocation(p2, 'r'), this.cv.width, this.cv.height); const c = T.c || [1, .93, .78]; gl.uniform3f(gl.getUniformLocation(p2, 'c'), c[0], c[1], c[2]);
      gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.TRIANGLE_STRIP, 0, n * 2); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disableVertexAttribArray(lb); gl.useProgram(this.pg) } // світиться (додається до тла)
    kill() { live.delete(this); try { this.cv.remove() } catch (e) { } try { this.sh && this.sh.remove() } catch (e) { } if (this.img) this.img.style.visibility = ''; if (!this.host._rig || this.host._rig === this) { this.host.style.transform = ''; this.host.style.zIndex = ''; this.host._rig = null } } // новий ворог у тому ж #ms — його не чіпати
  }
  function attach(host, key) {
    if (!host || !lv()) return null; const img = host.querySelector('img'); if (!img || host._rigBad === img) return null; // не вийшло (немає WebGL) — більше не пробуємо
    if (host._rig && host._rig.img === img) return host._rig; if (host._rig) host._rig.kill();
    const go = () => { try { const r = new Rig(host, img, key); host.style.position = host.style.position || 'relative'; host.appendChild(r.cv); img.style.visibility = 'hidden'; host._rig = r; live.add(r); kick(); if (host._enter) { host._enter = 0; enter(host) } return r } catch (e) { host._rigBad = img; return null } };
    if (img.complete && img.naturalWidth) return go(); img.addEventListener('load', go, { once: true }); return null;
  }
  // rig=2: поверх «ляльки» — мальовані кадри для дій, де вони є (лялька тим часом схована разом з картинкою)
  function attachFr(host, key) { const img = host.querySelector('img'); if (!img || !FR[key]) return; if (host._fr && host._fr.img === img) return; if (host._fr) host._fr.kill();
    const f = new Frames(host, img, key); host.style.position = host.style.position || 'relative'; host.appendChild(f.cv); host._fr = f }
  const on = host => !!(host && ((host._rig && live.has(host._rig)) || host._fr));
  function useFr(host, name) { const f = host && host._fr; return f && f.cfg[name] && f.ok() ? f : null }
  function act(host, name) { if (!host) return 0; const f = useFr(host, name); if (f) { const r = f.play(name); if (r || f.cur) { if (host._rig) host._rig.cv.style.visibility = 'hidden'; setTimeout(() => { if (host._rig) host._rig.cv.style.visibility = '' }, f.cur ? f.cur.tot + 20 : 0); return r } }
    return host._rig && live.has(host._rig) ? host._rig.play(name) : 0 }
  function lead(host, name) { const f = useFr(host, name); if (f) return f.lead(name); const r = host && host._rig, c = r && r.cfg.clips[name]; return c && c.hit ? c.d * c.hit : 0 }
  const attach0 = attach;
  function attachAll(host, key) { const r = attach0(host, key); if (lv() >= 2 && host) attachFr(host, key); return r }
  function home(host, ms) { if (host && host._rig && live.has(host._rig)) host._rig.home(ms) }
  function enter(host) { const r = host && host._rig; if (!r || !live.has(r)) { if (host) host._enter = 1; return } if (!r.cfg.loco) return; // ворог заходить кроками, а не з'являється на місці
    const w = (r.img.offsetWidth || 100) * .45 * (r.host.id === 'hs' ? -1 : 1); host.classList.remove('appear'); r.lx = w; r.px = w; r.moveTo(0, 560);
    try { r.cv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }) } catch (e) { } }
  // def(ключ, точки) — людиноподібна лялька за точками малюнка; src(частина шляху картинки, ключ) — цю картинку оживляти цією лялькою
  const def = (key, L) => { RIG[key] = L.bones ? L : humanoid(L) }, src = (part, key) => { SRCK.push([part, key]) };
  window.RIGFX = { lv, attach: attachAll, act, on, lead, home, enter, def, src };
})();
