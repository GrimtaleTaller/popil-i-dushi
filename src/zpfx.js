// 06.12 (Влад «підготуй а і б вже»): «Зорепад: полагодь зореліт» — івент під колаборацію зі Space Dream.
// Сервер — game/zorepad.ts (V.zp: пил, пороги, етапи сервера, пілоти; дія zpClaim). Модуль вантажить game.js (як cerfx.js), тексти — тут.
// Плашка на головному екрані під плашкою боса; вікно івенту — modal(…, 'zp'). Рамка «Зоряний мандрівник» — FRMI.star, журнал — LOGT.zp.
(function () {
  const I18N = window.I18N; if (!I18N) return;
  Object.assign(I18N.uk.t, {
    zp_t: 'Зорепад', zp_sub: 'Полагодь зореліт',
    zp_lore: 'У Гнилий ліс упав зореліт A-21 зі SPACE DREAM. Бортовий ШІ Астра шле сигнал крізь Розлом, пілоти вже лагодять корабель — допоможи зібрати зоряний пил, щоб зореліт знову злетів.',
    sd_t: 'Завдання SPACE DREAM', sd_h: 'Пройди завдання в SPACE DREAM — нагороди отримаєш тут, у Grimtale. Зараховуються лише нові акаунти SPACE DREAM, створені за посиланням під час акції.',
    sd_s0: 'Етап 1 · 5–7 хв', sd_s1: 'Етап 2 · ≈25–30 хв', sd_s2: 'Етап 3',
    sd_d0: 'Створи профіль у SPACE DREAM і вступи в їхній чат.', sd_d1: 'Витрать 120 палива на видобуток, 3 спроби на івент-боса, 4 спроби в міні-іграх, 5 PvP-боїв (будь-який результат), відправ юнітів в експедицію й харвестер на видобуток.', sd_d2: 'Досягни 6 рівня акаунта SPACE DREAM.',
    sd_open: '🚀 Відкрити SPACE DREAM', sd_chat: '💬 Вступити в чат SPACE DREAM', sd_check: '🔄 Перевірити завдання', sd_wait: 'ще не виконано', sd_nonew: 'Нових виконаних етапів поки немає',
    sd_end: 'Акція: ще {t}', sd_over: 'Акція завершилась. Перевірити можна ще {t}', sd_pover: 'Акція завершилась',
    sd_pt: 'Експедиція з SPACE DREAM', sd_ph: 'Твої завдання в Grimtale. Нагороди — у SPACE DREAM: кредити, контейнери й деталі прокачки. Прогрес оновлюється, коли ти в грі; у SPACE DREAM натисни «Проверить задания».',
    sd_p0: 'Дійти до 5 етапу', sd_p1: 'Вступити в чат гравців @GRIMTALECHAT', sd_p2: 'Забрати щоденну нагороду', sd_p3: '3 звичайні підземелля (будь-який результат)', sd_p4: '10 етап і 3 бої на арені', sd_p5: '1 щоденне підземелля',
    sd_p6: '30 рівень героя', sd_p7: 'Щоденна нагорода 3 дні поспіль', sd_p8: 'Вступити в клан', sd_back: '🚀 Повернутися в SPACE DREAM', sd_gchat: '💬 Чат Grimtale', sd_pdone: '✓ етап виконано',
    log_sd: '🚀 SPACE DREAM: етап {n}',
    zp_left: 'До кінця: {t}', zp_over: 'Зореліт відлетів. Забрати нагороди можна ще {t}',
    zp_srv: 'Зореліт сервера', zp_srv_h: 'Пил усіх гравців разом. Коли сервер добирає етап, нагороду отримує кожен, хто вніс від {n} пилу.',
    zp_st0: 'Двигун', zp_st1: 'Корпус', zp_st2: 'Зліт', zp_reach: 'готово', zp_go: 'ще {n}',
    zp_me: 'Твій зоряний пил', zp_th: 'Твої пороги', zp_dust: 'пилу',
    zp_claim: '🎁 Забрати ({n})', zp_none: 'Поки нічого забрати', zp_got: '✨ Отримано', zp_done: '✓ забрано', zp_can: 'можна забрати', zp_up: '+ забери різницю', zp_lock: 'ще {n}', zp_min: 'потрібно {n} пилу',
    zp_frame: 'Рамка «Зоряний мандрівник»', zp_pilots: '🚀 Пілотів Space Dream на сервері: {n}',
    zp_how: 'Як отримати пил', zp_how1: 'Зоряний пил — це твої очки Жнив цього тижня: підземелля, щоденні підземелля, арена, квести дня, Болото, скрині, внески в казну, знахідки вихованця. Правила й денна межа ті самі.',
    zp_how2: 'Етапи зорельота відкриває весь сервер разом, а пороги — лише твій пил. Забрати нагороди можна до кінця наступного тижня.',
    zp_pill_c: '{p}%', pf_fr_star: 'Зоряний мандрівник', pf_fr_star_h: '2 500 пилу «Зорепаду»',
    log_zp_th: '✦ Зорепад: поріг {n} пилу', log_zp_st: '✦ Зорепад: етап «{s}»',
  });
  Object.assign(I18N.ru.t, {
    zp_t: 'Звездопад', zp_sub: 'Почини звездолёт',
    zp_lore: 'В Гнилой лес упал звездолёт A-21 из SPACE DREAM. Бортовой ИИ Астра шлёт сигнал сквозь Разлом, пилоты уже чинят корабль — помоги собрать звёздную пыль, чтобы звездолёт снова взлетел.',
    sd_t: 'Задания SPACE DREAM', sd_h: 'Пройди задания в SPACE DREAM — награды получишь здесь, в Grimtale. Засчитываются только новые аккаунты SPACE DREAM, созданные по ссылке во время акции.',
    sd_s0: 'Этап 1 · 5–7 мин', sd_s1: 'Этап 2 · ≈25–30 мин', sd_s2: 'Этап 3',
    sd_d0: 'Создай профиль в SPACE DREAM и вступи в их чат.', sd_d1: 'Потрать 120 топлива в «Добыче», 3 попытки в «Ивент-боссе», 4 попытки в мини-играх, 5 PvP-боёв (любой результат), отправь юнитов в экспедицию и харвестер на добычу.', sd_d2: 'Достигни 6-го уровня аккаунта SPACE DREAM.',
    sd_open: '🚀 Открыть SPACE DREAM', sd_chat: '💬 Вступить в чат SPACE DREAM', sd_check: '🔄 Проверить задания', sd_wait: 'ещё не выполнено', sd_nonew: 'Новых выполненных этапов пока нет',
    sd_end: 'Акция: ещё {t}', sd_over: 'Акция завершилась. Проверить можно ещё {t}', sd_pover: 'Акция завершилась',
    sd_pt: 'Экспедиция из SPACE DREAM', sd_ph: 'Твои задания в Grimtale. Награды — в SPACE DREAM: кредиты, контейнеры и детали прокачки. Прогресс обновляется, когда ты в игре; в SPACE DREAM нажми «Проверить задания».',
    sd_p0: 'Дойти до 5-го этапа', sd_p1: 'Вступить в чат игроков @GRIMTALECHAT', sd_p2: 'Забрать ежедневную награду', sd_p3: '3 обычных подземелья (любой результат)', sd_p4: '10-й этап и 3 боя на арене', sd_p5: '1 ежедневное подземелье',
    sd_p6: '30-й уровень героя', sd_p7: 'Ежедневная награда 3 дня подряд', sd_p8: 'Вступить в клан', sd_back: '🚀 Вернуться в SPACE DREAM', sd_gchat: '💬 Чат Grimtale', sd_pdone: '✓ этап выполнен',
    log_sd: '🚀 SPACE DREAM: этап {n}',
    zp_left: 'До конца: {t}', zp_over: 'Звездолёт улетел. Забрать награды можно ещё {t}',
    zp_srv: 'Звездолёт сервера', zp_srv_h: 'Пыль всех игроков вместе. Когда сервер добирает этап, награду получает каждый, кто внёс от {n} пыли.',
    zp_st0: 'Двигатель', zp_st1: 'Корпус', zp_st2: 'Взлёт', zp_reach: 'готово', zp_go: 'ещё {n}',
    zp_me: 'Твоя звёздная пыль', zp_th: 'Твои пороги', zp_dust: 'пыли',
    zp_claim: '🎁 Забрать ({n})', zp_none: 'Пока нечего забрать', zp_got: '✨ Получено', zp_done: '✓ забрано', zp_can: 'можно забрать', zp_up: '+ забери разницу', zp_lock: 'ещё {n}', zp_min: 'нужно {n} пыли',
    zp_frame: 'Рамка «Звёздный странник»', zp_pilots: '🚀 Пилотов Space Dream на сервере: {n}',
    zp_how: 'Как получить пыль', zp_how1: 'Звёздная пыль — это твои очки Жатвы этой недели: подземелья, ежедневные подземелья, арена, квесты дня, Болото, сундуки, взносы в казну, находки питомца. Правила и дневной лимит те же.',
    zp_how2: 'Этапы звездолёта открывает весь сервер вместе, а пороги — только твоя пыль. Забрать награды можно до конца следующей недели.',
    zp_pill_c: '{p}%', pf_fr_star: 'Звёздный странник', pf_fr_star_h: '2 500 пыли «Звездопада»',
    log_zp_th: '✦ Звездопад: порог {n} пыли', log_zp_st: '✦ Звездопад: этап «{s}»',
  });
  Object.assign(I18N.en.t, {
    zp_t: 'Starfall', zp_sub: 'Fix the starship',
    zp_lore: 'Starship A-21 from SPACE DREAM crashed into Rotwood. Its onboard AI Astra is sending a signal through the Rift and the pilots are already repairing the ship — help them gather star dust so it can fly again.',
    sd_t: 'SPACE DREAM tasks', sd_h: 'Complete tasks in SPACE DREAM and get your rewards here in Grimtale. Only new SPACE DREAM accounts created via the link during the event count.',
    sd_s0: 'Stage 1 · 5–7 min', sd_s1: 'Stage 2 · ~25–30 min', sd_s2: 'Stage 3',
    sd_d0: 'Create a SPACE DREAM profile and join their chat.', sd_d1: 'Spend 120 fuel in Mining, make 3 Event Boss attempts and 4 mini-game attempts, finish 5 PvP battles (any result), send units on an expedition and a harvester out mining.', sd_d2: 'Reach account level 6 in SPACE DREAM.',
    sd_open: '🚀 Open SPACE DREAM', sd_chat: '💬 Join the SPACE DREAM chat', sd_check: '🔄 Check tasks', sd_wait: 'not done yet', sd_nonew: 'No new completed stages yet',
    sd_end: 'Event: {t} left', sd_over: 'The event is over. You can still check for {t}', sd_pover: 'The event is over',
    sd_pt: 'Expedition from SPACE DREAM', sd_ph: 'Your tasks in Grimtale. Rewards are in SPACE DREAM: credits, containers and upgrade parts. Progress updates while you play; in SPACE DREAM tap “Check tasks”.',
    sd_p0: 'Reach stage 5', sd_p1: 'Join the players chat @GRIMTALECHAT', sd_p2: 'Claim the daily reward', sd_p3: '3 regular dungeons (any result)', sd_p4: 'Stage 10 and 3 arena battles', sd_p5: '1 daily dungeon',
    sd_p6: 'Hero level 30', sd_p7: 'Daily reward 3 days in a row', sd_p8: 'Join a clan', sd_back: '🚀 Back to SPACE DREAM', sd_gchat: '💬 Grimtale chat', sd_pdone: '✓ stage done',
    log_sd: '🚀 SPACE DREAM: stage {n}',
    zp_left: 'Ends in: {t}', zp_over: 'The starship has flown away. Rewards can be claimed for {t} more',
    zp_srv: 'Server starship', zp_srv_h: 'Star dust of all players together. When the server reaches a stage, everyone who gave at least {n} dust gets the reward.',
    zp_st0: 'Engine', zp_st1: 'Hull', zp_st2: 'Liftoff', zp_reach: 'done', zp_go: '{n} to go',
    zp_me: 'Your star dust', zp_th: 'Your milestones', zp_dust: 'dust',
    zp_claim: '🎁 Claim ({n})', zp_none: 'Nothing to claim yet', zp_got: '✨ Received', zp_done: '✓ claimed', zp_can: 'ready to claim', zp_up: '+ claim the extra', zp_lock: '{n} to go', zp_min: 'need {n} dust',
    zp_frame: '“Star Wanderer” frame', zp_pilots: '🚀 Space Dream pilots on the server: {n}',
    zp_how: 'How to get star dust', zp_how1: 'Star dust is your Harvest points of this week: dungeons, daily dungeons, arena, daily quests, the Swamp, chests, treasury gifts, pet finds. Same rules and daily limit.',
    zp_how2: 'The whole server unlocks starship stages together; milestones count only your own dust. Rewards can be claimed until the end of next week.',
    zp_pill_c: '{p}%', pf_fr_star: 'Star Wanderer', pf_fr_star_h: '2,500 Starfall dust',
    log_zp_th: '✦ Starfall: {n} dust milestone', log_zp_st: '✦ Starfall: stage “{s}”',
  });
  Object.assign(I18N.uk.err, { sd_soon: 'Перевірка SPACE DREAM запрацює найближчим часом', sd_err: 'SPACE DREAM зараз не відповідає — спробуй за хвилину', sd_cool: 'Зачекай кілька секунд і перевір ще раз', sd_over: 'Колаборація зі SPACE DREAM завершилась', sd_pilot: 'Ти пілот SPACE DREAM — твої завдання у вікні «Експедиція»' });
  Object.assign(I18N.uk.err, { zp_none: 'Поки нічого забрати', zp_min: 'Нагороди етапів — від 100 пилу: збери ще трохи', zp_over: 'Зорепад завершився — нагороди вже не забрати', zp_soon: 'Зорепад ще не почався' });
  Object.assign(I18N.ru.err, { sd_soon: 'Проверка SPACE DREAM заработает в ближайшее время', sd_err: 'SPACE DREAM сейчас не отвечает — попробуй через минуту', sd_cool: 'Подожди несколько секунд и проверь ещё раз', sd_over: 'Коллаборация со SPACE DREAM завершилась', sd_pilot: 'Ты пилот SPACE DREAM — твои задания в окне «Экспедиция»' });
  Object.assign(I18N.ru.err, { zp_none: 'Пока нечего забрать', zp_min: 'Награды этапов — от 100 пыли: собери ещё немного', zp_over: 'Звездопад завершился — награды уже не забрать', zp_soon: 'Звездопад ещё не начался' });
  Object.assign(I18N.en.err, { sd_soon: 'SPACE DREAM checks will start working very soon', sd_err: 'SPACE DREAM is not responding — try again in a minute', sd_cool: 'Wait a few seconds and check again', sd_over: 'The SPACE DREAM collab is over', sd_pilot: 'You are a SPACE DREAM pilot — your tasks are in the Expedition card' });
  Object.assign(I18N.en.err, { zp_none: 'Nothing to claim yet', zp_min: 'Stage rewards need at least 100 dust — gather a bit more', zp_over: 'Starfall is over — rewards can no longer be claimed', zp_soon: 'Starfall hasn’t started yet' });
  // 07.12 (Влад «А, зараз»): вітальне вікно для пілота SPACE DREAM — 7 з 10 пілотів зупинялись на 1–3 етапі, картку в «Зорепаді» не знаходили
  Object.assign(I18N.uk.t, { sd_w_t: '🚀 Вітаємо, пілоте SPACE DREAM!', sd_w_h: 'Виконай три кроки в Grimtale — і забери нагороду в SPACE DREAM:', sd_w_n: 'Далі ще два етапи з нагородами. Прогрес завжди видно у вікні «✦ Зорепад» — кнопка на головному екрані під босом.', sd_w_go: '🚀 Мої завдання' });
  Object.assign(I18N.ru.t, { sd_w_t: '🚀 Добро пожаловать, пилот SPACE DREAM!', sd_w_h: 'Выполни три шага в Grimtale — и забери награду в SPACE DREAM:', sd_w_n: 'Дальше ещё два этапа с наградами. Прогресс всегда видно в окне «✦ Звездопад» — кнопка на главном экране под боссом.', sd_w_go: '🚀 Мои задания' });
  Object.assign(I18N.en.t, { sd_w_t: '🚀 Welcome, SPACE DREAM pilot!', sd_w_h: 'Complete three steps in Grimtale to claim your reward in SPACE DREAM:', sd_w_n: 'Two more stages with rewards follow. Your progress is always in the “✦ Starfall” window — the button under the boss on the main screen.', sd_w_go: '🚀 My tasks' });

  const CSS = `.zpos{display:flex;align-items:center;gap:8px;width:calc(100% - 16px);margin:6px 8px 0;padding:7px 12px 7px 8px;border-radius:12px;border:1.5px solid #3fb6c9;color:#d9f6ff;font-weight:800;font-size:13px;position:relative;overflow:hidden;background:linear-gradient(100deg,#0f2733,#1b1532 60%,#241a3a)}
.zpos::after{content:'';position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,#7fe8ff33 50%,transparent 70%);transform:translateX(-100%);animation:zpshine 4s ease-in-out infinite}
@keyframes zpshine{60%,100%{transform:translateX(100%)}}
.zpos-ic{flex:0 0 30px;height:30px;border-radius:8px;background:url(assets/res/zp.webp?v=1) 50% 50%/120% no-repeat,#0b1a22;box-shadow:0 0 0 1px #7fe8ff55}
.zpos-t{flex:1;text-align:left;letter-spacing:.2px}.zpos-c{font-variant-numeric:tabular-nums;font-size:15px;color:#fff;text-shadow:0 0 8px #3fd2ff}
.zpos .dot{position:absolute;right:6px;top:5px;width:9px;height:9px;border-radius:50%;background:#ff4d5e;box-shadow:0 0 6px #ff4d5e}
.zpw{text-align:left}.zpb{position:relative;margin:-4px -4px 8px;aspect-ratio:16/9;border-radius:14px;background:#0b1a22 50% 50%/cover no-repeat;overflow:hidden}
.zpb::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,#0b080ecc 100%)}
.zpb-o{position:absolute;left:12px;bottom:10px;z-index:1}.zpb-t{font-size:22px;font-weight:900;color:#ffe6a0;text-shadow:0 2px 6px #000}.zpb-s{font-size:13px;color:#bdf3ff;font-weight:700;text-shadow:0 1px 4px #000}
.zpst{position:absolute;inset:0;pointer-events:none;z-index:1}.zpst i{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff3c4;box-shadow:0 0 6px 2px #ffd36b;opacity:0;animation:zpsp 3.2s ease-in-out infinite}
@keyframes zpsp{0%,100%{opacity:0;transform:translateY(0)}40%{opacity:1}100%{transform:translateY(-26px)}}
.zpl{font-size:13.5px;line-height:1.4;margin:0 0 6px;opacity:.92}.zptm{font-size:13px;color:#f3c15b;font-weight:700;margin-bottom:8px}
.zpc{margin:8px 0!important}.zpc h4{margin:0 0 8px}
.zpbar{position:relative;height:14px;border-radius:8px;background:#0007;border:1px solid #ffffff1f;margin:14px 2px 6px}
.zpbar>i{position:absolute;left:0;top:0;bottom:0;border-radius:8px;background:linear-gradient(90deg,#3fd2ff,#9b8cff 60%,#ffd36b)}
.zpbar>u{position:absolute;top:-6px;bottom:-6px;width:2px;background:#ffffff55;text-decoration:none}.zpbar>u.on{background:#ffd36b;box-shadow:0 0 6px #ffd36b}
.zpnum{display:flex;justify-content:space-between;font-size:12.5px;opacity:.85}.zpnum b{color:#fff;font-size:14px;opacity:1}
.zpr{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px dashed #ffffff1a}.zpr:last-child{border-bottom:0}
.zpr .n{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-weight:900;background:#ffffff12;border:1px solid #ffffff22}
.zpr.ok .n{background:#ffd36b22;border-color:#ffd36b;color:#ffd36b}.zpr.got{opacity:.6}
.zpr .b{flex:1;min-width:0}.zpr .b b{display:block;font-size:14px}.zpr .b small{font-size:12px;opacity:.8}
.zpr .rw{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;max-width:56%;font-size:13px;font-weight:700}
.zc{display:inline-flex;align-items:center;gap:2px;white-space:nowrap}.zi{width:24px;height:24px;object-fit:contain;flex:none}.zi.eg{width:26px;height:30px}.zi.fr{width:34px;height:34px}
.zpr .s{font-size:11.5px;font-weight:700;text-align:right;color:#9fdcff}.zpr.ok .s{color:#ffd36b}.zpr.got .s{color:#9be36b}
.zpme{display:flex;align-items:center;gap:8px;font-size:15px;margin-bottom:4px}.zpme b{font-size:26px;color:#bdf3ff;font-variant-numeric:tabular-nums}.zpme .ric{width:40px;height:40px}
.zpgo{width:100%;min-height:48px;margin:6px 0 2px}.zpgot{margin:0 0 8px;padding:10px 12px;border-radius:14px;border:1px solid #ffd36b77;background:radial-gradient(circle at 50% 0,#ffd36b33,#1d1724 70%);text-align:center;animation:zpgot .5s ease-out}
.zpgot b{display:block;color:#ffd36b;font-size:16px;margin-bottom:4px}.zpgot div{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;font-weight:700}.zpgot .zi{width:28px;height:28px}
@keyframes zpgot{from{transform:scale(.9);opacity:0}to{transform:none;opacity:1}}
.sdc{border-color:#3fb6c977!important;background:linear-gradient(160deg,#10263299,#1a1424cc)!important}.sdc h4{color:#9fe8ff}
.sdst{padding:8px 0;border-top:1px solid #ffffff14}.sdst:first-of-type{border-top:0}.sdst .hd{display:flex;align-items:center;justify-content:space-between;gap:8px}.sdst .hd b{font-size:14px}.sdst p{margin:4px 0 0;font-size:12.5px;opacity:.85;line-height:1.35}
.sdst .st{font-size:11.5px;font-weight:700;color:#9fdcff;white-space:nowrap}.sdst.got .st{color:#9be36b}.sdst.got .hd b::before{content:'✓ ';color:#9be36b}
.sdb{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.sdb .btn{flex:1 1 140px;min-height:42px;font-size:13.5px}
.sdp{list-style:none;margin:4px 0 0;padding:0;font-size:13px}.sdp li{display:flex;gap:6px;align-items:baseline;padding:2px 0}.sdp li i{font-style:normal;width:18px;flex:none;text-align:center}.sdp li.y i{color:#9be36b}.sdp li.n{opacity:.8}.sdp li.n i{color:#ffffff55}.sdp li small{margin-left:auto;font-variant-numeric:tabular-nums;opacity:.8}
.pav.f-star .ava{left:22%;top:22%;width:56%;height:56%;z-index:0}.pav.f-star .frm{z-index:1}
@media (max-width:360px){.zpr .rw{gap:3px;max-width:50%}.zpr .zi{width:20px;height:20px}.zpr .zi.eg{width:20px;height:24px}.zpr .zi.fr{width:26px;height:26px}.zpr .b b{font-size:13px}}
@media (prefers-reduced-motion:reduce){.zpos::after,.zpst i,.zpgot{animation:none!important}}`;
  { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }

  // контекст з game.js (zpMod) — гра в замиканні, глобальних V, T, api тут немає
  let H = null; const V0 = () => (H && H.V()) || null, Z = () => (V0() && V0().zp) || null, SDv = () => (V0() && V0().sd) || null;
  const T = (k, o) => H.T(k, o), api = (a, x) => H.api(a, x), modal = (...a) => H.modal(...a), toast = (x) => H.toast(x), haptic = (x) => H.haptic(x), iconize = (el) => H.iconize(el);
  const RIC = (k) => H.RIC(k), tLeft = (ms) => H.tLeft(ms), errT = (e) => H.errT(e);
  const now = () => Date.now();
  const nf = (n) => { const L = H ? H.lang() : 'uk'; try { return Math.floor(n).toLocaleString(L === 'en' ? 'en-US' : L === 'ru' ? 'ru-RU' : 'uk-UA'); } catch (e) { return String(Math.floor(n)); } };
  const zi = (src, c) => `<img class="zi${c ? ' ' + c : ''}" src="${src}" alt="">`;
  const rw = (r) => [r.ash ? `<span class="zc">${zi('assets/res/ash.webp?v=1')}${r.ash}</span>` : '', r.ch ? `<span class="zc">${zi(`assets/res/chest${r.ch[0]}.webp?v=1`)}×${r.ch[1]}</span>` : '',
    r.egg ? `<span class="zc">${zi(`assets/eggs/egg_${r.egg === 'r' ? 'r' : 'c'}.webp?v=1`, 'eg')}${(r.eggN || 1) > 1 ? '×' + r.eggN : ''}</span>` : '', r.frame ? `<span class="zc">${zi(`assets/frm/${r.frame}.webp?v=1`, 'fr')}</span>` : ''].filter(Boolean).join('');
  let got = null;

  // рамка й журнал — у таблицях game.js (лише коли гравець бачить івент або вже має рамку)
  function hooks() {
    if (!H) return; const v = V0();
    try { if (H.FRMI && !H.FRMI.star) H.FRMI.star = 'frm/star'; } catch (e) { /* немає FRMI */ }
    try { const has = !!(v && v.prof && v.prof.opts && (v.prof.opts.fr || []).includes('star')); if (Array.isArray(H.FRM_ALL) && !H.FRM_ALL.includes('star') && (Z() || has)) H.FRM_ALL.push('star'); } catch (e) { /* немає FRM_ALL */ }
    try { if (H.LOGT && !H.LOGT.zp) H.LOGT.zp = (a) => a[0] === 'th' ? T('log_zp_th', { n: nf(((Z() && Z().th) || [300, 1000, 2500])[a[1]] || 0) }) : T('log_zp_st', { s: T('zp_st' + a[1]) }); } catch (e) { /* немає LOGT */ }
    try { if (H.LGF && H.LGF.rew && !H.LGF.rew.includes('zp')) H.LGF.rew.push('zp'); } catch (e) { /* немає LGF */ }
    try { if (H.LOGT && !H.LOGT.sd) H.LOGT.sd = (a) => T('log_sd', { n: (Number(a[0]) || 0) + 1 }); if (H.LGF && H.LGF.rew && !H.LGF.rew.includes('sd')) H.LGF.rew.push('sd'); } catch (e) { /* немає LOGT */ }
  }
  window.zpMod = function (ctx) { H = ctx; hooks(); try { pill(); } catch (e) { /* ще немає екрана */ } };

  // 06.12: колаборація SPACE DREAM (V.sd, сервер game/collab.ts): наші гравці — завдання в SPACE DREAM і «Перевірити»; пілоти — їхні завдання в Grimtale
  const tgo = (u) => { try { const w = window.Telegram && window.Telegram.WebApp; if (w && w.openTelegramLink) { w.openTelegramLink(u); return; } } catch (e) { /* поза Telegram */ } window.open(u, '_blank', 'noopener'); };
  let sdGot = null, sdMsg = '';
  function sdHtml(d) {
    if (!d) return '';
    const t = now(), tm = d.live ? T('sd_end', { t: tLeft(d.end - t) }) : d.pilot ? T('sd_pover') : T('sd_over', { t: tLeft(d.claimTo - t) });
    if (d.pilot) {
      const P = d.pilot, cnt = [['', '', ''], [P.n.dng + '/3', P.n.ar + '/3', ''], [Math.min(P.n.lvl, 30) + '/30', P.n.k + '/3', '']];
      let h = `<div class="card zpc sdc"><h4>🚀 ${T('sd_pt')}</h4><p class="hint" style="margin:0 0 4px">${T('sd_ph')}</p><div class="zptm" style="margin:0 0 4px">⏳ ${tm}</div>`;
      [0, 1, 2].forEach((i) => { const ok = !!(P.s & (1 << i));
        h += `<div class="sdst${ok ? ' got' : ''}"><div class="hd"><b>${T('sd_s' + i).split(' · ')[0]}</b><span class="st">${ok ? T('sd_pdone') : ''}</span></div><ul class="sdp">${P.it[i].map((v, j) => `<li class="${v ? 'y' : 'n'}"><i>${v ? '✓' : '○'}</i><span>${T('sd_p' + (i * 3 + j))}</span>${cnt[i][j] && !v ? `<small>${cnt[i][j]}</small>` : ''}</li>`).join('')}</ul></div>`; });
      return h + `<div class="sdb"><button class="btn pri" data-sd="back">${T('sd_back')}</button><button class="btn" data-sd="gchat">${T('sd_gchat')}</button></div></div>`;
    }
    let h = `<div class="card zpc sdc"><h4>🚀 ${T('sd_t')}</h4><p class="hint" style="margin:0 0 4px">${T('sd_h')}</p><div class="zptm" style="margin:0 0 4px">⏳ ${tm}</div>`;
    if (sdGot && sdGot.length) h += `<div class="zpgot"><b>${T('zp_got')}</b><div>${sdGot.map((x) => `<span>${rw(x.r)}</span>`).join('')}</div></div>`;
    else if (sdMsg) h += `<p class="hint" style="margin:4px 0;color:#ffd36b">${sdMsg}</p>`;
    [0, 1, 2].forEach((i) => { const gt = !!(d.got & (1 << i));
      h += `<div class="sdst${gt ? ' got' : ''}"><div class="hd"><b>${T('sd_s' + i)}</b><div class="rw" style="display:flex;gap:6px;align-items:center;font-weight:700;font-size:13px">${rw(d.rew[i])}</div></div><p>${T('sd_d' + i)}</p><div class="st" style="text-align:right">${gt ? T('zp_done') : ''}</div>${i === 0 && !gt ? `<div class="sdb"><button class="btn" data-sd="chat">${T('sd_chat')}</button></div>` : ''}</div>`; });
    return h + `<div class="sdb"><button class="btn" data-sd="open">${T('sd_open')}</button><button class="btn pri" data-sd="check" ${d.got === 7 ? 'disabled' : ''}>${T('sd_check')}</button></div></div>`;
  }
  let sdBusy = false;
  function sdBind(el) {
    const d = SDv(); if (!d) return;
    const on = (k, f) => { const b = el.querySelector(`[data-sd="${k}"]`); if (b) b.onclick = f; };
    on('open', () => tgo(d.link)); on('chat', () => tgo(d.chat)); on('back', () => tgo(d.back)); on('gchat', () => tgo('https://t.me/GRIMTALECHAT'));
    on('check', () => { if (sdBusy) return; sdBusy = true; const b = el.querySelector('[data-sd="check"]'); if (b) b.disabled = true;
      api('sdCheck').then((r) => { const g = (r.out && r.out.got) || []; sdGot = g.length ? g : null; sdMsg = g.length ? '' : T('sd_nonew'); if (g.length) { try { haptic('heavy'); } catch (e) { /* без вібрації */ } } draw(); })
        .catch((e) => { toast(errT(e)); if (b) b.disabled = false; }).finally(() => { sdBusy = false; }); });
  }
  // 07.12: пілот бачить вітання один раз (на пристрої), коли гра вже відкрилась і інших вікон немає; ✕ і тап поза вікном — закрити
  let sdW = false; const sdT0 = Date.now();
  function sdWelcome() {
    if (sdW || !H) return; const d = SDv(); if (!d || !d.pilot || !d.live) return;
    if (Date.now() - sdT0 < 8000) return;
    const m = document.getElementById('modal'); if (m && m.classList.contains('show')) return;
    try { if (localStorage.getItem('sdw1')) { sdW = true; return; } } catch (e) { /* без сховища — раз за сесію */ }
    sdW = true; try { localStorage.setItem('sdw1', '1'); } catch (e) { /* без сховища */ }
    const it = (d.pilot.it && d.pilot.it[0]) || [0, 0, 0];
    const h = `<div class="sdw"><h3 style="margin:0 0 6px;padding:0 30px;color:#9fdcff">${T('sd_w_t')}</h3><p class="hint" style="margin:0 0 6px">${T('sd_w_h')}</p><ul class="sdp" style="text-align:left">${[0, 1, 2].map((j) => `<li class="${it[j] ? 'y' : 'n'}"><i>${it[j] ? '✓' : (j + 1) + '.'}</i><span>${T('sd_p' + j)}</span></li>`).join('')}</ul><p class="hint" style="margin:8px 0 0">${T('sd_w_n')}</p><div class="sdb"><button class="btn" data-sdw="chat">${T('sd_gchat')}</button><button class="btn pri" data-sdw="go">${T('sd_w_go')}</button></div></div>`;
    modal(h, null, null, () => { const w = document.querySelector('#mbox .sdw'); if (!w) return;
      const c = w.querySelector('[data-sdw="chat"]'), g = w.querySelector('[data-sdw="go"]');
      if (c) c.onclick = () => tgo('https://t.me/GRIMTALECHAT');
      if (g) g.onclick = () => { const x = document.getElementById('mcl'); if (x) x.click(); setTimeout(() => { try { window.zpOpen(); } catch (e) { /* немає «Зорепаду» */ } }, 60); };
    }, 'sdw');
  }
  function html(z) {
    const t = now(), tot = z.total || 0, g = z.goals, top = g[g.length - 1], pct = Math.min(100, tot / top * 100);
    const sp = Array.from({ length: 10 }, (_, i) => `<i style="left:${8 + (i * 37) % 86}%;top:${18 + (i * 23) % 60}%;animation-delay:${(i * .37) % 3.2}s"></i>`).join('');
    let h = `<div class="zpw"><div class="zpb" style="background-image:url(assets/zp/ship.jpg?v=1)"><div class="zpst">${sp}</div><div class="zpb-o"><div class="zpb-t">✦ ${T('zp_t')}</div><div class="zpb-s">${T('zp_sub')}</div></div></div>
<p class="zpl">${T('zp_lore')}</p><div class="zptm">⏳ ${z.live ? T('zp_left', { t: tLeft(z.end - t) }) : T('zp_over', { t: tLeft(z.claimEnd - t) })}</div>` + sdHtml(SDv());
    if (got && got.length) h += `<div class="zpgot"><b>${T('zp_got')}</b><div>${got.map((x) => `<span>${rw(x.r)}</span>`).join('')}</div></div>`;
    h += `<div class="card zpc"><h4>🚀 ${T('zp_srv')}</h4><div class="zpbar"><i style="width:${pct.toFixed(1)}%"></i>${g.map((v, i) => `<u class="${z.st & (1 << i) ? 'on' : ''}" style="left:${(v / top * 100).toFixed(1)}%"></u>`).join('')}</div>
<div class="zpnum"><span><b>${z.total == null ? '…' : nf(tot)}</b> ${T('zp_dust')}</span><span>${nf(top)}</span></div>`;
    g.forEach((v, i) => { const ok = !!(z.st & (1 << i)), gt = !!(z.got.st & (1 << i)), can = ok && !gt && z.pts >= z.minPts, up = gt && z.got.s5 != null && !(z.got.s5 & (1 << i)); // 09.12: нагороди ×5 — доплата тим, хто забрав раніше
      h += `<div class="zpr${up ? ' ok' : gt ? ' got' : can ? ' ok' : ''}"><div class="n">${gt && !up ? '✓' : i + 1}</div><div class="b"><b>${T('zp_st' + i)}</b><small>${nf(v)} ${T('zp_dust')} · ${ok ? T('zp_reach') : T('zp_go', { n: nf(Math.max(0, v - tot)) })}</small></div><div><div class="rw">${rw(z.stR[i])}</div><div class="s">${up ? T('zp_up') : gt ? T('zp_done') : can ? T('zp_can') : ok ? T('zp_min', { n: z.minPts }) : ''}</div></div></div>`; });
    h += `<p class="hint" style="margin:6px 0 0">${T('zp_srv_h', { n: z.minPts })}</p>${z.pilots ? `<p class="hint" style="margin:4px 0 0">${T('zp_pilots', { n: z.pilots })}</p>` : ''}</div>`;
    h += `<div class="card zpc"><h4>${T('zp_me')}</h4><div class="zpme">${RIC('zp')}<b>${nf(z.pts)}</b><span>${T('zp_dust')}</span></div>`;
    z.th.forEach((v, i) => { const gt = !!(z.got.th & (1 << i)), can = !gt && z.pts >= v;
      h += `<div class="zpr${gt ? ' got' : can ? ' ok' : ''}"><div class="n">${gt ? '✓' : '✦'}</div><div class="b"><b>${nf(v)} ${T('zp_dust')}</b><small>${z.thR[i].frame ? T('zp_frame') : gt ? T('zp_done') : can ? T('zp_can') : T('zp_lock', { n: nf(v - z.pts) })}</small></div><div class="rw">${rw(z.thR[i])}</div></div>`; });
    h += `</div><button class="btn pri zpgo" data-zp="go" ${z.can ? '' : 'disabled'}>${z.can ? T('zp_claim', { n: z.can }) : T('zp_none')}</button>
<details class="dinfo"><summary>ℹ️ ${T('zp_how')}</summary><p>${T('zp_how1')}</p><p>${T('zp_how2')}</p></details></div>`;
    return h;
  }
  let busy = false;
  function bind(el) {
    sdBind(el);
    const b = el.querySelector('[data-zp="go"]'); if (!b) return;
    b.onclick = () => { if (busy) return; busy = true; b.disabled = true;
      api('zpClaim').then((r) => { got = (r.out && r.out.got) || []; try { haptic('heavy'); } catch (e) { /* без вібрації */ } draw(); })
        .catch((e) => { toast(errT(e)); b.disabled = false; }).finally(() => { busy = false; }); };
  }
  function draw() { const w = document.querySelector('#mbox .zpw'), z = Z(); if (!w || !z) return; const p = w.parentNode; w.outerHTML = html(z); const n = p.querySelector('.zpw'); if (n) { iconize(n); bind(n); } }
  window.zpOpen = function () {
    const z = Z(); if (!z || !H) return; got = null; sdGot = null; sdMsg = ''; hooks();
    try { haptic('medium'); } catch (e) { /* без вібрації */ }
    modal(html(z), null, null, () => { const w = document.querySelector('#mbox .zpw'); if (w) { iconize(w); bind(w); } }, 'zp');
  };
  // плашка на головному екрані (під плашкою боса), раз на секунду
  function pill() {
    if (!H) return; const z = Z(); let b = document.getElementById('zpBtn');
    hooks(); // рамка й журнал — і після кінця події (власник рамки може вибрати її знову)
    if (!z) { if (b) b.style.display = 'none'; return; }
    if (!b) { const a = document.getElementById('sBos'); if (!a || !a.parentNode) return; b = document.createElement('button'); b.className = 'zpos'; b.id = 'zpBtn'; b.innerHTML = '<span class="zpos-ic"></span><span class="zpos-t"></span><span class="zpos-c"></span>'; a.parentNode.insertBefore(b, a.nextSibling); b.onclick = () => window.zpOpen(); }
    b.style.display = '';
    const top = z.goals[z.goals.length - 1], pct = Math.min(100, Math.floor((z.total || 0) / top * 100));
    b.querySelector('.zpos-t').textContent = '✦ ' + T('zp_t') + ' · ' + T('zp_sub');
    b.querySelector('.zpos-c').textContent = z.can ? '🎁 ' + z.can : z.live ? T('zp_pill_c', { p: pct }) : '🏁';
    b.classList.toggle('zpcan', !!z.can); // 14.12: банер Зорепаду прибрано (Влад), але поки є що забрати (до кінця видачі) — плашка лишається
    let d = b.querySelector('.dot'); if (z.can && !d) { d = document.createElement('i'); d.className = 'dot'; b.appendChild(d); } else if (!z.can && d) d.remove();
    if (document.querySelector('#mbox .zpw')) { const w = document.querySelector('#mbox .zpw .zptm'); if (w) w.textContent = '⏳ ' + (z.live ? T('zp_left', { t: tLeft(z.end - now()) }) : T('zp_over', { t: tLeft(z.claimEnd - now()) })); }
  }
  setInterval(() => { try { pill(); } catch (e) { /* game.js ще не готовий */ } try { sdWelcome(); } catch (e) { /* вітання пілота — не критично */ } }, 1000);
  // після синхронізації — перемалювати відкрите вікно (сума сервера оновлюється раз на хвилину)
  let last = '';
  setInterval(() => { try { const z = Z(); const k = z ? JSON.stringify([z.total, z.st, z.pts, z.got, z.pilots, SDv()]) : ''; if (k !== last) { last = k; if (!busy && !got && !sdBusy && !sdGot) draw(); } } catch (e) { /* немає вікна */ } }, 2000);
})();
