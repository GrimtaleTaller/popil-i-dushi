// 24.12 (Влад «роби Крампуса»): світовий бос Крампус — тексти й екран покрокового бою. Рахує все сервер (krampus.ts), тут лише показ.
(function () { const I18N = window.I18N; if (!I18N) return;
  const TX = {
    uk: { sbx_name: 'Крампус', sbx_rage: '🔥 Крампус лютує', sbx_down: 'Крампуса повалено!', sbx_back_btn: 'Крампус повернеться через', sbx_res: 'Очки: {d}', sbx_me: 'Ти: {p} місце · {d} очок за тиждень',
      sbx_kill_me: 'Твій бій повалив Крампуса! Через 30 хвилин він повернеться вчетверо сильнішим.', sbx_gone_pill: 'Крампус пішов · підсумки', sbx_gone_t: '🔔 Крампус пішов у гори', sbx_gone_dmg: 'твої очки', sbx_gone_pre: 'Рейтинг тижня заморожено. Нагороди — сьогодні о {t}.', sbx_res_none: 'Цього тижня ти не бився з Крампусом.', sbx_res_me: 'Твоє місце #{p} · очки {d}', sbx_champ: '👑 Переможець боса минулого тижня: {n}',
      sbx_phase: 'Коли спільне здоров’я закінчиться, Крампуса повалено. Він відпочиває 30 хвилин і повертається вчетверо міцнішим.',
      sbx_prizes: 'У рейтинг ідуть очки всіх твоїх боїв тижня. Попіл за місця: 1 — ⚱️500 · 2–3 — ⚱️300 · 4–10 — ⚱️150 · 11–50 — ⚱️50.',
      sbx_ash_ask: 'Бій за Попіл: ⚱️{p} (сьогодні ще можна {n}). Він іде в рейтинг тижня так само, як безкоштовний.',
      sbx_out20: 'Ти — поза топ-15', sbx_cash_hint: 'Грошові призи — топ-15 за очками всіх боїв тижня (рахуються і безкоштовні, і платні). Щоб потрапити в призи, треба провести щонайменше {n} боїв. Суми — якби тиждень закінчився зараз; гроші йдуть на баланс у грі після підсумку тижня.',
      kr_go: '⚔️ Продовжити бій', kr_turn: 'Хід {i} з {n}', kr_now: 'Зараз', kr_next: 'Далі', kr_left: 'Ще будуть:', kr_hand: 'У руках', kr_safe: 'Сховано', kr_ser: 'Серія ×{x}', kr_hp: 'Здоров’я', kr_sk: 'Щит Голема: {n}',
      kr_R: 'Різки', kr_L: 'Ланцюг', kr_K: 'Кошик', kr_B: 'Дзвін', kr_dR: 'Без захисту губиш серію й чверть здобичі', kr_dL: 'Удар не пройде й зіб’є серію', kr_dK: 'Забере 60% здобичі з рук', kr_dB: 'Відкрився: удар дає вдвічі більше',
      kr_S: 'Удар', kr_D: 'Захист', kr_H: 'Сховати', kr_sS: 'більше здобичі', kr_sD: 'береже серію', kr_sH: 'серія спочатку', kr_got: '+{n} здобичі', kr_lost: '−{n} здобичі', kr_hid: 'Здобич сховано', kr_miss: 'Ланцюг зупинив удар', kr_reb: 'Фенікс повернув тебе в бій', kr_skin: 'Голем прийняв удар',
      kr_win: 'Ти вистояв!', kr_dead: 'Крампус тебе повалив', kr_deadh: 'Несховану здобич він забрав. Спробуй нижчий рівень лютості.', kr_sum: 'Здобич {l} × рівень {v}', kr_close: 'Готово', kr_wait: 'Бій збережено: можна вийти й продовжити пізніше.',
      kr_lv: 'Рівень лютості', kr_r1: '🛡️ Безпечно: встоїш навіть без захисту', kr_r2: '⚠️ Ризиковано: пропустиш Захист — можеш упасти', kr_r3: '💀 Зависоко: майже напевно впадеш і втратиш здобич', kr_rec: 'Радимо {n}', kr_lvh: 'Очки = здобич × рівень. Зависокий рівень: слабші удари й більше шкоди тобі. Доступно від {a} до {b}.', kr_i1: 'Бій має 10 ходів. Два найближчі ходи Крампуса видно завжди, набір ходів у всіх однаковий: 3 різки, 2 ланцюги, 2 кошики, 3 дзвони.', kr_i2: 'Удар дає здобич, і кожен удар поспіль дає більше. Захист дає мало, але береже серію й здоров’я. «Сховати» зберігає здобич назавжди.', kr_i3: 'Безкоштовних боїв — {f} на день, далі за Попіл (до {p}). Незавершений бій можна продовжити до кінця тижня.', log_cer: '🔔 Крампус: {d} очок · рівень {l}{f}' },
    ru: { sbx_name: 'Крампус', sbx_rage: '🔥 Крампус в ярости', sbx_down: 'Крампус повержен!', sbx_back_btn: 'Крампус вернётся через', sbx_res: 'Очки: {d}', sbx_me: 'Ты: {p} место · {d} очков за неделю',
      sbx_kill_me: 'Твой бой поверг Крампуса! Через 30 минут он вернётся вчетверо сильнее.', sbx_gone_pill: 'Крампус ушёл · итоги', sbx_gone_t: '🔔 Крампус ушёл в горы', sbx_gone_dmg: 'твои очки', sbx_gone_pre: 'Рейтинг недели заморожен. Награды — сегодня в {t}.', sbx_res_none: 'На этой неделе ты не бился с Крампусом.', sbx_res_me: 'Твоё место #{p} · очки {d}', sbx_champ: '👑 Победитель босса прошлой недели: {n}',
      sbx_phase: 'Когда общее здоровье закончится, Крампус повержен. Он отдыхает 30 минут и возвращается вчетверо крепче.',
      sbx_prizes: 'В рейтинг идут очки всех твоих боёв недели. Пепел за места: 1 — ⚱️500 · 2–3 — ⚱️300 · 4–10 — ⚱️150 · 11–50 — ⚱️50.',
      sbx_ash_ask: 'Бой за Пепел: ⚱️{p} (сегодня ещё можно {n}). Он идёт в рейтинг недели так же, как бесплатный.',
      sbx_out20: 'Ты — вне топ-15', sbx_cash_hint: 'Денежные призы — топ-15 по очкам всех боёв недели (считаются и бесплатные, и платные). Чтобы попасть в призы, нужно провести не меньше {n} боёв. Суммы — если бы неделя закончилась сейчас; деньги идут на баланс в игре после итогов недели.',
      kr_go: '⚔️ Продолжить бой', kr_turn: 'Ход {i} из {n}', kr_now: 'Сейчас', kr_next: 'Дальше', kr_left: 'Ещё будут:', kr_hand: 'В руках', kr_safe: 'Спрятано', kr_ser: 'Серия ×{x}', kr_hp: 'Здоровье', kr_sk: 'Щит Голема: {n}',
      kr_R: 'Розги', kr_L: 'Цепь', kr_K: 'Корзина', kr_B: 'Колокол', kr_dR: 'Без защиты теряешь серию и четверть добычи', kr_dL: 'Удар не пройдёт и собьёт серию', kr_dK: 'Заберёт 60% добычи из рук', kr_dB: 'Открылся: удар даёт вдвое больше',
      kr_S: 'Удар', kr_D: 'Защита', kr_H: 'Спрятать', kr_sS: 'больше добычи', kr_sD: 'бережёт серию', kr_sH: 'серия сначала', kr_got: '+{n} добычи', kr_lost: '−{n} добычи', kr_hid: 'Добыча спрятана', kr_miss: 'Цепь остановила удар', kr_reb: 'Феникс вернул тебя в бой', kr_skin: 'Голем принял удар',
      kr_win: 'Ты выстоял!', kr_dead: 'Крампус тебя поверг', kr_deadh: 'Неспрятанную добычу он забрал. Попробуй уровень ярости ниже.', kr_sum: 'Добыча {l} × уровень {v}', kr_close: 'Готово', kr_wait: 'Бой сохранён: можно выйти и продолжить позже.',
      kr_lv: 'Уровень ярости', kr_r1: '🛡️ Безопасно: выстоишь даже без защиты', kr_r2: '⚠️ Рискованно: пропустишь Защиту — можешь упасть', kr_r3: '💀 Слишком высоко: почти наверняка упадёшь и потеряешь добычу', kr_rec: 'Советуем {n}', kr_lvh: 'Очки = добыча × уровень. Слишком высокий уровень: слабее удары и больше урона тебе. Доступно от {a} до {b}.', kr_i1: 'В бою 10 ходов. Два ближайших хода Крампуса видно всегда, набор ходов у всех одинаковый: 3 розги, 2 цепи, 2 корзины, 3 колокола.', kr_i2: 'Удар даёт добычу, и каждый удар подряд даёт больше. Защита даёт мало, но бережёт серию и здоровье. «Спрятать» сохраняет добычу навсегда.', kr_i3: 'Бесплатных боёв — {f} в день, дальше за Пепел (до {p}). Незаконченный бой можно продолжить до конца недели.', log_cer: '🔔 Крампус: {d} очков · уровень {l}{f}' },
    en: { sbx_name: 'Krampus', sbx_rage: '🔥 Krampus is raging', sbx_down: 'Krampus is down!', sbx_back_btn: 'Krampus returns in', sbx_res: 'Points: {d}', sbx_me: 'You: #{p} · {d} points this week',
      sbx_kill_me: 'Your fight brought Krampus down! He returns in 30 minutes, four times stronger.', sbx_gone_pill: 'Krampus left · results', sbx_gone_t: '🔔 Krampus went back to the mountains', sbx_gone_dmg: 'your points', sbx_gone_pre: 'The weekly ranking is frozen. Rewards today at {t}.', sbx_res_none: 'You didn’t fight Krampus this week.', sbx_res_me: 'Your place #{p} · points {d}', sbx_champ: '👑 Last week’s boss champion: {n}',
      sbx_phase: 'When the shared health runs out, Krampus falls. He rests for 30 minutes and returns four times tougher.',
      sbx_prizes: 'Points from all your fights this week count. Ash for places: 1 — ⚱️500 · 2–3 — ⚱️300 · 4–10 — ⚱️150 · 11–50 — ⚱️50.',
      sbx_ash_ask: 'Fight for Ash: ⚱️{p} ({n} more today). It counts for the weekly ranking just like a free one.',
      sbx_out20: 'You — outside the top 15', sbx_cash_hint: 'Cash prizes go to the top 15 by points from all fights of the week (free and paid both count). You need at least {n} fights to qualify. Amounts show what you would get if the week ended now; money goes to your in-game balance after the weekly results.',
      kr_go: '⚔️ Continue the fight', kr_turn: 'Turn {i} of {n}', kr_now: 'Now', kr_next: 'Next', kr_left: 'Still to come:', kr_hand: 'In hand', kr_safe: 'Stashed', kr_ser: 'Streak ×{x}', kr_hp: 'Health', kr_sk: 'Golem shield: {n}',
      kr_R: 'Rods', kr_L: 'Chain', kr_K: 'Basket', kr_B: 'Bell', kr_dR: 'Without Guard you lose the streak and a quarter of your loot', kr_dL: 'Strike fails and breaks the streak', kr_dK: 'Takes 60% of the loot in your hands', kr_dB: 'He is open: Strike gives double',
      kr_S: 'Strike', kr_D: 'Guard', kr_H: 'Stash', kr_sS: 'more loot', kr_sD: 'keeps the streak', kr_sH: 'streak restarts', kr_got: '+{n} loot', kr_lost: '−{n} loot', kr_hid: 'Loot stashed', kr_miss: 'The chain stopped your strike', kr_reb: 'Phoenix brought you back', kr_skin: 'Golem took the hit',
      kr_win: 'You held out!', kr_dead: 'Krampus knocked you down', kr_deadh: 'He took the loot you hadn’t stashed. Try a lower fury level.', kr_sum: 'Loot {l} × level {v}', kr_close: 'Done', kr_wait: 'The fight is saved: you can leave and continue later.',
      kr_lv: 'Fury level', kr_r1: '🛡️ Safe: you survive even without Guard', kr_r2: '⚠️ Risky: skip a Guard and you may fall', kr_r3: '💀 Too high: you will almost surely fall and lose the loot', kr_rec: 'Suggested {n}', kr_lvh: 'Points = loot × level. Too high a level means weaker strikes and more damage to you. Available from {a} to {b}.', kr_i1: 'A fight has 10 turns. You always see Krampus’s next two moves, and everyone gets the same set: 3 rods, 2 chains, 2 baskets, 3 bells.', kr_i2: 'Strike gives loot, and each strike in a row gives more. Guard gives little but keeps your streak and health. Stash keeps loot for good.', kr_i3: 'Free fights: {f} a day, then for Ash (up to {p}). You can continue an unfinished fight until the week ends.', log_cer: '🔔 Krampus: {d} points · level {l}{f}' },
    es: { sbx_name: 'Krampus', sbx_rage: '🔥 Krampus está furioso', sbx_down: '¡Krampus ha caído!', sbx_back_btn: 'Krampus vuelve en', sbx_res: 'Puntos: {d}', sbx_me: 'Tú: puesto {p} · {d} puntos esta semana',
      sbx_kill_me: '¡Tu combate derribó a Krampus! Volverá en 30 minutos, cuatro veces más fuerte.', sbx_gone_pill: 'Krampus se fue · resultados', sbx_gone_t: '🔔 Krampus volvió a las montañas', sbx_gone_dmg: 'tus puntos', sbx_gone_pre: 'La clasificación semanal está congelada. Recompensas hoy a las {t}.', sbx_res_none: 'Esta semana no luchaste contra Krampus.', sbx_res_me: 'Tu puesto #{p} · puntos {d}', sbx_champ: '👑 Campeón del jefe de la semana pasada: {n}',
      sbx_phase: 'Cuando se agota la salud común, Krampus cae. Descansa 30 minutos y vuelve cuatro veces más resistente.',
      sbx_prizes: 'Cuentan los puntos de todos tus combates de la semana. Ceniza por puesto: 1 — ⚱️500 · 2–3 — ⚱️300 · 4–10 — ⚱️150 · 11–50 — ⚱️50.',
      sbx_ash_ask: 'Combate por Ceniza: ⚱️{p} (hoy quedan {n}). Cuenta para la clasificación semanal igual que uno gratis.',
      sbx_out20: 'Tú: fuera del top 15', sbx_cash_hint: 'Los premios en dinero son para los 15 mejores por los puntos de todos sus combates de la semana (cuentan los gratis y los de pago). Necesitas al menos {n} combates. Las cantidades son las de terminar la semana ahora; el dinero va a tu saldo del juego tras los resultados.',
      kr_go: '⚔️ Continuar el combate', kr_turn: 'Turno {i} de {n}', kr_now: 'Ahora', kr_next: 'Después', kr_left: 'Aún faltan:', kr_hand: 'En mano', kr_safe: 'Guardado', kr_ser: 'Racha ×{x}', kr_hp: 'Salud', kr_sk: 'Escudo del Gólem: {n}',
      kr_R: 'Varas', kr_L: 'Cadena', kr_K: 'Cesta', kr_B: 'Campana', kr_dR: 'Sin Defensa pierdes la racha y un cuarto del botín', kr_dL: 'El Golpe falla y corta la racha', kr_dK: 'Se lleva el 60% del botín en mano', kr_dB: 'Está expuesto: el Golpe da el doble',
      kr_S: 'Golpe', kr_D: 'Defensa', kr_H: 'Guardar', kr_sS: 'más botín', kr_sD: 'mantiene la racha', kr_sH: 'racha a cero', kr_got: '+{n} de botín', kr_lost: '−{n} de botín', kr_hid: 'Botín guardado', kr_miss: 'La cadena detuvo tu golpe', kr_reb: 'El Fénix te devolvió al combate', kr_skin: 'El Gólem recibió el golpe',
      kr_win: '¡Has resistido!', kr_dead: 'Krampus te derribó', kr_deadh: 'Se llevó el botín sin guardar. Prueba un nivel de furia menor.', kr_sum: 'Botín {l} × nivel {v}', kr_close: 'Listo', kr_wait: 'El combate se guarda: puedes salir y seguir más tarde.',
      kr_lv: 'Nivel de furia', kr_r1: '🛡️ Seguro: aguantas incluso sin Defensa', kr_r2: '⚠️ Arriesgado: sin Defensa puedes caer', kr_r3: '💀 Demasiado alto: casi seguro caerás y perderás el botín', kr_rec: 'Sugerido {n}', kr_lvh: 'Puntos = botín × nivel. Un nivel demasiado alto da golpes más débiles y más daño para ti. Disponible de {a} a {b}.', kr_i1: 'El combate tiene 10 turnos. Siempre ves los dos próximos movimientos de Krampus y todos reciben el mismo conjunto: 3 varas, 2 cadenas, 2 cestas, 3 campanas.', kr_i2: 'El Golpe da botín, y cada golpe seguido da más. La Defensa da poco, pero mantiene la racha y la salud. Guardar conserva el botín para siempre.', kr_i3: 'Combates gratis: {f} al día, luego por Ceniza (hasta {p}). Puedes continuar un combate sin terminar hasta el final de la semana.', log_cer: '🔔 Krampus: {d} puntos · nivel {l}{f}' },
  };
  const ER = { uk: { kr_step: 'Цей хід уже зроблено', kr_none: 'Бій уже завершено', wb_fled: 'Крампус пішов у гори — бос сервера зник', wb_rest: 'Крампуса повалено — повертайся, коли скінчиться таймер', cer_lv: 'Такий рівень лютості недоступний — онови вкладку' }, ru: { kr_step: 'Этот ход уже сделан', kr_none: 'Бой уже завершён', wb_fled: 'Крампус ушёл в горы — босс сервера исчез', wb_rest: 'Крампус повержен — возвращайся, когда закончится таймер', cer_lv: 'Такой уровень ярости недоступен — обнови вкладку' }, en: { kr_step: 'This turn is already played', kr_none: 'The fight is already over', wb_fled: 'Krampus went back to the mountains — the Server Boss is gone', wb_rest: 'Krampus is down — come back when the timer ends', cer_lv: 'This fury level isn’t available — refresh the tab' }, es: { kr_step: 'Este turno ya se jugó', kr_none: 'El combate ya terminó', wb_fled: 'Krampus volvió a las montañas: el jefe del servidor se fue', wb_rest: 'Krampus ha caído: vuelve cuando termine el temporizador', cer_lv: 'Ese nivel de furia no está disponible: actualiza la pestaña' } };
  const IC = { R: '🌿', L: '⛓️', K: '🧺', B: '🔔', S: '⚔️', D: '🛡️', H: '🎒' }, P = 'assets/boss/krampus_poster.jpg?v=1';
  // тексти боса спільні з минулими (sbx_*), тож кладемо їх лише коли сервер каже, що бос — Крампус; повторно — безпечно (cerfx.js міг завантажитись пізніше)
  window.krTx = function () { for (const l in TX) if (I18N[l]) { if (I18N[l].t) Object.assign(I18N[l].t, TX[l]); if (I18N[l].err) Object.assign(I18N[l].err, ER[l]); }
    if (!document.getElementById('krcss')) { const s = document.createElement('style'); s.id = 'krcss'; s.textContent = CSS; document.head.appendChild(s); } };
  const CSS = `.sbos .sbos-ic{background-image:url(${P})!important;background-position:36% 27%!important;background-size:330%!important}
.krf{position:fixed;inset:0;z-index:9000;background:#070a12;color:#e8eef8;display:flex;justify-content:center}
.krf .w{width:100%;max-width:480px;height:100%;display:flex;flex-direction:column;overflow:hidden}
.krf .ar{position:relative;flex:1 1 0;min-height:150px;overflow:hidden}
.krf .ar img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:40% 18%;transform-origin:40% 30%;animation:krb 4s ease-in-out infinite}
.krf .ar::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,#070a1299 0,#0000 22%,#0000 62%,#070a12 100%);pointer-events:none}
@keyframes krb{50%{transform:scale(1.025)}}
.krf .ar.hit img{animation:krh .4s}.krf .ar.str img{animation:krs .45s}
@keyframes krh{30%{transform:scale(1.13) translateY(3%);filter:brightness(1.35) saturate(1.3)}}
@keyframes krs{25%{transform:translateX(-2.5%);filter:brightness(1.9)}60%{transform:translateX(1.5%)}}
.krf .tp{position:absolute;z-index:2;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top));display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:14px;text-shadow:0 1px 4px #000}
.krf .x{min-width:44px;height:44px;border:0;border-radius:12px;background:#000a;color:#fff;font-size:18px}
.krf .fl{position:absolute;z-index:2;left:0;right:0;bottom:16%;text-align:center;font-weight:900;font-size:20px;line-height:1.35;text-shadow:0 2px 6px #000,0 0 14px #000;animation:krup 1.5s ease-out forwards;pointer-events:none;padding:0 16px}
.krf .fl .g{color:#ffd76a}.krf .fl .b{color:#ff9384}
@keyframes krup{0%{opacity:0;transform:translateY(14px)}15%{opacity:1;transform:none}75%{opacity:1}100%{opacity:0;transform:translateY(-16px)}}
.krf .pn{flex:none;padding:0 12px calc(12px + env(safe-area-inset-bottom))}
.krf .mv{display:grid;grid-template-columns:1.35fr 1fr;gap:8px;margin-bottom:8px}
.krf .m{border:1px solid #2c3a55;border-radius:14px;background:#111a2b;padding:8px 10px;min-height:86px}
.krf .m small{display:block;color:#a9b8d2;font-size:12px}.krf .m b{display:block;font-size:17px;margin:1px 0}.krf .m p{margin:0;font-size:12.5px;line-height:1.3;color:#d3ddec}
.krf .m.n b{font-size:15px}.krf .m.R{border-color:#c0563f}.krf .m.L{border-color:#8794a8}.krf .m.K{border-color:#c08a3a}.krf .m.B{border-color:#e6c34c}
.krf .lf{font-size:12.5px;color:#a9b8d2;margin:0 2px 8px;display:flex;gap:10px;flex-wrap:wrap}
.krf .st{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}.krf .st div{background:#0e1523;border-radius:12px;padding:7px 10px;font-size:12px;color:#a9b8d2}.krf .st b{display:block;font-size:20px;color:#ffd76a}.krf .st .sf b{color:#8fe3a0}
.krf .hp{position:relative;height:18px;border-radius:9px;background:#1a0d10;overflow:hidden;margin-bottom:10px;font-size:11.5px;text-align:center;line-height:18px;font-weight:700}.krf .hp i{position:absolute;inset:0 auto 0 0;background:#a8323a;transition:width .3s}.krf .hp span{position:relative;text-shadow:0 1px 2px #000}
.krf .ac{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.krf .ac button{min-height:66px;border-radius:14px;border:1px solid #3a4b6c;background:#18243a;color:#fff;font-size:15px;font-weight:800;padding:6px 2px}.krf .ac small{display:block;font-weight:500;font-size:11.5px;color:#b9c7de;margin-top:2px}
.krf .ac [data-a=S]{background:#6b2424;border-color:#b5473f}.krf .ac [data-a=S] small{color:#f1cfc8}.krf .ac button:disabled{opacity:.5}
.krf .en{text-align:center;padding:6px 0 0}.krf .en h2{margin:0 0 4px;font-size:22px}.krf .en .p{font-size:40px;font-weight:900;color:#ffd76a;line-height:1.15}.krf .en p{margin:4px 0;color:#c6d2e6;font-size:14px}.krf .en button{width:100%;min-height:50px;border:0;border-radius:14px;background:#b5473f;color:#fff;font-size:17px;font-weight:800;margin-top:10px}
.cerl{margin:8px 0;padding:10px 12px;border-radius:14px;background:#1a1420;border:1px solid #ffffff1c}
.cerl .h{display:flex;align-items:center;gap:8px}.cerl .h b{font-size:15px}.cerl .h span{margin-left:auto;font-size:13px;opacity:.75}
.cerl .rc{margin-left:auto;min-height:44px;padding:0 10px;border:0;background:none;color:#f3c15b;font-weight:700;font-size:14px}
.cerl .r{display:flex;align-items:center;gap:6px;margin-top:8px}
.cerl .r button{flex:none;min-width:48px;height:44px;border-radius:12px;border:1px solid #ffffff26;background:#241c2b;color:#f3e7d3;font-weight:800;font-size:15px}
.cerl .r button:disabled{opacity:.35}
.cerl .v{flex:1;text-align:center;font-size:28px;font-weight:900;color:#f3c15b;font-variant-numeric:tabular-nums;line-height:44px}
.cerl .v small{font-size:13px;font-weight:600;opacity:.75;color:#e9dcc4;margin-left:4px}
.cerl .rk{font-size:14px;font-weight:700;margin-top:8px}.cerl .rk.g{color:#7fd88a}.cerl .rk.y{color:#f2c14e}.cerl .rk.z{color:#ff8a7a}
.cerl .t{font-size:13px;line-height:1.35;opacity:.85;margin-top:6px}
@media (prefers-reduced-motion:reduce){.krf .ar img,.krf .ar.hit img,.krf .ar.str img{animation:none}}`;
  const n1 = (x) => window.cerF ? window.cerF(x) : String(Math.round(x * 10) / 10);
  // 25.12: попередження про ризик рівня; cerBind (game.js) кличе krRisk при кожній зміні рівня
  const RK = { g: 'kr_r1', y: 'kr_r2', z: 'kr_r3' }, rkC = (C, lv) => lv >= C.fall ? 'z' : lv > C.rec ? 'y' : 'g';
  window.krRisk = (el, C, lv, T) => { const e = el.querySelector('.cerl .rk'); if (e && C.fall) { e.className = 'rk ' + rkC(C, lv); e.textContent = T(RK[rkC(C, lv)]); } };
  window.krPanel = (C, lv, T) => `<div class="cerl"><div class="h"><b>${T('kr_lv')}</b><button class="rc" data-cr="1">${T('kr_rec', { n: C.rec })}</button></div>
<div class="r"><button data-cl="-10">−10</button><button data-cl="-1">−1</button><div class="v" data-k="clv">${lv}<small></small></div><button data-cl="1">+1</button><button data-cl="10">+10</button></div>${C.fall ? `<div class="rk ${rkC(C, lv)}">${T(RK[rkC(C, lv)])}</div>` : ''}<div class="t">${T('kr_lvh', { a: C.min, b: C.max })}</div></div>`;
  // f — стан бою з сервера, o: {T, act, haptic, res() — рядок скрині за спробу, done()}
  window.krPlay = function (f, o) {
    const old = document.querySelector('.krf'); if (old) old.remove();
    const T = o.T, el = document.createElement('div'); el.className = 'krf'; let F = f, wait = false;
    el.innerHTML = `<div class="w"><div class="ar"><img src="${P}" alt=""><div class="tp"><span data-k="t"></span><button class="x" aria-label="✕">✕</button></div></div><div class="pn"></div></div>`;
    document.body.appendChild(el); const q = (s) => el.querySelector(s), ar = q('.ar'), pn = q('.pn');
    const close = () => { el.remove(); o.done(); }; q('.x').onclick = close;
    const mv = (m, now) => m ? `<div class="m ${m}${now ? '' : ' n'}"><small>${T(now ? 'kr_now' : 'kr_next')}</small><b>${IC[m]} ${T('kr_' + m)}</b><p>${T('kr_d' + m)}</p></div>` : '<div class="m n"></div>';
    const paint = () => {
      q('[data-k=t]').textContent = T('kr_turn', { i: F.i + 1, n: F.len });
      pn.innerHTML = `<div class="mv">${mv(F.see[0], 1)}${mv(F.see[1], 0)}</div><div class="lf"><span>${T('kr_left')}</span>${['R', 'L', 'K', 'B'].map((m, i) => `<span>${IC[m]} ${F.left[i]}</span>`).join('')}</div>
<div class="st"><div><span>${T('kr_hand')} · ${T('kr_ser', { x: n2(1 + F.h * .25) })}</span><b>${n1(F.u)}</b></div><div class="sf"><span>${T('kr_safe')}</span><b>${n1(F.t)}</b></div></div>
<div class="hp"><i style="width:${Math.max(0, Math.min(100, F.hp * 100))}%"></i><span>${T('kr_hp')} ${Math.round(F.hp * 100)}%${F.sk ? ' · ' + T('kr_sk', { n: F.sk }) : ''}</span></div>
<div class="ac">${['S', 'D', 'H'].map((a) => `<button data-a="${a}">${IC[a]} ${T('kr_' + a)}<small>${T('kr_s' + a)}</small></button>`).join('')}</div>`;
      pn.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => go(b.dataset.a));
    };
    const n2 = (x) => String(Math.round(x * 100) / 100).replace('.', document.documentElement.lang === 'en' ? '.' : ',');
    const show = (e) => { const L = [];
      if (e.a === 'H') L.push(['g', T('kr_hid')]); else if (e.a === 'S' && e.m === 'L') L.push(['b', T('kr_miss')]); else if (e.got >= .05) L.push(['g', T('kr_got', { n: n1(e.got) })]);
      if (e.lost >= .05) L.push(['b', T('kr_lost', { n: n1(e.lost) })]); if (e.reborn) L.push(['g', T('kr_reb')]); else if (e.skin) L.push(['g', T('kr_skin')]);
      const x = el.querySelector('.fl'); if (x) x.remove(); const d = document.createElement('div'); d.className = 'fl'; d.innerHTML = L.map(([c, t]) => `<div class="${c}">${IC[e.m]} ${t}</div>`).join(''); ar.appendChild(d);
      ar.classList.remove('hit', 'str'); void ar.offsetWidth; ar.classList.add(e.a === 'S' && e.m !== 'L' ? 'str' : 'hit'); setTimeout(() => ar.classList.remove('hit', 'str'), 450); o.haptic(e.lost || e.dead ? 'heavy' : 'light'); };
    const go = async (a) => { if (wait) return; wait = true; pn.querySelectorAll('button').forEach((b) => b.disabled = true);
      let R = null; await o.act('krMove', { a, i: F.i }, (r) => { R = r; }); wait = false; if (!el.isConnected) return;
      if (!R) { const f2 = o.fight(); if (f2) { F = f2; paint(); } else close(); return; } // помилка вже показана; стан — з сервера
      const x = R.out; show(x.ev); if (!x.fin) { F = x.fight; paint(); return; }
      q('[data-k=t]').textContent = ''; pn.innerHTML = `<div class="en"><h2>${T(x.ev.dead ? 'kr_dead' : 'kr_win')}</h2><div class="p">${n1(x.pts)}</div><p>${T('kr_sum', { l: n2(x.loot), v: x.lv })}</p>${x.ev.dead ? `<p>${T('kr_deadh')}</p>` : ''}${o.res && o.res() ? `<p>${o.res()}</p>` : ''}${x.boss && x.boss.killed ? `<p>☠️ ${T('sbx_kill_me')}</p>` : ''}<button>${T('kr_close')}</button></div>`; pn.querySelector('button').onclick = close; };
    paint(); return el;
  };
})();
