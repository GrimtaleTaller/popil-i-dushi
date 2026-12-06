// 29.11 (Влад): Піщаний скорпіон — бос кланів замість Циклопа. Той самий розділ клану й загони, що в Печери, але:
// сила однакова для всіх (бос етапу 60/90/120), крит жала, панцир (промахи героїв), хвіст по всьому загону; очки — рани з межею.
// Модуль вантажить game.js сам (без рядка в index.html, щоб нічні злиття не губили його). Тексти — тут, у трьох мовах:
// window.scApply() підміняє тексти Печери на тексти Скорпіона (викликається, коли сервер каже V.scorp); window.scPlay(f, o) — повтор бою.
(function () { const I18N = window.I18N; if (!I18N) return;
  const TX = {
    uk: { rel_sting: 'Жало Скорпіона', rel_claw: 'Клешня Скорпіона', rel_shell: 'Панцир Скорпіона', rel_eye: 'Око пустелі', rel_heart: 'Серце піску', rel_for_sco: 'За що: {p} місце в гонці кланів, етап Піщаного скорпіона ({w}).', cyc_t: 'Піщаний скорпіон', csub_cyc: '🦂 Скорпіон', zh_k_cyc: 'Піщаний скорпіон',
      cyc_lore: 'Гравці хотіли закрити портал і помітили дивне світіння на стіні печери Циклопа. Стіна обвалилась — за нею безкрайня пустеля, і з сипучих пісків вискочив скорпіон. Ходять загоном — сам не вистоїш.',
      cyc_dh: 'бос етапу {a} · очки ×{p}',
      cyc_how: 'Загін {a}–{b} учасників клану. Збирає будь-хто — безкоштовний вхід ({l} на день) списується лише з того, хто зібрав; інші йдуть безкоштовно (до {n} походів на день). Загін чекає {m} хв. Скорпіон однаково сильний для всіх — як бос етапу складності: живе довше той, у кого кращі одяг, руни й камені. ⏱ на кнопці — скільки протримається загін із трьох таких, як ти. Нагорода складності — лише якщо протримаєшся 30 с; інакше — зменшена нагорода легкої. Кожен 5-й удар скорпіона — жало з критом ×2, кожен 5-й — хвостом по всьому загону, а панцир відбиває 15% ударів героїв (Сова зменшує промахи). Вихованці всіх учасників підсилюють увесь загін — чим різноманітніші, тим краще.',
      cyc_race_h: 'Лише очки Скорпіона 15 найкращих учасників клану (у клані 3+ дні); Жнива — окремий рейтинг. Попіл і скрині — кожному, хто набрав за тиждень 300+ очок Скорпіона: 1 місце — ⚱️100, 3 епічні скрині, Есенція, 30 матеріалів IV; 2 — ⚱️70, 2 епічні, 20 IV; 3 — ⚱️50, 2 рідкісні, 15 III; 4–5 — ⚱️30, рідкісна, 10 III; інші — ⚱️20, 5 матеріалів II. Банку клану — ⚱️1000 / 700 / 500 / 300 / 300.',
      cr_h: 'У залік клану йдуть {n} найкращих учасників (у клані 3+ дні) — лише очки Скорпіона 🦂. ✅ — у заліку клану, 🎁 — {m}+ очок: особистий Попіл за місце клану.',
      race_my: 'Твої очки Скорпіона: 🦂 {s}',
      sfx_res_h: 'Очки = рани скорпіону (удар ÷ здоров’я монстра етапу скорпіона, не більше однієї за секунду життя) × складність + половина секунд, які протримався. Нагорода складності — тим, хто протримався 30 с; хто впав раніше — зменшена нагорода легкої складності, матеріали — за секундами; Есенція — з 6 тиру підземель.',
      cyf_t: 'Твій загін бився зі Скорпіоном', cyc_soon: 'Пустеля ще спить — скорпіон з’явиться згодом.',
      log_sco: '🦂 Похід на Скорпіона: 🧰 {n}', lc_cyc: '{n} веде загін 👥{c} у Печеру Циклопа · {d} · очки: {p}', lc_sco: '{n} веде загін 👥{c} на Піщаного скорпіона · {d} · очки: {p}',
      sfx_skin: '🗿 −{n}% шкоди від Скорпіона', sfx_strong: '⚠️ сильніший за тебе на {n} ет.', sfx_surv: '⏱ ти: ≈{n} с', zala_h: 'Тут зберігаються реліквії клану — кожна з нової активності. Артефакти Циклопа (голова, булава, шолом, обладунок, камінь) і реліквії Піщаного скорпіона (жало, клешня, панцир, око пустелі, серце піску) отримують за 1–5 місця 5 найкращих кланів гонки за свій етап; Печатку Вічності — клан, що прокачав усі 5 будівель замку до 15 рівня.', sfx_dark: 'Пісок закручується вирвою…', sfx_awake: '🦂 Скорпіон вирвався з піску!', sfx_hold: 'протримайтеся {n} секунд',
      sfx_sting: 'Жало', sfx_crit: '☠️ КРИТ ЖАЛА ×2', sfx_tail: '🦂 Хвіст — по всіх', sfx_miss: 'мимо', sfx_dodge: 'ухилився',
      sfx_time: '⏳ Час вийшов!', sfx_away: 'Скорпіон пірнає в піски', sfx_fall: '💀 Загін поліг на {n} с', sfx_fall_s: 'Скорпіон зарився в пісок',
      sfx_res: 'Підсумок походу', sfx_tot: 'Шкода загону', sfx_w: 'рани {w} · мимо {m}', sfx_f: 'рани {w} × {k} + {t} с ÷ 2 = {p}', sfx_st: 'бос етапу {n}',
      sfx_miss_b: 'панцир {n}%', sfx_reborn: '🔥 Фенікс піднімає загін!', sfx_reborn_s: 'один раз за бій, {p}% здоров’я', sfx_speed: '⏩ ×{n}', sfx_skip: '⏭ До підсумку' },
    ru: { rel_sting: 'Жало Скорпиона', rel_claw: 'Клешня Скорпиона', rel_shell: 'Панцирь Скорпиона', rel_eye: 'Око пустыни', rel_heart: 'Сердце песка', rel_for_sco: 'За что: {p} место в гонке кланов, этап Песчаного скорпиона ({w}).', cyc_t: 'Песчаный скорпион', csub_cyc: '🦂 Скорпион', zh_k_cyc: 'Песчаный скорпион',
      cyc_lore: 'Игроки хотели закрыть портал и заметили странное свечение на стене пещеры Циклопа. Стена обвалилась — за ней бескрайняя пустыня, и из зыбучих песков выскочил скорпион. Ходят отрядом — в одиночку не выстоишь.',
      cyc_dh: 'босс этапа {a} · очки ×{p}',
      cyc_how: 'Отряд {a}–{b} участников клана. Собирает кто угодно — бесплатный вход ({l} в день) списывается только с того, кто собрал; остальные идут бесплатно (до {n} походов в день). Отряд ждёт {m} мин. Скорпион одинаково силён для всех — как босс этапа сложности: дольше живёт тот, у кого лучше одежда, руны и камни. ⏱ на кнопке — сколько продержится отряд из трёх таких, как ты. Награда сложности — только если продержишься 30 с; иначе — уменьшенная награда лёгкой. Каждый 5-й удар скорпиона — жало с критом ×2, каждый 5-й — хвостом по всему отряду, а панцирь отражает 15% ударов героев (Сова уменьшает промахи). Питомцы всех участников усиливают весь отряд — чем разнообразнее, тем лучше.',
      cyc_race_h: 'Только очки Скорпиона 15 лучших участников клана (в клане 3+ дня); Жатва — отдельный рейтинг. Пепел и сундуки — каждому, кто набрал за неделю 300+ очков Скорпиона: 1 место — ⚱️100, 3 эпических сундука, Эссенция, 30 материалов IV; 2 — ⚱️70, 2 эпических, 20 IV; 3 — ⚱️50, 2 редких, 15 III; 4–5 — ⚱️30, редкий, 10 III; остальные — ⚱️20, 5 материалов II. Банку клана — ⚱️1000 / 700 / 500 / 300 / 300.',
      cr_h: 'В зачёт клана идут {n} лучших участников (в клане 3+ дня) — только очки Скорпиона 🦂. ✅ — в зачёте клана, 🎁 — {m}+ очков: личный Пепел за место клана.',
      race_my: 'Твои очки Скорпиона: 🦂 {s}',
      sfx_res_h: 'Очки = раны скорпиону (удар ÷ здоровье монстра этапа скорпиона, не больше одной за секунду жизни) × сложность + половина секунд, которые продержался. Награда сложности — тем, кто продержался 30 с; кто пал раньше — уменьшенная награда лёгкой сложности, материалы — по секундам; Эссенция — с 6 тира подземелий.',
      cyf_t: 'Твой отряд сражался со Скорпионом', cyc_soon: 'Пустыня ещё спит — скорпион появится позже.',
      log_sco: '🦂 Поход на Скорпиона: 🧰 {n}', lc_cyc: '{n} ведёт отряд 👥{c} в Пещеру Циклопа · {d} · очки: {p}', lc_sco: '{n} ведёт отряд 👥{c} на Песчаного скорпиона · {d} · очки: {p}',
      sfx_skin: '🗿 −{n}% урона от Скорпиона', sfx_strong: '⚠️ сильнее тебя на {n} эт.', sfx_surv: '⏱ ты: ≈{n} с', zala_h: 'Здесь хранятся реликвии клана — каждая из новой активности. Артефакты Циклопа (голова, булава, шлем, доспех, камень) и реликвии Песчаного скорпиона (жало, клешня, панцирь, око пустыни, сердце песка) получают за 1–5 места 5 лучших кланов гонки за свой этап; Печать Вечности — клан, прокачавший все 5 зданий замка до 15 уровня.', sfx_dark: 'Песок закручивается воронкой…', sfx_awake: '🦂 Скорпион вырвался из песка!', sfx_hold: 'продержитесь {n} секунд',
      sfx_sting: 'Жало', sfx_crit: '☠️ КРИТ ЖАЛА ×2', sfx_tail: '🦂 Хвост — по всем', sfx_miss: 'мимо', sfx_dodge: 'увернулся',
      sfx_time: '⏳ Время вышло!', sfx_away: 'Скорпион ныряет в пески', sfx_fall: '💀 Отряд пал на {n} с', sfx_fall_s: 'Скорпион зарылся в песок',
      sfx_res: 'Итог похода', sfx_tot: 'Урон отряда', sfx_w: 'раны {w} · мимо {m}', sfx_f: 'раны {w} × {k} + {t} с ÷ 2 = {p}', sfx_st: 'босс этапа {n}',
      sfx_miss_b: 'панцирь {n}%', sfx_reborn: '🔥 Феникс поднимает отряд!', sfx_reborn_s: 'один раз за бой, {p}% здоровья', sfx_speed: '⏩ ×{n}', sfx_skip: '⏭ К итогу' },
    en: { rel_sting: 'Scorpion’s Sting', rel_claw: 'Scorpion’s Claw', rel_shell: 'Scorpion’s Shell', rel_eye: 'Eye of the Desert', rel_heart: 'Heart of Sand', rel_for_sco: 'Earned for: place {p} in the clan race, Sand Scorpion stage ({w}).', cyc_t: 'Sand Scorpion', csub_cyc: '🦂 Scorpion', zh_k_cyc: 'Sand Scorpion',
      cyc_lore: 'The heroes wanted to close the portal and noticed a strange glow on the wall of the Cyclops cave. The wall collapsed — behind it lay an endless desert, and a scorpion leapt out of the quicksand. Go as a squad — alone you won’t stand.',
      cyc_dh: 'stage {a} boss · points ×{p}',
      cyc_how: 'A squad of {a}–{b} clan members. Anyone can gather one — the free entry ({l} a day) is charged only to the one who gathered it; others go free (up to {n} runs a day). The squad waits {m} min. The scorpion is equally strong for everyone — like the boss of the difficulty’s stage: better gear, runes and stones live longer. ⏱ on a button is how long a squad of three like you would hold out. The difficulty reward needs 30 s alive; otherwise you get a reduced easy reward. Every 5th scorpion attack is a ×2 critical sting, every 5th is a tail sweep over the whole squad, and its shell deflects 15% of the heroes’ hits (the Owl reduces misses). Every member’s pet buffs the whole squad — the more varied, the better.',
      cyc_race_h: 'Only the Scorpion points of the clan’s 15 best members (in the clan 3+ days); Harvest is a separate ranking. Ash and chests go to everyone with 300+ Scorpion points this week: 1st — ⚱️100, 3 epic chests, Essence, 30 materials IV; 2nd — ⚱️70, 2 epic, 20 IV; 3rd — ⚱️50, 2 rare, 15 III; 4–5 — ⚱️30, a rare, 10 III; others — ⚱️20, 5 materials II. Clan bank — ⚱️1000 / 700 / 500 / 300 / 300.',
      cr_h: 'The clan score counts its {n} best members (in the clan 3+ days) — Scorpion points 🦂 only. ✅ — counts for the clan, 🎁 — {m}+ points: personal Ash for the clan’s place.',
      race_my: 'Your Scorpion points: 🦂 {s}',
      sfx_res_h: 'Points = wounds dealt to the scorpion (a hit ÷ the health of a monster of the scorpion’s stage, at most one per second alive) × difficulty + half the seconds you held on. The difficulty reward goes to those who held 30 s; anyone who fell earlier gets a reduced easy reward, with materials by seconds held; Essence — from dungeon tier 6.',
      cyf_t: 'Your squad fought the Scorpion', cyc_soon: 'The desert is still asleep — the scorpion will come later.',
      log_sco: '🦂 Scorpion run: 🧰 {n}', lc_cyc: '{n} leads a squad 👥{c} into the Cyclops Cave · {d} · points: {p}', lc_sco: '{n} leads a squad 👥{c} against the Sand Scorpion · {d} · points: {p}',
      sfx_skin: '🗿 −{n}% damage from the Scorpion', sfx_strong: '⚠️ {n} stages above you', sfx_surv: '⏱ you: ≈{n} s', zala_h: 'Your clan’s relics are kept here — each from a new activity. Cyclops artifacts (head, club, helmet, armour, stone) and Sand Scorpion relics (sting, claw, shell, desert eye, heart of sand) go, for places 1–5, to the 5 best clans of the clan race for their stage; the Seal of Eternity goes to a clan that upgrades all 5 castle buildings to level 15.', sfx_dark: 'The sand swirls into a whirlpool…', sfx_awake: '🦂 The Scorpion burst out of the sand!', sfx_hold: 'hold on for {n} seconds',
      sfx_sting: 'Sting', sfx_crit: '☠️ CRITICAL STING ×2', sfx_tail: '🦂 Tail — hits everyone', sfx_miss: 'miss', sfx_dodge: 'dodged',
      sfx_time: '⏳ Time’s up!', sfx_away: 'The Scorpion dives into the sand', sfx_fall: '💀 The squad fell at {n} s', sfx_fall_s: 'The Scorpion burrows into the sand',
      sfx_res: 'Run results', sfx_tot: 'Squad damage', sfx_w: 'wounds {w} · misses {m}', sfx_f: 'wounds {w} × {k} + {t} s ÷ 2 = {p}', sfx_st: 'stage {n} boss',
      sfx_miss_b: 'shell {n}%', sfx_reborn: '🔥 The Phoenix raises the squad!', sfx_reborn_s: 'once per fight, {p}% health', sfx_speed: '⏩ ×{n}', sfx_skip: '⏭ To results' },
  };
  // тексти Скорпіона-only (sfx_*, log_sco) — одразу; тексти Печери (cyc_*) — лише коли Скорпіон у грі (scApply)
  for (const l of ['uk', 'ru', 'en']) { if (!I18N[l]) continue; for (const k in TX[l]) if ((k.startsWith('sfx_') || k.startsWith('rel_') || k.startsWith('lc_') || k === 'log_sco' || k === 'zala_h') && !(k === 'lc_cyc' && I18N[l].t.lc_cyc)) I18N[l].t[k] = TX[l][k]; } // реліквії — завжди (Зала показує їх і після етапу)
  let applied = false;
  window.scApply = function () { if (applied) return; applied = true; for (const l of ['uk', 'ru', 'en']) if (I18N[l]) Object.assign(I18N[l].t, TX[l]); };
  const ERRX = { uk: 'Скорпіон зарився в пісок — походів зараз немає.', ru: 'Скорпион зарылся в песок — походов сейчас нет.', en: 'The Scorpion has burrowed into the sand — no runs right now.' };
  for (const l of ['uk', 'ru', 'en']) if (I18N[l]) { I18N[l].err = I18N[l].err || {}; I18N[l].err.cyc_off = ERRX[l]; } // game.js переносить у ERR після завантаження
  let rcOn = false; // тексти гонки (тиждень від 30.11 — лише очки Скорпіона, як міграція 0089) — game.js кличе за D.wk
  window.scRace = function () { if (rcOn) return; rcOn = true; for (const l of ['uk', 'ru', 'en']) if (I18N[l]) for (const k of ['cyc_race_h', 'cr_h', 'race_my']) I18N[l].t[k] = TX[l][k]; };
  window.scArt = 'assets/scorp/poster.jpg?v=2';
  let css = false; const putCss = () => { if (css) return; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); css = true; };
  window.scTab = () => { try { putCss(); } catch (e) {} return '<div class="dd-art sctab" style="background-image:url(assets/scorp/bg.jpg?v=1)"><img src="assets/scorp/idle.webp?v=1" alt=""></div>'; }; // вкладка клану: скорпіон стоїть на лапах

  const CSS = `.sctab{position:relative;overflow:hidden;height:150px!important;background-size:cover;background-position:50% 70%}
.sctab img{position:absolute;left:51%;bottom:3%;height:96%;transform:translateX(-50%);transform-origin:50% 100%;animation:scTb 3.2s ease-in-out infinite;filter:drop-shadow(0 6px 6px #0009)}@keyframes scTb{50%{transform:translateX(-50%) scale(1.025,.985)}}
.sfx{position:fixed;inset:0;z-index:9000;background:#0d0a07f2;display:flex;justify-content:center;overflow-y:auto;-webkit-overflow-scrolling:touch}
.sfx .g{width:100%;max-width:460px;margin:auto 0;padding:8px 8px 16px}
.sfx .top{display:flex;align-items:center;gap:8px;padding:6px 4px}.sfx .top b{flex:1;font-size:16px}.sfx .top small{display:block;font-size:11.5px;opacity:.7;font-weight:600}
.sfx .pill{background:#0008;border:1px solid #ffffff22;border-radius:999px;padding:4px 10px;font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums}
.sfx .tb{height:6px;border-radius:4px;background:#0008;overflow:hidden}.sfx .tb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#e8c27a,#ff8a2f)}
.sfx .bf{display:flex;flex-wrap:wrap;gap:5px;padding:7px 2px}.sfx .bf span{font-size:12px;background:#0006;border:1px solid #ffffff1f;border-radius:8px;padding:2px 7px}
.sfx .ar{position:relative;aspect-ratio:3/4;max-height:min(98vw,430px);margin:0 auto;border-radius:14px;overflow:hidden;background:#1a1208 center/cover}
.sfx .ar .bgi{position:absolute;inset:-3%;background:center/cover;transition:filter .6s}
.sfx .ar.hide .bgi{filter:brightness(.3) sepia(.5)}
.sfx .sc{position:absolute;left:51.4%;bottom:15.2%;height:72.5%;transform:translateX(-50%);transform-origin:50% 92%;z-index:2;transition:transform .2s ease-out,opacity .5s,filter .25s;will-change:transform}
.sfx .sc img{height:100%;display:block;filter:drop-shadow(0 14px 18px #000d)}
.sfx .sc.idle{animation:scBr 2.4s ease-in-out infinite}
@keyframes scBr{50%{transform:translateX(-50%) scale(1.014,1.03)}}
.sfx .sc.lunge{animation:none;transform:translateX(calc(-50% + var(--dx,0%))) translateY(7%) scale(1.17)}
.sfx .sc.sweep{animation:scSw .55s ease-in-out}
@keyframes scSw{0%{transform:translateX(-50%) rotate(0)}35%{transform:translateX(-58%) rotate(-8deg) scale(1.06)}70%{transform:translateX(-44%) rotate(5deg) scale(1.06)}100%{transform:translateX(-50%) rotate(0)}}
.sfx .sc.rage{filter:drop-shadow(0 0 22px #ff3a2a) brightness(1.15)}
.sfx .sc.hurt{filter:brightness(1.8) saturate(.6)}
.sfx .sc.out{opacity:0;transform:translateX(-50%) translateY(40%) scale(.85)}
.sfx .sc.burrow{transition:transform 1.5s ease-in,opacity 1.5s ease-in;opacity:0;transform:translateX(-50%) translateY(45%) scale(.82) rotate(3deg)}
.sfx .em{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:4;opacity:0;transition:opacity .45s;pointer-events:none}
.sfx .em.on{opacity:1}
.sfx .ar.hide .sc{filter:brightness(.25) blur(1px)}
.sfx .vs{position:absolute;width:12px;height:12px;margin:-6px;border-radius:50%;background:radial-gradient(circle,#d6ff9a,#45d33a 55%,transparent 72%);animation:sfxSp .5s ease-out forwards;z-index:5}
.sfx .ar::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 60%,transparent 45%,#000a 100%);pointer-events:none;z-index:2}
.sfx .shk{animation:sfxShake .4s}@keyframes sfxShake{20%{transform:translate(-7px,3px)}40%{transform:translate(6px,-4px)}60%{transform:translate(-4px,3px)}80%{transform:translate(3px,-1px)}}
.sfx .vx{position:absolute;left:51%;bottom:-48%;width:120%;aspect-ratio:1;transform:translateX(-50%) scaleY(.32);border-radius:50%;background:radial-gradient(circle,#1a0f06cc 0 16%,transparent 46%),repeating-conic-gradient(from 0deg,#d9a85a77 0 12deg,#2a1a0a44 12deg 30deg);mix-blend-mode:screen;animation:sfxVx 7s linear infinite;z-index:1;pointer-events:none;opacity:0;transition:opacity .8s}
.sfx .ar.vxon .vx{opacity:.85} /* вир — лише коли скорпіон вилазить чи зарився: у бою пісок закритий (Влад 29.11) */
@keyframes sfxVx{to{transform:translateX(-50%) scaleY(.32) rotate(360deg)}}
.sfx .sd{position:absolute;width:3px;height:3px;border-radius:50%;background:#e9c98d;opacity:0;z-index:3;pointer-events:none;animation:sfxSd var(--d) linear infinite;animation-delay:var(--w)}
@keyframes sfxSd{0%{opacity:0;transform:translate(0,0)}10%{opacity:.8}100%{opacity:0;transform:translate(var(--x),var(--y))}}
.sfx .tot{position:absolute;left:8px;top:8px;z-index:6;background:#000b;border:1px solid #ffffff22;border-radius:10px;padding:4px 9px;font-size:11px;opacity:.95}
.sfx .tot b{display:block;color:#e8c27a;font-size:16px;font-variant-numeric:tabular-nums}
.sfx .fx{position:absolute;inset:0;z-index:5;pointer-events:none}
.sfx .nm{position:absolute;font-weight:800;font-size:14px;text-shadow:0 2px 3px #000,0 0 2px #000;animation:sfxUp 1s ease-out forwards;white-space:nowrap}
.sfx .nm.c{color:#ffd76a;font-size:16px}.sfx .nm.m{color:#b9b2a6;font-size:12px;font-style:italic}
@keyframes sfxUp{from{transform:translate(-50%,0) scale(.8);opacity:0}15%{opacity:1;transform:translate(-50%,-6px) scale(1.1)}to{transform:translate(-50%,-46px);opacity:0}}
.sfx .sl{position:absolute;width:46px;height:6px;border-radius:6px;background:linear-gradient(90deg,transparent,#fff,transparent);animation:sfxSl .32s ease-out forwards}
.sfx .sl.c{background:linear-gradient(90deg,transparent,#ffd76a,transparent);height:8px}
.sfx .sp{position:absolute;width:14px;height:14px;margin:-7px;border-radius:50%;background:radial-gradient(circle,#fff,#c9c0b0 40%,transparent 70%);animation:sfxSp .3s ease-out forwards}
@keyframes sfxSp{from{transform:scale(.3);opacity:1}to{transform:scale(1.8);opacity:0}}
@keyframes sfxSl{from{opacity:0;transform:rotate(var(--r)) scaleX(.2)}40%{opacity:1}to{opacity:0;transform:rotate(var(--r)) scaleX(1.3)}}
.sfx .st{position:absolute;left:50%;top:22%;width:7px;margin-left:-3px;height:0;border-radius:6px;background:linear-gradient(#b8ff6a,#3fd14a 60%,#3fd14a00);box-shadow:0 0 14px #7dff5a;transform-origin:50% 0;transform:rotate(var(--r));animation:sfxSt .32s ease-in forwards;z-index:5}
.sfx .st.c{background:linear-gradient(#fff2a8,#ff5a3a 60%,#ff5a3a00);box-shadow:0 0 18px #ff5a3a;width:10px}
@keyframes sfxSt{to{height:78%}}
.sfx .tw{position:absolute;left:-30%;bottom:6%;width:60%;height:22%;border-radius:50%;background:radial-gradient(ellipse,#f0cf8acc,#c9954a66 50%,transparent 70%);filter:blur(2px);animation:sfxTw .7s ease-out forwards;z-index:4}
@keyframes sfxTw{to{left:75%;opacity:0}}
.sfx .bn{position:absolute;left:8px;right:8px;top:40%;z-index:7;text-align:center;font-weight:800;font-size:21px;line-height:1.15;color:#fff;text-shadow:0 3px 10px #000,0 0 3px #000;opacity:0;transition:opacity .3s;pointer-events:none}
.sfx .bn small{display:block;font-size:13px;color:#e8c27a;margin-top:4px}.sfx .bn.on{opacity:1}.sfx .bn.cr{color:#ff6a4a;font-size:19px;top:18%}
.sfx .dk{position:absolute;inset:0;background:#000;z-index:4;transition:opacity 1.4s}
.sfx .fl{position:absolute;inset:0;background:#ff3a2a;z-index:4;opacity:0;animation:sfxFl .5s forwards;pointer-events:none}
@keyframes sfxFl{20%{opacity:.35}to{opacity:0}}
.sfx .pt{display:grid;gap:5px;padding:8px 0}
.sfx .m{position:relative;background:#19130c;border:1px solid #ffffff1c;border-radius:12px;padding:5px 3px 6px;text-align:center;transition:filter .3s;overflow:visible}
.sfx .m .pc{position:relative;height:56px}.sfx .m .hr{position:absolute;left:50%;top:0;height:56px;transform:translateX(-58%)}
.sfx .m .pe{position:absolute;right:-2px;bottom:-2px;width:30px;filter:drop-shadow(0 2px 2px #000)}.sfx .m .pe.go{animation:sfxLg .35s}
@keyframes sfxLg{50%{transform:translate(-6px,-14px) scale(1.15)}}
.sfx .m .n{font-size:11px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
.sfx .hp{height:6px;border-radius:4px;background:#000;margin:3px 2px 2px;overflow:hidden}.sfx .hp i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#3fcf6a,#9be36b);transition:width .25s}
.sfx .m.lo .hp i{background:linear-gradient(90deg,#ff4d5e,#ff8a5b)}
.sfx .m .s{font-size:10.5px;opacity:.7;min-height:14px;font-variant-numeric:tabular-nums;white-space:nowrap}
.sfx .m.hit{animation:sfxHit .3s}.sfx .m.hit::after{content:"";position:absolute;inset:0;border-radius:12px;background:#7dff5a55;animation:sfxFl2 .45s forwards;pointer-events:none}
.sfx .m.hit.cr::after{background:#ff3a2a77}
@keyframes sfxFl2{to{opacity:0}}@keyframes sfxHit{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.sfx .m.dd{filter:grayscale(1) sepia(.5) brightness(.55)}.sfx .m .sk{position:absolute;left:50%;top:10px;transform:translateX(-50%);font-size:24px;display:none}.sfx .m.dd .sk{display:block}
.sfx .m .tg{position:absolute;left:50%;top:-8px;transform:translateX(-50%);font-size:10.5px;font-weight:800;white-space:nowrap;padding:1px 6px;border-radius:6px;background:#000c;opacity:0;transition:opacity .2s;z-index:2}.sfx .m .tg.on{opacity:1}
.sfx .fi{position:absolute;inset:-6px;border-radius:14px;background:radial-gradient(circle at 50% 70%,#ffcf5a,#ff6a1a88 45%,transparent 70%);animation:sfxFi 1.1s ease-out forwards;pointer-events:none}
@keyframes sfxFi{from{opacity:0;transform:scale(.6)}30%{opacity:1}to{opacity:0;transform:scale(1.25)}}
.sfx .ct{display:flex;gap:8px}.sfx .ct .btn{flex:1}
.sfx .rs{margin-top:8px;background:#1f170e;border:1px solid #ffffff1c;border-radius:14px;padding:10px 12px}.sfx .rs h3{margin:0 0 6px;color:#e8c27a;font-size:18px}
.sfx .rw{display:grid;grid-template-columns:30px minmax(0,1fr) auto auto;gap:8px;align-items:center;padding:6px 0;border-bottom:1px dashed #ffffff1c;font-size:13.5px}
.sfx .rw img{width:30px}.sfx .rw .t{font-weight:800;white-space:nowrap}.sfx .rw .ok{color:#7be08a}.sfx .rw .die{color:#ff4d5e}
.sfx .rw .p{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}.sfx .rw small{display:block;opacity:.65;font-size:11px}
.sfx .rs .hint{opacity:.75;font-size:12.5px;margin:8px 0 0}
@media (prefers-reduced-motion:reduce){.sfx *{animation:none!important;transition:none!important}}`;
  const big = (x) => { x = Math.round(+x || 0); const u = [[1e15, 1e15, 'Q'], [1e12, 1e12, 'T'], [1e9, 1e9, 'B'], [1e6, 1e6, 'M'], [1e4, 1e3, 'K']]; for (const [v, dv, n] of u) if (x >= v) return (x / dv).toFixed(x / dv < 100 ? 1 : 0).replace(/\.0$/, '') + n; return String(x); }; // від 10 000 — «K» (÷1000) // великі числа: 2,8T, а не 2814244M
  const n1 = (x) => { x = Math.round((+x || 0) * 10) / 10; const l = document.documentElement.lang; try { return x.toLocaleString(l === 'en' ? 'en-US' : l === 'ru' ? 'ru-RU' : l === 'es' ? 'es-ES' : 'uk-UA', { maximumFractionDigits: 1 }); } catch (e) { return String(x); } };
  window.scPlay = function (f, o) {
    const open = document.querySelector('.sfx'); if (open) return open; // подвійне натискання — одне вікно
    const T = o.T, esc = o.esc, fmt = big, L = f.log || [], R = f.res || [], B = f.buf || {}, TIME = 60, mult = [1, 2, 3.5][(f.d || 1) - 1];
    const allDead = R.length > 0 && R.every((x) => x.t < TIME), END = allDead ? Math.max(...R.map((x) => x.t)) : TIME, hpR = R.map(() => 1);
    putCss();
    const pimg = (x) => x.pet ? `assets/pet_${x.pet}${Math.min(3, Math.max(1, x.pf || 1))}.webp` : '';
    const sand = Array.from({ length: 14 }, (_, i) => `<i class="sd" style="left:${(i * 7.3) % 100}%;top:${20 + (i * 13) % 70}%;--x:${-60 - (i % 5) * 25}px;--y:${-10 + (i % 3) * 8}px;--d:${3 + (i % 4)}s;--w:${(i * 0.37) % 3}s"></i>`).join('');
    const el = document.createElement('div'); el.className = 'sfx';
    el.innerHTML = `<div class="g"><div class="top"><b>🦂 ${T('cyc_t')} · ${T('cyc_d' + f.d)}<small>${T('sfx_st', { n: f.st || [60, 90, 120][(f.d || 1) - 1] })}</small></b><span class="pill" data-k="ck">⏳ ${TIME} ${T('cyc_s')}</span></div>
<div class="tb"><i data-k="tb"></i></div>
<div class="bf">${[B.miss != null && T('sfx_miss_b', { n: Math.round(B.miss) }), B.skin && T('sfx_skin', { n: B.skin }), B.dodge && T('cfx_dodge_b', { n: Math.round(B.dodge) }), B.sight && T('cfx_sight', { n: Math.round(B.sight) }), B.bite && T('cfx_bite', { n: Math.round(B.bite) }), B.rebirth && T('cfx_reb', { n: Math.round(B.rebirth) }), B.loot && T('cfx_loot', { n: Math.round(B.loot) })].filter(Boolean).map((s) => `<span>${s}</span>`).join('')}</div>
<div class="ar hide" data-k="ar"><div class="bgi" style="background-image:url(assets/scorp/bg.jpg?v=1)"></div><div class="vx"></div><div class="sc out" data-k="sc"><img data-k="si" src="assets/scorp/idle.webp?v=1" alt=""></div><video class="em" data-k="em" src="assets/scorp/emerge.mp4?v=1" muted playsinline preload="auto"></video>${sand}
<div class="tot">🩸 ${T('sfx_tot')}<b data-k="tot">0</b></div><div class="fx" data-k="fx"></div><div class="bn" data-k="bn"></div><div class="dk" data-k="dk"></div></div>
<div class="pt" style="grid-template-columns:repeat(${Math.max(3, R.length)},minmax(0,1fr))">${R.map((x, i) => `<div class="m" data-m="${i}"><span class="tg"></span><div class="pc">${x.sk && o.skf && o.skf[x.sk] ? `<img class="hr" src="assets/skins/${o.skf[x.sk]}.webp?v=1" alt="">` : `<img class="hr" src="assets/hero.webp" alt="" style="filter:hue-rotate(${[0, 40, -35, 150, -90][i % 5]}deg)">`}${x.pet ? `<img class="pe" src="${pimg(x)}" alt="">` : ''}<span class="sk">💀</span></div><div class="n">${esc(x.name)}</div><div class="hp"><i></i></div><div class="s">${T('stage', { n: x.st })}</div></div>`).join('')}</div>
<div class="ct"><button class="btn" data-k="sp">${T('sfx_speed', { n: 4 })}</button><button class="btn" data-k="sk">${T('sfx_skip')}</button></div><div data-k="rs"></div></div>`;
    document.body.appendChild(el);
    const q = (k) => el.querySelector(`[data-k="${k}"]`), M = [...el.querySelectorAll('.m')], ar = q('ar'), fx = q('fx');
    const sc = q('sc'), si = q('si'), em = q('em');
    ['sting', 'tail', 'rage'].forEach((n) => { const i = new Image(); i.src = `assets/scorp/${n}.webp?v=1`; });
    let emOk = false; em.addEventListener('canplaythrough', () => { emOk = true; }, { once: true }); em.addEventListener('error', () => { emOk = false; }, { once: true });
    let speed = 4, t = 0, k = 0, tot = 0, raf = 0, last = 0, ph = 'intro', tm = [];
    const later = (ms, fn) => tm.push(setTimeout(fn, ms));
    const ban = (h, ms, cls) => { const b = q('bn'); b.className = 'bn on' + (cls ? ' ' + cls : ''); b.innerHTML = h; later(ms || 1400, () => b.classList.remove('on')); };
    const shake = () => { ar.classList.remove('shk'); void ar.offsetWidth; ar.classList.add('shk'); };
    const add = (cls, ms, st) => { const n = document.createElement('div'); n.className = cls; if (st) Object.assign(n.style, st); fx.appendChild(n); setTimeout(() => n.remove(), ms); return n; };
    const float = (x, y, s, c, col) => { const n = add('nm' + (c ? ' ' + c : ''), 1000, { left: x + '%', top: y + '%' }); if (col) n.style.color = col; n.textContent = s; };
    const slash = (c) => { const s = add('sl' + (c ? ' c' : ''), 340, { left: (36 + Math.random() * 26) + '%', top: (30 + Math.random() * 36) + '%' }); s.style.setProperty('--r', (Math.random() * 120 - 60) + 'deg'); };
    const spark = () => add('sp', 300, { left: (38 + Math.random() * 24) + '%', top: (34 + Math.random() * 30) + '%' });
    const card = (i, cr) => { const c = M[i]; if (!c) return; c.classList.remove('hit', 'cr'); void c.offsetWidth; c.classList.add('hit'); if (cr) c.classList.add('cr'); };
    const tag = (i, s, col) => { const g = M[i] && M[i].querySelector('.tg'); if (!g) return; g.textContent = s; g.style.color = col; g.classList.add('on'); later(900, () => g.classList.remove('on')); };
    const hp = (i, r) => { hpR[i] = r; const c = M[i]; if (!c) return; c.querySelector('.hp i').style.width = Math.max(0, Math.min(1, r)) * 100 + '%'; c.classList.toggle('lo', r < 0.3); };
    const pose = (n, ms) => { si.src = `assets/scorp/${n}.webp?v=1`; sc.classList.remove('idle'); later(ms, () => { si.src = 'assets/scorp/idle.webp?v=1'; sc.classList.remove('lunge', 'sweep', 'rage'); sc.classList.add('idle'); }); };
    const lunge = (i, ms) => { const x = (i + 0.5) / Math.max(1, R.length) * 100; sc.style.setProperty('--dx', ((x - 50) * 0.45) + '%'); sc.classList.remove('sweep'); sc.classList.add('lunge'); pose('sting', ms || 300); };
    const hurt = () => { sc.classList.add('hurt'); later(110, () => sc.classList.remove('hurt')); };
    const sting = (i, cr) => { const x = (i + 0.5) / Math.max(1, R.length) * 100; const s = add('st' + (cr ? ' c' : ''), 360); s.style.setProperty('--r', ((50 - x) * 0.55) + 'deg'); later(260, () => { for (let j = 0; j < 5; j++) add('vs', 500, { left: (x + (Math.random() * 14 - 7)) + '%', top: (88 + Math.random() * 8) + '%' }); }); };
    const hitOn = (h, cr) => { const [i, v, r] = h; if (v < 0) { tag(i, T('sfx_dodge'), '#b8e6ff'); return; } card(i, cr); hp(i, r); tag(i, '−' + fmt(v), cr ? '#ff6a4a' : '#9bff7a'); };
    function apply(e) {
      const [kd, et] = e;
      if (kd === 'a') { const s = e[2].reduce((a, v) => a + v, 0); tot += s; if (e[3]) hurt(); if (s > 0) float(56 + Math.random() * 16, 22 + Math.random() * 14, '+' + fmt(s) + (e[4] ? ' 🐺' : '') + (e[5] ? ' 👁️' : ''), e[3] ? 'c' : '');
        e[2].forEach((v, i) => { if (v > 0) slash((e[3] >> i) & 1); if ((e[4] >> i) & 1) { const p = M[i] && M[i].querySelector('.pe'); if (p) { p.classList.remove('go'); void p.offsetWidth; p.classList.add('go'); } } });
        const mm = e[6] || 0; if (mm) for (let i = 0; i < R.length; i++) if ((mm >> i) & 1) { spark(); tag(i, T('sfx_miss'), '#c9c0b0'); }
        q('tot').textContent = fmt(tot); }
      else if (kd === 's') { const i = e[2], cr = e[5] === 1, d0 = cr ? 160 : 0;
        if (cr) { si.src = 'assets/scorp/rage.webp?v=1'; sc.classList.remove('idle'); sc.classList.add('rage'); }
        later(d0, () => { lunge(i, 320); later(90, () => sting(i, cr)); later(200, () => { hitOn([i, e[3], e[4]], cr); if (cr && e[3] >= 0) { add('fl', 500); ban(T('sfx_crit'), 900, 'cr'); } }); }); }
      else if (kd === 'p') { const cr = e[3] === 1; if (cr) { si.src = 'assets/scorp/rage.webp?v=1'; sc.classList.add('rage'); }
        later(cr ? 160 : 0, () => { sc.classList.remove('idle', 'lunge'); void sc.offsetWidth; sc.classList.add('sweep'); pose('tail', 560); later(140, () => { shake(); add('tw', 700); if (cr) add('fl', 500); ban(T('sfx_tail') + (cr ? '<small>' + T('sfx_crit') + '</small>' : ''), 1000); e[2].forEach((h) => hitOn(h, cr)); }); }); }
      else if (kd === 'x') { const c = M[e[2]]; if (c) { c.classList.add('dd'); hp(e[2], 0); c.querySelector('.s').textContent = '💀 ' + n1(Math.min(TIME - 0.1, et)) + ' ' + T('cyc_s'); } }
      else if (kd === 'r') { for (const j of e[2]) { const c = M[j]; if (!c) continue; c.classList.remove('dd'); hp(j, e[3] / 100); c.querySelector('.s').textContent = T('stage', { n: R[j].st }); const fi = document.createElement('div'); fi.className = 'fi'; c.appendChild(fi); setTimeout(() => fi.remove(), 1100); }
        ban(`${T('sfx_reborn')}<small>${T('sfx_reborn_s', { p: Math.round(e[3]) })}</small>`, 1600); }
    }
    function frame(now) {
      if (ph !== 'fight') return;
      const dt = Math.min(0.1, (now - last) / 1000); last = now; t = Math.min(TIME, t + dt * speed);
      while (k < L.length && L[k][1] <= t) apply(L[k++]);
      q('ck').textContent = '⏳ ' + Math.ceil(TIME - t) + ' ' + T('cyc_s'); q('tb').style.width = (t / TIME * 100) + '%';
      if (t >= TIME || (allDead && k >= L.length && t >= END)) return finish();
      raf = requestAnimationFrame(frame);
    }
    function finish() {
      if (ph === 'end') return; ph = 'end'; cancelAnimationFrame(raf); tm.forEach(clearTimeout); tm = []; k = L.length;
      for (const e of L) { // здоров'я наприкінці — з усього журналу (відкладені ефекти скасовано вище)
        if (e[0] === 's' && e[3] >= 0) hpR[e[2]] = e[4]; else if (e[0] === 'p') e[2].forEach((h) => { if (h[1] >= 0) hpR[h[0]] = h[2]; }); else if (e[0] === 'r') e[2].forEach((j) => { hpR[j] = e[3] / 100; }); }
      R.forEach((x, i) => { const c = M[i]; c.classList.remove('hit', 'cr'); c.querySelector('.tg').classList.remove('on'); if (x.t < TIME) { c.classList.add('dd'); hp(i, 0); c.querySelector('.s').textContent = '💀 ' + n1(x.t) + ' ' + T('cyc_s'); } else { c.classList.remove('dd'); hp(i, Math.max(hpR[i], 0.01)); c.querySelector('.s').textContent = '✓ ' + TIME + ' ' + T('cyc_s'); } });
      fx.innerHTML = ''; em.classList.remove('on'); try { em.pause(); } catch (e) {} si.src = 'assets/scorp/idle.webp?v=1'; sc.className = 'sc idle'; sc.style.removeProperty('--dx');
      q('ck').textContent = '⏳ ' + n1(allDead ? Math.max(0, TIME - END) : 0) + ' ' + T('cyc_s'); q('tb').style.width = (allDead ? END / TIME * 100 : 100) + '%'; q('tot').textContent = fmt(R.reduce((a, x) => a + x.dmg, 0));
      q('dk').style.opacity = 0;
      if (allDead) { si.src = 'assets/scorp/rage.webp?v=1'; sc.classList.add('rage'); ban(`${T('sfx_fall', { n: n1(END) })}<small>${T('sfx_fall_s')}</small>`, 1800); later(1700, () => { ar.classList.add('vxon'); sc.className = 'sc burrow'; }); }
      else { ban(`${T('sfx_time')}<small>${T('sfx_away')}</small>`, 1500); later(900, () => { ar.classList.add('vxon'); sc.className = 'sc burrow'; shake(); }); later(2300, () => ar.classList.add('hide')); }
      q('sk').hidden = true; q('sp').hidden = true;
      q('rs').innerHTML = `<div class="rs"><h3>${T('sfx_res')}</h3>${R.map((x) => `<div class="rw">${x.pet ? `<img src="${pimg(x)}" alt="">` : '<span></span>'}<div><b>${esc(x.name)}</b><small>${T('sfx_w', { w: n1(x.w), m: x.miss || 0 })}</small><small>${T('sfx_f', { w: n1(x.w), k: n1(mult), t: n1(x.t), p: n1(x.pts) })}</small></div><span class="t ${x.t >= TIME ? 'ok' : 'die'}">${x.t >= TIME ? '✓ ' + TIME : '💀 ' + n1(x.t)} ${T('cyc_s')}</span><span class="p">🦂 ${n1(x.pts)}</span></div>`).join('')}<p class="hint">${T('sfx_res_h')}</p>${o.mine || ''}<button class="btn pri" data-k="ok" style="width:100%;margin-top:10px">${T('ok')}</button></div>`;
      q('ok').onclick = close;
    }
    function close() { tm.forEach(clearTimeout); cancelAnimationFrame(raf); ph = 'end'; el.remove(); o.onClose && o.onClose(); }
    q('sp').onclick = () => { speed = speed === 4 ? 8 : speed === 8 ? 2 : 4; q('sp').textContent = T('sfx_speed', { n: speed }); };
    q('sk').onclick = () => { tm.forEach(clearTimeout); tm = []; finish(); };
    R.forEach((x, i) => hp(i, 1));
    if (!L.length) { finish(); return el; }
    q('dk').style.opacity = 0.85;
    const go = () => { if (ph !== 'intro') return; ban(`${T('sfx_awake')}<small>${T('sfx_hold', { n: TIME })}</small>`, 1500); later(1300, () => { if (ph !== 'intro') return; ph = 'fight'; last = performance.now(); raf = requestAnimationFrame(frame); }); };
    later(150, () => { ban(T('sfx_dark'), 1300); shake(); q('dk').style.opacity = 0; ar.classList.remove('hide'); if (emOk || em.readyState >= 2) em.classList.add('on'); else ar.classList.add('vxon'); }); // перший кадр кліпу — пустеля з виром
    later(1100, () => { // 29.11 (Влад «максимальна версія»): скорпіон вистрибує з виру — кліп; якщо кліп не встиг завантажитись — спрайт піднімається з піску
      if (emOk || em.readyState >= 3) { em.classList.add('on'); ar.classList.remove('vxon'); let done = false; const fin = () => { if (done) return; done = true; ar.classList.remove('vxon'); sc.className = 'sc idle'; later(60, () => em.classList.remove('on')); go(); };
        em.addEventListener('ended', fin, { once: true }); later(5600, fin); const pr = em.play(); if (pr && pr.catch) pr.catch(fin); shake(); later(1900, shake); later(3100, shake); }
      else { em.classList.remove('on'); ar.classList.add('vxon'); shake(); later(250, () => { sc.className = 'sc idle'; }); later(1100, () => ar.classList.remove('vxon')); later(900, go); } });
    return el;
  };
})();
