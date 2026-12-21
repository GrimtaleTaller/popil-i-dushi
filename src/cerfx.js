// 29.11 (Влад): Цербер — бій як у Циклопа: він б'є у відповідь, «Рівень лютості», три голови з «головою дня», прийоми вихованців і камені дня.
// Тексти Цербера — тут, а не в i18n.js: файл вантажить game.js сам (без рядка в index.html), щоб нічні злиття інших оновлень його не загубили (критик 29.11)
(function () { const I18N = window.I18N; if (!I18N) return;
// 29.11 (Влад): Цербер — бій як у Циклопа: рівень лютості, три голови з головою дня, прийоми; у рейтинг — очки, а не шкода
Object.assign(I18N.uk.t,{cer_head_fire:'Вогняна голова',cer_head_stone:'Кам’яна голова',cer_head_shadow:'Тіньова голова',cer_day:'Голова дня — {h}',
cer_dec:',',cer_hd_fire:'Пекельний подих на 10-й, 20-й і 30-й секунді — б’є крізь захист. Сьогодні подих лютіший: ×1,5.',
cer_hd_stone:'Кістяна шкура: звичайні удари слабші на {p}%, сьогодні — на {q}%.',
cer_hd_shadow:'Потрійний укус: кожен {n}-й удар Цербера — три укуси підряд, сьогодні кожен {m}-й.',

cer_lv_t:'Рівень лютості',cer_rec:'↺ радимо {n}',cer_lv_rng:'Від {a} до {b}',cer_lv_u:'рів.',cer_lv_n:'рівень {n}',
cer_lv_h:'Вищий рівень — більше очок, але встояти важче. Очки = рівень × (секунди + рани + прийоми) / {p}.',
cer_skin_b:'🗿 Голем поглинає укусів: {n}',cer_stomp_b:'👊 Тупіт {n}%',cer_reborn:'🔥 Фенікс піднімає героя!',
cer_pts:'Очки',cer_pts_u:'очок за спробу',cer_wnd:'рани',cer_life:'Протримався',cer_wnds:'Рани',cer_tks:'Прийоми',
cer_tk_gem:'камені дня',cer_tk_fire:'встояв проти подиху',cer_tk_reb:'Фенікс відродив',cer_tk_crit:'крит крізь шкуру',cer_tk_bite:'укус Вовка',cer_tk_stomp:'Тупіт',cer_tk_dodge:'Привид ухилився',cer_tk_skin:'Голем поглинув',
cer_tri:'Потрійний укус!',cer_breath:'Пекельний подих!',cer_dark:'Із темряви світяться шість очей…',cer_awake:'Цербер прокинувся · {h}',cer_hold:'Протримайся {n} секунд',
cer_fall:'Герой упав на {n}-й секунді',cer_fall_s:'Спробуй рівень нижче: очки — за кожну прожиту секунду',cer_stood:'Встояв усі 30 секунд!',cer_stood_s:'Спробуй рівень вище',
cer_formula:'{l} × ({t} + {w} + {k}) / {p} = {s}',
cer_info1:'Бій — до {t} секунд: ти б’єш щосекунди, Цербер кусає у відповідь і щодесять секунд лютішає. Безкоштовних спроб — {f} на день, далі за Попіл (до {p}).',
cer_info2:'Очки спроби = рівень лютості × (секунди, які протримався + рани + прийоми) / {p}. Рани — за сильні удари: що сильніший удар для цього рівня, то більше рани, але не більше однієї за секунду. Очки йдуть у рейтинг тижня і б’ють спільне здоров’я Цербера.',
cer_info3:'Три голови: Вогняна дихає крізь захист, Кам’яна вкрита шкурою, Тіньова кусає тричі поспіль. Щодня одна з них — голова дня: лютує сильніше, а прийоми проти неї дають удвічі більше ран.',
cer_info4:'Прийоми — додаткові рани за вдалі дії в бою, а в день голови проти неї — удвічі більше. Що й проти якої голови працює — з’ясовуй сам: після бою видно, що спрацювало.',
log_cer:'🐾 Цербер: {d} очок · рівень {l}{f}',
sbx_me:'Ти: {p} місце · {d} очок за тиждень',sbx_res:'Очки: {d}',sbx_res_me:'Твоє місце #{p} · очки {d}',sbx_gone_dmg:'твої очки',sbx_gone_pre:'Рейтинг очок за тиждень заморожено. Нагороди — сьогодні о {t}.',

sbx_phase:'Очки спроб усіх гравців б’ють спільне здоров’я Цербера. Пробили — Цербера повалено! Він відпочиває 30 хвилин і повертається: нова фаза міцніша вчетверо.',
sbx_cash_hint:'Грошові призи — топ-25 за всіма очками тижня (рахуються і безкоштовні, і платні спроби); у призи потрапляє той, хто зробив щонайменше {n} спроб за тиждень. Суми — якби тиждень закінчився зараз; гроші — на баланс у грі після підсумку тижня.'});
Object.assign(I18N.ru.t,{cer_head_fire:'Огненная голова',cer_head_stone:'Каменная голова',cer_head_shadow:'Теневая голова',cer_day:'Голова дня — {h}',
cer_dec:',',cer_hd_fire:'Адское дыхание на 10-й, 20-й и 30-й секунде — бьёт сквозь защиту. Сегодня дыхание яростнее: ×1,5.',
cer_hd_stone:'Костяная шкура: обычные удары слабее на {p}%, сегодня — на {q}%.',
cer_hd_shadow:'Тройной укус: каждый {n}-й удар Цербера — три укуса подряд, сегодня каждый {m}-й.',

cer_lv_t:'Уровень ярости',cer_rec:'↺ советуем {n}',cer_lv_rng:'От {a} до {b}',cer_lv_u:'ур.',cer_lv_n:'уровень {n}',
cer_lv_h:'Выше уровень — больше очков, но выстоять труднее. Очки = уровень × (секунды + раны + приёмы) / {p}.',
cer_skin_b:'🗿 Голем поглотит укусов: {n}',cer_stomp_b:'👊 Топот {n}%',cer_reborn:'🔥 Феникс поднимает героя!',
cer_pts:'Очки',cer_pts_u:'очков за попытку',cer_wnd:'раны',cer_life:'Продержался',cer_wnds:'Раны',cer_tks:'Приёмы',
cer_tk_gem:'камни дня',cer_tk_fire:'выстоял против дыхания',cer_tk_reb:'Феникс возродил',cer_tk_crit:'крит сквозь шкуру',cer_tk_bite:'укус Волка',cer_tk_stomp:'Топот',cer_tk_dodge:'Призрак увернулся',cer_tk_skin:'Голем поглотил',
cer_tri:'Тройной укус!',cer_breath:'Адское дыхание!',cer_dark:'Из темноты светятся шесть глаз…',cer_awake:'Цербер проснулся · {h}',cer_hold:'Продержись {n} секунд',
cer_fall:'Герой пал на {n}-й секунде',cer_fall_s:'Попробуй уровень ниже: очки — за каждую прожитую секунду',cer_stood:'Выстоял все 30 секунд!',cer_stood_s:'Попробуй уровень выше',
cer_formula:'{l} × ({t} + {w} + {k}) / {p} = {s}',
cer_info1:'Бой — до {t} секунд: ты бьёшь каждую секунду, Цербер кусает в ответ и каждые десять секунд свирепеет. Бесплатных попыток — {f} в день, дальше за Пепел (до {p}).',
cer_info2:'Очки попытки = уровень ярости × (секунды, которые продержался + раны + приёмы) / {p}. Раны — за сильные удары: чем сильнее удар для этого уровня, тем больше рана, но не больше одной в секунду. Очки идут в рейтинг недели и бьют общее здоровье Цербера.',
cer_info3:'Три головы: Огненная дышит сквозь защиту, Каменная покрыта шкурой, Теневая кусает трижды подряд. Каждый день одна из них — голова дня: свирепеет сильнее, а приёмы против неё дают вдвое больше ран.',
cer_info4:'Приёмы — дополнительные раны за удачные действия в бою, а в день головы против неё — вдвое больше. Что и против какой головы работает — выясняй сам: после боя видно, что сработало.',
log_cer:'🐾 Цербер: {d} очков · уровень {l}{f}',
sbx_me:'Ты: {p} место · {d} очков за неделю',sbx_res:'Очки: {d}',sbx_res_me:'Твоё место #{p} · очки {d}',sbx_gone_dmg:'твои очки',sbx_gone_pre:'Рейтинг очков за неделю заморожен. Награды — сегодня в {t}.',

sbx_phase:'Очки попыток всех игроков бьют общее здоровье Цербера. Пробили — Цербер повержен! Он отдыхает 30 минут и возвращается: новая фаза крепче вчетверо.',
sbx_cash_hint:'Денежные призы — топ-25 по всем очкам недели (считаются и бесплатные, и платные попытки); в призы попадает тот, кто сделал не меньше {n} попыток за неделю. Суммы — если бы неделя закончилась сейчас; деньги — на баланс в игре после итогов недели.'});
Object.assign(I18N.en.t,{cer_head_fire:'Fire Head',cer_head_stone:'Stone Head',cer_head_shadow:'Shadow Head',cer_day:'Head of the day — {h}',
cer_dec:'.',cer_hd_fire:'Hellfire breath at seconds 10, 20 and 30 — it goes through defense. Today the breath is fiercer: ×1.5.',
cer_hd_stone:'Bone hide: normal hits are {p}% weaker, today {q}%.',
cer_hd_shadow:'Triple bite: every {n} attacks Cerberus bites three times in a row, today every {m}.',

cer_lv_t:'Fury level',cer_rec:'↺ suggested {n}',cer_lv_rng:'From {a} to {b}',cer_lv_u:'lvl',cer_lv_n:'level {n}',
cer_lv_h:'A higher level gives more points but is harder to survive. Points = level × (seconds + wounds + tricks) / {p}.',
cer_skin_b:'🗿 Golem absorbs bites: {n}',cer_stomp_b:'👊 Stomp {n}%',cer_reborn:'🔥 The Phoenix raises the hero!',
cer_pts:'Points',cer_pts_u:'points this attempt',cer_wnd:'wounds',cer_life:'Survived',cer_wnds:'Wounds',cer_tks:'Tricks',
cer_tk_gem:'gems of the day',cer_tk_fire:'withstood the breath',cer_tk_reb:'Phoenix revived',cer_tk_crit:'crit through the hide',cer_tk_bite:'Wolf’s bite',cer_tk_stomp:'Stomp',cer_tk_dodge:'Ghost dodged',cer_tk_skin:'Golem absorbed',
cer_tri:'Triple bite!',cer_breath:'Hellfire breath!',cer_dark:'Six eyes glow in the dark…',cer_awake:'Cerberus awakens · {h}',cer_hold:'Hold out for {n} seconds',
cer_fall:'The hero fell at second {n}',cer_fall_s:'Try a lower level: points come for every second you last',cer_stood:'Held out all 30 seconds!',cer_stood_s:'Try a higher level',
cer_formula:'{l} × ({t} + {w} + {k}) / {p} = {s}',
cer_info1:'A fight lasts up to {t} seconds: you strike every second, Cerberus bites back and grows fiercer every ten seconds. {f} free attempts a day, then for Ash (up to {p}).',
cer_info2:'Attempt points = fury level × (seconds survived + wounds + tricks) / {p}. Wounds come from strong hits: the stronger the hit for this level, the bigger the wound, at most one per second. Points go to the weekly ranking and hit Cerberus’s shared health.',
cer_info3:'Three heads: the Fire Head breathes through defense, the Stone Head is covered in hide, the Shadow Head bites three times in a row. Each day one of them is the head of the day: it rages harder, and tricks against it give double wounds.',
cer_info4:'Tricks are extra wounds for well-played moments in a fight — double against the head of the day. What works against which head is for you to find out: after the fight you’ll see what worked.',
log_cer:'🐾 Cerberus: {d} points · level {l}{f}',
sbx_me:'You: place {p} · {d} points this week',sbx_res:'Points: {d}',sbx_res_me:'Your place #{p} · points {d}',sbx_gone_dmg:'your points',sbx_gone_pre:'The weekly points ranking is frozen. Rewards — today at {t}.',

sbx_phase:'Every player’s attempt points hit Cerberus’s shared health. Break it and Cerberus falls! He rests for 30 minutes and returns: the next phase is four times tougher.',
sbx_cash_hint:'Cash prizes go to the top 25 by total points of the week (both free and paid attempts count); to qualify you need at least {n} attempts during the week. Amounts are shown as if the week ended now; the money goes to your in-game balance after the week is settled.'});
Object.assign(I18N.uk.err,{cer_lv:'Такий рівень лютості недоступний — онови вкладку'});
Object.assign(I18N.ru.err,{cer_lv:'Такой уровень ярости недоступен — обнови вкладку'});
Object.assign(I18N.en.err,{cer_lv:'This fury level isn’t available — refresh the tab'});
try { if (typeof ERR === 'object' && typeof LANG === 'string' && I18N[LANG] && I18N[LANG].err) Object.assign(ERR, I18N[LANG].err); } catch (e) { /* ERR ще немає — game.js підхопить сам */ }
})();

// Сервер рахує бій (L.cerFight) і повертає журнал подій; тут — лише показ.
// window.cerPanel(C, lv, o) — картка «голова дня» + вибір рівня (HTML для вкладки боса); window.cerBind(el, C, get, set) — кнопки −/+;
// window.cerPlay(r, o) — повтор бою за журналом: r — відповідь wbAttack (ev, lv, head, life, wounds, trick, pts, ref, hp, chest…), o — {T, fmt, esc, hero, pet, onClose, res}.
(function () {
  const CSS = `.cerd{display:flex;gap:10px;align-items:flex-start;margin:8px 0;padding:10px 12px;border-radius:14px;border:1px solid var(--cerc,#ffffff22);background:linear-gradient(135deg,var(--cerb,#2a1810) 0%,#16111b 70%)}
.cerd .ic{font-size:30px;line-height:1;filter:drop-shadow(0 0 8px var(--cerc,#f80))}
.cerd b{display:block;font-size:15px;color:var(--cerc,#ffb36b)}.cerd p{margin:3px 0 0;font-size:13px;line-height:1.35;opacity:.92}.cerd p.k{opacity:1;color:#e9dcc4}
.cerd.fire{--cerc:#ff9a4a;--cerb:#3a1a0c}.cerd.stone{--cerc:#d9c79a;--cerb:#2a2620}.cerd.shadow{--cerc:#b49cff;--cerb:#1f1636}
.cerl{margin:8px 0;padding:10px 12px;border-radius:14px;background:#1a1420;border:1px solid #ffffff1c}
.cerl .h{display:flex;align-items:center;gap:8px}.cerl .h b{font-size:15px}.cerl .h span{margin-left:auto;font-size:13px;opacity:.75}
.cerl .rc{margin-left:auto;min-height:44px;padding:0 10px;border:0;background:none;color:#f3c15b;font-weight:700;font-size:14px}
.cerl .r{display:flex;align-items:center;gap:6px;margin-top:8px}
.cerl .r button{flex:none;min-width:48px;height:44px;border-radius:12px;border:1px solid #ffffff26;background:#241c2b;color:#f3e7d3;font-weight:800;font-size:15px}
.cerl .r button:disabled{opacity:.35}
.cerl .v{flex:1;text-align:center;font-size:28px;font-weight:900;color:#f3c15b;font-variant-numeric:tabular-nums;line-height:44px}
.cerl .v small{font-size:13px;font-weight:600;opacity:.75;color:#e9dcc4;margin-left:4px}
.cerl .t{font-size:13px;line-height:1.35;opacity:.85;margin-top:6px}
.cfx2{position:fixed;inset:0;z-index:9000;background:#0b080e;display:flex;justify-content:center;overflow-y:auto;-webkit-overflow-scrolling:touch}
.cfx2 .g{width:100%;max-width:460px;margin:auto 0;padding:8px 8px 16px}
.cfx2 .top{display:flex;align-items:center;gap:8px;padding:6px 4px}.cfx2 .top b{flex:1;font-size:15px;line-height:1.2}
.cfx2 .pill{background:#0008;border:1px solid #ffffff22;border-radius:999px;padding:4px 10px;font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums}
.cfx2 .tb{height:6px;border-radius:4px;background:#0008;overflow:hidden}.cfx2 .tb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#9be36b,#f3c15b 60%,#ff5a3a)}
.cfx2 .bf{display:flex;flex-wrap:wrap;gap:5px;padding:7px 2px}.cfx2 .bf span{font-size:12.5px;background:#0006;border:1px solid #ffffff1f;border-radius:8px;padding:2px 7px}
.cfx2 .ar{position:relative;width:100%;aspect-ratio:39/34;border-radius:14px;overflow:hidden;background:#000}
.cfx2 .ar video,.cfx2 .ar .po{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 32%}
.cfx2 .ar::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,transparent 45%,#000c 100%);pointer-events:none}
.cfx2 .shk{animation:c2Shake .35s}@keyframes c2Shake{20%{transform:translate(-6px,3px)}40%{transform:translate(5px,-4px)}60%{transform:translate(-4px,2px)}80%{transform:translate(3px,-1px)}}
.cfx2 .au{position:absolute;width:38%;aspect-ratio:1;margin:-19% 0 0 -19%;border-radius:50%;pointer-events:none;mix-blend-mode:screen;opacity:.0;transition:opacity .6s;z-index:2}
.cfx2 .au.on{opacity:.75;animation:c2Pulse 1.6s ease-in-out infinite}@keyframes c2Pulse{50%{transform:scale(1.12);opacity:.95}}
.cfx2 .au.fire{background:radial-gradient(circle,#ffb04a99,#ff4a1a44 45%,transparent 70%)}.cfx2 .au.stone{background:radial-gradient(circle,#fff0c288,#c9b48544 45%,transparent 70%)}.cfx2 .au.shadow{background:radial-gradient(circle,#b38bff99,#6a3dff44 45%,transparent 70%)}
.cfx2 .bt{position:absolute;width:30%;aspect-ratio:1;margin:-15% 0 0 -15%;border-radius:50%;z-index:3;pointer-events:none;background:radial-gradient(circle,#fff8 0,#ff3b3b66 35%,transparent 68%);animation:c2Bite .42s ease-out forwards}
@keyframes c2Bite{from{transform:scale(.4) translateY(0);opacity:0}35%{opacity:1}to{transform:scale(1.35) translateY(40%);opacity:0}}
.cfx2 .fl{position:absolute;inset:0;z-index:3;pointer-events:none;background:linear-gradient(180deg,#ffdb7a00 0,#ff9a2fcc 35%,#ff3d1ab3 70%,#5a0a0000 100%);animation:c2Fire .9s ease-out forwards;mix-blend-mode:screen}
@keyframes c2Fire{from{opacity:0;transform:translateY(-35%) scaleY(.6)}30%{opacity:1}to{opacity:0;transform:translateY(15%) scaleY(1.2)}}
.cfx2 .fx{position:absolute;inset:0;z-index:5;pointer-events:none}
.cfx2 .nm{position:absolute;font-weight:800;font-size:15px;text-shadow:0 2px 3px #000,0 0 2px #000;animation:c2Up 1s ease-out forwards;white-space:nowrap}
.cfx2 .nm.c{color:#f3c15b;font-size:17px}.cfx2 .nm.g{color:#c9c2b4}
@keyframes c2Up{from{transform:translate(-50%,0) scale(.8);opacity:0}15%{opacity:1;transform:translate(-50%,-6px) scale(1.1)}to{transform:translate(-50%,-44px);opacity:0}}
.cfx2 .sl{position:absolute;width:46px;height:6px;border-radius:6px;background:linear-gradient(90deg,transparent,#fff,transparent);animation:c2Sl .32s ease-out forwards}
.cfx2 .sl.c{background:linear-gradient(90deg,transparent,#f3c15b,transparent);height:8px}
@keyframes c2Sl{from{opacity:0;transform:rotate(var(--r)) scaleX(.2)}40%{opacity:1}to{opacity:0;transform:rotate(var(--r)) scaleX(1.3)}}
.cfx2 .tk{position:absolute;left:8px;bottom:8px;z-index:6;display:flex;flex-direction:column-reverse;gap:4px;max-width:70%;pointer-events:none}
.cfx2 .tk div{background:#000c;border:1px solid #f3c15b66;color:#f3d48b;border-radius:9px;padding:3px 8px;font-size:12.5px;font-weight:700;animation:c2Tk 1.8s ease-out forwards;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@keyframes c2Tk{from{opacity:0;transform:translateX(-10px)}12%{opacity:1;transform:none}80%{opacity:1}to{opacity:0}}
.cfx2 .sc{position:absolute;right:8px;top:8px;z-index:6;background:#000b;border:1px solid #ffffff22;border-radius:10px;padding:4px 9px;font-size:12px;text-align:right}
.cfx2 .sc b{display:block;color:#f3c15b;font-size:18px;font-variant-numeric:tabular-nums}
.cfx2 .bn{position:absolute;left:8px;right:8px;top:38%;z-index:7;text-align:center;font-weight:800;font-size:21px;line-height:1.15;color:#fff;text-shadow:0 3px 10px #000,0 0 3px #000;opacity:0;transition:opacity .3s;pointer-events:none}
.cfx2 .bn small{display:block;font-size:13.5px;color:#f3c15b;margin-top:4px}.cfx2 .bn.on{opacity:1}
.cfx2 .dk{position:absolute;inset:0;background:#000;z-index:4;transition:opacity 1.4s}
.cfx2 .ey{position:absolute;z-index:5;width:16px;height:9px;margin:-4px 0 0 -8px;border-radius:50%;background:radial-gradient(circle,#eaffd9 0,#7dff9a 45%,#2bff6a00 75%);opacity:0;transition:opacity .4s;box-shadow:0 0 12px #6dff8c}
.cfx2 .ey.on{opacity:1}
.cfx2.starmaw .ey{width:14px;height:14px;margin:-7px 0 0 -7px;background:radial-gradient(circle,#fbf3ff 0,#c08bff 45%,#7a3dff00 75%);box-shadow:0 0 14px #a66bff}
.cfx2.santa .ey{width:12px;height:12px;margin:-6px 0 0 -6px;background:radial-gradient(circle,#fff4e8 0,#ff4a2a 45%,#ff000000 75%);box-shadow:0 0 14px #ff3a1a}
.cfx2.starmaw .au.fire{background:radial-gradient(circle,#ffd27a99,#ff7a2a44 45%,transparent 70%)}.cfx2.starmaw .au.shadow{background:radial-gradient(circle,#c79bff99,#5a2dff44 45%,transparent 70%)}
.cfx2 .hc{position:relative;display:flex;align-items:center;gap:10px;margin-top:8px;background:#140f19;border:1px solid #ffffff1c;border-radius:14px;padding:8px 10px}
.cfx2 .hc .pc{position:relative;width:64px;height:64px;flex:none}.cfx2 .hc .hr{height:64px;display:block;margin:0 auto}
.cfx2 .hc .pe{position:absolute;right:-8px;bottom:-4px;width:34px;filter:drop-shadow(0 2px 2px #000)}
.cfx2 .hc .in{flex:1;min-width:0}.cfx2 .hc .n{font-weight:700;font-size:14px}
.cfx2 .hp{height:10px;border-radius:6px;background:#000;margin:5px 0 4px;overflow:hidden}.cfx2 .hp i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#3fcf6a,#9be36b);transition:width .25s}
.cfx2 .hc.lo .hp i{background:linear-gradient(90deg,#ff4d5e,#ff8a5b)}.cfx2 .hc .s{font-size:12.5px;opacity:.8;font-variant-numeric:tabular-nums}
.cfx2 .hc.hit{animation:c2Hit .3s}.cfx2 .hc.hit::after{content:"";position:absolute;inset:0;border-radius:14px;background:#ff2d3c55;animation:c2Fl .45s forwards;pointer-events:none}
@keyframes c2Fl{to{opacity:0}}@keyframes c2Hit{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.cfx2 .hc.dd{filter:grayscale(1) brightness(.6)}
.cfx2 .hc .tg{position:absolute;right:10px;top:-10px;font-size:12.5px;font-weight:800;white-space:nowrap;padding:1px 7px;border-radius:7px;background:#000d;opacity:0;transition:opacity .2s}
.cfx2 .hc .tg.on{opacity:1}
.cfx2 .fi{position:absolute;inset:-6px;border-radius:16px;background:radial-gradient(circle at 30% 60%,#ffcf5a,#ff6a1a88 45%,transparent 70%);animation:c2Fi 1.1s ease-out forwards;pointer-events:none}
@keyframes c2Fi{from{opacity:0;transform:scale(.6)}30%{opacity:1}to{opacity:0;transform:scale(1.2)}}
.cfx2 .ct{display:flex;gap:8px;margin-top:8px}.cfx2 .ct .btn{flex:1;min-height:44px}
.cfx2 .rs{margin-top:8px;background:#1d1724;border:1px solid #ffffff1c;border-radius:14px;padding:12px}
.cfx2 .rs .big{text-align:center;font-size:34px;font-weight:900;color:#f3c15b;line-height:1.1}.cfx2 .rs .big small{display:block;font-size:13px;font-weight:600;color:#e9dcc4;opacity:.8}
.cfx2 .rs .row{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px dashed #ffffff1c;font-size:14px}.cfx2 .rs .row b{font-variant-numeric:tabular-nums}
.cfx2 .rs .fm{font-size:13px;opacity:.85;margin:8px 0 0;line-height:1.35;text-align:center}
.cfx2 .rs .kl{color:#ffb36b;font-weight:800;text-align:center;margin:6px 0 0}
@media (prefers-reduced-motion:reduce){.cfx2 *{animation:none!important;transition:none!important}}`;
  let css = false; const addCss = () => { if (css) return; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); css = true; };
  const ICON0 = { fire: '🔥', stone: '🪨', shadow: '🌑' };
  // 06.12 (Влад «підготуй а і б вже»): «Зоряний Пожирач» (starmaw) — той самий бій, інші арт і точки ефектів; режими дня замість голів:
  // fire — Метеоритний дощ, stone — Астероїдний панцир, shadow — Щупальця Пустоти. Тему обирає game.js: o.bid = V.wb.id.
  // 18.12 (Влад): «Злий Санта» — бос Зимової Зорі, той самий бій; уміння дня замість голів: fire — Мішок без дна, stone — Вугілля в панчоху,
  // shadow — Крюк-цукерка. Очки — очки трофея (не лють): (життя + рани + прийоми) × 100 / o.div, не більше 100. Тему обирає kolfx.js: o.bid = 'santa'.
  const SA = { icon: '🎅', ICON: { fire: '🎒', stone: '🪨', shadow: '🍭' }, HEAD: { fire: [34.6, 16], stone: [74, 22], shadow: [88, 76] },
    EYES: [[56, 17.2, 'fire'], [61.5, 17.6, 'fire'], [56, 17.2, 'stone'], [61.5, 17.6, 'stone'], [56, 17.2, 'shadow'], [61.5, 17.6, 'shadow']], poster: 'assets/kol/santa_poster.jpg?v=1', vid: '', track: false };
  const SM = { icon: '☄️', ICON: { fire: '☄️', stone: '🪨', shadow: '🌀' }, HEAD: { fire: [28, 10], stone: [50, 24], shadow: [20, 46] },
    EYES: [[36.5, 33.5, 'stone'], [41, 37.5, 'stone'], [58.5, 34.5, 'stone'], [63, 36.5, 'stone']], poster: 'assets/boss/starmaw_poster.jpg?v=1', vid: 'assets/boss/starmaw_idle.mp4?v=1', track: false };
  // 06.12 (Влад «анімація так»): цикл starmaw_idle.mp4 (Seedance 2.5, вирівняний під постер; постер = 1-й кадр циклу). Голова майже не рухається (до 1,2% висоти), тож очі й аури стоять на місці (track: false).
  // голови на арті (cerber_poster.jpg, кадр object-position 50% 32%, рамка 39:34): ліва — Вогняна, центральна — Кам'яна, права — Тіньова
  const HEAD0 = { fire: [21, 52], stone: [50, 27], shadow: [80, 50] }, EYES0 = [[13.3, 52.8, 'fire'], [20.5, 51.7, 'fire'], [45.5, 27.4, 'stone'], [54.8, 27.4, 'stone'], [80.8, 52.2, 'shadow'], [88.5, 53.4, 'shadow']];
  // 30.11 (Влад: «очі, що світяться, відстають»): голови у відео cerber_idle.mp4 рухаються (центральна опускається на ~15% кадру), а очі, аура голови дня й укуси стояли на місці.
  // Рух кожної голови знято з самого відео (зсув відносно 1-го кадру = постера, у % рамки 39:34; кожен 2-й кадр, 12,5/с, десяті частки %): очі й аура йдуть за головами за video.currentTime.
  const TRK = {"fire": "0,0,0,0,0,1,0,2,1,3,1,4,3,5,6,7,11,9,15,11,21,13,26,13,31,14,35,15,38,15,41,15,43,15,45,15,46,15,47,15,48,15,49,15,49,15,50,15,50,15,50,15,50,15,50,15,50,15,50,15,50,15,50,15,50,15,50,15,50,15,50,15,50,16,50,17,49,17,49,17,48,17,45,17,42,17,39,17,37,17,33,17,28,17,22,15,18,13,14,12,11,10,8,8,4,6,3,5,2,3,1,2,0,2,0,1,0,0", "stone": "0,0,0,3,0,8,0,14,0,21,0,28,0,33,0,40,0,48,0,57,0,65,1,74,1,83,2,91,2,99,2,106,2,113,2,119,2,124,2,128,2,131,2,135,2,139,2,141,2,143,2,145,2,146,2,147,2,147,2,147,2,147,2,147,2,146,2,145,2,143,2,141,2,138,2,134,2,127,2,120,2,111,2,101,2,91,2,82,2,75,2,64,1,53,0,42,0,33,0,24,0,17,0,10,0,5,0,1,0,-2,0,-5,0,-6,0,-5,0,-3", "shadow": "0,0,0,-1,0,-2,0,-4,0,-5,0,-7,0,-8,0,-9,0,-11,0,-11,0,-11,0,-11,0,-11,0,-11,4,-15,10,-23,12,-24,10,-20,4,-13,0,-9,4,-12,11,-19,13,-21,12,-19,8,-13,5,-11,11,-18,8,-15,1,-6,0,-2,0,-2,0,-2,0,-1,0,0,0,0,0,2,1,4,2,6,2,8,2,10,1,10,1,11,0,12,0,12,0,12,0,12,0,12,0,11,0,10,0,10,0,8,0,8,0,7,0,6,-1,5,-1,4,0,3,0,2,0,1"};
  const TRKN = {}; Object.keys(TRK).forEach((h) => { TRKN[h] = TRK[h].split(',').map((v) => +v / 10); });
  const headOff = (vid) => { // зсув голів для кадру, який зараз показує відео; немає відео — постер (зсув 0)
    const o = { fire: [0, 0], stone: [0, 0], shadow: [0, 0] }; if (!vid || vid.readyState < 2) return o;
    const n = TRKN.fire.length / 2, d = vid.duration > 0 ? vid.duration : n * 0.08, x = ((vid.currentTime % d) / d) * n, i = Math.floor(x) % n, j = (i + 1) % n, f = x - Math.floor(x);
    Object.keys(o).forEach((h) => { const a = TRKN[h]; o[h] = [a[2 * i] + (a[2 * j] - a[2 * i]) * f, a[2 * i + 1] + (a[2 * j + 1] - a[2 * i + 1]) * f]; }); return o;
  };
  window.cerPanel = function (C, lv, o) {
    addCss(); const T = o.T, h = C.head, ICON = o.bid === 'starmaw' ? SM.ICON : ICON0;
    const desc = h === 'fire' ? T('cer_hd_fire', { a: C.fire.join(', ') }) : h === 'stone' ? T('cer_hd_stone', { p: C.hide, q: C.hideDay }) : T('cer_hd_shadow', { n: C.tri, m: C.triDay });
    return `<div class="cerd ${h}"><div class="ic">${ICON[h]}</div><div><b>${T('cer_day', { h: T('cer_head_' + h) })}</b><p>${desc}</p></div></div>
<div class="cerl"><div class="h"><b>${T('cer_lv_t')}</b>${C.rec ? `<button class="rc" data-cr="1">${T('cer_rec', { n: C.rec })}</button>` : `<span>${T('cer_lv_rng', { a: C.min, b: C.max })}</span>`}</div>
<div class="r"><button data-cl="-10">−10</button><button data-cl="-1">−1</button><div class="v" data-k="clv">${lv}<small>${T('cer_lv_u')}</small></div><button data-cl="1">+1</button><button data-cl="10">+10</button></div>
<div class="t">${C.rec ? T('cer_lv_rng', { a: C.min, b: C.max }) + '. ' : ''}${T('cer_lv_h', { p: C.pts })}</div></div>`;
  };
  window.cerBind = function (el, C, get, set) {
    const upd = () => { const v = get(); const x = el.querySelector('[data-k="clv"]'); if (x) x.firstChild.textContent = v; el.querySelectorAll('[data-cl]').forEach((b) => { const d = +b.dataset.cl; b.disabled = d < 0 ? v <= C.min : v >= C.max; }); };
    el.querySelectorAll('[data-cl]').forEach((b) => b.onclick = () => { set(Math.max(C.min, Math.min(C.max, get() + Number(b.dataset.cl)))); upd(); });
    const rc = el.querySelector('[data-cr]'); if (rc) rc.onclick = () => { set(Math.max(C.min, Math.min(C.max, C.rec))); upd(); }; // рекомендований на сьогодні (голова дня змінює найкращий рівень)
    upd();
  };
  window.cerF = (n) => { n = Math.round((+n || 0) * 10) / 10; const l = document.documentElement.lang; try { return n.toLocaleString(l === 'en' ? 'en-US' : l === 'ru' ? 'ru-RU' : l === 'es' ? 'es-ES' : 'uk-UA', { maximumFractionDigits: 1 }); } catch (e) { return String(n); } }; // очки — повністю, з десятою
  window.cerPlay = function (r, o) {
    const open = document.querySelector('.cfx2'); if (open) return open;
    addCss(); const sa = o.bid === 'santa', sm = o.bid === 'starmaw' || sa, TH = sa ? SA : SM, ICON = sm ? TH.ICON : ICON0, HEAD = sm ? TH.HEAD : HEAD0, EYES = sm ? TH.EYES : EYES0; // 06.12: тема боса; 18.12: Санта
    const SAK = { cer_tri: 'santa_tri', cer_breath: 'santa_breath', cer_fall_s: 'santa_fall_s', cer_stood_s: 'santa_stood_s', cer_tk_fire: 'santa_tk_fire', cer_tk_crit: 'santa_tk_crit', cer_dark: 'santa_dark', cer_awake: 'santa_awake', cer_pts_u: 'santa_pts_u', cer_head_fire: 'santa_ab_fire', cer_head_stone: 'santa_ab_stone', cer_head_shadow: 'santa_ab_shadow' }; // 18.12: тексти Санти поверх Цербера/Пожирача
    const T = sa ? (k, a) => o.T(SAK[k] || k, a) : o.T, fmt = o.fmt, esc = o.esc || ((s) => s), L = r.ev || [], TIME = 30, END = Math.min(TIME, r.life || TIME), dead = r.died != null ? !!r.died : (r.life || TIME) < TIME, head = r.head || 'fire', lv = r.lv || 1, ref = r.ref || 0;
    const el = document.createElement('div'); el.className = 'cfx2' + (sm ? ' starmaw' : '') + (sa ? ' santa' : ''); const n1 = (v) => String(Math.round(Number(v) * 10) / 10).replace('.', T('cer_dec')), n2 = (v) => String(Math.round(Number(v) * 100) / 100).replace('.', T('cer_dec'));
    const ab = o.ab || {}, chips = [ab.skin && T('cer_skin_b', { n: ab.skin }), ab.dodge && T('cfx_dodge_b', { n: Math.round(ab.dodge) }), ab.sight && T('cfx_sight', { n: Math.round(ab.sight) }), ab.bite && T('cfx_bite', { n: Math.round(ab.bite) }), ab.rebirth && T('cfx_reb', { n: Math.round(ab.rebirth) }), ab.stomp && T('cer_stomp_b', { n: Math.round(ab.stomp) })].filter(Boolean);
    el.innerHTML = `<div class="g"><div class="top"><b>${sm ? TH.icon : '🐾'} ${sa ? T('santa_n') : T('sbx_name')} · ${T('cer_lv_n', { n: lv })}<br><small style="opacity:.85">${ICON[head]} ${sa ? T('santa_ab_' + head) : T('cer_head_' + head)}</small></b><span class="pill" data-k="ck">⏳ ${TIME} ${T('cyc_s')}</span></div>
<div class="tb"><i data-k="tb"></i></div>${chips.length ? `<div class="bf">${chips.map((c) => `<span>${c}</span>`).join('')}</div>` : ''}
<div class="ar" data-k="ar"><img class="po" src="${sm ? TH.poster : 'assets/boss/cerber_poster.jpg?v=1'}" alt="">${sm ? (TH.vid ? `<video src="${TH.vid}" autoplay muted loop playsinline></video>` : '') : '<video src="assets/boss/cerber_idle.mp4?v=1" autoplay muted loop playsinline></video>'}
${Object.keys(HEAD).map((k) => `<div class="au ${k}${k === head ? ' on' : ''}" data-h="${k}" style="left:${HEAD[k][0]}%;top:${HEAD[k][1]}%"></div>`).join('')}
${EYES.map(([x, y, h]) => `<div class="ey" data-h="${h}" style="left:${x}%;top:${y}%"></div>`).join('')}
<div class="sc">${T('cer_pts')}<b data-k="pt">0</b></div><div class="fx" data-k="fx"></div><div class="tk" data-k="tk"></div><div class="bn" data-k="bn"></div><div class="dk" data-k="dk"></div></div>
<div class="hc" data-k="hc"><span class="tg" data-k="tg"></span><div class="pc"><img class="hr" src="${o.hero || 'assets/hero.webp'}" alt="">${o.pet ? `<img class="pe" src="${o.pet}" alt="">` : ''}</div>
<div class="in"><div class="n">${esc(o.name || '')}</div><div class="hp"><i data-k="hp"></i></div><div class="s" data-k="hs">❤️ ${fmt(r.hp || 0)}</div></div></div>
<div class="ct"><button class="btn" data-k="sp">${T('cfx_speed', { n: 2 })}</button><button class="btn" data-k="sk">${T('cfx_skip')}</button></div><div data-k="rs"></div></div>`;
    document.body.appendChild(el);
    const q = (k) => el.querySelector(`[data-k="${k}"]`), ar = q('ar'), fx = q('fx'), hc = q('hc');
    const vid = ar.querySelector('video'), pin = [...ar.querySelectorAll('[data-h]')].map((e) => [e, e.dataset.h, parseFloat(e.style.left), parseFloat(e.style.top)]);
    let hoff = headOff(null), trk = 0; const follow = () => { if (!el.isConnected) return; hoff = sm && !SM.track ? headOff(null) : headOff(vid); pin.forEach(([e, h, x, y]) => { e.style.left = (x + hoff[h][0]) + '%'; e.style.top = (y + hoff[h][1]) + '%'; }); trk = requestAnimationFrame(follow); }; // очі й аура — за головами у відео
    follow();
    let speed = 2, t = 0, k = 0, raf = 0, last = 0, ph = 'intro', tm = [], w = 0, tr = 0, hpNow = 1, nb = 0;
    const later = (ms, fn) => tm.push(setTimeout(fn, ms));
    const ban = (h, ms) => { const b = q('bn'); b.innerHTML = h; b.classList.add('on'); later(ms || 1400, () => b.classList.remove('on')); };
    const shake = () => { ar.classList.remove('shk'); void ar.offsetWidth; ar.classList.add('shk'); };
    const float = (x, y, s, cls) => { const n = document.createElement('div'); n.className = 'nm ' + (cls || ''); n.style.left = x + '%'; n.style.top = y + '%'; n.textContent = s; fx.appendChild(n); setTimeout(() => n.remove(), 1000); };
    const slash = (c) => { const s = document.createElement('div'); s.className = 'sl' + (c ? ' c' : ''); s.style.left = (36 + Math.random() * 26) + '%'; s.style.top = (30 + Math.random() * 40) + '%'; s.style.setProperty('--r', (Math.random() * 120 - 60) + 'deg'); fx.appendChild(s); setTimeout(() => s.remove(), 340); };
    const tag = (s, col) => { const g = q('tg'); g.textContent = s; g.style.color = col; g.classList.add('on'); later(800, () => g.classList.remove('on')); };
    const hurtFx = () => { hc.classList.remove('hit'); void hc.offsetWidth; hc.classList.add('hit'); };
    const setHp = (x) => { hpNow = Math.max(0, Math.min(1, x)); q('hp').style.width = hpNow * 100 + '%'; hc.classList.toggle('lo', hpNow < 0.3); q('hs').textContent = '❤️ ' + fmt(Math.round((r.hp || 0) * hpNow)); };
    const score = (tt) => { const x = Math.min(tt, END) + Math.min(w, tt) + Math.min(tr, o.trickMax || 30); q('pt').textContent = fmt(sa ? Math.min(100, Math.round(x * 100 / (o.div || 95))) : Math.round(lv * x / (o.pts || 6))); }; // прийоми — не більше межі сервера
    const trick = (v, kd) => { tr += v; const d = document.createElement('div'); d.textContent = `+${n1(v)} ${T('cer_wnd')} · ${T('cer_tk_' + kd)}`; q('tk').appendChild(d); setTimeout(() => d.remove(), 1800); };
    const biteAt = (hd) => { const b = document.createElement('div'); b.className = 'bt'; b.style.left = (HEAD[hd][0] + hoff[hd][0]) + '%'; b.style.top = (HEAD[hd][1] + hoff[hd][1]) + '%'; fx.appendChild(b); setTimeout(() => b.remove(), 430); };
    const HD = ['fire', 'stone', 'shadow'];
    function apply(e) {
      const kd = e[0];
      if (kd === 'h') { const d = +e[2], f = +e[3]; if (ref > 0) w += Math.min(1, d / ref); slash(f & 1); float(48 + Math.random() * 16, 12 + Math.random() * 16, (f & 1 ? T('sbx_crit') + ' ' : '') + fmt(d) + (f & 2 ? ' 🐺' : '') + (f & 4 ? ' 👊' : ''), f & 1 ? 'c' : f & 8 ? 'g' : ''); }
      else if (kd === 'b') { const v = +e[2], tri = +e[4], hd = tri ? HD[tri - 1] : HD[nb++ % 3]; biteAt(hd); if (tri === 1) ban(T('cer_tri'), 900);
        if (v === -1) tag(T('cfx_dodge'), '#b8e6ff'); else if (v === -2) tag('🛡 ' + T('cer_tk_skin'), '#e9dcc4'); else { setHp(+e[3]); hurtFx(); tag('−' + fmt(v), '#ff6b78'); } } // здоров'я — одразу, щоб відродження Фенікса не «перекрилось» відкладеним ударом (критик 29.11)
      else if (kd === 'f') { const f = document.createElement('div'); f.className = 'fl'; fx.appendChild(f); setTimeout(() => f.remove(), 900); shake(); ban(T('cer_breath'), 900); setHp(+e[3]); hurtFx(); tag('🔥 −' + fmt(+e[2]), '#ffb36b'); }
      else if (kd === 'r') { setHp(+e[2]); const fi = document.createElement('div'); fi.className = 'fi'; hc.appendChild(fi); setTimeout(() => fi.remove(), 1100); ban(`${T('cer_reborn')}<small>${T('cfx_reborn_s', { p: Math.round(+e[2] * 100) })}</small>`, 1500); }
      else if (kd === 'x') { hc.classList.add('dd'); setHp(0); }
      else if (kd === 'p') trick(+e[2], e[3]);
    }
    function frame(now) {
      if (ph !== 'fight') return;
      const dt = Math.min(0.1, (now - last) / 1000); last = now; t = Math.min(END, t + dt * speed);
      while (k < L.length && +L[k][1] <= t) apply(L[k++]);
      q('ck').textContent = '⏳ ' + Math.ceil(TIME - t) + ' ' + T('cyc_s'); q('tb').style.width = (t / TIME * 100) + '%'; score(t);
      if (t >= END && k >= L.length) return finish();
      raf = requestAnimationFrame(frame);
    }
    function finish() {
      if (ph === 'end') return; ph = 'end'; cancelAnimationFrame(raf); tm.forEach(clearTimeout); tm = [];
      while (k < L.length) { const e = L[k++]; if (e[0] === 'h' && ref > 0) w += Math.min(1, +e[2] / ref); else if (e[0] === 'p') tr += +e[2]; else if ((e[0] === 'b' && +e[2] >= 0) || e[0] === 'f') hpNow = +e[3]; else if (e[0] === 'r') hpNow = +e[2]; }
      fx.innerHTML = ''; q('tk').innerHTML = ''; hc.classList.remove('hit'); q('tg').classList.remove('on');
      setHp(dead ? 0 : Math.max(hpNow, 0.01)); if (dead) hc.classList.add('dd');
      q('ck').textContent = '⏳ ' + (dead ? Math.max(0, Math.round(TIME - END)) : 0) + ' ' + T('cyc_s'); q('tb').style.width = (END / TIME * 100) + '%'; q('pt').textContent = window.cerF(r.pts);
      q('dk').style.opacity = 0; el.querySelectorAll('.ey').forEach((x) => x.classList.remove('on'));
      ban(dead ? `${T('cer_fall', { n: n1(END) })}<small>${T('cer_fall_s')}</small>` : `${T('cer_stood')}<small>${T('cer_stood_s')}</small>`, 1800);
      q('sk').hidden = true; q('sp').hidden = true;
      q('rs').innerHTML = `<div class="rs"><div class="big">${window.cerF(r.pts)}<small>${T('cer_pts_u')}</small></div>
<div class="row"><span>${T('cer_lv_t')}</span><b>${lv}</b></div><div class="row"><span>${T('cer_life')}</span><b>${dead ? '💀 ' : '✓ '}${n1(END)} ${T('cyc_s')}</b></div>
<div class="row"><span>${T('cer_wnds')}</span><b>${n1(r.wounds)}</b></div><div class="row"><span>${T('cer_tks')}</span><b>${n1(r.trick)}</b></div>
<p class="fm">${sa ? T('santa_formula', { t: n2(END), w: n2(r.wounds), k: n2(r.trick), d: o.div || 95, s: r.p }) : T('cer_formula', { l: lv, t: n2(END), w: n2(r.wounds), k: n2(r.trick), p: o.pts || 6, s: window.cerF(r.pts) })}</p>${o.res || ''}</div>
<div class="ct"><button class="btn pri" data-k="ok">${T('ok')}</button></div>`;
      q('ok').onclick = close;
    }
    function close() { tm.forEach(clearTimeout); cancelAnimationFrame(raf); cancelAnimationFrame(trk); ph = 'end'; el.remove(); o.onClose && o.onClose(); }
    q('sp').onclick = () => { speed = speed === 2 ? 4 : speed === 4 ? 1 : 2; q('sp').textContent = T('cfx_speed', { n: speed }); };
    q('sk').onclick = () => finish();
    setHp(1);
    if (!L.length) { finish(); return el; }
    q('dk').style.opacity = 0.85;
    later(250, () => { el.querySelectorAll('.ey').forEach((x) => x.classList.add('on')); ban(T('cer_dark'), 1200); });
    later(1500, () => { shake(); q('dk').style.opacity = 0; });
    later(2000, () => ban(`${ICON[head]} ${T('cer_awake', { h: T('cer_head_' + head) })}<small>${T('cer_hold', { n: TIME })}</small>`, 1500));
    later(3400, () => { el.querySelectorAll('.ey').forEach((x) => x.classList.remove('on')); ph = 'fight'; last = performance.now(); raf = requestAnimationFrame(frame); });
    return el;
  };
})();
// 29.11 (Влад): тизер боса сервера до появи — «земля трясеться, щось рветься назовні» замість склепу Графа (тексти sb_*, картинка, трусіння)
(function () { const I18N = window.I18N; if (!I18N || Date.now() >= Date.UTC(2026, 11, 7)) return; // лише тиждень Цербера: тизер наступного боса — своїми текстами
  Object.assign(I18N.uk.t, { sb_t: 'Земля здригається…', sb_q: 'Під ногами повзе тріщина, з глибини б’є жар, і чути глухий рик — не з одного горла. Щось рветься нагору. Хто це — дізнаєшся, щойно воно вирветься. Б’ємо всім сервером.', sb_soon_t: 'Рветься назовні', sb_r2: 'Спроба — бій до 30 секунд, і бос б’є у відповідь', sb_r4: 'Рейтинг тижня й нагороди — оголосимо з появою боса' });
  Object.assign(I18N.ru.t, { sb_t: 'Земля содрогается…', sb_q: 'Под ногами ползёт трещина, из глубины бьёт жар, и слышен глухой рык — не из одной глотки. Что-то рвётся наверх. Кто это — узнаешь, как только оно вырвется. Бьём всем сервером.', sb_soon_t: 'Рвётся наружу', sb_r2: 'Попытка — бой до 30 секунд, и босс бьёт в ответ', sb_r4: 'Рейтинг недели и награды — объявим с появлением босса' });
  Object.assign(I18N.en.t, { sb_t: 'The ground is shaking…', sb_q: 'A crack crawls under your feet, heat bursts from the depths, and a low growl rises — from more than one throat. Something is clawing its way up. You will find out what it is the moment it breaks through. The whole server fights it together.', sb_soon_t: 'Breaking out', sb_r2: 'Each attempt is a fight of up to 30 seconds — and the boss fights back', sb_r4: 'Weekly ranking and rewards — announced when the boss appears' });
  const V = { a: { x: 50, y: 44, w: 30, h: 34 } }; // спалах — на стовп вогню, очі в ямі (y≈60) лишаються видно // Влад 29.11 обрав варіант «А — вибух»
  const CSS = `.sbart.sbq2{aspect-ratio:1/1;animation:sbquake 3.6s linear infinite}
.sbq2 img{animation:sbheave 3.6s linear infinite!important;transform-origin:50% 70%}
@keyframes sbquake{0%,80%,100%{transform:none}82%{transform:translate(-3px,1px) rotate(-.4deg)}84%{transform:translate(3px,-2px) rotate(.4deg)}86%{transform:translate(-4px,2px) rotate(-.3deg)}88%{transform:translate(4px,0) rotate(.3deg)}90%{transform:translate(-2px,-1px)}93%{transform:translate(2px,1px)}96%{transform:translate(-1px,0)}}
@keyframes sbheave{0%,78%,100%{filter:brightness(1) saturate(1.05)}84%{filter:brightness(1.28) saturate(1.3)}92%{filter:brightness(1.1) saturate(1.15)}}
.sbhot{position:absolute;left:calc(var(--x)*1% - var(--w)*.5%);top:calc(var(--y)*1% - var(--h)*.5%);width:calc(var(--w)*1%);height:calc(var(--h)*1%);border-radius:50%;background:radial-gradient(ellipse,#ffd08a 0,#ff7a2a 30%,#ff3a1a55 55%,transparent 72%);mix-blend-mode:screen;opacity:.45;animation:sbhot 3.6s ease-in-out infinite;pointer-events:none}
@keyframes sbhot{0%,70%,100%{opacity:.3;transform:scale(1)}84%{opacity:.6;transform:scale(1.1)}}
.sbrk{position:absolute;left:calc(var(--x)*1%);top:calc(var(--y)*1%);width:var(--s);height:var(--s);background:#4b4148;border:1.5px solid #120c10;clip-path:polygon(20% 0,85% 12%,100% 60%,62% 100%,8% 80%,0 30%);opacity:0;animation:sbrk 3.6s cubic-bezier(.2,.7,.4,1) infinite;animation-delay:var(--d)}
@keyframes sbrk{0%,78%{opacity:0;transform:translate(0,0) rotate(0)}80%{opacity:1}90%{transform:translate(var(--dx),calc(var(--up)*-1)) rotate(140deg);opacity:1}100%{transform:translate(calc(var(--dx)*1.5),calc(var(--up)*-.2)) rotate(260deg);opacity:0}}
.sbem{position:absolute;left:calc(var(--x)*1% + var(--o));top:calc(var(--y)*1%);width:4px;height:4px;border-radius:50%;background:#ffb35a;box-shadow:0 0 6px 2px #ff6a1a;opacity:0;animation:sbem 2.8s ease-out infinite;animation-delay:var(--d)}
@keyframes sbem{0%{opacity:0;transform:translate(0,0)}15%{opacity:1}100%{opacity:0;transform:translate(var(--dx),-140px)}}
@media (prefers-reduced-motion:reduce){.sbart.sbq2,.sbq2 img,.sbhot,.sbrk,.sbem{animation:none!important}}`;
  { const st = document.createElement('style'); st.textContent = '.sbos-ic{background-image:url(assets/boss_quake_a.webp?v=1)!important;background-position:50% 58%!important}'; document.head.appendChild(st); } // плашка «Бос сервера» — без труни Графа
  let css = false;
  window.sbArt = (v) => {
    if (!css) { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); css = true; }
    v = V[v] ? v : 'a'; const p = V[v];
    const rk = [[-38, 70, 9, 0], [30, 90, 12, .1], [-14, 110, 7, .05], [46, 60, 8, .15]].map(([dx, up, s, d]) => `<i class="sbrk" style="--dx:${dx}px;--up:${up}px;--s:${s}px;--d:${d}s"></i>`).join('');
    const em = [[-10, -6, 0], [6, 10, .6], [-4, -14, 1.2], [12, 4, 1.8], [0, 16, 2.4]].map(([o, dx, d]) => `<i class="sbem" style="--o:${o}px;--dx:${dx}px;--d:${d}s"></i>`).join('');
    return `<div class="sbart sbq2" style="--x:${p.x};--y:${p.y};--w:${p.w};--h:${p.h}"><img src="assets/boss_quake_${v}.webp?v=1" alt=""><i class="sbhot"></i>${rk}${em}<i class="sbfog a"></i><i class="sbfog b"></i><i class="sbbat b1"></i><i class="sbbat b2"></i></div>`;
  };
})();
// 06.12 (Влад «підготуй а і б вже»): «Зоряний Пожирач» — бос тижня 14–20.12 на рушії Цербера; тексти замість Цербера (з 07.12 19:00 UTC вкладку Цербера сховано,
// тож раніше цих текстів ніхто не побачить). Режими дня замість голів: fire — Метеоритний дощ, stone — Астероїдний панцир, shadow — Щупальця Пустоти. Грошових призів немає — лише Попіл.
(function () { const I18N = window.I18N; if (!I18N || Date.now() < Date.UTC(2026, 11, 6, 19)) return; // 06.12 (Влад «усе з 07.12»): Пожирач з 07.12 00:00 UTC — тексти одразу після втечі Цербера
  Object.assign(I18N.uk.t, { sbx_name: 'Зоряний Пожирач', sbx_rage: '☄️ Пожирач лютує', sbx_down: 'Пожирача повалено!', sbx_back_btn: 'Пожирач повернеться через',
    sbx_kill_me: 'Твій удар повалив Пожирача! Через 30 хвилин він повернеться вчетверо сильнішим.', sbx_phase: 'Очки спроб усіх гравців б’ють спільне здоров’я Пожирача. Пробили — Пожирача повалено! Він відпочиває 30 хвилин і повертається: нова фаза міцніша вчетверо.',
    sbx_gone_t: '☄️ Пожирач відлетів', sbx_gone_pill: 'Пожирач відлетів · підсумки', sbx_res_none: 'Цього тижня ти не бив Пожирача.', sbx_champ: '👑 Переможець боса минулого тижня: {n}',
    sbx_flee: 'Пожирач відлітає! Його сили тануть — встигни вдарити, до кінця {t}', sbx_prizes: 'Попіл за місця тижня: 1 — ⚱️500 · 2–3 — ⚱️300 · 4–10 — ⚱️150 · 11–50 — ⚱️50. Ще й частка пулу тижня — у вкладці «Призи»: топ-25, від 10 спроб.',
    cer_head_fire: 'Метеоритний дощ', cer_head_stone: 'Астероїдний панцир', cer_head_shadow: 'Щупальця Пустоти', cer_day: 'Режим дня — {h}',
    cer_hd_fire: 'На 10-й, 20-й і 30-й секунді падає метеорит — б’є крізь захист. Сьогодні метеорити важчі: ×1,5.', cer_hd_stone: 'Астероїдний панцир: звичайні удари слабші на {p}%, сьогодні — на {q}%.',
    cer_hd_shadow: 'Щупальця Пустоти: кожен {n}-й удар Пожирача — три удари підряд, сьогодні кожен {m}-й.', cer_tri: 'Щупальця!', cer_breath: 'Метеорит!', cer_dark: 'Небо розколюється, з кратера світяться чотири очі…', cer_awake: 'Пожирач прокинувся · {h}',
    cer_tk_fire: 'встояв проти метеорита', cer_tk_crit: 'крит крізь панцир',
    cer_info1: 'Бій — до {t} секунд: ти б’єш щосекунди, Пожирач б’є у відповідь і щодесять секунд лютішає. Безкоштовних спроб — {f} на день, далі за Попіл (до {p}).',
    cer_info2: 'Очки спроби = рівень лютості × (секунди, які протримався + рани + прийоми) / {p}. Рани — за сильні удари: що сильніший удар для цього рівня, то більше рани, але не більше однієї за секунду. Очки йдуть у рейтинг тижня і б’ють спільне здоров’я Пожирача.',
    cer_info3: 'Три режими: Метеоритний дощ б’є крізь захист, Астероїдний панцир гасить звичайні удари, Щупальця Пустоти б’ють тричі поспіль. Щодня один із них — режим дня: він лютіший, а прийоми проти нього дають удвічі більше ран.',
    cer_info4: 'Прийоми — додаткові рани за вдалі дії в бою, а в день режиму проти нього — удвічі більше. Що й проти якого режиму працює — з’ясовуй сам: після бою видно, що спрацювало.',
    log_cer: '☄️ Пожирач: {d} очок · рівень {l}{f}',
    sb_t: 'Небо тріщить…', sb_q: 'Над Гнилим лісом сиплеться зорепад, у землі зяє свіжий кратер, а з нього дивляться чотири очі. Щось упало з неба разом із зірками. Хто це — дізнаєшся, щойно воно вилізе. Б’ємо всім сервером.',
    sb_soon_t: 'Вилазить із кратера', sb_in: 'Вилізе через', sb_lock: 'Ще в кратері', sb_r2: 'Кожна спроба — бій до 30 секунд, і бос б’є у відповідь', sb_r4: 'За місця тижня — Попіл і частка пулу (топ-25, від 10 спроб)' });
  Object.assign(I18N.ru.t, { sbx_name: 'Звёздный Пожиратель', sbx_rage: '☄️ Пожиратель в ярости', sbx_down: 'Пожиратель повержен!', sbx_back_btn: 'Пожиратель вернётся через',
    sbx_kill_me: 'Твой удар поверг Пожирателя! Через 30 минут он вернётся вчетверо сильнее.', sbx_phase: 'Очки попыток всех игроков бьют общее здоровье Пожирателя. Пробили — Пожиратель повержен! Он отдыхает 30 минут и возвращается: новая фаза крепче вчетверо.',
    sbx_gone_t: '☄️ Пожиратель улетел', sbx_gone_pill: 'Пожиратель улетел · итоги', sbx_res_none: 'На этой неделе ты не бил Пожирателя.', sbx_champ: '👑 Победитель босса прошлой недели: {n}',
    sbx_flee: 'Пожиратель улетает! Его силы тают — успей ударить, до конца {t}', sbx_prizes: 'Пепел за места недели: 1 — ⚱️500 · 2–3 — ⚱️300 · 4–10 — ⚱️150 · 11–50 — ⚱️50. А ещё доля пула недели — во вкладке «Призы»: топ-25, от 10 попыток.',
    cer_head_fire: 'Метеоритный дождь', cer_head_stone: 'Астероидный панцирь', cer_head_shadow: 'Щупальца Пустоты', cer_day: 'Режим дня — {h}',
    cer_hd_fire: 'На 10-й, 20-й и 30-й секунде падает метеорит — бьёт сквозь защиту. Сегодня метеориты тяжелее: ×1,5.', cer_hd_stone: 'Астероидный панцирь: обычные удары слабее на {p}%, сегодня — на {q}%.',
    cer_hd_shadow: 'Щупальца Пустоты: каждый {n}-й удар Пожирателя — три удара подряд, сегодня каждый {m}-й.', cer_tri: 'Щупальца!', cer_breath: 'Метеорит!', cer_dark: 'Небо раскалывается, из кратера светятся четыре глаза…', cer_awake: 'Пожиратель проснулся · {h}',
    cer_tk_fire: 'выстоял против метеорита', cer_tk_crit: 'крит сквозь панцирь',
    cer_info1: 'Бой — до {t} секунд: ты бьёшь каждую секунду, Пожиратель бьёт в ответ и каждые десять секунд свирепеет. Бесплатных попыток — {f} в день, дальше за Пепел (до {p}).',
    cer_info2: 'Очки попытки = уровень ярости × (секунды, которые продержался + раны + приёмы) / {p}. Раны — за сильные удары: чем сильнее удар для этого уровня, тем больше рана, но не больше одной в секунду. Очки идут в рейтинг недели и бьют общее здоровье Пожирателя.',
    cer_info3: 'Три режима: Метеоритный дождь бьёт сквозь защиту, Астероидный панцирь гасит обычные удары, Щупальца Пустоты бьют трижды подряд. Каждый день один из них — режим дня: он свирепее, а приёмы против него дают вдвое больше ран.',
    cer_info4: 'Приёмы — дополнительные раны за удачные действия в бою, а в день режима против него — вдвое больше. Что и против какого режима работает — выясняй сам: после боя видно, что сработало.',
    log_cer: '☄️ Пожиратель: {d} очков · уровень {l}{f}',
    sb_t: 'Небо трещит…', sb_q: 'Над Гнилым лесом сыплется звездопад, в земле зияет свежий кратер, а из него смотрят четыре глаза. Что-то упало с неба вместе со звёздами. Кто это — узнаешь, как только оно вылезет. Бьём всем сервером.',
    sb_soon_t: 'Вылезает из кратера', sb_in: 'Вылезет через', sb_lock: 'Ещё в кратере', sb_r2: 'Каждая попытка — бой до 30 секунд, и босс бьёт в ответ', sb_r4: 'За места недели — Пепел и доля пула (топ-25, от 10 попыток)' });
  Object.assign(I18N.en.t, { sbx_name: 'Star Devourer', sbx_rage: '☄️ The Devourer rages', sbx_down: 'The Devourer is down!', sbx_back_btn: 'The Devourer returns in',
    sbx_kill_me: 'Your strike felled the Devourer! In 30 minutes it returns four times stronger.', sbx_phase: 'Every player’s attempt points hit the Devourer’s shared health. Break it and the Devourer falls! It rests for 30 minutes and returns: the next phase is four times tougher.',
    sbx_gone_t: '☄️ The Devourer has flown away', sbx_gone_pill: 'Devourer gone · results', sbx_res_none: 'You didn’t hit the Devourer this week.', sbx_champ: '👑 Last week’s boss winner: {n}',
    sbx_flee: 'The Devourer is leaving! Its strength is melting — strike while you can, it leaves in {t}', sbx_prizes: 'Ash for weekly places: 1 — ⚱️500 · 2–3 — ⚱️300 · 4–10 — ⚱️150 · 11–50 — ⚱️50. Plus a share of the weekly pool — see the Prizes tab: top 25, from 10 attempts.',
    cer_head_fire: 'Meteor Rain', cer_head_stone: 'Asteroid Shell', cer_head_shadow: 'Void Tentacles', cer_day: 'Mode of the day — {h}',
    cer_hd_fire: 'At 10, 20 and 30 seconds a meteor falls — it hits through defense. Today the meteors are heavier: ×1.5.', cer_hd_stone: 'Asteroid Shell: normal hits are {p}% weaker, today {q}%.',
    cer_hd_shadow: 'Void Tentacles: every {n}th Devourer strike is three hits in a row, today every {m}th.', cer_tri: 'Tentacles!', cer_breath: 'Meteor!', cer_dark: 'The sky splits open, four eyes glow in the crater…', cer_awake: 'The Devourer awakens · {h}',
    cer_tk_fire: 'withstood the meteor', cer_tk_crit: 'crit through the shell',
    cer_info1: 'A fight lasts up to {t} seconds: you strike every second, the Devourer strikes back and grows fiercer every ten seconds. {f} free attempts a day, then for Ash (up to {p}).',
    cer_info2: 'Attempt points = fury level × (seconds you held on + wounds + tricks) / {p}. Wounds come from strong hits: the stronger the hit for this level, the bigger the wound, but no more than one per second. Points go to the weekly ranking and hit the Devourer’s shared health.',
    cer_info3: 'Three modes: Meteor Rain hits through defense, Asteroid Shell dampens normal hits, Void Tentacles strike three times in a row. Each day one of them is the mode of the day: it is fiercer, and tricks against it give twice the wounds.',
    cer_info4: 'Tricks are extra wounds for well-played moments in a fight — double against the mode of the day. What works against which mode is for you to find out: after the fight you’ll see what worked.',
    log_cer: '☄️ Devourer: {d} points · level {l}{f}',
    sb_t: 'The sky is cracking…', sb_q: 'Stars are raining over Rotwood, a fresh crater gapes in the ground, and four eyes stare out of it. Something fell from the sky along with the stars. You will find out what it is the moment it crawls out. The whole server fights it together.',
    sb_soon_t: 'Crawling out of the crater', sb_in: 'Crawls out in', sb_lock: 'Still in the crater', sb_r2: 'Each attempt is a fight of up to 30 seconds — and the boss fights back', sb_r4: 'Ash and a share of the pool for weekly places (top 25, from 10 attempts)' });
  Object.assign(I18N.uk.err, { wb_fled: 'Пожирач відлетів у небо — бос сервера зник', wb_rest: 'Пожирача повалено, він набирається сил — повертайся, коли скінчиться таймер' });
  Object.assign(I18N.ru.err, { wb_fled: 'Пожиратель улетел в небо — босс сервера исчез', wb_rest: 'Пожиратель повержен и набирается сил — возвращайся, когда закончится таймер' });
  Object.assign(I18N.en.err, { wb_fled: 'The Devourer has flown back into the sky — the Server Boss is gone', wb_rest: 'The Devourer is down and gathering strength — come back when the timer ends' });
  try { if (typeof ERR === 'object' && typeof LANG === 'string' && I18N[LANG] && I18N[LANG].err) Object.assign(ERR, I18N[LANG].err); } catch (e) { /* game.js підхопить сам */ }
  // плашка «Бос сервера»: до 14.12 — темний тизер, далі — сам Пожирач
  { const st = document.createElement('style'); st.textContent = Date.now() < Date.UTC(2026, 11, 7) ? '.sbos-ic{background-image:url(assets/boss/starmaw_teaser.jpg?v=1)!important;background-position:50% 45%!important;background-size:220%!important}' : '.sbos-ic{background-image:url(assets/boss/starmaw_poster.jpg?v=1)!important;background-position:50% 30%!important;background-size:260%!important}'; document.head.appendChild(st); }
  // тизер до 14.12: темний кратер, чотири очі й зорепад (хто це — таємниця до появи)
  if (Date.now() >= Date.UTC(2026, 11, 7)) return;
  const CSS = `.sbart.smq{position:relative;aspect-ratio:1/1;overflow:hidden;border-radius:14px}.smq img{width:100%;height:100%;object-fit:cover;object-position:50% 30%;animation:smpulse 4s ease-in-out infinite}
@keyframes smpulse{0%,100%{filter:brightness(.9)}50%{filter:brightness(1.15) saturate(1.2)}}
.smm{position:absolute;width:2px;height:70px;background:linear-gradient(180deg,transparent,#ffd27a,#ff7a2a);transform:rotate(28deg);opacity:0;animation:smfall 2.6s linear infinite;animation-delay:var(--d);left:var(--x);top:-80px;filter:drop-shadow(0 0 6px #ff9a3a)}
@keyframes smfall{0%{opacity:0;transform:translate(0,0) rotate(28deg)}10%{opacity:1}70%{opacity:1}100%{opacity:0;transform:translate(-120px,260px) rotate(28deg)}}
@media (prefers-reduced-motion:reduce){.smq img,.smm{animation:none!important}}`;
  { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
  window.sbArt = () => `<div class="sbart smq"><img src="assets/boss/starmaw_teaser.jpg?v=1" alt="">${[[18, 0], [52, .7], [78, 1.4], [35, 2], [90, .3]].map(([x, d]) => `<i class="smm" style="--x:${x}%;--d:${d}s"></i>`).join('')}</div>`;
})();
