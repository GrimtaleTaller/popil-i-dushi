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

  // ---------- кістки й рухи (координати — у пікселях картинки 340×340; кут > 0 — за годинниковою стрілкою) ----------
  // кістка: [ім'я, батько, x, y, кінець x, кінець y, σ впливу, шар]
  const HERO = {
    bones: [['root', -1, 170, 332, 170, 332, 1, 0], ['hips', 0, 176, 205, 184, 125, 26, 1], ['spine', 1, 184, 125, 188, 84, 26, 1], ['head', 2, 188, 84, 188, 30, 22, 2],
      ['cloak', 2, 120, 105, 40, 235, 34, 0], ['armL', 2, 108, 122, 112, 188, 18, 1], ['armU', 2, 212, 112, 231, 157, 14, 3], ['armF', 6, 231, 157, 240, 182, 14, 4],
      ['thighL', 1, 152, 212, 118, 255, 18, 1], ['shinL', 8, 118, 255, 88, 322, 18, 1], ['thighR', 1, 200, 214, 234, 246, 18, 2], ['shinR', 10, 234, 246, 250, 318, 18, 2]],
    // рука з мечем — окремо від тулуба: усе в цій області (передпліччя, кисть, меч) крутиться з ліктем
    regions: [['armF', [[218, 148], [244, 126], [284, 156], [342, 202], [342, 262], [300, 262], [256, 214], [246, 198], [228, 188]]],
      ['head', [[160, 15], [220, 15], [226, 90], [158, 92]]]],
    clips: {
      idle: { d: 1900, loop: 1, tr: { spine: [[0, 0], [.5, -1.2], [1, 0]], head: [[0, 0], [.5, 1], [1, 0]], cloak: [[0, 0], [.5, 2.5], [1, 0]], armU: [[0, 0], [.5, -2], [1, 0]], armF: [[0, 0], [.5, -2.5], [1, 0]], armL: [[0, 0], [.5, 2], [1, 0]],
        root: [[0, 0, 0, 0, 1, 1], [.5, 0, 0, 0, 1, 1.012], [1, 0, 0, 0, 1, 1]] } },
      // удар (Влад 11.12, 20:42: «герой має рухатись до противника, замахуватись і бити, після удару повертатись»):
      // розбіг до ворога (3 кроки, нахил, плащ летить назад) → замах над головою → удар (0,42 ≈ 390 мс) → два відскоки назад на місце.
      // _trav — [t, підбіг 0…1, повернення 1…0]: зсув = відстань до ворога × підбіг × повернення (рахує play()).
      attack: { d: 920, hit: .42, tr: {
        _trav: [[0, 0, 1], [.06, 0, 1], [.34, 1, 1], [.56, 1, 1], [.72, 1, .5], [.9, 1, 0], [1, 1, 0]],
        root: [[0, 0, 0, 0, 1, 1], [.06, -3, 0, 2, 1.02, .97], [.12, 7, 0, -5], [.18, 8, 0, 0], [.24, 8, 0, -5], [.3, 7, 0, 0], [.36, 3, 0, -2], [.42, 6, 4, 2, 1.03, .97],
          [.5, 4, 2, 1], [.56, 0, 0, 0], [.64, -4, 0, -14], [.72, -2, 0, 0, 1.02, .97], [.8, -3, 0, -9], [.9, 0, 0, 0, 1.01, .98], [1, 0, 0, 0, 1, 1]],
        thighR: [[0, 0], [.1, -22], [.16, 14], [.22, -22], [.28, 14], [.34, -8], [.42, -18], [.56, -10], [.64, 6], [.72, -4], [.8, 6], [.9, 0], [1, 0]],
        shinR: [[0, 0], [.1, 10], [.16, 24], [.22, 10], [.28, 24], [.34, 6], [.42, 10], [.56, 6], [.64, 16], [.72, 4], [.8, 14], [.9, 0], [1, 0]],
        thighL: [[0, 0], [.1, 16], [.16, -20], [.22, 16], [.28, -20], [.34, 10], [.42, 10], [.56, 6], [.64, -8], [.72, 4], [.8, -6], [.9, 0], [1, 0]],
        shinL: [[0, 0], [.1, 22], [.16, 8], [.22, 22], [.28, 8], [.34, 4], [.42, -6], [.56, -4], [.64, 14], [.72, 2], [.8, 12], [.9, 0], [1, 0]],
        armU: [[0, 0], [.08, 10], [.2, 16], [.3, -40], [.36, -64], [.42, -14], [.5, 12], [.6, 6], [.9, 0], [1, 0]],
        armF: [[0, 0], [.08, 8], [.2, 14], [.3, -50], [.36, -74], [.42, -18], [.5, 14], [.6, 8], [.9, 0], [1, 0]],
        spine: [[0, 0], [.06, -4], [.12, 6], [.3, 4], [.36, -6], [.42, 10], [.5, 8], [.6, 2], [.72, -3], [.9, 0], [1, 0]],
        hips: [[0, 0], [.42, 4], [.6, 0], [1, 0]], head: [[0, 0], [.12, -4], [.36, 4], [.42, -5], [.6, 0], [1, 0]],
        cloak: [[0, 0], [.12, 14], [.3, 18], [.42, -8], [.56, -2], [.64, -10], [.8, -6], [1, 0]],
        armL: [[0, 0], [.12, -16], [.2, 16], [.28, -16], [.36, 8], [.42, -14], [.6, 0], [1, 0]] } },
      // удар на місці (старий, без розбігу) — запас
      swing: { d: 540, hit: .42, tr: {
        armU: [[0, 0], [.28, -62], [.42, -14], [.56, 10], [.72, 6], [1, 0]], armF: [[0, 0], [.28, -72], [.42, -18], [.56, 12], [.72, 8], [1, 0]],
        spine: [[0, 0], [.3, -6], [.42, 9], [.62, 6], [1, 0]], hips: [[0, 0], [.3, -2], [.42, 4], [1, 0]], head: [[0, 0], [.3, 4], [.42, -5], [1, 0]],
        cloak: [[0, 0], [.3, -6], [.45, 10], [.7, 4], [1, 0]], armL: [[0, 0], [.3, 10], [.42, -14], [1, 0]],
        thighR: [[0, 0], [.3, 4], [.42, -16], [.62, -12], [1, 0]], shinR: [[0, 0], [.3, -4], [.42, 10], [.62, 8], [1, 0]],
        thighL: [[0, 0], [.3, -3], [.42, 9], [.62, 7], [1, 0]], shinL: [[0, 0], [.42, -6], [1, 0]],
        root: [[0, 0, 0, 0, 1, 1], [.3, 0, -5, 1, 1, 1], [.42, 0, 16, 2, 1.03, .98], [.62, 0, 13, 1, 1, 1], [1, 0, 0, 0, 1, 1]] } },
      hurt: { d: 300, tr: { spine: [[0, 0], [.3, -7], [1, 0]], head: [[0, 0], [.3, -6], [1, 0]], root: [[0, 0, 0, 0], [.3, 0, -7, 0], [1, 0, 0, 0]], cloak: [[0, 0], [.3, 6], [1, 0]] } },
      // крок на місці (між ворогами): ноги по черзі, тулуб гойдається
      walk: { d: 720, tr: { thighR: [[0, 0], [.25, -14], [.5, 0], [.75, 12], [1, 0]], shinR: [[0, 0], [.25, 12], [.5, 0], [.75, 2], [1, 0]],
        thighL: [[0, 0], [.25, 12], [.5, 0], [.75, -14], [1, 0]], shinL: [[0, 0], [.25, 2], [.5, 0], [.75, 12], [1, 0]],
        spine: [[0, 0], [.25, 2], [.5, 0], [.75, 2], [1, 0]], cloak: [[0, 0], [.25, -5], [.5, 0], [.75, -5], [1, 0]], armL: [[0, 0], [.25, -8], [.75, 8], [1, 0]],
        root: [[0, 0, 0, 0], [.25, 0, 0, -4], [.5, 0, 0, 0], [.75, 0, 0, -4], [1, 0, 0, 0]] } } }
  };
  const WOLF = {
    bones: [['root', -1, 170, 332, 170, 332, 1, 0], ['hips', 0, 220, 190, 150, 185, 30, 1], ['chest', 1, 140, 185, 80, 185, 30, 1], ['head', 2, 80, 180, 15, 205, 24, 3],
      ['tail', 1, 262, 205, 332, 222, 20, 0], ['legFL', 2, 92, 222, 28, 316, 16, 2], ['legFR', 2, 128, 230, 108, 318, 16, 1], ['legBL', 1, 222, 235, 165, 306, 16, 2], ['legBR', 1, 250, 225, 272, 316, 16, 1]],
    regions: [['head', [[8, 115], [70, 110], [100, 160], [92, 230], [10, 235]]]],
    clips: {
      idle: { d: 1500, loop: 1, tr: { chest: [[0, 0], [.5, 1.2], [1, 0]], head: [[0, 0], [.5, -2], [1, 0]], tail: [[0, 0], [.25, -6], [.75, 6], [1, 0]], root: [[0, 0, 0, 0, 1, 1], [.5, 0, 0, 0, 1, 1.015], [1, 0, 0, 0, 1, 1]] } },
      // укус (Влад 11.12, 20:48 «А» — вороги так само): присів → біг до героя (лапи навхрест, хвіст) → стрибок з укусом (0,45 ≈ 500 мс) → два відскоки назад
      attack: { d: 1100, hit: .45, tr: {
        _trav: [[0, 0, 1], [.08, 0, 1], [.4, 1, 1], [.58, 1, 1], [.76, 1, .5], [.92, 1, 0], [1, 1, 0]],
        root: [[0, 0, 0, 0, 1, 1], [.08, 0, 6, 4, 1.03, .95], [.14, -4, 0, -8], [.2, -3, 0, -2], [.26, -4, 0, -8], [.32, -3, 0, -2], [.4, 0, 4, 3, 1.04, .95],
          [.45, -6, -6, -4, 1.06, .97], [.52, -3, -3, 0], [.58, 0, 0, 0], [.66, 2, 0, -10], [.76, 0, 0, 0, 1.02, .97], [.84, 2, 0, -7], [.92, 0, 0, 0], [1, 0, 0, 0, 1, 1]],
        chest: [[0, 0], [.08, 5], [.14, -4], [.2, 3], [.26, -4], [.32, 3], [.4, 6], [.45, -8], [.58, -3], [1, 0]],
        head: [[0, 0], [.08, 8], [.38, 10], [.45, -18], [.55, -8], [.7, 0], [1, 0]], hips: [[0, 0], [.4, -3], [.45, 4], [.6, 0], [1, 0]],
        legFL: [[0, 0], [.14, 18], [.2, -14], [.26, 18], [.32, -14], [.4, -6], [.45, 20], [.58, 8], [.66, -8], [.76, 6], [.84, -8], [.92, 0], [1, 0]],
        legFR: [[0, 0], [.14, -14], [.2, 18], [.26, -14], [.32, 18], [.4, -4], [.45, 16], [.58, 6], [.66, 6], [.76, -6], [.84, 6], [.92, 0], [1, 0]],
        legBL: [[0, 0], [.14, -14], [.2, 14], [.26, -14], [.32, 14], [.4, 8], [.45, -14], [.58, -4], [.66, 6], [.76, -4], [.84, 6], [.92, 0], [1, 0]],
        legBR: [[0, 0], [.14, 14], [.2, -14], [.26, 14], [.32, -14], [.4, 6], [.45, -12], [.58, -4], [.66, -6], [.76, 4], [.84, -6], [.92, 0], [1, 0]],
        tail: [[0, 0], [.14, -10], [.26, 10], [.38, -14], [.45, 16], [.6, -6], [.8, 6], [1, 0]] } },
      bite: { d: 560, hit: .45, tr: {
        chest: [[0, 0], [.3, 6], [.45, -7], [.65, -4], [1, 0]], head: [[0, 0], [.3, 12], [.45, -16], [.6, -10], [1, 0]], hips: [[0, 0], [.3, -3], [.45, 4], [1, 0]],
        legFL: [[0, 0], [.3, -6], [.45, 18], [.65, 10], [1, 0]], legFR: [[0, 0], [.3, -4], [.45, 14], [1, 0]], legBL: [[0, 0], [.3, 6], [.45, -12], [1, 0]], legBR: [[0, 0], [.3, 4], [.45, -10], [1, 0]],
        tail: [[0, 0], [.3, -10], [.45, 14], [.7, -6], [1, 0]],
        root: [[0, 0, 0, 0, 1, 1], [.3, 0, 8, 4, 1.03, .96], [.45, 0, -22, -3, 1.04, .98], [.65, 0, -16, 0, 1, 1], [1, 0, 0, 0, 1, 1]] } },
      hurt: { d: 300, tr: { chest: [[0, 0], [.3, 7], [1, 0]], head: [[0, 0], [.3, 8], [1, 0]], root: [[0, 0, 0, 0], [.3, 0, 8, 0], [1, 0, 0, 0]] } },
      walk: { d: 560, tr: { legFL: [[0, 0], [.25, 14], [.5, 0], [.75, -12], [1, 0]], legFR: [[0, 0], [.25, -12], [.5, 0], [.75, 14], [1, 0]],
        legBL: [[0, 0], [.25, -12], [.5, 0], [.75, 12], [1, 0]], legBR: [[0, 0], [.25, 12], [.5, 0], [.75, -12], [1, 0]], head: [[0, 0], [.25, 3], [.75, -3], [1, 0]],
        tail: [[0, 0], [.5, 8], [1, 0]], root: [[0, 0, 0, 0], [.25, 0, 0, -3], [.5, 0, 0, 0], [.75, 0, 0, -3], [1, 0, 0, 0]] } } }
  };
  // будь-який інший ворог: кістки з рамки силуету (обличчям уліво) — нахил, присідання, удар корпусом, ноги
  function autoRig(b) {
    const [x0, y0, x1, y1] = b, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2;
    return {
      bones: [['root', -1, cx, y1, cx, y1, 1, 0], ['body', 0, cx, y1 - .2 * h, cx, y0 + .5 * h, .32 * w, 1], ['top', 1, cx - .04 * w, y0 + .5 * h, x0 + .28 * w, y0 + .18 * h, .3 * w, 2],
        ['legF', 0, cx - .2 * w, y1 - .28 * h, cx - .26 * w, y1, .12 * w, 1], ['legB', 0, cx + .2 * w, y1 - .28 * h, cx + .26 * w, y1, .12 * w, 1]],
      regions: [],
      clips: {
        idle: { d: 1700, loop: 1, tr: { body: [[0, 0], [.5, 1.2], [1, 0]], top: [[0, 0], [.5, -1.6], [1, 0]], root: [[0, 0, 0, 0, 1, 1], [.5, 0, 0, 0, 1, 1.016], [1, 0, 0, 0, 1, 1]] } },
        // біг до героя (ноги по черзі, нахил уперед) → замах назад → удар корпусом (0,45 ≈ 500 мс) → два відскоки назад
        attack: { d: 1100, hit: .45, tr: {
          _trav: [[0, 0, 1], [.08, 0, 1], [.38, 1, 1], [.58, 1, 1], [.76, 1, .5], [.92, 1, 0], [1, 1, 0]],
          root: [[0, 0, 0, 0, 1, 1], [.08, 3, 0, 2, 1.02, .97], [.14, -6, 0, -5], [.2, -7, 0, 0], [.26, -7, 0, -5], [.32, -6, 0, 0], [.38, -3, 0, -2], [.45, -6, -4, 2, 1.04, .96],
            [.52, -4, -2, 1], [.58, 0, 0, 0], [.66, 4, 0, -12], [.76, 2, 0, 0, 1.02, .97], [.84, 3, 0, -8], [.92, 0, 0, 0], [1, 0, 0, 0, 1, 1]],
          body: [[0, 0], [.08, 5], [.38, 8], [.45, -12], [.55, -7], [.7, 2], [1, 0]], top: [[0, 0], [.08, 4], [.38, 10], [.45, -16], [.55, -8], [1, 0]],
          legF: [[0, 0], [.14, 14], [.2, -12], [.26, 14], [.32, -12], [.38, 6], [.45, 12], [.58, 6], [.66, -6], [.76, 4], [.84, -6], [.92, 0], [1, 0]],
          legB: [[0, 0], [.14, -12], [.2, 14], [.26, -12], [.32, 14], [.38, -4], [.45, -8], [.58, -4], [.66, 6], [.76, -4], [.84, 6], [.92, 0], [1, 0]] } },
        lunge: { d: 560, hit: .45, tr: { body: [[0, 0], [.3, 7], [.45, -11], [.65, -7], [1, 0]], top: [[0, 0], [.3, 8], [.45, -14], [.65, -8], [1, 0]],
          legF: [[0, 0], [.3, -5], [.45, 12], [.65, 8], [1, 0]], legB: [[0, 0], [.3, 4], [.45, -8], [1, 0]],
          root: [[0, 0, 0, 0, 1, 1], [.3, 0, 7, 2, 1.03, .96], [.45, 0, -18, 0, 1.05, .97], [.65, 0, -13, 0, 1, 1], [1, 0, 0, 0, 1, 1]] } },
        hurt: { d: 300, tr: { body: [[0, 0], [.3, 7], [1, 0]], top: [[0, 0], [.3, 6], [1, 0]], root: [[0, 0, 0, 0], [.3, 0, 8, 0], [1, 0, 0, 0]] } },
        walk: { d: 560, tr: { legF: [[0, 0], [.25, 12], [.5, 0], [.75, -12], [1, 0]], legB: [[0, 0], [.25, -12], [.5, 0], [.75, 12], [1, 0]], body: [[0, 0], [.25, -2], [.75, 2], [1, 0]],
          root: [[0, 0, 0, 0], [.25, 0, 0, -3], [.5, 0, 0, 0], [.75, 0, 0, -3], [1, 0, 0, 0]] } } }
    };
  }
  const RIG = { hero: HERO, wolf: WOLF };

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
  function sample(keys, t) { // ключі [t, a, dx, dy, sx, sy]
    let i = 0; while (i < keys.length - 2 && keys[i + 1][0] <= t) i++;
    const k0 = keys[i], k1 = keys[Math.min(i + 1, keys.length - 1)], span = k1[0] - k0[0], u = span > 0 ? ease(Math.min(1, Math.max(0, (t - k0[0]) / span))) : 0;
    const g = (k, j, d) => k[j] === undefined ? d : k[j];
    return [g(k0, 1, 0) + (g(k1, 1, 0) - g(k0, 1, 0)) * u, g(k0, 2, 0) + (g(k1, 2, 0) - g(k0, 2, 0)) * u, g(k0, 3, 0) + (g(k1, 3, 0) - g(k0, 3, 0)) * u,
      g(k0, 4, 1) + (g(k1, 4, 1) - g(k0, 4, 1)) * u, g(k0, 5, 1) + (g(k1, 5, 1) - g(k0, 5, 1)) * u];
  }

  // ---------- WebGL ----------
  const VS = 'attribute vec2 p;attribute vec2 u;uniform vec2 r;varying vec2 v;void main(){v=u;gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);}';
  const FS = 'precision mediump float;varying vec2 v;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,v);}';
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
      const img = this.img, N = img.naturalWidth, H = img.naturalHeight, gl = this.gl;
      // альфа картинки — щоб сітка покривала лише бійця
      const c2 = document.createElement('canvas'); c2.width = N; c2.height = H; const x2 = c2.getContext('2d'); x2.drawImage(img, 0, 0); const al = x2.getImageData(0, 0, N, H).data;
      let bx0 = N, by0 = H, bx1 = 0, by1 = 0; for (let y = 0; y < H; y += 2) for (let x = 0; x < N; x += 2) if (al[(y * N + x) * 4 + 3] > 20) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y }
      const sc = N / 340, cfg = this.cfg = RIG[this.key] || autoRig([bx0 / sc, by0 / sc, bx1 / sc, by1 / sc]);
      const G = Math.max(8, Math.round(12 * N / 340)), nx = Math.ceil(N / G), ny = Math.ceil(H / G), used = new Uint8Array(nx * ny);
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
        else for (let k = 1; k < nb; k++) { const b = B[k], d = segD(x, y, b[2], b[3], b[4], b[5]), s = b[6]; ws.push([k, Math.exp(-(d * d) / (2 * s * s)) + 1e-6]) }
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
      this.src = img.getAttribute('src');
    }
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
    play(name) { const c = this.cfg.clips[name]; if (!c) return 0; const cur = this.tvx || 0; let base = null;
      if (c.tr._trav) { // до кого бігти: передній край бійця — у передню чверть суперника; рахуємо від «домівок» обох, живий зсув суперника — у pose()
        const o = this.opp(), oi = o && o.querySelector('img'), a = this.img.getBoundingClientRect(), b = oi && oi.getBoundingClientRect(), ot = (o && o._rig && o._rig.tvx) || 0;
        if (b && b.width && a.width) base = this.host.id === 'hs' ? (b.left - ot + .25 * b.width) - (a.left - cur + .9 * a.width) : (b.left - ot + .75 * b.width) - (a.left - cur + .1 * a.width) }
      this.acts = this.acts.filter(a => a.n !== name); this.acts.push({ n: name, c, t: performance.now(), from: cur, base }); kick(); return c.d * (c.hit || 0) }
    pose(now) {
      const B = this.cfg.bones, nb = B.length, add = B.map(() => [0, 0, 0, 1, 1]);
      const apply = (c, u) => { for (const bn in c.tr) { const k = B.findIndex(b => b[0] === bn); if (k < 0) continue; const s = sample(c.tr[bn], u), a = add[k]; a[0] += s[0]; a[1] += s[1]; a[2] += s[2]; a[3] *= s[3]; a[4] *= s[4] } };
      const id = this.cfg.clips.idle; apply(id, ((now - this.t0) % id.d) / id.d);
      let tv = 0; this.acts = this.acts.filter(a => { const u = (now - a.t) / a.c.d; if (u >= 1) return false; const uu = Math.max(0, u); apply(a.c, uu);
        if (a.c.tr._trav) { const q = sample(a.c.tr._trav, uu), o = this.opp(), ot = (o && o._rig && o._rig.tvx) || 0, hero = this.host.id === 'hs';
          // ціль рухається разом із суперником (якщо він теж біжить чи відскакує — зустрічаються, а не б'ють порожнє місце)
          let d = a.base === null ? 0 : a.base + ot; d = hero ? Math.max(0, d) : Math.min(0, d);
          tv = (a.from + (d - a.from) * q[0]) * q[1] } return true });
      this.tvx = tv;
      const M = []; for (let k = 0; k < nb; k++) { const b = B[k], a = add[k], L = local(b[2], b[3], a[0], a[1], a[2], a[3], a[4]); M.push(b[1] < 0 ? L : mul(M[b[1]], L)) }
      return M;
    }
    draw(now) {
      const im = this.img; if (im.getAttribute('src') !== this.src && im.complete && im.naturalWidth) { try { this.build() } catch (e) { } } // скін змінився
      if (!this.place()) return;
      const M = this.pose(now), tv = this.tvx;
      if (tv !== this.tvs) { this.tvs = tv; this.host.style.transform = tv ? `translateX(${tv.toFixed(1)}px)` : ''; this.host.style.zIndex = Math.abs(tv) > 1 ? '4' : '' }
      const P = this.P, W = this.W, BI = this.BI, pos = this.pos, k = this.k, mx = this.mx, my = this.my, d = this.dpr;
      for (let v = 0; v < this.nv; v++) { const x = P[2 * v], y = P[2 * v + 1]; let X = 0, Y = 0;
        for (let j = 0; j < 3; j++) { const w = W[v * 3 + j]; if (!w) continue; const m = M[BI[v * 3 + j]]; X += w * (m[0] * x + m[2] * y + m[4]); Y += w * (m[1] * x + m[3] * y + m[5]) }
        pos[2 * v] = (X * k + mx) * d; pos[2 * v + 1] = (Y * k + my) * d }
      const gl = this.gl, cv = this.cv; gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(this.pg);
      const lp = gl.getAttribLocation(this.pg, 'p'), lu = gl.getAttribLocation(this.pg, 'u');
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bp); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bu); gl.enableVertexAttribArray(lu); gl.vertexAttribPointer(lu, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(gl.getUniformLocation(this.pg, 'r'), cv.width, cv.height); gl.bindTexture(gl.TEXTURE_2D, this.tx);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.bi); gl.drawElements(gl.TRIANGLES, this.idx.length, gl.UNSIGNED_SHORT, 0);
    }
    kill() { live.delete(this); try { this.cv.remove() } catch (e) { } if (this.img) this.img.style.visibility = ''; if (!this.host._rig || this.host._rig === this) { this.host.style.transform = ''; this.host.style.zIndex = ''; this.host._rig = null } } // новий ворог у тому ж #ms — його не чіпати
  }
  function attach(host, key) {
    if (!host || !lv()) return null; const img = host.querySelector('img'); if (!img || host._rigBad === img) return null; // не вийшло (немає WebGL) — більше не пробуємо
    if (host._rig && host._rig.img === img) return host._rig; if (host._rig) host._rig.kill();
    const go = () => { try { const r = new Rig(host, img, key); host.style.position = host.style.position || 'relative'; host.appendChild(r.cv); img.style.visibility = 'hidden'; host._rig = r; live.add(r); kick(); return r } catch (e) { host._rigBad = img; return null } };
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
  window.RIGFX = { lv, attach: attachAll, act, on, lead };
})();
