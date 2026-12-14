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
  function lv() { const L = LV || (window.__clsRig && window.__clsRig() ? 1 : 0); if (!L || rm) return 0; try { if (localStorage.getItem('gt_fx') === '0') return 0 } catch (e) { } return L } // 13.12: герой з класом (переродження) — лялька класу завжди
  // RUN: 1 — до ворога й назад на кожен удар (як просив Влад), 2 — герой підходить один раз і б'є, додому — після перемоги; вороги чекають на місці; 0 — удар на місці
  const RUN = q.has('run') ? +q.get('run') : 1;
  const RIMQ = q.has('rim') ? +q.get('rim') : 1; // 13.12: ?rim=0 — без контуру й сяйва (порівняти)
  (function () { const st = document.createElement('style'); st.textContent = `.rg-sh{position:absolute;height:12px;pointer-events:none;border-radius:50%;background:radial-gradient(closest-side,#000c,#0000);z-index:-1}
.rg-dust{position:absolute;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;pointer-events:none;z-index:3;background:radial-gradient(circle,#d9c9a8cc,#d9c9a800 70%);animation:rgdust .6s ease-out forwards}
@keyframes rgdust{0%{transform:translate(0,0) scale(.4);opacity:.9}100%{transform:translate(var(--dx),-10px) scale(2.2);opacity:0}}
.rg-fx{position:absolute;left:0;top:0;pointer-events:none;z-index:6}`; document.head.appendChild(st) })();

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
    return { bones: B, regions: R, clips: cl, body: L.body, parts: L.parts, trail: L.trail, bow: L.bow, rim: L.rim, loco: { lean: 'spine', trail: L.cloak ? 'cloak' : L.robe ? 'robe' : null, face: 1, feet: [L.hip[0] / 340, .96],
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
  // 13.12 (правило скінів: «яскравий акцент і світлий контур, щоб силует читався на темному тлі бою»): контур і сяйво кольору класу — щокадру по силуету
  // всієї фігури. Фігура малюється в окрему текстуру, далі один прохід: світлий контур (розширена альфа), сяйво (розмита альфа), сірі темні ділянки трохи світлішають, фігура зверху.
  // Так контур іде за посохом, кістяком і луком у русі, а не намальований на картинці.
  const RVS = 'attribute vec2 q;varying vec2 v;void main(){v=q*.5+.5;gl_Position=vec4(q,0.,1.);}';
  const RFS = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' +
    'varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float w,g,lk,ga;uniform vec3 ac,lc;void main(){vec4 c=texture2D(t,v);' +
    'vec3 u=c.a>.004?c.rgb/c.a:vec3(0.);float mx=max(u.r,max(u.g,u.b)),mn=min(u.r,min(u.g,u.b)),sa=mx>0.?(mx-mn)/mx:0.;' +
    'float wl=clamp((mx-.1)/.15,0.,1.)*clamp((.45-sa)/.25,0.,1.)*clamp((.75-mx)/.3,0.,1.);u=min(u*(1.+lk*wl)+lk*.35*wl,1.);vec4 f=vec4(u*c.a,c.a);' +
    'if(c.a>.995){gl_FragColor=f;return;}float d=c.a,s=0.;' + // усередині фігури — без вибірок навколо
    'for(int i=0;i<12;i++){float a=float(i)*.5236;vec2 o=vec2(cos(a),sin(a))*px;d=max(d,texture2D(t,v+o*w).a);d=max(d,texture2D(t,v+o*w*.5).a);' +
    'vec2 e=vec2(cos(a+.26),sin(a+.26))*px*g;s+=texture2D(t,v+e*.3).a+texture2D(t,v+e*.65).a+texture2D(t,v+e).a;}' +
    'd=smoothstep(.15,.55,d)*.92;float h=clamp(s/36.*1.9*ga,0.,1.)*.85;' +
    'vec4 o=vec4(lc*d,d)+vec4(ac*h,h)*(1.-d);gl_FragColor=f+o*(1.-c.a);}';
  function prog(gl) { const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); return o };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null }

  // ---------- снаряди й бризки (12.12): одне полотно 2D поверх арени — стріли, зілля, душі, вогняні кулі ----------
  // Летять у живу ціль (ворог відскакує — снаряд за ним), прилітають рівно в момент шкоди. Без Math.random — свій генератор (бій бере випадковість з Math.random).
  const FX = [], TAU = Math.PI * 2; let fxc = null, fxx = null, sd = 12345;
  const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();
  function fxDraw() {
    if (!FX.length) { if (fxc) { fxc.remove(); fxc = null } return }
    const a = FX[0].a, d = Math.min(2, window.devicePixelRatio || 1), now = performance.now();
    if (!fxc || fxc.parentNode !== a) { if (fxc) fxc.remove(); fxc = document.createElement('canvas'); fxc.className = 'rg-fx'; a.appendChild(fxc); fxx = fxc.getContext('2d') }
    const W = Math.round(a.clientWidth * d), H = Math.round(a.clientHeight * d); if (fxc.width !== W || fxc.height !== H) { fxc.width = W; fxc.height = H; fxc.style.width = a.clientWidth + 'px'; fxc.style.height = a.clientHeight + 'px' }
    const x = fxx; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(d, 0, 0, d, 0, 0);
    for (let i = 0; i < FX.length; i++) { let ok = false; try { ok = FX[i].f(x, now) } catch (e) { } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; if (!ok) FX.splice(i--, 1) }
  }
  const glow = (x, X, Y, r, c0, c1, al) => { if (r <= 0 || al <= 0) return; const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, c0); g.addColorStop(.4, c1); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = Math.min(1, al); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill() };
  // частинки: x, y, vx, vy (px/с), g — тяжіння, t0, life (мс), r, c; k: dot | shard | line | bub; add — світяться
  function drawP(x, P, now) {
    for (let i = 0; i < P.length; i++) { const p = P[i], u = (now - p.t0) / p.life; if (u >= 1) { P.splice(i--, 1); continue } if (u < 0) continue;
      const s = (now - p.t0) / 1000, X = p.x + p.vx * s, Y = p.y + p.vy * s + .5 * (p.g || 0) * s * s, al = (p.al || 1) * (1 - u * u);
      x.globalCompositeOperation = p.add ? 'lighter' : 'source-over'; x.globalAlpha = al; x.fillStyle = x.strokeStyle = p.c;
      if (p.k === 'shard') { x.save(); x.translate(X, Y); x.rotate((p.a || 0) + (p.va || 0) * s); x.beginPath(); x.moveTo(-p.r, -p.r * .45); x.lineTo(p.r, 0); x.lineTo(-p.r * .3, p.r * .6); x.closePath(); x.fill(); x.restore() }
      else if (p.k === 'line') { const vx = p.vx, vy = p.vy + (p.g || 0) * s, l = Math.hypot(vx, vy) || 1; x.lineWidth = p.w || 1; x.lineCap = 'round'; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - vx / l * p.r, Y - vy / l * p.r); x.stroke() }
      else if (p.k === 'bub') { x.lineWidth = 1; x.beginPath(); x.arc(X, Y, p.r * (1 + u * .6), 0, TAU); x.stroke() }
      else { x.beginPath(); x.arc(X, Y, Math.max(.3, p.r * (1 - u * (p.sh || 0))), 0, TAU); x.fill() } }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over' }
  // стріла: вістря в (0, 0), летить уздовж +x; cut — скільки спереду сховано (застрягла в ворогові)
  function arrow2d(x, X, Y, ang, L, s, fc, al, cut) {
    cut = cut || 0; x.save(); x.translate(X, Y); x.rotate(ang); x.globalAlpha = al; x.lineCap = 'round';
    const f = -cut * L, tail = -L, hw = Math.max(1.1, 1.7 * s);
    x.strokeStyle = 'rgba(22,13,6,.92)'; x.lineWidth = hw + Math.max(1.2, 1.4 * s); x.beginPath(); x.moveTo(tail, 0); x.lineTo(f - (cut ? 0 : 6 * s), 0); x.stroke();
    x.strokeStyle = '#b5844f'; x.lineWidth = hw; x.beginPath(); x.moveTo(tail + s, 0); x.lineTo(f - (cut ? 0 : 6 * s), 0); x.stroke();
    if (!cut) { x.fillStyle = '#1b130d'; x.beginPath(); x.moveTo(1.5 * s, 0); x.lineTo(-10.5 * s, -4.6 * s); x.lineTo(-8 * s, 0); x.lineTo(-10.5 * s, 4.6 * s); x.closePath(); x.fill();
      x.fillStyle = '#dfe5ea'; x.beginPath(); x.moveTo(-.3 * s, 0); x.lineTo(-9 * s, -3.2 * s); x.lineTo(-7.2 * s, 0); x.lineTo(-9 * s, 3.2 * s); x.closePath(); x.fill() }
    x.fillStyle = fc || '#c8442c'; x.strokeStyle = 'rgba(22,13,6,.8)'; x.lineWidth = Math.max(.7, .8 * s);
    for (const sg of [-1, 1]) { x.beginPath(); x.moveTo(tail + 2 * s, 0); x.lineTo(tail + 15 * s, 0); x.lineTo(tail + 11 * s, sg * 4.8 * s); x.lineTo(tail - 1 * s, sg * 5 * s); x.closePath(); x.fill(); x.stroke() }
    x.restore() }
  const ribbon = (x, H, r, c, al) => { x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; x.strokeStyle = c;
    for (let i = 1; i < H.length; i++) { const u = i / H.length; x.globalAlpha = al * u; x.lineWidth = Math.max(.8, r * 2 * (.2 + .8 * u)); x.beginPath(); x.moveTo(H[i - 1][0], H[i - 1][1]); x.lineTo(H[i][0], H[i][1]); x.stroke() } };
  const SHOT = {
    // стріла: з тятиви по легкій дузі (злітає трохи вгору й падає в ціль), тонкі риски швидкості; влучила — застрягає, тремтить і гасне, тріски
    arrow(o) { const { p0, tgt, dur, t0, sc } = o, L = o.L, P = []; let hit = 0, ang = 0, T0 = null, dv = [1, 0];
      return { a: o.a, f(x, now) { const t = (now - t0) / dur;
        if (t < 1) { const T = tgt(), dx = T[0] - p0[0], dy = T[1] - p0[1], D = Math.hypot(dx, dy) || 1, d = o.dir || [dx / D, dy / D];
          const c1 = [p0[0] + d[0] * D * .5, p0[1] + d[1] * D * .5], lift = (p0[1] + T[1]) / 2 - D * .06; if (c1[1] > lift) c1[1] = lift;
          const q = 1 - t, X = q * q * p0[0] + 2 * q * t * c1[0] + t * t * T[0], Y = q * q * p0[1] + 2 * q * t * c1[1] + t * t * T[1];
          ang = Math.atan2(2 * q * (c1[1] - p0[1]) + 2 * t * (T[1] - c1[1]), 2 * q * (c1[0] - p0[0]) + 2 * t * (T[0] - c1[0])); dv = [Math.cos(ang), Math.sin(ang)];
          x.globalCompositeOperation = 'lighter'; x.strokeStyle = '#fff2d0'; x.lineCap = 'round'; // риски швидкості за хвостом
          const gone = Math.min(1, Math.max(0, (Math.hypot(X - p0[0], Y - p0[1]) - L * .6) / L)); for (const [w, off, al] of [[1, 0, .4], [.7, -2.4, .22], [.7, 2.4, .22]]) { const bx = X - dv[0] * L * 1.15 - dv[1] * off * sc, by = Y - dv[1] * L * 1.15 + dv[0] * off * sc; x.globalAlpha = al * gone; x.lineWidth = Math.max(.6, w * sc); x.beginPath(); x.moveTo(bx, by); x.lineTo(bx - dv[0] * L * .45, by - dv[1] * L * .45); x.stroke() }
          x.globalCompositeOperation = 'source-over'; arrow2d(x, X, Y, ang, L, sc, o.fc, 1); return true }
        if (!hit) { hit = now; T0 = tgt(); for (let i = 0; i < 6; i++) { const a = ang + Math.PI + rr(-1, 1); P.push({ x: T0[0], y: T0[1], vx: Math.cos(a) * rr(60, 150) * sc, vy: Math.sin(a) * rr(60, 150) * sc - 30, g: 420, t0: now, life: rr(180, 300), r: rr(3, 5) * sc, w: Math.max(1, .9 * sc), c: i % 2 ? '#e8d2a6' : '#8a6238', k: 'line' }) } }
        const s = now - hit, T = tgt() || T0, w = Math.exp(-s / 90) * Math.sin(s / 13) * .14; if (o.gone() && !this.ga) this.ga = now; // ворог зник (загинув) — стріла не висить у повітрі
        const al = this.ga ? 1 - (now - this.ga) / 90 : s < 340 ? 1 : 1 - (s - 340) / 160;
        if (s < 140) glow(x, T[0], T[1], 16 * sc * (1 + s / 140), 'rgba(255,250,235,.9)', 'rgba(255,214,140,.5)', 1 - s / 140);
        if (al > 0) arrow2d(x, T[0] + dv[0] * L * .06, T[1] + dv[1] * L * .06, ang + w, L, sc, o.fc, al, .38);
        drawP(x, P, now); return al > 0 || P.length } } },
    // зілля: летить високою дугою й крутиться, з шийки капає; розбилось — скалки, бризки, зелена хмарка й бульбашки
    flask(o) { const { p0, tgt, dur, t0, sc } = o, P = []; let hit = 0, em = t0, B = null;
      const bottle = (x, X, Y, r) => { x.save(); x.translate(X, Y); x.rotate(r); x.scale(1.3, 1.3); glow(x, 0, 1.5 * sc, 15 * sc, 'rgba(170,255,120,.55)', 'rgba(110,210,70,.25)', 1);
        x.globalAlpha = 1; x.lineWidth = Math.max(1, 1.2 * sc); x.strokeStyle = '#1d2a16';
        const g = x.createRadialGradient(-2 * sc, 0, .5 * sc, 0, 2 * sc, 7.5 * sc); g.addColorStop(0, '#f2ffdc'); g.addColorStop(.35, '#8fe04f'); g.addColorStop(1, '#2c6f1d');
        x.fillStyle = 'rgba(205,235,215,.9)'; x.fillRect(-2.3 * sc, -7.5 * sc, 4.6 * sc, 5 * sc); x.strokeRect(-2.3 * sc, -7.5 * sc, 4.6 * sc, 5 * sc);
        x.fillStyle = '#9a6a3a'; x.fillRect(-2.8 * sc, -10.3 * sc, 5.6 * sc, 3.2 * sc); x.strokeRect(-2.8 * sc, -10.3 * sc, 5.6 * sc, 3.2 * sc);
        x.fillStyle = g; x.beginPath(); x.arc(0, 2 * sc, 6.8 * sc, 0, TAU); x.fill(); x.stroke();
        x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = Math.max(.8, 1.1 * sc); x.beginPath(); x.arc(0, 2 * sc, 4.6 * sc, 3.6, 4.6); x.stroke(); x.restore() };
      return { a: o.a, f(x, now) { const t = (now - t0) / dur;
        if (t < 1) { const T = tgt(), D = Math.hypot(T[0] - p0[0], T[1] - p0[1]), h = Math.max(40 * sc, D * .3), X = p0[0] + (T[0] - p0[0]) * t, Y = p0[1] + (T[1] - p0[1]) * t - h * 4 * t * (1 - t);
          while (em < now) { em += 26; P.push({ x: X, y: Y, vx: rr(-25, 25), vy: rr(-20, 15), g: 300, t0: em, life: rr(260, 420), r: rr(1, 2.2) * sc, sh: .5, c: rnd() < .7 ? '#9be35f' : '#eaffd2', add: 1 }) }
          drawP(x, P, now); bottle(x, X, Y, t * TAU * 1.7); return true }
        if (!hit) { hit = now; B = tgt();
          for (let i = 0; i < 8; i++) { const a = rr(0, TAU), v = rr(70, 190) * sc; P.push({ x: B[0], y: B[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 520, t0: now, life: rr(300, 480), r: rr(2, 3.6) * sc, a: a, va: rr(-14, 14), c: i % 3 ? 'rgba(220,255,230,.95)' : '#b8f08a', k: 'shard' }) }
          for (let i = 0; i < 14; i++) { const a = rr(0, TAU), v = rr(40, 150) * sc; P.push({ x: B[0], y: B[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, g: 480, t0: now + rr(0, 40), life: rr(320, 560), r: rr(1.6, 3.2) * sc, sh: .4, c: rnd() < .75 ? '#7fd14a' : '#d8ffb0', add: rnd() < .5 }) }
          for (let i = 0; i < 5; i++) P.push({ x: B[0] + rr(-10, 10) * sc, y: B[1] + rr(-6, 6) * sc, vx: rr(-8, 8), vy: rr(-55, -30) * sc, t0: now + 80 + i * 45, life: 520, r: rr(1.8, 3.2) * sc, c: 'rgba(200,255,170,.9)', k: 'bub' }) }
        const s = now - hit; if (s < 430) { const u = s / 430; glow(x, B[0], B[1], (12 + 26 * Math.sqrt(u)) * sc, 'rgba(210,255,170,.75)', 'rgba(110,200,70,.4)', (1 - u) * .9) }
        if (s < 120) { x.globalCompositeOperation = 'lighter'; glow(x, B[0], B[1], 20 * sc, 'rgba(255,255,240,1)', 'rgba(170,255,120,.6)', 1 - s / 120) }
        drawP(x, P, now); return s < 430 || P.length } } },
    // душа: бірюзовий привид з очима й ротом, летить хвилею з розгоном, за ним довгий хвіст і іскри; влучила — кільце, обличчя розлітається, іскри по спіралі
    soul(o) { const { p0, tgt, dur, t0, sc } = o, P = [], H = []; let hit = 0, em = t0, B = null, ph = rr(0, TAU), last = p0;
      for (let i = 0; i < 7; i++) { const a = rr(0, TAU), v = rr(40, 110) * sc; P.push({ x: p0[0], y: p0[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, t0: t0, life: rr(200, 320), r: rr(1.2, 2.4) * sc, sh: .6, c: '#7ff5e0', add: 1 }) }
      const face = (x, X, Y, r, al, sk) => { x.globalCompositeOperation = 'lighter'; glow(x, X, Y, r * 2.4, 'rgba(235,255,252,.95)', 'rgba(70,235,205,.55)', al);
        x.globalCompositeOperation = 'source-over'; x.globalAlpha = al * .85; x.fillStyle = '#0a2a28';
        x.beginPath(); x.ellipse(X - r * .36 * sk, Y - r * .12, r * .2 * sk, r * .3 * sk, 0, 0, TAU); x.ellipse(X + r * .36 * sk, Y - r * .12, r * .2 * sk, r * .3 * sk, 0, 0, TAU); x.fill();
        x.beginPath(); x.ellipse(X, Y + r * .42 * sk, r * .16 * sk, r * .26 * sk, 0, 0, TAU); x.fill() };
      return { a: o.a, f(x, now) { const t = (now - t0) / dur;
        if (t < 1) { const T = tgt(), dx = T[0] - p0[0], dy = T[1] - p0[1], D = Math.hypot(dx, dy) || 1, e = Math.pow(t, 1.35), nx = -dy / D, ny = dx / D;
          const wv = Math.sin(TAU * 1.15 * t + ph) * 16 * sc * Math.pow(1 - t, .7) - Math.sin(Math.PI * t) * 10 * sc, X = p0[0] + dx * e + nx * wv, Y = p0[1] + dy * e + ny * wv - Math.sin(Math.PI * t) * 12 * sc;
          H.push([X, Y, now]); while (H.length && now - H[0][2] > 170) H.shift(); last = [X, Y];
          while (em < now) { em += 22; P.push({ x: X + rr(-3, 3) * sc, y: Y + rr(-3, 3) * sc, vx: rr(-20, 20), vy: rr(-45, -15), t0: em, life: rr(260, 420), r: rr(1, 2) * sc, sh: .7, c: rnd() < .6 ? '#7ff5e0' : '#e8fffb', add: 1 }) }
          ribbon(x, H, 7 * sc, '#2fd6b8', .5); ribbon(x, H, 2.6 * sc, '#c8fff4', .45);
          drawP(x, P, now); face(x, X, Y, 7.5 * sc, 1, 1);
          if (now - t0 < 180) { x.globalCompositeOperation = 'lighter'; glow(x, p0[0], p0[1], 18 * sc, 'rgba(235,255,250,1)', 'rgba(70,235,205,.6)', 1 - (now - t0) / 180) } return true }
        if (!hit) { hit = now; B = tgt() || last;
          for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, v = rr(70, 140) * sc; P.push({ x: B[0], y: B[1], vx: Math.cos(a) * v - Math.sin(a) * 40, vy: Math.sin(a) * v + Math.cos(a) * 40 - 20, t0: now, life: rr(320, 520), r: rr(1.2, 2.6) * sc, sh: .6, c: i % 3 ? '#7ff5e0' : '#ffffff', add: 1 }) } }
        const s = now - hit, u = Math.min(1, s / 380);
        if (s < 380) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = (1 - u) * .9; x.strokeStyle = '#7ff5e0'; x.lineWidth = Math.max(.6, (3.2 - 2.6 * u) * sc); x.beginPath(); x.arc(B[0], B[1], (5 + 32 * Math.sqrt(u)) * sc, 0, TAU); x.stroke() }
        if (s < 260) face(x, B[0], B[1] - s * .03 * sc, 7.5 * sc * (1 + s / 200), 1 - s / 260, 1 + s / 300);
        drawP(x, P, now); return s < 380 || P.length } } },
    // вогняна куля: ядро, полум'я позаду, жарини; влучила — вогняне кільце й іскри
    orb(o) { const { p0, tgt, dur, t0, sc } = o, P = [], H = []; let hit = 0, em = t0, B = null, last = p0;
      return { a: o.a, f(x, now) { const t = (now - t0) / dur;
        if (t < 1) { const T = tgt(), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, X = p0[0] + (T[0] - p0[0]) * e, Y = p0[1] + (T[1] - p0[1]) * e - Math.sin(Math.PI * t) * 10 * sc; last = [X, Y]; H.push([X, Y, now]); while (H.length && now - H[0][2] > 120) H.shift();
          while (em < now) { em += 16; P.push({ x: X + rr(-3, 3) * sc, y: Y + rr(-3, 3) * sc, vx: rr(-30, 30), vy: rr(-60, -20), t0: em, life: rr(200, 360), r: rr(2, 4.2) * sc, sh: .8, c: rnd() < .5 ? '#ffb43c' : rnd() < .5 ? '#ff6a1f' : '#fff1b0', add: 1 }) }
          drawP(x, P, now); ribbon(x, H, 7 * sc, '#ff6a1f', .55); ribbon(x, H, 3 * sc, '#ffe7a0', .6); x.globalCompositeOperation = 'lighter'; glow(x, X, Y, 20 * sc, 'rgba(255,240,190,1)', 'rgba(255,130,40,.6)', 1); glow(x, X, Y, 8 * sc, 'rgba(255,255,235,1)', 'rgba(255,190,80,1)', 1);
          if (now - t0 < 180) glow(x, p0[0], p0[1], 20 * sc, 'rgba(255,250,220,1)', 'rgba(255,150,50,.6)', 1 - (now - t0) / 180); return true }
        if (!hit) { hit = now; B = tgt() || last; for (let i = 0; i < 16; i++) { const a = rr(0, TAU), v = rr(60, 180) * sc; P.push({ x: B[0], y: B[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: 200, t0: now, life: rr(260, 460), r: rr(1.6, 3) * sc, sh: .6, c: rnd() < .5 ? '#ffb43c' : '#fff1b0', add: 1 }) } }
        const s = now - hit, u = Math.min(1, s / 340); if (s < 340) { x.globalCompositeOperation = 'lighter'; glow(x, B[0], B[1], (10 + 30 * Math.sqrt(u)) * sc, 'rgba(255,245,200,1)', 'rgba(255,120,30,.6)', 1 - u) }
        drawP(x, P, now); return s < 340 || P.length } } } };
  const live = new Set(); let raf = 0;
  function loop(now) { raf = 0; for (const r of live) { if (!r.cv.isConnected) { r.kill(); continue } r.draw(now) } fxDraw(); if (live.size || FX.length) raf = requestAnimationFrame(loop) }
  const kick = () => { if (!raf && (live.size || FX.length)) raf = requestAnimationFrame(loop) };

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
      const pr = this.acts.find(a => a.n === name), A = { n: name, c, t: now };
      if (c.hold && (pr || (this.held && this.held.c === c))) { A.hb = c; A.hw = pr ? 1 : (this.hw || 1); this.held = null } // наступний постріл — з тієї ж стійки
      this.acts = this.acts.filter(a => a.n !== name); this.acts.push(A); kick();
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
    // снаряд з точки кістки (лук, посох, ліхтар, долоня) — у ворога; долітає рівно в момент шкоди (hit кліпу). Стріла з лука злітає з тятиви: те саме місце, напрям і довжина
    fire(c, M) { const sh = c.shot, B = this.cfg.bones, a = document.getElementById('arena'), o = this.opp(); if (!a || !o || !SHOT[sh.k]) return;
      const oi = o.querySelector('img'), or = o._rig, cr = this.cv.getBoundingClientRect(), ar = a.getBoundingClientRect(), k = this.k, bw = this.cfg.bow;
      const S = (b, p) => { const i = B.findIndex(q => q[0] === b), m = M[i < 0 ? 0 : i]; return [cr.left - ar.left + (m[0] * p[0] + m[2] * p[1] + m[4]) * k + this.mx, cr.top - ar.top + (m[1] * p[0] + m[3] * p[1] + m[5]) * k + this.my] };
      let p0 = S(sh.b, sh.p), dir = null, L = 0;
      if (sh.k === 'arrow' && bw) { const n = S(bw.h, bw.n), g = S(bw.b, bw.g), dx = g[0] - n[0], dy = g[1] - n[1], l = Math.hypot(dx, dy) || 1; L = bw.al * k; dir = [dx / l, dy / l]; p0 = [n[0] + dir[0] * L, n[1] + dir[1] * L] }
      let last = null; const tgt = () => { if (!oi || !oi.isConnected) return last; const r = oi.getBoundingClientRect(), A = a.getBoundingClientRect(), f = or && live.has(or) ? or.off() : [0, 0];
        return last = [r.left - A.left + r.width * .42 + f[0], r.top - A.top + r.height * .48 + f[1]] };
      if (!tgt()) return; const t0 = performance.now(), sc = Math.max(.85, Math.min(1.6, k / .4)); sd = Math.floor(t0 * 7) % 2147483646 + 1;
      FX.push(SHOT[sh.k]({ a, p0, dir, gone: () => !oi || !oi.isConnected, L: L || 46 * sc, tgt, dur: Math.max(120, (c.hit - sh.at) * c.d), t0, sc: sh.k === 'arrow' && bw ? Math.max(.5, k) : sc, fc: bw && bw.fc })); kick() }
    off() { const M = this.lm, b = this.cfg && this.cfg.bones[1]; if (!M || !b || !M[1]) return [0, 0]; const m = M[1]; // зсув тіла від спокою (відскік при влучанні) — снаряди летять за ним
      return [(m[0] * b[2] + m[2] * b[3] + m[4] - b[2]) * this.k, (m[1] * b[2] + m[3] * b[3] + m[5] - b[3]) * this.k] }
    stop(ms) { this.hs = Math.max(this.hs || 0, performance.now() + ms) } // стоп-кадр: годинник бійця стоїть
    clock() { return performance.now() - (this.toff || 0) }
    pose(now) {
      const B = this.cfg.bones, nb = B.length, add = B.map(() => [0, 0, 0, 1, 1]);
      const apply = (c, u, w) => { w = w === undefined ? 1 : w; for (const bn in c.tr) { const k = B.findIndex(b => b[0] === bn); if (k < 0) continue; const s = sample(c.tr[bn], u, c.hit), a = add[k]; a[0] += s[0] * w; a[1] += s[1] * w; a[2] += s[2] * w; a[3] *= 1 + (s[3] - 1) * w; a[4] *= 1 + (s[4] - 1) * w } };
      const id = this.cfg.clips.idle; apply(id, ((now - this.t0) % id.d) / id.d);
      const W = this.cfg.bow; let bs = W ? { on: W.rest ? 1 : 0, ar: W.rest ? 1 : 0 } : null;
      this.acts = this.acts.filter(a => { const u = (now - a.t) / a.c.d; if (u >= 1) { if (a.c.hold) this.held = { c: a.c, t: now }; return false }
        if (a.hb) apply(a.hb, 1, a.hw * (1 - ease(Math.min(1, u / a.c.hold.bl)))); // зі стійки — плавно, без ривка в позу спокою
        apply(a.c, Math.max(0, u));
        if (W && a.c.bow) { const R = a.c.bow, on = (a.hb && u < R.g) || (u >= R.g && u < R.r) || u >= R.re; // тятива в руці: натяг → постріл → знову накласти стрілу
          bs = { on: on ? 1 : 0, ar: !on ? 0 : u >= R.re ? Math.min(1, (u - R.re) * a.c.d / 70) : (u >= R.g && !a.hb && R.g > 0) ? Math.min(1, (u - R.g) * a.c.d / 50) : 1 };
          if (u >= R.r && !a.rl) { a.rl = 1; this.rvt = performance.now() } }
        if (a.c.shot && !a.sd && u >= a.c.shot.at) { a.sd = 1; this.pend = a.c }
        if (a.c.hit && !a.hd && u >= a.c.hit) { a.hd = 1; const o = this.opp(), or = o && o._rig; this.stop(HS); if (or && live.has(or)) or.stop(HS) } return true });
      if (this.held) { const H = this.held, h = H.c.hold, age = now - H.t, w = age < h.ms ? 1 : 1 - ease(Math.min(1, (age - h.ms) / h.ret)); // стійка між пострілами, потім лук опускається
        if (w <= 0) this.held = null; else { apply(H.c, 1, w); this.hw = w; if (W && H.c.bow && !this.acts.some(a => a.c === H.c)) bs = { on: w > .6 ? 1 : 0, ar: w > .6 ? 1 : 0 } } }
      this.bst = bs;
      this.loco(now, add); this.tvx = this.lx || 0;
      const build = () => { const M = []; for (let k = 0; k < nb; k++) { const b = B[k], a = add[k], L = local(b[2], b[3], a[0], a[1], a[2], a[3], a[4]); M.push(b[1] < 0 ? L : mul(M[b[1]], L)) } return M };
      let M = build(); if (this.ik(M, add)) { M = build(); if (this.feet(M, add)) M = build() } // ноги стають туди, де стоять ступні
      return M;
    }
    draw(now) {
      const im = this.img; if (im.getAttribute('src') !== this.src && im.complete && im.naturalWidth) { try { this.build() } catch (e) { } } // скін змінився
      if (!this.place()) return;
      const dn = now - (this.ln || now); this.ln = now; if (now < (this.hs || 0)) this.toff = (this.toff || 0) + dn; const lc = now - (this.toff || 0);
      const M = this.pose(lc); this.lm = M; if (this.pend) { const c = this.pend; this.pend = null; try { this.fire(c, M) } catch (e) { } }
      const tv = this.tvx, fl = this.fl ? Math.max(0, 1 - (lc - this.fl) / 140) : 0;
      if (tv !== this.tvs) { this.tvs = tv; this.host.style.transform = tv ? `translateX(${tv.toFixed(1)}px)` : ''; this.host.style.zIndex = Math.abs(tv) > 1 ? '4' : '' }
      if (!this.sh) { this.sh = document.createElement('div'); this.sh.className = 'rg-sh'; this.host.appendChild(this.sh) }
      { const im = this.img, F = this.cfg.loco ? this.cfg.loco.feet : [.5, .95], w = im.offsetWidth * (this.host.id === 'hs' ? .62 : .7), j = Math.min(1, (this.sj || 0) / 14);
        this.sh.style.cssText = `left:${im.offsetLeft + im.offsetWidth * F[0] - w / 2}px;top:${im.offsetTop + im.offsetHeight * F[1] - 6}px;width:${w}px;transform:scale(${1 - .3 * j});opacity:${.75 - .35 * j}` }
      const P = this.P, W = this.W, BI = this.BI, pos = this.pos, k = this.k, mx = this.mx, my = this.my, d = this.dpr;
      for (let v = 0; v < this.nv; v++) { const x = P[2 * v], y = P[2 * v + 1]; let X = 0, Y = 0;
        for (let j = 0; j < 3; j++) { const w = W[v * 3 + j]; if (!w) continue; const m = M[BI[v * 3 + j]]; X += w * (m[0] * x + m[2] * y + m[4]); Y += w * (m[1] * x + m[3] * y + m[5]) }
        pos[2 * v] = (X * k + mx) * d; pos[2 * v + 1] = (Y * k + my) * d }
      const gl = this.gl, cv = this.cv, rim = this.cfg.rim && RIMQ && !this.noRim ? this.rimFb() : null; gl.bindFramebuffer(gl.FRAMEBUFFER, rim ? rim.fb : null);
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(this.pg);
      const lp = gl.getAttribLocation(this.pg, 'p'), lu = gl.getAttribLocation(this.pg, 'u');
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bp); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bu); gl.enableVertexAttribArray(lu); gl.vertexAttribPointer(lu, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(gl.getUniformLocation(this.pg, 'r'), cv.width, cv.height); gl.uniform1f(gl.getUniformLocation(this.pg, 'f'), .75 * fl * fl); gl.bindTexture(gl.TEXTURE_2D, this.tx);
      const part = q => { gl.enableVertexAttribArray(lp); gl.enableVertexAttribArray(lu); const m = M[q.bi < 0 ? 0 : q.bi], c = [[0, 0], [q.sx, 0], [0, q.sy], [q.sx, q.sy]], qp = new Float32Array(8);
        c.forEach(([x, y], i) => { qp[2 * i] = ((m[0] * x + m[2] * y + m[4]) * k + mx) * d; qp[2 * i + 1] = ((m[1] * x + m[3] * y + m[5]) * k + my) * d });
        gl.bindBuffer(gl.ARRAY_BUFFER, this.qp); gl.bufferData(gl.ARRAY_BUFFER, qp, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.qu); gl.vertexAttribPointer(lu, 2, gl.FLOAT, false, 0, 0); gl.bindTexture(gl.TEXTURE_2D, q.tx); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) };
      for (const q of this.prt || []) if (q.z < 0) part(q); // позаду тіла
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, this.bu); gl.vertexAttribPointer(lu, 2, gl.FLOAT, false, 0, 0); gl.bindTexture(gl.TEXTURE_2D, this.tx);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bi); gl.drawElements(gl.TRIANGLES, this.idx.length, gl.UNSIGNED_SHORT, 0);
      for (const q of this.prt || []) if (!(q.z < 0) && !(q.z >= 2)) part(q); // попереду
      if (rim) { for (const q of this.prt || []) if (q.z >= 2) part(q); this.rimOut(rim, fl, M) } // контур і сяйво — по силуету фігури разом зі зброєю; тятиву й слід леза — уже без контуру
      this.bowDraw(M); // тятива й накладена стріла
      for (const q of this.prt || []) if (q.z >= 2) part(q); // поверх тятиви (рука, що тримає стрілу)
      this.swoosh(M);
    }
    // cfg.rim: { c: колір сяйва [r, g, b], w: товщина контуру, g: радіус сяйва (у пікселях картинки 340), l: наскільки підняти темні сірі ділянки (0 — ні) }
    rimFb() { const gl = this.gl, cv = this.cv, TP = [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]; let R = this.rf;
      const off = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.noRim = 1; return null }; // не вийшло — малюємо, як раніше, без контуру
      if (!R) { const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); return o }, p = gl.createProgram();
        gl.attachShader(p, sh(gl.VERTEX_SHADER, RVS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, RFS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return off();
        R = this.rf = { p, fb: gl.createFramebuffer(), tx: gl.createTexture(), qb: gl.createBuffer(), w: 0, h: 0 };
        gl.bindBuffer(gl.ARRAY_BUFFER, R.qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW) }
      if (R.w !== cv.width || R.h !== cv.height) { R.w = cv.width; R.h = cv.height; gl.bindTexture(gl.TEXTURE_2D, R.tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, R.w, R.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        for (const [k, v] of TP) gl.texParameteri(gl.TEXTURE_2D, k, v);
        gl.bindFramebuffer(gl.FRAMEBUFFER, R.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, R.tx, 0);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return off() }
      return R }
    rimOut(R, fl, M) { const gl = this.gl, cv = this.cv, C = this.cfg.rim, k = this.k * this.dpr, c = C.c || [255, 220, 160], U = n => gl.getUniformLocation(R.p, n);
      // рамка фігури на полотні (сітка тіла + кути твердих частин) із запасом на сяйво — поза нею нічого не рахуємо
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const ex = (x, y) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }, P = this.pos, d = this.dpr;
      for (let i = 0; i < P.length; i += 2) ex(P[i], P[i + 1]);
      for (const q of this.prt || []) { const m = M[q.bi < 0 ? 0 : q.bi]; for (const [x, y] of [[0, 0], [q.sx, 0], [0, q.sy], [q.sx, q.sy]]) ex(((m[0] * x + m[2] * y + m[4]) * this.k + this.mx) * d, ((m[1] * x + m[3] * y + m[5]) * this.k + this.my) * d) }
      const pad = ((C.g || 7) * 1.2 + (C.w || 2) + 2) * k, W = cv.width, H = cv.height;
      R.q = R.q || new Float32Array(8); { const X0 = Math.max(0, x0 - pad) / W * 2 - 1, X1 = Math.min(W, x1 + pad) / W * 2 - 1, Y0 = 1 - Math.max(0, y0 - pad) / H * 2, Y1 = 1 - Math.min(H, y1 + pad) / H * 2; R.q.set([X0, Y1, X1, Y1, X0, Y0, X1, Y0]) }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(R.p); const lq = gl.getAttribLocation(R.p, 'q'); gl.bindBuffer(gl.ARRAY_BUFFER, R.qb); gl.bufferData(gl.ARRAY_BUFFER, R.q, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(lq); gl.vertexAttribPointer(lq, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, R.tx); gl.uniform2f(U('px'), 1 / cv.width, 1 / cv.height); gl.uniform1f(U('w'), (C.w || 2) * k); gl.uniform1f(U('g'), (C.g || 7) * k);
      gl.uniform3f(U('ac'), c[0] / 255, c[1] / 255, c[2] / 255); gl.uniform3f(U('lc'), .965, .925, .84); gl.uniform1f(U('lk'), C.l == null ? .1 : C.l); gl.uniform1f(U('ga'), 1 + .6 * fl); // удар — сяйво спалахує
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.useProgram(this.pg) }
    p2() { const gl = this.gl; if (!this.pg2) { const sh = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); return o }, p2 = gl.createProgram();
        gl.attachShader(p2, sh(gl.VERTEX_SHADER, 'attribute vec2 p;attribute float a;uniform vec2 r;varying float v;void main(){v=a;gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);}'));
        gl.attachShader(p2, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying float v;uniform vec3 c;void main(){gl_FragColor=vec4(c*v,v);}')); gl.linkProgram(p2); this.pg2 = p2; this.tb = gl.createBuffer() } return this.pg2 }
    // трикутники одного кольору ([x, y, альфа] на вершину, пікселі полотна) — звичайне змішування
    tris(V, c) { if (!V.length) return; const gl = this.gl, p2 = this.p2(); gl.useProgram(p2); const la = gl.getAttribLocation(p2, 'p'), lb = gl.getAttribLocation(p2, 'a');
      gl.bindBuffer(gl.ARRAY_BUFFER, this.tb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 12, 0);
      gl.enableVertexAttribArray(lb); gl.vertexAttribPointer(lb, 1, gl.FLOAT, false, 12, 8); gl.uniform2f(gl.getUniformLocation(p2, 'r'), this.cv.width, this.cv.height); gl.uniform3f(gl.getUniformLocation(p2, 'c'), c[0], c[1], c[2]);
      gl.drawArrays(gl.TRIANGLES, 0, V.length / 3); gl.disableVertexAttribArray(lb); gl.useProgram(this.pg) }
    // лук: тятива між кінцями лука — у руці (натяг) або рівна й тремтить після пострілу; накладена стріла від пальців через руків'я
    // cfg.bow: b — кістка лука, t / u — кінці, g — руків'я (де лежить стріла), h / n — кістка й точка пальців, al — довжина стріли, rest — тятива натягнута в спокої, fc — колір оперення
    bowDraw(M) { const W = this.cfg.bow; if (!W) return; const B = this.cfg.bones, k = this.k, d = this.dpr, now = performance.now(), st = this.bst || { on: W.rest ? 1 : 0, ar: W.rest ? 1 : 0 };
      const P = (b, p) => { const i = B.findIndex(q => q[0] === b), m = M[i < 0 ? 0 : i]; return [((m[0] * p[0] + m[2] * p[1] + m[4]) * k + this.mx) * d, ((m[1] * p[0] + m[3] * p[1] + m[5]) * k + this.my) * d] };
      const t = P(W.b, W.t), u = P(W.b, W.u), g = P(W.b, W.g), n = P(W.h, W.n), ex = u[0] - t[0], ey = u[1] - t[1], el = Math.hypot(ex, ey) || 1, nx = -ey / el, ny = ex / el;
      if (st.on && !this.son) this.sa = now; this.son = st.on; const e = st.on ? Math.min(1, (now - (this.sa || 0)) / 70) : 0;
      const pr = Math.max(.15, Math.min(.85, ((n[0] - t[0]) * ex + (n[1] - t[1]) * ey) / (el * el))), s0 = [t[0] + ex * pr, t[1] + ey * pr];
      let mid; if (st.on) { mid = [s0[0] + (n[0] - s0[0]) * e, s0[1] + (n[1] - s0[1]) * e]; const sg = (mid[0] - s0[0]) * nx + (mid[1] - s0[1]) * ny; this.rva = Math.abs(sg); this.rvs = sg < 0 ? -1 : 1 }
      else { const vt = now - (this.rvt || -1e9), o = vt < 280 ? (this.rva || 0) * .3 * Math.exp(-vt / 60) * Math.cos(vt / 24 * TAU) * (this.rvs || 1) : 0, mm = [t[0] + ex * .5, t[1] + ey * .5]; mid = [mm[0] + nx * o, mm[1] + ny * o] }
      const V = { dk: [], st: [], wd: [], hd: [], fl: [] }, seg = (L, a, b, w, al) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, px = -dy / l * w / 2, py = dx / l * w / 2;
        L.push(a[0] + px, a[1] + py, al, a[0] - px, a[1] - py, al, b[0] + px, b[1] + py, al, b[0] + px, b[1] + py, al, a[0] - px, a[1] - py, al, b[0] - px, b[1] - py, al) },
        tri = (L, A, Bq, C, al) => L.push(A[0], A[1], al, Bq[0], Bq[1], al, C[0], C[1], al);
      const ws = Math.max(1, 1.2 * k * d), wo = ws + Math.max(1, d);
      seg(V.dk, t, mid, wo, .85); seg(V.dk, mid, u, wo, .85); seg(V.st, t, mid, ws, 1); seg(V.st, mid, u, ws, 1);
      const L = W.al * k * d, dx = g[0] - n[0], dy = g[1] - n[1], dl = Math.hypot(dx, dy) || 1, AS = Math.max(.5, k) * d;
      if (st.ar > 0 && st.on && e >= 1 && dl < L * .96) { const a = st.ar, ux = dx / dl, uy = dy / dl, vx = -uy, vy = ux, s = AS, Q = (f, w) => [n[0] + ux * f + vx * w, n[1] + uy * f + vy * w];
        const hw = Math.max(1.1, 1.7 * s); seg(V.dk, Q(0, 0), Q(L - 6 * s, 0), hw + Math.max(1, 1.3 * d), .92 * a); seg(V.wd, Q(s, 0), Q(L - 6 * s, 0), hw, a);
        tri(V.dk, Q(L + 1.5 * s, 0), Q(L - 10.5 * s, -4.6 * s), Q(L - 8 * s, 0), a); tri(V.dk, Q(L + 1.5 * s, 0), Q(L - 8 * s, 0), Q(L - 10.5 * s, 4.6 * s), a);
        tri(V.hd, Q(L - .3 * s, 0), Q(L - 9 * s, -3.2 * s), Q(L - 7.2 * s, 0), a); tri(V.hd, Q(L - .3 * s, 0), Q(L - 7.2 * s, 0), Q(L - 9 * s, 3.2 * s), a);
        for (const sg of [-1, 1]) { const A = Q(2 * s, 0), Bq = Q(15 * s, 0), C = Q(11 * s, sg * 4.8 * s), D = Q(-s, sg * 5 * s); tri(V.dk, Q(1 * s, 0), Q(16 * s, 0), Q(-2 * s, sg * 5.8 * s), .7 * a); tri(V.fl, A, Bq, C, a); tri(V.fl, A, C, D, a) } }
      const fc = W.fcv || (W.fcv = (c => [parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255])(W.fc || '#c8442c'));
      this.tris(V.dk, [.08, .05, .03]); this.tris(V.st, [.93, .89, .76]); this.tris(V.wd, [.71, .52, .31]); this.tris(V.hd, [.87, .9, .92]); this.tris(V.fl, fc) }
    // слід зброї: тонка світла дуга за вістрям за останні ~80 мс (реальний час — гасне й під час стоп-кадру); лише на швидкому замаху
    swoosh(M) { const now = performance.now(); const T = this.cfg.trail; if (!T) return; const gl = this.gl, B = this.cfg.bones, bi = B.findIndex(b => b[0] === T.b), m = M[bi < 0 ? 0 : bi], k = this.k, d = this.dpr;
      const P = ([x, y]) => [((m[0] * x + m[2] * y + m[4]) * k + this.mx) * d, ((m[1] * x + m[3] * y + m[5]) * k + this.my) * d];
      const tr = this.trl || (this.trl = []); tr.push([now, ...P(T.p), ...P(T.q)]); while (tr.length && now - tr[0][0] > 80) tr.shift();
      if (tr.length < 3) return; let len = 0; for (let i = 1; i < tr.length; i++) len += Math.hypot(tr[i][1] - tr[i - 1][1], tr[i][2] - tr[i - 1][2]);
      const sp = len / (this.k * d * Math.max(16, now - tr[0][0])); if (sp < .9) return; // повільно — сліду немає
      this.p2();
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
