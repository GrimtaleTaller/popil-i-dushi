// 04.12 (Влад: «арена для петів… походи 4/8/12 год… гілки вмінь, покращувати надто довго та важко»; «все це треба ввести до понеділка»).
// Дресирувальник (вітки вмінь), Походи вихованців і Арена звірів — з пн 07.12 00:00 UTC (сервер: trainer.ts, V.trn.live).
// Модуль вантажить game.js сам (без рядка в index.html). Тексти — тут, трьома мовами; ключі однакові.
// window.trnSec() — вкладка «Дресирувальник» у Вихованцях; window.trnBind(E) — її кнопки; window.paRender() — підвкладка «Арена звірів».
(function () {
  const I18N = window.I18N; if (!I18N) return;
  const TX = {
    uk: {
      pt_trn: 'Дресура', sub_parena: 'Арена звірів',
      trn_t: 'Дресирувальник', trn_intro: 'Вихованці, що не б’ються, ходять у походи й приносять матеріали. За них Дресирувальник учить вихованців нових умінь — довго й непросто.', trn_br_soon_t: 'Вітки вмінь — з {d}', trn_br_soon_h: 'Дресирувальник відкриє навчання {d} о 00:00 UTC. Збирай у походах Ікла, Луску, Насіння й Душі звіра — вони знадобляться.',
      tm_f: 'Ікла', tm_s: 'Луска', tm_h: 'Насіння', tm_sl: 'Душі звіра', tm_mk: 'Мітки', tm_sp: 'Іскри',
      land_w: 'Дикі хащі', land_s: 'Кам’яні урвища', land_m: 'Медові луки',
      ex_t: 'Походи', ex_h: '{h} год', ex_back: 'уже вдома — забирай', ex_free: 'Вільне місце — відправити в похід',
      ex_hint: 'У похід іде будь-який вихованець, крім активного й Цербера. Поки він у поході, не дає бонусу Загону, а в Арені звірів тебе захищає остання повна трійка. Здобич рахується на старті походу. Прискорень немає.',
      ex_cancel_q: 'Повернути {p} з походу?', ex_cancel_h: 'Здобичі не буде: вихованець просто повернеться додому.', ex_cancel_btn: 'Повернути',
      ex_who: 'Хто йде', ex_where: 'Куди', ex_long: 'Надовго', ex_home: '+25% своя земля',
      ex_sum: 'Принесе ≈ {n} {m}', ex_soul: '💠 Душа звіра — шанс {p}%', ex_extra: 'Мітки +{k} · корм для вихованців ×{f}',
      ex_go: 'Відправити', ex_started: 'У похід: {p}, {h} год', ex_got: '{p} — з походу: +{n} {m}', ex_got_soul: '💠 і Душа звіра!',
      ex_nopets: 'Вільних вихованців немає: активний б’ється з героєм, решта вже в походах. Вилупи ще одне яйце — і в похід піде й новий.',
      ex_pa_warn: '⚠️ {p} вийде з трійки Арени звірів.',
      trn_br_t: 'Вітки вмінь', trn_br_hint: 'У бою героя діє вибрана вітка активного вихованця, в Арені звірів — вибрана вітка кожного з трійки. Перемикати можна безкоштовно, вкладене не згорає. Арена героїв і рейтинг Сили — без віток.',
      trn_hw_hint: 'Господарська вітка 🌱, коли її вибрано, ще й додає +5% здобичі походів цього виду за кожен ранг.',
      trn_now: 'Зараз', trn_next: 'далі', trn_none: 'нічого', trn_on: '✓ вибрана', trn_set: 'Вибрати', trn_up: 'Посилити до рангу {r}',
      trn_petlv: 'Потрібен {n} рівень вихованця ({p})', trn_nopet: 'Спершу вилупи вихованця — Дресирувальник працює з ними.',
      trn_upd: '{b}: ранг {r}!', trn_rank: 'ранг {r}/{n}', trn_setd: 'Вибрано вітку «{b}»', trn_cost: 'Ціна',
      tbk_ab: '+{v}% до вміння «{a}»', tbk_atk: '+{v}% атаки героя', tbk_hp: '+{v}% здоров’я героя', tbk_def: '+{v}% захисту героя', tbk_cd: '+{v}% сили криту',
      tbk_gold: '+{v}% золота', tbk_xp: '+{v}% досвіду', tbk_drop: '+{v}% шансу речей', tbk_off: '+{v}% офлайн-здобичі', tbk_souls: '+{v}% Іскор',
      tb_fang: 'Ікло', tb_lead: 'Вожак', tb_hunt: 'Мисливець', tb_ram: 'Таран', tb_rock: 'Скеля', tb_mine: 'Шахтар', tb_claw: 'Кіготь', tb_scout: 'Розвідник', tb_loot: 'Здобич',
      tb_sight: 'Прозріння', tb_watch: 'Нічна варта', tb_wis: 'Мудрість', tb_dread: 'Жах', tb_dodge: 'Ухилення', tb_wand: 'Блукач', tb_blaze: 'Жар', tb_reb: 'Відродження', tb_spark: 'Іскра',
      tb_stomp: 'Тупіт', tb_wall: 'Кам’яна стіна', tb_mason: 'Каменяр',
      pa_t: 'Арена звірів', pa_intro: 'Трійка твоїх вихованців проти трійки іншого гравця. Усі б’ються як вихованці 30 рівня: важать вид, зірки, спорядження вихованця й вибрана вітка Дресирувальника. Загін і Цербер тут не діють.',
      pa_unlock: 'Арена звірів відкривається з {n} етапу', pa_rating: 'рейтинг', pa_left: 'боїв сьогодні', pa_wl: 'Перемог {w} · поразок {l}',
      pa_team_t: 'Твоя трійка', pa_team_none: 'Вибери трьох вихованців різних видів — без трійки бій не почати.', pa_team_edit: 'Змінити трійку', pa_team_pick: 'Вибери 3 вихованців різних видів',
      pa_pick3: 'Треба рівно 3 вихованці', pa_busy: 'у поході', pa_team_ok: 'Трійку збережено', pa_power: 'Сила трійки {n}',
      pa_opps: 'Суперники', pa_fight: 'Бій', pa_refresh: 'Інші', pa_ticket: 'Ще бій', pa_ticket_h: 'Ціна росте з кожним квитком за день',
      pa_win: 'Перемога!', pa_lose: 'Поразка', pa_rw: '+{mk} {mki} · +{n} {m}', pa_delta: 'Рейтинг: {d} → {r}', pa_skip: 'Пропустити',
      pa_top: 'Рейтинг тижня', pa_top_h: 'Місце — за приростом рейтингу за тиждень (пн 00:00 — нд 19:00 UTC): виграші й програші в нападі та програні захисти. У грошові призи — від {n} рейтингових боїв за тиждень і з приростом понад 0.',
      pa_pot: 'Пул Арени звірів цього тижня: ${u}', pa_pot0: 'Цього тижня Арена звірів — без грошових призів: рейтинг на честь і Мітки.', pa_back: '‹ Назад', pa_top_empty: 'Ще ніхто не бився цього тижня',
      pa_rules: 'Перемога: +2 Мітки й 3 матеріали, поразка: +1 Мітка й 1 матеріал. Безкоштовно — {n} боїв на день (новий день — 00:00 UTC), далі — квитки за Попіл. Поки ти офлайн, суперники б’ються з твоєю трійкою.',
      pa_fights_n: '{n} боїв', pa_you: 'ти', pa_ev_dodge: 'ухилився', pa_ev_block: 'блок', pa_ev_reb: 'відродився!', pa_vs: 'проти',
      log_exp: '🧭 {p} — з походу ({l}, {h} год): +{n} {m}{s}', log_exps: ' · 💠 Душа звіра', log_trn: '🪢 {p}: вітка «{b}» — ранг {r}', log_pa_w: '🐾 Арена звірів: перемога над {n}', log_pa_l: '🐾 Арена звірів: поразка від {n}',
      top_parena: '🐾 Арена звірів', trn_soon: 'Дресирувальник прийде в понеділок 07.12 о 00:00 UTC',
      trn_up_t: 'Нова сила вітки', trn_was: 'Було', trn_is: 'Стало', pa_bot: 'тінь — без рейтингу', pa_bot_res: 'Бій з тінню: рейтинг не змінюється — лише Мітки й матеріали.', pa_quiet: 'Нд 19:00 — пн 00:00 UTC: бої без рейтингу (тиждень закрито), Мітки й матеріали — як завжди.',
      ex_nopets0: 'У похід іде будь-який вихованець з яйця, крім активного. Цербер стереже скарби й не ходить. Вилупи ще одного вихованця — і він зможе піти.', trn_nopet0: 'Дресирувальник працює з вихованцями з яєць. Цербер — вартовий, віток у нього немає. Вилупи вихованця в Інкубаторі.', pa_need3: 'Спершу збери трійку', pa_pair: 'З цим суперником цього тижня вже 3 рейтингові бої — цей без рейтингу, лише Мітки й матеріали.', pa_last: 'Поки трійка неповна, суперники б’ються з твоєю останньою повною трійкою.', ex_pa_back: 'Трійка Арени звірів неповна — збери її знову.', pa_err: 'Не вдалося завантажити Арену звірів.', ex_back_btn: 'Повернути',
      race_pause_t: 'Гонку кланів поставлено на паузу', race_pause: 'Цього тижня гонки немає: Скорпіон закопався в пісок, Печера зачинена. Коли клани знову змагатимуться — скажемо в новинах.',
    },
    ru: {
      pt_trn: 'Дрессура', sub_parena: 'Арена зверей',
      trn_t: 'Дрессировщик', trn_intro: 'Питомцы, которые не сражаются, ходят в походы и приносят материалы. За них Дрессировщик учит питомцев новым умениям — долго и непросто.', trn_br_soon_t: 'Ветки умений — с {d}', trn_br_soon_h: 'Дрессировщик откроет обучение {d} в 00:00 UTC. Собирай в походах Клыки, Чешую, Семена и Души зверя — они пригодятся.',
      tm_f: 'Клыки', tm_s: 'Чешуя', tm_h: 'Семена', tm_sl: 'Души зверя', tm_mk: 'Метки', tm_sp: 'Искры',
      land_w: 'Дикие чащи', land_s: 'Каменные обрывы', land_m: 'Медовые луга',
      ex_t: 'Походы', ex_h: '{h} ч', ex_back: 'уже дома — забирай', ex_free: 'Свободное место — отправить в поход',
      ex_hint: 'В поход идёт любой питомец, кроме активного и Цербера. Пока он в походе, не даёт бонуса Отряду, а на Арене зверей тебя защищает последняя полная тройка. Добыча считается на старте похода. Ускорений нет.',
      ex_cancel_q: 'Вернуть {p} из похода?', ex_cancel_h: 'Добычи не будет: питомец просто вернётся домой.', ex_cancel_btn: 'Вернуть',
      ex_who: 'Кто идёт', ex_where: 'Куда', ex_long: 'Надолго', ex_home: '+25% своя земля',
      ex_sum: 'Принесёт ≈ {n} {m}', ex_soul: '💠 Душа зверя — шанс {p}%', ex_extra: 'Метки +{k} · корм для питомцев ×{f}',
      ex_go: 'Отправить', ex_started: 'В поход: {p}, {h} ч', ex_got: '{p} — из похода: +{n} {m}', ex_got_soul: '💠 и Душа зверя!',
      ex_nopets: 'Свободных питомцев нет: активный сражается с героем, остальные уже в походах. Выведи ещё одно яйцо — и в поход пойдёт новый.',
      ex_pa_warn: '⚠️ {p} выйдет из тройки Арены зверей.',
      trn_br_t: 'Ветки умений', trn_br_hint: 'В бою героя действует выбранная ветка активного питомца, на Арене зверей — выбранная ветка каждого из тройки. Переключать можно бесплатно, вложенное не сгорает. Арена героев и рейтинг Силы — без веток.',
      trn_hw_hint: 'Хозяйственная ветка 🌱, когда она выбрана, ещё и даёт +5% добычи походов этого вида за каждый ранг.',
      trn_now: 'Сейчас', trn_next: 'дальше', trn_none: 'ничего', trn_on: '✓ выбрана', trn_set: 'Выбрать', trn_up: 'Усилить до ранга {r}',
      trn_petlv: 'Нужен {n} уровень питомца ({p})', trn_nopet: 'Сначала выведи питомца — Дрессировщик работает с ними.',
      trn_upd: '{b}: ранг {r}!', trn_rank: 'ранг {r}/{n}', trn_setd: 'Выбрана ветка «{b}»', trn_cost: 'Цена',
      tbk_ab: '+{v}% к умению «{a}»', tbk_atk: '+{v}% атаки героя', tbk_hp: '+{v}% здоровья героя', tbk_def: '+{v}% защиты героя', tbk_cd: '+{v}% силы крита',
      tbk_gold: '+{v}% золота', tbk_xp: '+{v}% опыта', tbk_drop: '+{v}% шанса вещей', tbk_off: '+{v}% офлайн-добычи', tbk_souls: '+{v}% Искр',
      tb_fang: 'Клык', tb_lead: 'Вожак', tb_hunt: 'Охотник', tb_ram: 'Таран', tb_rock: 'Скала', tb_mine: 'Шахтёр', tb_claw: 'Коготь', tb_scout: 'Разведчик', tb_loot: 'Добыча',
      tb_sight: 'Прозрение', tb_watch: 'Ночной дозор', tb_wis: 'Мудрость', tb_dread: 'Ужас', tb_dodge: 'Уклонение', tb_wand: 'Скиталец', tb_blaze: 'Жар', tb_reb: 'Возрождение', tb_spark: 'Искра',
      tb_stomp: 'Топот', tb_wall: 'Каменная стена', tb_mason: 'Каменщик',
      pa_t: 'Арена зверей', pa_intro: 'Тройка твоих питомцев против тройки другого игрока. Все сражаются как питомцы 30 уровня: важны вид, звёзды, снаряжение питомца и выбранная ветка Дрессировщика. Отряд и Цербер здесь не действуют.',
      pa_unlock: 'Арена зверей открывается с {n} этапа', pa_rating: 'рейтинг', pa_left: 'боёв сегодня', pa_wl: 'Побед {w} · поражений {l}',
      pa_team_t: 'Твоя тройка', pa_team_none: 'Выбери трёх питомцев разных видов — без тройки бой не начать.', pa_team_edit: 'Изменить тройку', pa_team_pick: 'Выбери 3 питомцев разных видов',
      pa_pick3: 'Нужно ровно 3 питомца', pa_busy: 'в походе', pa_team_ok: 'Тройка сохранена', pa_power: 'Сила тройки {n}',
      pa_opps: 'Соперники', pa_fight: 'Бой', pa_refresh: 'Другие', pa_ticket: 'Ещё бой', pa_ticket_h: 'Цена растёт с каждым билетом за день',
      pa_win: 'Победа!', pa_lose: 'Поражение', pa_rw: '+{mk} {mki} · +{n} {m}', pa_delta: 'Рейтинг: {d} → {r}', pa_skip: 'Пропустить',
      pa_top: 'Рейтинг недели', pa_top_h: 'Место — по приросту рейтинга за неделю (пн 00:00 — вс 19:00 UTC): победы и поражения в нападении и проигранные защиты. В денежные призы — от {n} рейтинговых боёв за неделю и с приростом больше 0.',
      pa_pot: 'Пул Арены зверей на этой неделе: ${u}', pa_pot0: 'На этой неделе Арена зверей — без денежных призов: рейтинг на честь и Метки.', pa_back: '‹ Назад', pa_top_empty: 'На этой неделе ещё никто не сражался',
      pa_rules: 'Победа: +2 Метки и 3 материала, поражение: +1 Метка и 1 материал. Бесплатно — {n} боёв в день (новый день — 00:00 UTC), дальше — билеты за Пепел. Пока ты офлайн, соперники сражаются с твоей тройкой.',
      pa_fights_n: '{n} боёв', pa_you: 'ты', pa_ev_dodge: 'увернулся', pa_ev_block: 'блок', pa_ev_reb: 'возродился!', pa_vs: 'против',
      log_exp: '🧭 {p} — из похода ({l}, {h} ч): +{n} {m}{s}', log_exps: ' · 💠 Душа зверя', log_trn: '🪢 {p}: ветка «{b}» — ранг {r}', log_pa_w: '🐾 Арена зверей: победа над {n}', log_pa_l: '🐾 Арена зверей: поражение от {n}',
      top_parena: '🐾 Арена зверей', trn_soon: 'Дрессировщик придёт в понедельник 07.12 в 00:00 UTC',
      trn_up_t: 'Новая сила ветки', trn_was: 'Было', trn_is: 'Стало', pa_bot: 'тень — без рейтинга', pa_bot_res: 'Бой с тенью: рейтинг не меняется — только Метки и материалы.', pa_quiet: 'Вс 19:00 — пн 00:00 UTC: бои без рейтинга (неделя закрыта), Метки и материалы — как всегда.',
      ex_nopets0: 'В поход идёт любой питомец из яйца, кроме активного. Цербер сторожит сокровища и не ходит. Выведи ещё одного питомца — и он сможет пойти.', trn_nopet0: 'Дрессировщик работает с питомцами из яиц. Цербер — сторож, веток у него нет. Выведи питомца в Инкубаторе.', pa_need3: 'Сначала собери тройку', pa_pair: 'С этим соперником на этой неделе уже 3 рейтинговых боя — этот без рейтинга, только Метки и материалы.', pa_last: 'Пока тройка неполная, соперники сражаются с твоей последней полной тройкой.', ex_pa_back: 'Тройка Арены зверей неполная — собери её снова.', pa_err: 'Не удалось загрузить Арену зверей.', ex_back_btn: 'Вернуть',
      race_pause_t: 'Гонка кланов на паузе', race_pause: 'На этой неделе гонки нет: Скорпион закопался в песок, Пещера закрыта. Когда кланы снова будут соревноваться — скажем в новостях.',
    },
    en: {
      pt_trn: 'Tamer', sub_parena: 'Beast Arena',
      trn_t: 'Tamer', trn_intro: 'Pets that aren’t fighting go on expeditions and bring back materials. With them the Tamer teaches your pets new skills — a long, hard road.', trn_br_soon_t: 'Skill branches from {d}', trn_br_soon_h: 'The Tamer starts teaching on {d} at 00:00 UTC. Gather Fangs, Scales, Seeds and Beast Souls on expeditions — you’ll need them.',
      tm_f: 'Fangs', tm_s: 'Scales', tm_h: 'Seeds', tm_sl: 'Beast Souls', tm_mk: 'Marks', tm_sp: 'Embers',
      land_w: 'Wild Thicket', land_s: 'Stone Cliffs', land_m: 'Honey Meadows',
      ex_t: 'Expeditions', ex_h: '{h} h', ex_back: 'is back — collect', ex_free: 'Free slot — send on an expedition',
      ex_hint: 'Any pet can go except the active one and Cerberus. While away it gives no Squad bonus, and in the Beast Arena your last full trio defends you. Loot is set when the expedition starts. No speed-ups.',
      ex_cancel_q: 'Call {p} back?', ex_cancel_h: 'No loot: the pet just comes home.', ex_cancel_btn: 'Call back',
      ex_who: 'Who goes', ex_where: 'Where', ex_long: 'How long', ex_home: '+25% home land',
      ex_sum: 'Brings ≈ {n} {m}', ex_soul: '💠 Beast Soul — {p}% chance', ex_extra: 'Marks +{k} · pet food ×{f}',
      ex_go: 'Send', ex_started: '{p} left for {h} h', ex_got: '{p} is back: +{n} {m}', ex_got_soul: '💠 and a Beast Soul!',
      ex_nopets: 'No free pets: the active one fights beside the hero, the rest are already away. Hatch another egg and it can go too.',
      ex_pa_warn: '⚠️ {p} will leave your Beast Arena trio.',
      trn_br_t: 'Skill branches', trn_br_hint: 'In hero fights the chosen branch of your active pet works; in the Beast Arena — the chosen branch of each pet in the trio. Switching is free and nothing invested is lost. The hero Arena and Power ranking ignore branches.',
      trn_hw_hint: 'When chosen, the 🌱 economy branch also gives +5% expedition loot for this species per rank.',
      trn_now: 'Now', trn_next: 'next', trn_none: 'nothing', trn_on: '✓ chosen', trn_set: 'Choose', trn_up: 'Train to rank {r}',
      trn_petlv: 'Needs pet level {n} ({p})', trn_nopet: 'Hatch a pet first — the Tamer works with pets.',
      trn_upd: '{b}: rank {r}!', trn_rank: 'rank {r}/{n}', trn_setd: 'Branch “{b}” chosen', trn_cost: 'Cost',
      tbk_ab: '+{v}% {a}', tbk_atk: '+{v}% hero attack', tbk_hp: '+{v}% hero health', tbk_def: '+{v}% hero defense', tbk_cd: '+{v}% crit damage',
      tbk_gold: '+{v}% gold', tbk_xp: '+{v}% XP', tbk_drop: '+{v}% item chance', tbk_off: '+{v}% offline loot', tbk_souls: '+{v}% Embers',
      tb_fang: 'Fang', tb_lead: 'Pack Leader', tb_hunt: 'Hunter', tb_ram: 'Ram', tb_rock: 'Bedrock', tb_mine: 'Miner', tb_claw: 'Talon', tb_scout: 'Scout', tb_loot: 'Plunder',
      tb_sight: 'Insight', tb_watch: 'Night Watch', tb_wis: 'Wisdom', tb_dread: 'Dread', tb_dodge: 'Evasion', tb_wand: 'Wanderer', tb_blaze: 'Blaze', tb_reb: 'Rebirth', tb_spark: 'Ember',
      tb_stomp: 'Stomp', tb_wall: 'Stone Wall', tb_mason: 'Mason',
      pa_t: 'Beast Arena', pa_intro: 'Your trio of pets against another player’s trio. Everyone fights as a level 30 pet: species, stars, pet gear and the chosen Tamer branch matter. The Squad and Cerberus don’t work here.',
      pa_unlock: 'The Beast Arena opens at stage {n}', pa_rating: 'rating', pa_left: 'fights today', pa_wl: 'Wins {w} · losses {l}',
      pa_team_t: 'Your trio', pa_team_none: 'Pick three pets of different species — no fights without a trio.', pa_team_edit: 'Change trio', pa_team_pick: 'Pick 3 pets of different species',
      pa_pick3: 'Exactly 3 pets needed', pa_busy: 'away', pa_team_ok: 'Trio saved', pa_power: 'Trio power {n}',
      pa_opps: 'Opponents', pa_fight: 'Fight', pa_refresh: 'Others', pa_ticket: 'One more fight', pa_ticket_h: 'Price grows with each ticket per day',
      pa_win: 'Victory!', pa_lose: 'Defeat', pa_rw: '+{mk} {mki} · +{n} {m}', pa_delta: 'Rating: {d} → {r}', pa_skip: 'Skip',
      pa_top: 'Weekly ranking', pa_top_h: 'Place is by rating gained this week (Mon 00:00 — Sun 19:00 UTC): attack wins and losses plus lost defenses. Cash prizes need {n}+ rated fights this week and a gain above 0.',
      pa_pot: 'Beast Arena pool this week: ${u}', pa_pot0: 'This week the Beast Arena has no cash prizes: rating for glory, plus Marks.', pa_back: '‹ Back', pa_top_empty: 'Nobody has fought this week yet',
      pa_rules: 'Win: +2 Marks and 3 materials, loss: +1 Mark and 1 material. {n} free fights a day (new day — 00:00 UTC), then tickets for Ash. While you’re offline, opponents fight your trio.',
      pa_fights_n: '{n} fights', pa_you: 'you', pa_ev_dodge: 'dodged', pa_ev_block: 'block', pa_ev_reb: 'reborn!', pa_vs: 'vs',
      log_exp: '🧭 {p} returned from an expedition ({l}, {h} h): +{n} {m}{s}', log_exps: ' · 💠 Beast Soul', log_trn: '🪢 {p}: branch “{b}” — rank {r}', log_pa_w: '🐾 Beast Arena: won against {n}', log_pa_l: '🐾 Beast Arena: lost to {n}',
      top_parena: '🐾 Beast Arena', trn_soon: 'The Tamer arrives on Monday 07.12 at 00:00 UTC',
      trn_up_t: 'Branch grows stronger', trn_was: 'Was', trn_is: 'Now', pa_bot: 'shadow — no rating', pa_bot_res: 'A fight with a shadow: your rating doesn’t change — Marks and materials only.', pa_quiet: 'Sun 19:00 — Mon 00:00 UTC: fights give no rating (the week is closed); Marks and materials as usual.',
      ex_nopets0: 'Any pet hatched from an egg can go except the active one. Cerberus guards the treasure and doesn’t go. Hatch another pet and it can go.', trn_nopet0: 'The Tamer works with pets hatched from eggs. Cerberus is a guardian with no branches. Hatch a pet in the Incubator.', pa_need3: 'Build your trio first', pa_pair: 'You’ve already had 3 rated fights with this opponent this week — this one gives no rating, only Marks and materials.', pa_last: 'While your trio is incomplete, opponents fight your last full trio.', ex_pa_back: 'Your Beast Arena trio is incomplete — rebuild it.', pa_err: 'Couldn’t load the Beast Arena.', ex_back_btn: 'Call back',
      race_pause_t: 'The clan race is paused', race_pause: 'No race this week: the Scorpion has burrowed into the sand and the Cave is shut. We’ll announce in the news when clans compete again.',
    },
  };
  // ---------- 05.12: уміння вихованців v4 (Влад 04.12: 3 вітки — атакуюча, захисна, добувна; 40 рівнів; на 20-му — 1 з 3 майстерностей назавжди) ----------
  const TX4 = {
    uk: {
      trn_intro: 'Вихованці, що не б’ються, ходять у походи й приносять матеріали та свою здобич. За матеріали Дресирувальник учить вихованців: у кожного 3 вітки по 40 рівнів — довго й непросто.',
      trn_br_t: 'Вітки вмінь', trn_b0: 'Напад', trn_b1: 'Захист', trn_b2: 'Здобич',
      trn_br_hint: 'У бою героя діють ⚔️ Напад і 🛡 Захист активного вихованця, в Арені звірів — кожного з трійки (майстерність понад 20 рівень там рахується наполовину). ⛏ Здобич працює, коли вихованець у поході. Арена героїв і рейтинг Сили — без віток. Рівень вітки — не вище рівня вихованця + 10.',
      trn_lvl: 'рівень {r}/{n}', trn_up: 'Покращити до {r}', trn_upd: '{b}: рівень {r}!', trn_now: 'Зараз', trn_next: 'далі', trn_none: 'нічого',
      trn_m_t: 'Майстерність — вибір назавжди', trn_m_h: 'На 20 рівні вітки (з 20 рівня вихованця) обираєш одну з трьох — дві інші закриються назавжди. Рівні 21–40 качають обрану.',
      trn_m_lock: 'відкриється на 20 рівні вітки', trn_m_pet: 'потрібен 20 рівень вихованця', trn_m_at: 'на 40 рівні', trn_m_pick: 'Обрати', trn_m_q: 'Обрати «{m}» назавжди?', trn_m_qh: 'Дві інші майстерності цієї вітки закриються. Змінити вибір не можна.', trn_m_ok: 'Так, назавжди',
      trn_m_done: 'Майстерність: «{m}»', trn_m_need: 'Щоб качати далі 20 рівня — обери майстерність', trn_m_cur: 'Майстерність «{m}»',
      trn_gx: 'Похід на 12 год принесе ще', trn_gx0: 'Поки Здобич 0, вихованець приносить лише матеріали землі', trn_gx_lvl: 'Кожен рівень Здобичі — більше', trn_up_t: 'Нова сила вітки',
      tbk_bd: '+{v}% шкоди по босах', tbk_pa_atk: '+{v}% атаки в Арені звірів', tbk_pa_ally_def: 'Арена звірів: двоє інших у трійці +{v}% захисту', tbk_pa_ally_hp: 'Арена звірів: двоє інших у трійці +{v}% здоров’я', tbk_pa_ally_atk: 'Арена звірів: двоє інших у трійці +{v}% атаки',
      g_ch: 'епічні скрині {x}', g_leg: 'легендарна річ {x}', g_anc: 'прадавня річ {x}', g_eter: '✨ вічна річ {x}', g_ess: 'Есенція {x}', g_scroll: 'Сувій вічності {x}', g_mk: 'Мітки {x}', g_souls: 'Іскри {x}', g_ash: 'Попіл {x}', g_egg_f: 'Вогняне яйце {x}', g_egg_c: 'звичайне яйце {x}', g_mat: 'матеріали кузні {x}', g_shards: 'уламки {x}', g_cat: 'Самоцвіти {x}', g_tmat: 'матеріали Дресирувальника {x}', g_gold: 'золото {x}', g_jack: 'скарб ×20 золота {x}', g_gem: 'камені для гнізд {x}', g_key: 'ключі підземель {x}', g_sl: 'Душа звіра — шанс ще {x}',
      g_got: 'Здобич', g_hold: 'Речі з походу чекають місця в сумці: {n}', g_hold_btn: 'Забрати в сумку', g_vault: 'у сховищі', g_jackpot: '💰 Скарб!',
      tb_fur: 'Густе хутро', tb_nose: 'Нюх', tb_vein: 'Кам’яна жила', tb_shiny: 'Блискуче', tb_lib: 'Нічна бібліотека', tb_chill: 'Холодний дотик', tb_wander: 'Блукання', tb_ember: 'Збирач Іскор', tb_trophy: 'Печерні трофеї',
      mm_bleed: 'Кровотеча', mm_trail: 'Гарячий слід', mm_grip: 'Хватка', mm_breath: 'Друге дихання', mm_howl: 'Виття', mm_leader: 'Вожак', mm_pack: 'Зграя', mm_ancient: 'Давній слід', mm_eternal: 'Вічний нюх',
      mm_rockfall: 'Обвал', mm_fist: 'Кам’яний кулак', mm_rift: 'Розлом', mm_monolith: 'Моноліт', mm_granite: 'Гранітна шкіра', mm_bulwark: 'Кам’яний заслін', mm_deep: 'Глибока шахта', mm_gemvein: 'Самоцвітна жила', mm_scales: 'Кам’яна луска',
      mm_eye: 'Око в око', mm_flock: 'Зграя круків', mm_peck: 'Виклювати очі', mm_detour: 'Обхідний шлях', mm_wings: 'Тінь крил', mm_sentry: 'Вартовий', mm_hoard: 'Скарбничка', mm_magpie: 'Сорочий скарб', mm_lucky: 'Монетка на щастя',
      mm_huntress: 'Мисливиця ночі', mm_silent: 'Безшумний політ', mm_owleye: 'Совине око', mm_fog: 'Туман', mm_branch: 'Тиха гілка', mm_advice: 'Мудра порада', mm_books: 'Книжниця', mm_scroll: 'Місячний сувій', mm_mentor: 'Наставниця',
      mm_curse: 'Прокляття', mm_cold: 'Холод', mm_possess: 'Вселитися', mm_bodiless: 'Безтілесний', mm_shade: 'Відплата тіні', mm_veil: 'Завіса', mm_graveyard: 'Цвинтар зброї', mm_shepherd: 'Пастир звірів', mm_night: 'Нічне блукання',
      mm_inferno: 'Пекло', mm_wave: 'Вогняна хвиля', mm_ashes: 'Попіл в очі', mm_life2: 'Друге життя', mm_flameshield: 'Полум’яний щит', mm_wing: 'Крило над трійкою', mm_bonfire: 'Велике багаття', mm_ash: 'Попіл відродження', mm_egg: 'Жар-яйце',
      mm_concussion: 'Струс', mm_club: 'Дубина', mm_quake: 'Землетрус', mm_boulder: 'Валун', mm_thick: 'Товста шкіра', mm_shield: 'Заслін', mm_load: 'Важка ноша', mm_keys: 'Ключник Печери', mm_gems: 'Самоцвіти печери',
      pa_intro: 'Трійка твоїх вихованців проти трійки іншого гравця. Усі б’ються як вихованці 30 рівня: важать вид, зірки, спорядження вихованця й вітки ⚔️ Напад і 🛡 Захист. Загін і Цербер тут не діють.',
      log_trn: '🪢 {p}: «{b}» — рівень {r}', log_trnm: '🪢 {p}: майстерність «{m}»', ex_hint: 'У похід іде будь-який вихованець, крім активного й Цербера. Поки він у поході, не дає бонусу Загону, а в Арені звірів тебе захищає остання повна трійка. Окрім матеріалів землі, кожен вид приносить свою здобичу — за рівнем вітки ⛏ Здобич на старті походу. Прискорень немає.',
      trn_cost_res: 'з 11 рівня — ще золото, уламки чи Іскри; з 21-го — Душі звіра й улюблений ресурс виду',
    },
    ru: {
      trn_intro: 'Питомцы, которые не сражаются, ходят в походы и приносят материалы и свою добычу. За материалы Дрессировщик учит питомцев: у каждого 3 ветки по 40 уровней — долго и непросто.',
      trn_br_t: 'Ветки умений', trn_b0: 'Нападение', trn_b1: 'Защита', trn_b2: 'Добыча',
      trn_br_hint: 'В бою героя действуют ⚔️ Нападение и 🛡 Защита активного питомца, на Арене зверей — каждого из тройки (мастерство выше 20 уровня там считается наполовину). ⛏ Добыча работает, когда питомец в походе. Арена героев и рейтинг Силы — без веток. Уровень ветки — не выше уровня питомца + 10.',
      trn_lvl: 'уровень {r}/{n}', trn_up: 'Улучшить до {r}', trn_upd: '{b}: уровень {r}!', trn_now: 'Сейчас', trn_next: 'дальше', trn_none: 'ничего',
      trn_m_t: 'Мастерство — выбор навсегда', trn_m_h: 'На 20 уровне ветки (с 20 уровня питомца) выбираешь одно из трёх — два других закроются навсегда. Уровни 21–40 качают выбранное.',
      trn_m_lock: 'откроется на 20 уровне ветки', trn_m_pet: 'нужен 20 уровень питомца', trn_m_at: 'на 40 уровне', trn_m_pick: 'Выбрать', trn_m_q: 'Выбрать «{m}» навсегда?', trn_m_qh: 'Два других мастерства этой ветки закроются. Изменить выбор нельзя.', trn_m_ok: 'Да, навсегда',
      trn_m_done: 'Мастерство: «{m}»', trn_m_need: 'Чтобы качать дальше 20 уровня — выбери мастерство', trn_m_cur: 'Мастерство «{m}»',
      trn_gx: 'Поход на 12 ч принесёт ещё', trn_gx0: 'Пока Добыча 0, питомец приносит только материалы земли', trn_gx_lvl: 'Каждый уровень Добычи — больше', trn_up_t: 'Новая сила ветки',
      tbk_bd: '+{v}% урона по боссам', tbk_pa_atk: '+{v}% атаки на Арене зверей', tbk_pa_ally_def: 'Арена зверей: двое других в тройке +{v}% защиты', tbk_pa_ally_hp: 'Арена зверей: двое других в тройке +{v}% здоровья', tbk_pa_ally_atk: 'Арена зверей: двое других в тройке +{v}% атаки',
      g_ch: 'эпические сундуки {x}', g_leg: 'легендарная вещь {x}', g_anc: 'древняя вещь {x}', g_eter: '✨ вечная вещь {x}', g_ess: 'Эссенция {x}', g_scroll: 'Свиток вечности {x}', g_mk: 'Метки {x}', g_souls: 'Искры {x}', g_ash: 'Пепел {x}', g_egg_f: 'Огненное яйцо {x}', g_egg_c: 'обычное яйцо {x}', g_mat: 'материалы кузни {x}', g_shards: 'осколки {x}', g_cat: 'Самоцветы {x}', g_tmat: 'материалы Дрессировщика {x}', g_gold: 'золото {x}', g_jack: 'клад ×20 золота {x}', g_gem: 'камни для гнёзд {x}', g_key: 'ключи подземелий {x}', g_sl: 'Душа зверя — шанс ещё {x}',
      g_got: 'Добыча', g_hold: 'Вещи из похода ждут места в сумке: {n}', g_hold_btn: 'Забрать в сумку', g_vault: 'в хранилище', g_jackpot: '💰 Клад!',
      tb_fur: 'Густой мех', tb_nose: 'Нюх', tb_vein: 'Каменная жила', tb_shiny: 'Блестящее', tb_lib: 'Ночная библиотека', tb_chill: 'Холодное касание', tb_wander: 'Скитания', tb_ember: 'Собиратель Искр', tb_trophy: 'Пещерные трофеи',
      mm_bleed: 'Кровотечение', mm_trail: 'Горячий след', mm_grip: 'Хватка', mm_breath: 'Второе дыхание', mm_howl: 'Вой', mm_leader: 'Вожак', mm_pack: 'Стая', mm_ancient: 'Древний след', mm_eternal: 'Вечный нюх',
      mm_rockfall: 'Обвал', mm_fist: 'Каменный кулак', mm_rift: 'Разлом', mm_monolith: 'Монолит', mm_granite: 'Гранитная кожа', mm_bulwark: 'Каменный заслон', mm_deep: 'Глубокая шахта', mm_gemvein: 'Самоцветная жила', mm_scales: 'Каменная чешуя',
      mm_eye: 'Глаз в глаз', mm_flock: 'Стая воронов', mm_peck: 'Выклевать глаза', mm_detour: 'Обходной путь', mm_wings: 'Тень крыльев', mm_sentry: 'Часовой', mm_hoard: 'Копилка', mm_magpie: 'Сорочий клад', mm_lucky: 'Монетка на удачу',
      mm_huntress: 'Охотница ночи', mm_silent: 'Бесшумный полёт', mm_owleye: 'Совиный глаз', mm_fog: 'Туман', mm_branch: 'Тихая ветка', mm_advice: 'Мудрый совет', mm_books: 'Книжница', mm_scroll: 'Лунный свиток', mm_mentor: 'Наставница',
      mm_curse: 'Проклятие', mm_cold: 'Холод', mm_possess: 'Вселение', mm_bodiless: 'Бестелесный', mm_shade: 'Расплата тени', mm_veil: 'Завеса', mm_graveyard: 'Кладбище оружия', mm_shepherd: 'Пастырь зверей', mm_night: 'Ночные скитания',
      mm_inferno: 'Пекло', mm_wave: 'Огненная волна', mm_ashes: 'Пепел в глаза', mm_life2: 'Вторая жизнь', mm_flameshield: 'Пламенный щит', mm_wing: 'Крыло над тройкой', mm_bonfire: 'Большой костёр', mm_ash: 'Пепел возрождения', mm_egg: 'Жар-яйцо',
      mm_concussion: 'Сотрясение', mm_club: 'Дубина', mm_quake: 'Землетрясение', mm_boulder: 'Валун', mm_thick: 'Толстая кожа', mm_shield: 'Заслон', mm_load: 'Тяжёлая ноша', mm_keys: 'Ключник Пещеры', mm_gems: 'Самоцветы пещеры',
      pa_intro: 'Тройка твоих питомцев против тройки другого игрока. Все сражаются как питомцы 30 уровня: важны вид, звёзды, снаряжение питомца и ветки ⚔️ Нападение и 🛡 Защита. Отряд и Цербер здесь не действуют.',
      log_trn: '🪢 {p}: «{b}» — уровень {r}', log_trnm: '🪢 {p}: мастерство «{m}»', ex_hint: 'В поход идёт любой питомец, кроме активного и Цербера. Пока он в походе, не даёт бонуса Отряду, а на Арене зверей тебя защищает последняя полная тройка. Кроме материалов земли, каждый вид приносит свою добычу — по уровню ветки ⛏ Добыча на старте похода. Ускорений нет.',
      trn_cost_res: 'с 11 уровня — ещё золото, осколки или Искры; с 21-го — Души зверя и любимый ресурс вида',
    },
    en: {
      trn_intro: 'Pets that aren’t fighting go on expeditions and bring back materials and their own loot. With the materials the Tamer trains your pets: each has 3 branches of 40 levels — a long, hard road.',
      trn_br_t: 'Skill branches', trn_b0: 'Attack', trn_b1: 'Defense', trn_b2: 'Gathering',
      trn_br_hint: 'In hero fights ⚔️ Attack and 🛡 Defense of the active pet work; in the Beast Arena — of each pet in the trio (mastery above level 20 counts half there). ⛏ Gathering works while the pet is on an expedition. The hero Arena and Power ranking ignore branches. A branch level can’t exceed the pet level + 10.',
      trn_lvl: 'level {r}/{n}', trn_up: 'Train to {r}', trn_upd: '{b}: level {r}!', trn_now: 'Now', trn_next: 'next', trn_none: 'nothing',
      trn_m_t: 'Mastery — a choice for good', trn_m_h: 'At branch level 20 (pet level 20+) you pick one of three — the other two close forever. Levels 21–40 train the chosen one.',
      trn_m_lock: 'opens at branch level 20', trn_m_pet: 'needs pet level 20', trn_m_at: 'at level 40', trn_m_pick: 'Choose', trn_m_q: 'Choose “{m}” for good?', trn_m_qh: 'The other two masteries of this branch will close. You can’t change it later.', trn_m_ok: 'Yes, for good',
      trn_m_done: 'Mastery: “{m}”', trn_m_need: 'Pick a mastery to train beyond level 20', trn_m_cur: 'Mastery “{m}”',
      trn_gx: 'A 12 h expedition also brings', trn_gx0: 'At Gathering 0 the pet brings only land materials', trn_gx_lvl: 'Each Gathering level brings more', trn_up_t: 'New branch power',
      tbk_bd: '+{v}% damage to bosses', tbk_pa_atk: '+{v}% attack in the Beast Arena', tbk_pa_ally_def: 'Beast Arena: the other two in the trio get +{v}% defense', tbk_pa_ally_hp: 'Beast Arena: the other two in the trio get +{v}% health', tbk_pa_ally_atk: 'Beast Arena: the other two in the trio get +{v}% attack',
      g_ch: 'epic chests {x}', g_leg: 'legendary item {x}', g_anc: 'ancient item {x}', g_eter: '✨ eternal item {x}', g_ess: 'Essence {x}', g_scroll: 'Scroll of Eternity {x}', g_mk: 'Marks {x}', g_souls: 'Embers {x}', g_ash: 'Ash {x}', g_egg_f: 'Fire Egg {x}', g_egg_c: 'common egg {x}', g_mat: 'forge materials {x}', g_shards: 'shards {x}', g_cat: 'Gems {x}', g_tmat: 'Tamer materials {x}', g_gold: 'gold {x}', g_jack: '×20 gold treasure {x}', g_gem: 'socket jewels {x}', g_key: 'dungeon keys {x}', g_sl: 'Beast Soul — extra chance {x}',
      g_got: 'Loot', g_hold: 'Expedition items waiting for bag space: {n}', g_hold_btn: 'Move to bag', g_vault: 'in the vault', g_jackpot: '💰 Treasure!',
      tb_fur: 'Thick Fur', tb_nose: 'Keen Nose', tb_vein: 'Stone Vein', tb_shiny: 'Shiny Things', tb_lib: 'Night Library', tb_chill: 'Cold Touch', tb_wander: 'Wandering', tb_ember: 'Ember Gatherer', tb_trophy: 'Cave Trophies',
      mm_bleed: 'Bleed', mm_trail: 'Hot Trail', mm_grip: 'Death Grip', mm_breath: 'Second Wind', mm_howl: 'Howl', mm_leader: 'Pack Leader', mm_pack: 'The Pack', mm_ancient: 'Ancient Trail', mm_eternal: 'Eternal Scent',
      mm_rockfall: 'Rockfall', mm_fist: 'Stone Fist', mm_rift: 'Rift', mm_monolith: 'Monolith', mm_granite: 'Granite Skin', mm_bulwark: 'Stone Bulwark', mm_deep: 'Deep Mine', mm_gemvein: 'Gem Vein', mm_scales: 'Stone Scales',
      mm_eye: 'Eye to Eye', mm_flock: 'Raven Flock', mm_peck: 'Eye Peck', mm_detour: 'Detour', mm_wings: 'Wing Shadow', mm_sentry: 'Sentry', mm_hoard: 'Hoard', mm_magpie: 'Magpie Stash', mm_lucky: 'Lucky Coin',
      mm_huntress: 'Night Huntress', mm_silent: 'Silent Flight', mm_owleye: 'Owl Eye', mm_fog: 'Fog', mm_branch: 'Quiet Branch', mm_advice: 'Wise Counsel', mm_books: 'Bookworm', mm_scroll: 'Moon Scroll', mm_mentor: 'Mentor',
      mm_curse: 'Curse', mm_cold: 'Chill', mm_possess: 'Possession', mm_bodiless: 'Bodiless', mm_shade: 'Shade’s Revenge', mm_veil: 'Veil', mm_graveyard: 'Weapon Graveyard', mm_shepherd: 'Beast Shepherd', mm_night: 'Night Wandering',
      mm_inferno: 'Inferno', mm_wave: 'Fire Wave', mm_ashes: 'Ash in the Eyes', mm_life2: 'Second Life', mm_flameshield: 'Flame Shield', mm_wing: 'Sheltering Wing', mm_bonfire: 'Great Bonfire', mm_ash: 'Ash of Rebirth', mm_egg: 'Fire Egg',
      mm_concussion: 'Concussion', mm_club: 'Club', mm_quake: 'Quake', mm_boulder: 'Boulder', mm_thick: 'Thick Hide', mm_shield: 'Bulwark', mm_load: 'Heavy Load', mm_keys: 'Cave Keykeeper', mm_gems: 'Cave Gems',
      pa_intro: 'Your trio of pets against another player’s trio. Everyone fights as a level 30 pet: species, stars, pet gear and the ⚔️ Attack and 🛡 Defense branches matter. The Squad and Cerberus don’t work here.',
      log_trn: '🪢 {p}: “{b}” — level {r}', log_trnm: '🪢 {p}: mastery “{m}”', ex_hint: 'Any pet can go except the active one and Cerberus. While away it gives no Squad bonus, and in the Beast Arena your last full trio defends you. Besides land materials, every species brings its own loot — by its ⛏ Gathering level when the expedition starts. No speed-ups.',
      trn_cost_res: 'from level 11 — also gold, shards or Embers; from 21 — Beast Souls and the species’ favourite resource',
    },
  };
  const ERRX4 = {
    uk: { trn_need_m: 'Спершу обери майстерність цієї вітки', trn_m_lvl: 'Майстерність відкривається на 20 рівні вітки', trn_m_set: 'Майстерність уже обрано — назавжди', no_cat: 'Не вистачає Самоцвітів', no_ess: 'Не вистачає Есенції', no_hold: 'Речей, що чекають, немає', trn_petlv: 'Рівень вітки — не вище рівня вихованця + 10' },
    ru: { trn_need_m: 'Сначала выбери мастерство этой ветки', trn_m_lvl: 'Мастерство открывается на 20 уровне ветки', trn_m_set: 'Мастерство уже выбрано — навсегда', no_cat: 'Не хватает Самоцветов', no_ess: 'Не хватает Эссенции', no_hold: 'Ожидающих вещей нет', trn_petlv: 'Уровень ветки — не выше уровня питомца + 10' },
    en: { trn_need_m: 'Pick this branch’s mastery first', trn_m_lvl: 'Mastery opens at branch level 20', trn_m_set: 'The mastery is already chosen — for good', no_cat: 'Not enough Gems', no_ess: 'Not enough Essence', no_hold: 'No items waiting', trn_petlv: 'A branch level can’t exceed the pet level + 10' },
  };
  const ERRX = {
    uk: { trn_soon: 'Дресирувальник прийде в понеділок 07.12 о 00:00 UTC', trn_br_soon: 'Вітки вмінь ще не відкрито', exp_active: 'Активний вихованець б’ється з героєм — у похід іде інший', exp_guard: 'Цербер стереже скарби й у походи не ходить', exp_full: 'Усі місця походів зайняті', exp_busy: 'Цей вихованець зараз у поході', exp_wait: 'Вихованець ще не повернувся', bad_land: 'Невідома земля', bad_dur: 'Така тривалість недоступна', no_branch: 'У цього вихованця немає віток', trn_petlv: 'Потрібен вищий рівень вихованця', no_tmat: 'Не вистачає матеріалів', no_soul: 'Не вистачає Душ звіра', no_marks: 'Не вистачає Міток', pa_team3: 'Потрібна трійка вихованців різних видів', pa_dup: 'Види в трійці мають бути різні', pa_bad_pet: 'Цей вихованець не б’ється на Арені звірів', bad_opp: 'Суперника вже немає — онови список', bad_exp: 'Цього походу вже немає — онови вкладку', test_off: 'На тестовому сервері це вимкнено', test_only: 'Тестовий сервер — лише для команди', bad_k: 'Невідома тестова дія' },
    ru: { trn_soon: 'Дрессировщик придёт в понедельник 07.12 в 00:00 UTC', trn_br_soon: 'Ветки умений ещё не открыты', exp_active: 'Активный питомец сражается с героем — в поход идёт другой', exp_guard: 'Цербер сторожит сокровища и в походы не ходит', exp_full: 'Все места походов заняты', exp_busy: 'Этот питомец сейчас в походе', exp_wait: 'Питомец ещё не вернулся', bad_land: 'Неизвестная земля', bad_dur: 'Такая длительность недоступна', no_branch: 'У этого питомца нет веток', trn_petlv: 'Нужен более высокий уровень питомца', no_tmat: 'Не хватает материалов', no_soul: 'Не хватает Душ зверя', no_marks: 'Не хватает Меток', pa_team3: 'Нужна тройка питомцев разных видов', pa_dup: 'Виды в тройке должны быть разными', pa_bad_pet: 'Этот питомец не сражается на Арене зверей', bad_opp: 'Соперника уже нет — обнови список', bad_exp: 'Этого похода уже нет — обнови вкладку', test_off: 'На тестовом сервере это выключено', test_only: 'Тестовый сервер — только для команды', bad_k: 'Неизвестное тестовое действие' },
    en: { trn_soon: 'The Tamer arrives on Monday 07.12 at 00:00 UTC', trn_br_soon: 'Skill branches aren’t open yet', exp_active: 'The active pet fights beside the hero — send another one', exp_guard: 'Cerberus guards the treasure and doesn’t go on expeditions', exp_full: 'All expedition slots are taken', exp_busy: 'This pet is away on an expedition', exp_wait: 'The pet isn’t back yet', bad_land: 'Unknown land', bad_dur: 'That duration isn’t available', no_branch: 'This pet has no branches', trn_petlv: 'The pet needs a higher level', no_tmat: 'Not enough materials', no_soul: 'Not enough Beast Souls', no_marks: 'Not enough Marks', pa_team3: 'You need a trio of different species', pa_dup: 'Species in the trio must differ', pa_bad_pet: 'This pet doesn’t fight in the Beast Arena', bad_opp: 'That opponent is gone — refresh the list', bad_exp: 'That expedition is gone — reopen the tab', test_off: 'Disabled on the test server', test_only: 'The test server is for the team only', bad_k: 'Unknown test action' },
  };
  for (const l of ['uk', 'ru', 'en']) if (I18N[l]) { Object.assign(I18N[l].t, TX[l], TX4[l]); I18N[l].err = Object.assign(I18N[l].err || {}, ERRX[l], ERRX4[l]); } // TX4 — v4 поверх v3

  // game.js — замикання: помічники й стан дає сам (window.trnMod(H)), G і V — через H.G() / H.V()
  window.trnMod = function (H) {
  const { T, act, api, modal, toast, haptic, fmt, hms, esc, petImg, RIS, RIC, PETS_ORD, PET_GUARD, PETIC, dirty, flush, errT, tLeft, LOGT, LGF } = H;
  const TMI = { f: '🦷', s: '🛡', h: '🌱', sl: '💠' }, LANDI = { w: '🌲', s: '🪨', m: '🌼' }, BRI = ['🦷', '🛡', '🌱']; // значки матеріалів = значки віток (вітка йде за своїм матеріалом); без ⚔️ (бої) і 🌾 (Жнива)
  const ABK = { wolf: 'bite', golem: 'skin', raven: 'loot', owl: 'sight', ghost: 'dodge', phoenix: 'rebirth', cyc: 'stomp' };
  const R0 = () => { const V = H.V(); return (V && V.trn) || null; }, live = () => { const R = R0(); return !!(R && R.live); };
  const n1 = (x) => Math.round(x * 10) / 10;
  const eff = (sp, b, r) => T('tbk_' + b.k, { v: n1(b.v * r), a: T('ab_' + ABK[sp]) });
  const mki = () => RIS('tmk');
  window.trnOn = live;
  dirty.parena = 1;

  // ---------- вкладка «Дресирувальник» у Вихованцях ----------
  let trnSp = null, exT = 0;
  const exS = { sp: null, land: null, h: 4 };
  function resRow(R) {
    const m = R.tm || {};
    return `<div class="trn-res">${['f', 's', 'h', 'sl'].map((k) => `<span>${TMI[k]} <b>${fmt(m[k] || 0)}</b> ${T('tm_' + k)}</span>`).join('')}<span>${mki()} <b>${fmt(R.tmk || 0)}</b> ${T('tm_mk')}</span></div>`;
  }
  function exCard(R, P) {
    const E = R.exp, ex = R.ex || [], now = Date.now();
    let h = `<div class="card"><h4>🧭 ${T('ex_t')} · ${ex.length}/${E.slots}</h4>`;
    ex.forEach((x, i) => {
      const left = Math.max(0, x.end - now), mk = E.lands[x.land];
      h += `<div class="item trn-ex${left ? '' : ' done'}"><div class="ic"><img src="${petImg(x.sp, (P.list[x.sp] || {}).l)}" alt=""></div><div class="info"><div class="nm">${T('pet_' + x.sp)} → ${LANDI[x.land]} ${T('land_' + x.land)}</div><div class="sub">${T('ex_h', { h: x.h })} · ${TMI[mk]} ${T('tm_' + mk)}${E.soul[x.h] ? ' · 💠 ' + Math.round(E.soul[x.h] * 100) + '%' : ''}</div><div class="st">${left ? '⏳ ' + hms(left) : '✅ ' + T('ex_back')}</div></div><div class="acts">${left ? `<button class="btn trn-back" data-exc="${x.sp}">↩ ${T('ex_back_btn')}</button>` : `<button class="btn pri" data-exg="${x.sp}">${T('take')}</button>`}</div></div>`;
    });
    for (let i = ex.length; i < E.slots; i++) h += `<button class="trn-exfree" data-exnew="1"><span>+</span>${T('ex_free')}</button>`;
    if (R.exh) h += `<div class="row trn-hold"><span>📦 ${T('g_hold', { n: R.exh })}</span><button class="btn pri" data-exhold="1">${T('g_hold_btn')}</button></div>`;
    return h + `<p class="hint">${T('ex_hint')}</p></div>`;
  }
  function costLine(need) {
    return `<div class="trn-cost"><span class="trn-cl">${T('trn_cost')}:</span>${need.map(([ic, nm, n, have]) => `<span class="${have >= n ? 'ok' : 'no'}" title="${nm}">${ic} ${fmt(n)}<small>/${fmt(have)}</small></span>`).join('')}</div>`;
  }
  // ---------- v4: вітки (⚔️ Напад · 🛡 Захист · ⛏ Здобич), 40 рівнів, майстерність на 20-му назавжди ----------
  const BRI4 = ['⚔️', '🛡', '⛏'];
  const fx = (v) => (v < 1 ? Math.round(v * 1000) / 10 + '%' : '≈' + fmt(v >= 100 ? Math.round(v) : n1(v)));
  const GK = ['ch', 'leg', 'anc', 'eter', 'ess', 'scroll', 'mk', 'souls', 'ash', 'egg', 'mat', 'shards', 'cat', 'tmat', 'gold', 'jack', 'gem', 'key', 'sl'];
  const gList = (sp, o) => GK.filter((k) => o && o[k] > 0).map((k) => T(k === 'egg' ? (sp === 'phoenix' ? 'g_egg_f' : 'g_egg_c') : 'g_' + k, { x: fx(o[k]) })); // очікування за похід 12 год; < 1 — шанс
  const bEff = (b, L) => (b.k === 'loot' ? '' : eff4(b.k, b.v * Math.min(L, 20)));
  const eff4 = (k, v, sp) => T('tbk_' + k, { v: n1(v), a: T('ab_' + ABK[sp || trnSp]) });
  const mOf = (R, sp, bi) => { const m = ((R.m || {})[sp] || [-1, -1, -1])[bi]; return m >= 0 ? m : -1; };
  function costNeed(R, c, bi) {
    const G = H.G(), mk = R.cfg.matBy[bi], need = [[TMI[mk], T('tm_' + mk), c.mat, (R.tm || {})[mk] || 0], [mki(), T('tm_mk'), c.marks, R.tmk || 0]];
    if (c.soul) need.push(['💠', T('tm_sl'), c.soul, (R.tm || {}).sl || 0]);
    if (c.gold) need.push([RIS('gold'), '', c.gold, G.gold || 0]);
    if (c.shards) need.push([RIS('shards'), '', c.shards, G.shards || 0]);
    if (c.souls) need.push([RIS('souls'), T('tm_sp'), c.souls, R.souls || 0]);
    if (c.cat) need.push([RIS('cat'), '', c.cat, G.cat || 0]);
    if (c.ess) need.push([RIS('ess'), '', c.ess, G.ess || 0]);
    if (c.mtN) need.push([RIS('m' + ((c.mt | 0) + 1)), '', c.mtN, (G.mats || [])[c.mt | 0] || 0]);
    return need;
  }
  function mCard(R, sp, bi, L, pl) {
    const ms = R.mb[sp][bi], m = mOf(R, sp, bi), C = R.cfg;
    if (m >= 0) { const x = ms[m], M = Math.max(0, L - C.base); return `<div class="trn-m on"><b>★ ${T('trn_m_cur', { m: T('mm_' + x.id) })}</b><div class="sub">${x.k === 'loot' ? T('trn_gx_lvl') : (M ? `<b class="up">${eff4(x.k, x.v * M, sp)}</b> · ` : '') + T('trn_m_at') + ': ' + eff4(x.k, x.v * 20, sp)}</div></div>`; }
    const open = L >= C.base && pl >= C.mPetLv;
    let h = `<div class="trn-ms"><div class="trn-mh">★ ${T('trn_m_t')}${open ? '' : ` · <small>${T(L >= C.base ? 'trn_m_pet' : 'trn_m_lock')}</small>`}</div>`;
    ms.forEach((x, mi) => {
      const what = x.k === 'loot' ? gList(sp, ((R.gm || {})[sp] || [])[mi]).join(' · ') : eff4(x.k, x.v * 20, sp);
      h += `<div class="trn-mo"><div><b>${T('mm_' + x.id)}</b><small>${T('trn_m_at')}: ${what}</small></div>${open ? `<button class="btn" data-tms="${bi}:${mi}">${T('trn_m_pick')}</button>` : ''}</div>`;
    });
    return h + `<p class="hint">${T('trn_m_h')}</p></div>`;
  }
  function brCard(R, P) {
    if (!R.brLive) { const d = new Date(R.brFrom || 0), dd = String(d.getUTCDate()).padStart(2, '0') + '.' + String(d.getUTCMonth() + 1).padStart(2, '0'); return `<div class="card"><h4>🪢 ${T('trn_br_soon_t', { d: dd })}</h4><p class="hint">${T('trn_br_soon_h', { d: dd })}</p></div>`; }
    const sps = PETS_ORD.filter((sp) => P.list[sp] && R.br[sp]);
    if (!sps.length) return `<div class="card"><h4>🪢 ${T('trn_br_t')}</h4><p class="hint">${T(PET_GUARD.some((g) => P.list[g]) ? 'trn_nopet0' : 'trn_nopet')}</p></div>`;
    if (!trnSp || !sps.includes(trnSp)) trnSp = sps.includes(P.act) ? P.act : sps[0];
    const sp = trnSp, lv = (R.r || {})[sp] || [0, 0, 0], C = R.cfg, pl = (P.list[sp] || {}).l || 1;
    let h = `<div class="card"><h4>🪢 ${T('trn_br_t')}</h4><div class="trn-sps">${sps.map((s) => `<button class="trn-sp${s === sp ? ' on' : ''}" data-tsp="${s}"><img src="${petImg(s, P.list[s].l)}" alt=""><small>${T('pet_' + s)}</small><em>${((R.r || {})[s] || [0, 0, 0]).join(' · ')}</em></button>`).join('')}</div>`;
    R.br[sp].forEach((b, bi) => {
      const L = lv[bi] || 0, c = ((R.nx || {})[sp] || [])[bi], m = mOf(R, sp, bi);
      h += `<div class="trn-br"><div class="trn-brh"><b>${BRI4[bi]} ${T('trn_b' + bi)} · ${T('tb_' + b.id)}</b><span class="trn-rk">${T('trn_lvl', { r: L, n: C.max })}</span></div>`;
      h += `<div class="trn-bar"><i style="width:${Math.min(100, L / C.max * 100)}%"></i><s style="left:${C.base / C.max * 100}%"></s></div>`;
      if (b.k === 'loot') {
        const g = gList(sp, (R.gx || {})[sp]);
        h += `<div class="sub">${g.length ? `${T('trn_gx')}: <b class="up">${g.join(' · ')}</b>` : `<span class="trn-no">${T('trn_gx0')}</span>`}</div>`;
      } else {
        h += `<div class="sub">${T('trn_now')}: ${L ? `<b class="up">${bEff(b, L)}</b>` : `<span class="trn-no">${T('trn_none')}</span>`}${L < C.base ? ` · ${T('trn_next')}: <b>${bEff(b, L + 1)}</b>` : ''}</div>`;
      }
      if (L >= C.base - 5 || m >= 0) h += mCard(R, sp, bi, L, pl);
      if (!c) h += `<p class="hint">${T('max_reached')}</p>`;
      else {
        const need = costNeed(R, c, bi), lvOk = pl >= c.petLv, mOk = !c.mast || m >= 0, ok = lvOk && mOk && need.every((x) => x[3] >= x[2]);
        h += costLine(need) + (lvOk ? '' : `<p class="nr-lack">❗ ${T('trn_petlv', { n: c.petLv, p: T('pet_' + sp) })}</p>`) + (mOk ? '' : `<p class="nr-lack">★ ${T('trn_m_need')}</p>`) + `<div class="row"><button class="btn${ok ? ' pri' : ''}" data-tup="${bi}" ${ok && !H.busy() ? '' : 'disabled'}>${T('trn_up', { r: L + 1 })}</button></div>`;
      }
      h += `</div>`;
    });
    return h + `<p class="hint">${T('trn_br_hint')}</p><p class="hint">${T('trn_cost_res')}</p></div>`;
  }
  window.trnSec = function () {
    const G = H.G(); if (!live() || !G || !G.pet) return '';
    const R = R0(), P = G.pet;
    clearTimeout(exT);
    const nx = Math.min(...(R.ex || []).map((x) => x.end - Date.now()).filter((x) => x > 0), 6e4);
    if ((R.ex || []).length) exT = setTimeout(() => { dirty.pet = 1; flush(); }, Math.max(1e3, nx + 500));
    const tst = H.V().test ? `<div class="row trn-test">${[['trn', '+матеріали'], ['exp', 'походи — вдома'], ['pa', 'бої Арени знову']].map(([k, n]) => `<button class="btn" data-ttg="${k}">🧪 ${n}</button>`).join('')}</div>` : ''; // лише тестовий сервер
    return `<div class="card trn-hd"><h4>🪢 ${T('trn_t')}</h4><p class="hint">${T('trn_intro')}</p>${resRow(R)}${tst}</div>` + exCard(R, P) + brCard(R, P);
  };

  // вікно «Відправити в похід»: вихованець, земля, тривалість — усе видно одразу (червона лінія 1: гравець бачить, що дасть дія)
  function exFree(R, P) { const bz = new Set((R.ex || []).map((x) => x.sp)); return PETS_ORD.filter((sp) => P.list[sp] && !PET_GUARD.includes(sp) && sp !== P.act && !bz.has(sp)); }
  function gxH(R, sp, h) { // ⛏ Здобич у вікні походу: очікування для вибраної тривалості (з 12 год за GHM / GRM)
    const o = (R.gx || {})[sp], C = R.cfg || {}; if (!o || !Object.keys(o).length) return `<span class="trn-no">⛏ ${T('trn_gx0')}</span>`;
    const RARE = { leg: 1, anc: 1, eter: 1, ess: 1, scroll: 1, ash: 1, egg: 1, jack: 1, sl: 1 }, k = (C.ghm || {})[h] ?? 1, kr = (C.grm || {})[h] ?? 1, y = {};
    for (const x in o) y[x] = o[x] * (RARE[x] ? kr : k);
    const g = gList(sp, y); return g.length ? `<span>⛏ ${g.join(' · ')}</span>` : `<span class="trn-no">⛏ ${T('trn_gx0')}</span>`;
  }
  function exBody() {
    const R = R0(), P = H.G().pet, E = R.exp, pets = exFree(R, P), sp = exS.sp, home = E.home[sp];
    const y4 = ((R.exY || {})[sp] || {})[exS.land] || 0, n = Math.round(y4 * (E.base[exS.h] || E.base[4]) / E.base[4]), mk = E.lands[exS.land];
    const inPa = ((R.pa || {}).team || []).includes(sp);
    return `<h3>🧭 ${T('ex_t')}</h3><div class="exm-l">${T('ex_who')}</div><div class="exm-row">${pets.map((s) => `<button class="exm-opt${s === sp ? ' on' : ''}" data-exs="${s}"><img src="${petImg(s, P.list[s].l)}" alt=""><span>${T('pet_' + s)}</span><small>${T('lvl', { n: P.list[s].l })}</small></button>`).join('')}</div>` +
      `<div class="exm-l">${T('ex_where')}</div><div class="exm-row">${['w', 's', 'm'].map((l) => `<button class="exm-opt${l === exS.land ? ' on' : ''}" data-exl="${l}"><b>${LANDI[l]}</b><span>${T('land_' + l)}</span><small>${TMI[E.lands[l]]} ${T('tm_' + E.lands[l])}</small>${home === l ? `<em>${T('ex_home')}</em>` : ''}</button>`).join('')}</div>` +
      `<div class="exm-l">${T('ex_long')}</div><div class="exm-row">${E.hours.map((hh) => `<button class="exm-opt${hh === exS.h ? ' on' : ''}" data-exh="${hh}"><b>${T('ex_h', { h: hh })}</b>${E.soul[hh] ? `<small>💠 ${Math.round(E.soul[hh] * 100)}%</small>` : `<small>—</small>`}</button>`).join('')}</div>` +
      `<div class="exm-sum"><b>${T('ex_sum', { n, m: TMI[mk] + ' ' + T('tm_' + mk) })}</b>${E.soul[exS.h] ? `<span>${T('ex_soul', { p: Math.round(E.soul[exS.h] * 100) })}</span>` : ''}<span>${T('ex_extra', { k: E.marks[exS.h], f: E.feed[exS.h] })}</span>${gxH(R, sp, exS.h)}${inPa ? `<span class="warn">${T('ex_pa_warn', { p: T('pet_' + sp) })}</span>` : ''}</div>`;
  }
  function exBind() {
    const b = document.getElementById('exBox'); if (!b) return;
    const re = () => { b.innerHTML = exBody(); exBind(); };
    b.querySelectorAll('[data-exs]').forEach((x) => x.onclick = () => { exS.sp = x.dataset.exs; haptic('light'); re(); });
    b.querySelectorAll('[data-exl]').forEach((x) => x.onclick = () => { exS.land = x.dataset.exl; haptic('light'); re(); });
    b.querySelectorAll('[data-exh]').forEach((x) => x.onclick = () => { exS.h = +x.dataset.exh; haptic('light'); re(); });
  }
  function exNew() {
    const R = R0(), P = H.G().pet, E = R.exp, pets = exFree(R, P);
    if (!pets.length) { const any = PETS_ORD.some((sp) => P.list[sp] && !PET_GUARD.includes(sp) && sp !== P.act); modal(`<div class="big">🧭</div><p>${T(any ? 'ex_nopets' : 'ex_nopets0')}</p>`, 'OK'); return; }
    if (!exS.sp || !pets.includes(exS.sp)) { exS.sp = pets[0]; exS.land = E.home[exS.sp] || 'w'; }
    if (!exS.land) exS.land = E.home[exS.sp] || 'w';
    if (!E.hours.includes(exS.h)) exS.h = E.hours[0];
    modal(`<div id="exBox">${exBody()}</div>`, T('ex_go'), () => {
      const sp = exS.sp, h = exS.h;
      act('expStart', { sp, land: exS.land, h }, () => { haptic('medium'); toast(T('ex_started', { p: T('pet_' + sp), h })); paD = null; dirty.pet = 1; });
    }, exBind, 'exnew');
  }
  const rarNm = (r) => { try { return ((I18N[typeof LANG !== 'undefined' ? LANG : 'uk'] || I18N.uk).rar || [])[r] || ''; } catch (e) { return ''; } }; // назви рідкостей — як у Сумці
  function glH(sp, g) { // що принесла ⛏ Здобич
    if (!g || !Object.keys(g).length) return '';
    const L = [], G = H.G();
    if (g.it) g.it.forEach((x) => L.push(`<span class="rar${x.r}">${x.r >= 6 ? '✨ ' : ''}${esc(rarNm(x.r))}${x.at === 'vault' ? ' · ' + T('g_vault') : x.at === 'hold' ? ' · 📦' : ''}</span>`));
    const n = (k, ic) => { if (g[k]) L.push(`${ic} +${fmt(g[k])}`); };
    if (g.ch) L.push(`🧰 +${g.ch}`); n('ess', RIS('ess')); if (g.scroll) L.push(`📜 +${g.scroll}`); n('mk', mki()); n('souls', RIS('souls')); n('ash', RIS('ash'));
    if (g.egg) L.push(g.egg === 'f' ? '🔥🥚 ' + T('mm_egg') : '🥚 +1'); if (g.mat) L.push(`${RIS('m' + (g.mat[0] + 1))} +${fmt(g.mat[1])}`); n('shards', RIS('shards')); n('cat', RIS('cat'));
    if (g.tmat) L.push(`${TMI[g.tmat[0]]} +${g.tmat[1]}`); if (g.gold) L.push(`${g.jack ? T('g_jackpot') + ' ' : ''}${RIS('gold')} +${fmt(g.gold)}`); if (g.gem) L.push(`💎 +${g.gem[1]}`); if (g.key) L.push(`🗝️ +${g.key[1]}`); if (g.sl) L.push('💠 +1');
    void G; return `<div class="trn-gl"><b>⛏ ${T('g_got')}</b><div>${L.join(' · ')}</div></div>`;
  }
  window.trnBind = function (E) {
    if (!live()) return;
    E.querySelectorAll('[data-exnew]').forEach((b) => b.onclick = () => { haptic('light'); exNew(); });
    E.querySelectorAll('[data-ttg]').forEach((b) => b.onclick = () => act('testGive', { k: b.dataset.ttg }, () => { toast('🧪 ✓'); paD = null; dirty.pet = 1; }));
    E.querySelectorAll('[data-exg]').forEach((b) => b.onclick = () => act('expClaim', { sp: b.dataset.exg }, (r) => {
      const o = r.out || {}; haptic('heavy');
      modal(`<div class="big">${LANDI[o.land] || '🧭'}</div><h3>${T('ex_got', { p: T('pet_' + o.sp), n: o.n, m: TMI[o.mat] + ' ' + T('tm_' + o.mat) })}</h3>${o.soul ? `<p class="trn-soul">${T('ex_got_soul')}</p>` : ''}${glH(o.sp, o.gl)}${H.G().maxStage >= ((R0().pa || {}).stage || 10) && ((R0().pa || {}).team || []).length < 3 && ((R0().pa || {}).w || (R0().pa || {}).l) ? `<p class="hint">🐾 ${T('ex_pa_back')}</p>` : ''}<p class="hint">${T('tm_mk')} ${mki()} +${o.marks}${o.feedN ? ' · +' + o.feedN + ' ' + RIC('m' + ((o.feedT | 0) + 1)) : ''}</p>`, 'OK', null, null, 'exgot');
      dirty.pet = 1;
    }));
    E.querySelectorAll('[data-exc]').forEach((b) => b.onclick = () => {
      const sp = b.dataset.exc;
      modal(`<div class="big">🧭</div><h3>${T('ex_cancel_q', { p: T('pet_' + sp) })}</h3><p class="hint">${T('ex_cancel_h')}</p>`, T('ex_cancel_btn'), () => act('expCancel', { sp }, () => { haptic('light'); dirty.pet = 1; }), null, 'excancel');
    });
    E.querySelectorAll('[data-tsp]').forEach((b) => b.onclick = () => { trnSp = b.dataset.tsp; haptic('light'); dirty.pet = 1; flush(); });
    E.querySelectorAll('[data-exhold]').forEach((b) => b.onclick = () => act('expHold', {}, (r) => { haptic('medium'); toast(T('vault_took', { n: (r.out || {}).n || 0 })); dirty.pet = 1; }));
    E.querySelectorAll('[data-tup]').forEach((b) => b.onclick = () => { const bi = +b.dataset.tup, sp = trnSp, R = R0(), br = R.br[sp][bi], L0 = ((R.r || {})[sp] || [0, 0, 0])[bi] || 0; act('trnUp', { sp, bi }, (r) => {
      haptic('heavy'); const L1 = (r.out || {}).lvl || L0 + 1, R1 = R0() || R, m = mOf(R1, sp, bi), mx = m >= 0 ? R1.mb[sp][bi][m] : null, C = R1.cfg;
      const was = br.k === 'loot' ? gList(sp, (R.gx || {})[sp]).join(' · ') : (bEff(br, L0) || T('trn_none')) + (mx && mx.k !== 'loot' && L0 > C.base ? ' · ' + eff4(mx.k, mx.v * (L0 - C.base), sp) : '');
      const is = br.k === 'loot' ? T('trn_gx_lvl') : bEff(br, L1) + (mx && mx.k !== 'loot' && L1 > C.base ? ' · ' + eff4(mx.k, mx.v * (L1 - C.base), sp) : '');
      modal(`<div class="trn-upfx"><img src="${petImg(sp, (H.G().pet.list[sp] || {}).l)}" alt=""><i></i></div><h3>${BRI4[bi]} ${T('tb_' + br.id)} · ${T('trn_lvl', { r: L1, n: C.max })}</h3><div class="trn-ba"><div><small>${T('trn_was')}</small><b>${was || T('trn_none')}</b></div><span>→</span><div><small>${T('trn_is')}</small><b class="up">${is}</b></div></div>${L1 === C.base ? `<p class="hint">★ ${T('trn_m_h')}</p>` : ''}`, 'OK', null, null, 'trnup'); paD = null; dirty.pet = 1; }); });
    E.querySelectorAll('[data-tms]').forEach((b) => b.onclick = () => { const [bi, mi] = b.dataset.tms.split(':').map(Number), sp = trnSp, x = R0().mb[sp][bi][mi];
      modal(`<div class="big">★</div><h3>${T('trn_m_q', { m: T('mm_' + x.id) })}</h3><p class="up">${T('trn_m_at')}: ${x.k === 'loot' ? gList(sp, ((R0().gm || {})[sp] || [])[mi]).join(' · ') : eff4(x.k, x.v * 20, sp)}</p><p class="hint">${T('trn_m_qh')}</p>`, T('trn_m_ok'), () => act('trnMast', { sp, bi, mi }, () => { haptic('heavy'); toast(T('trn_m_done', { m: T('mm_' + x.id) })); paD = null; dirty.pet = 1; }), null, 'trnm'); });
  };

  // ---------- Арена звірів (підвкладка Арени) ----------
  let paD = null, paLoading = false, paView = 'main', paTopD = null, paTopAt = 0;
  const paImg = (sp) => petImg(sp, 30); // у бою всі — як вихованці 30 рівня
  const mini = (p) => `<span class="pa-mini" title="${T('pet_' + p.sp)}"><img src="${paImg(p.sp)}" alt=""><small>${p.s}★${p.a ? ' 🪢' + p.a : ''}${p.rk ? ' ★' : ''}</small></span>`; // v4: a — сума рівнів ⚔️ + 🛡, rk — є майстерність
  function paLoad() { if (paLoading) return; paLoading = true; api('pa', {}).then((r) => { paD = r.out; }).catch((e) => { toast(errT(e)); paD = { err: 1 }; }).finally(() => { paLoading = false; dirty.parena = 1; flush(); }); }
  let paTopBusy = false;
  function paTopLoad() { if (paTopBusy) return; paTopBusy = true; api('paTop', {}).then((r) => { paTopD = r.out; paTopAt = Date.now(); }).catch((e) => { toast(errT(e)); paTopD = { rows: [], err: 1, pot: 0 }; paTopAt = Date.now(); }).finally(() => { paTopBusy = false; dirty.parena = 1; flush(); }); } // критик 04.12: помилка — показ з 🔄, а не нескінченні запити
  function weekLeft() { const n = new Date(Date.now()), d = (7 - n.getUTCDay()) % 7; let t = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + d, 19); if (t <= Date.now()) t += 7 * 864e5; return t - Date.now(); }
  window.paRender = function () {
    const el = document.getElementById('p-parena'); if (!el) return;
    const R = R0(); if (!R || !R.live) { el.innerHTML = `<div class="empty">${T('trn_soon')}</div>`; return; }
    const G = H.G(), A = R.pa || {}, P = G.pet || { list: {} };
    if (G.maxStage < (A.stage || 10)) { el.innerHTML = `<div class="empty">${T('pa_unlock', { n: A.stage || 10 })}</div>`; return; }
    if (paView === 'top') return paTopView(el, A);
    if (!paD) { el.innerHTML = `<div class="empty">${T('loading')}</div>`; paLoad(); return; }
    if (paD.err) { el.innerHTML = `<div class="empty">${T('pa_err')}</div><div class="row"><button class="btn" id="paRetry">🔄 ${T('refresh')}</button></div>`; document.getElementById('paRetry').onclick = () => { paD = null; paRender(); }; return; }
    const me = paD.me || A.snap, myP = paD.power || 0;
    let h = `<div class="card arenah"><div><b>🐾 ${paD.rating || 1000}</b><span>${T('pa_rating')}</span></div><div><b>⚔️ ${A.left}/${A.daily}</b><span>${T('pa_left')}</span></div><div><b>${mki()} ${fmt(R.tmk || 0)}</b><span>${T('tm_mk')}</span></div></div>`;
    h += `<div class="row" style="margin:0 0 8px;align-items:center"><span class="hint" style="flex:2;margin:0">${T('pa_wl', { w: A.w || 0, l: A.l || 0 })}</span><button class="btn" id="paTopB">🏆 ${T('pa_top')}</button></div>`;
    h += `<div class="card"><h4>${T('pa_team_t')}${me ? ` · <span class="sub">${T('pa_power', { n: fmt(myP) })}</span>` : ''}</h4>`;
    if (me) h += `<div class="pa-team">${me.map((p) => `<div class="pa-slot"><img src="${paImg(p.sp)}" alt=""><b>${T('pet_' + p.sp)}</b><small>${'★'.repeat(p.s)}</small><small class="g">${(() => { const l = (R.r || {})[p.sp] || [0, 0, 0]; return l[0] || l[1] ? '⚔️' + l[0] + ' · 🛡' + l[1] : '—'; })()}</small></div>`).join('')}</div>`;
    else h += `<p class="hint">${T('pa_team_none')}</p>`;
    if (!me && (A.w || A.l)) h += `<p class="hint">${T('pa_last')}</p>`;
    h += `<div class="row"><button class="btn${me ? '' : ' pri'}" id="paTeamB">${T('pa_team_edit')}</button></div></div>`;
    if (paD.quiet) h += `<p class="hint pa-quiet">⏸ ${T('pa_quiet')}</p>`;
    h += `<h4 class="pa-h">${T('pa_opps')}</h4>`;
    (paD.opps || []).forEach((o, i) => {
      const c = o.power > myP * 1.05 ? '#e0484e' : o.power < myP * 0.95 ? '#56c271' : '#f2c14e';
      h += `<div class="item pa-opp" style="border-left-color:${c}"><div class="info"><div class="nm">${esc(o.name)}</div><div class="sub">${T('lvl', { n: o.lvl })} · ${o.bot ? `<i class="pa-shadow">👤 ${T('pa_bot')}</i>` : '🐾 ' + o.rating} · <span style="color:${c}">${fmt(o.power)}</span></div><div class="pa-minis">${(o.team || []).map(mini).join('')}</div></div><div class="acts"><button class="btn pri" data-paf="${i}" ${A.left && me && !H.busy() ? '' : 'disabled'}>${T('pa_fight')}</button></div></div>`;
    });
    h += `<div class="row"><button class="btn" id="paRef">🔄 ${T('pa_refresh')}</button><button class="btn" id="paTk" ${me && G.ash >= A.ticket && !H.busy() ? '' : 'disabled'}>🎟️ ${T('pa_ticket')} ⚱️ ${A.ticket}</button></div><p class="hint">${me ? T('pa_ticket_h') : T('pa_need3')}</p>`;
    h += `<div class="card"><p class="hint" style="margin:0">${T('pa_intro')}</p><p class="hint">${T('pa_rules', { n: A.daily })}</p></div>`;
    el.innerHTML = h;
    const tb = document.getElementById('paTopB'); if (tb) tb.onclick = () => { haptic('light'); paView = 'top'; if (!paTopD || Date.now() - paTopAt > 3e4) paTopD = null; paRender(); };
    document.getElementById('paTeamB').onclick = () => paTeamPick();
    document.getElementById('paRef').onclick = () => act('paRefresh', {}, (r) => { paD = r.out; haptic('light'); });
    document.getElementById('paTk').onclick = () => act('paTicket', {}, (r) => { haptic('medium'); toast('🎟️ +1'); });
    el.querySelectorAll('[data-paf]').forEach((b) => b.onclick = () => act('paFight', { i: +b.dataset.paf, n: ((paD.opps || [])[+b.dataset.paf] || {}).name }, (r) => { haptic('medium'); paPlay(r.out); paD = null; }));
  };
  function paTopView(el, A) {
    if (!paTopD) { el.innerHTML = `<div class="row"><button class="btn" id="paBack">${T('pa_back')}</button></div><div class="empty">${T('loading')}</div>`; document.getElementById('paBack').onclick = () => { paView = 'main'; paRender(); }; paTopLoad(); return; }
    const d = paTopD, row = (r) => `<div class="rrow${r.me ? ' me' : ''}"><span class="pl">${r.place <= 3 ? ['🥇', '🥈', '🥉'][r.place - 1] : r.place}</span><span class="nm"><b>${esc(r.name)}</b>${r.me ? ` <small>(${T('pa_you')})</small>` : ''}<small class="sub">${T('lvl', { n: r.lvl })} · ${T('pa_fights_n', { n: r.f })}</small></span><span class="v">${Number(r.v) > 0 ? '+' : ''}${r.v}<small style="opacity:.6"> · ${r.r}</small>${r.usd ? `<small class="g"> · $${Number(r.usd).toFixed(2)}</small>` : ''}</span></div>`;
    let h = `<div class="row"><button class="btn" id="paBack">${T('pa_back')}</button><button class="btn" id="paTopR">🔄 ${T('refresh')}</button></div><div class="card"><h4>🏆 ${T('pa_top')}</h4><p class="hint">${d.pot > 0 ? T('pa_pot', { u: Number(d.pot).toFixed(2) }) : T('pa_pot0')}</p><p class="hint">${T('pa_top_h', { n: d.min || A.cashMin || 20 })}</p><p class="sub">⏳ ${tLeft(weekLeft())}</p></div>`;
    h += '<div class="rank pa-rank">' + (d.rows.length ? d.rows.map(row).join('') : `<div class="empty">${T(d.err ? 'pa_err' : 'pa_top_empty')}</div>`) + '</div>';
    if (d.me && !d.rows.some((r) => r.me)) h += '<div class="rank pa-rank" style="margin-top:8px">' + row(d.me) + '</div>';
    el.innerHTML = h;
    document.getElementById('paBack').onclick = () => { paView = 'main'; haptic('light'); paRender(); };
    document.getElementById('paTopR').onclick = () => { paTopD = null; paRender(); };
  }
  function paTeamPick() {
    const R = R0(), P = H.G().pet, bz = new Set((R.ex || []).map((x) => x.sp)), sps = PETS_ORD.filter((sp) => P.list[sp] && R.br[sp]);
    let sel = ((R.pa || {}).team || []).filter((sp) => sps.includes(sp) && !bz.has(sp));
    const body = () => `<h3>🐾 ${T('pa_team_pick')}</h3><div class="exm-row">${sps.map((sp) => { const b = bz.has(sp), on = sel.includes(sp); return `<button class="exm-opt${on ? ' on' : ''}" data-pts="${sp}" ${b ? 'disabled' : ''}><img src="${paImg(sp)}" alt=""><span>${T('pet_' + sp)}</span><small>${b ? '🧭 ' + T('pa_busy') : P.list[sp].s + '★'}</small>${on ? `<em>✓ ${sel.indexOf(sp) + 1}</em>` : ''}</button>`; }).join('')}</div><p class="hint">${sel.length}/3</p>`;
    const bind = () => { const b = document.getElementById('paPick'); if (!b) return; b.querySelectorAll('[data-pts]').forEach((x) => x.onclick = () => { const sp = x.dataset.pts; sel = sel.includes(sp) ? sel.filter((y) => y !== sp) : sel.length < 3 ? [...sel, sp] : sel; haptic('light'); b.innerHTML = body(); bind(); }); };
    modal(`<div id="paPick">${body()}</div>`, T('save'), () => { if (sel.length !== 3) { toast(T('pa_pick3')); return false; } act('paTeam', { team: sel }, () => { haptic('medium'); toast(T('pa_team_ok')); paD = null; }); }, bind, 'pateam');
  }

  // ---------- повтор бою Арени звірів ----------
  // події сервера: [t, сторона, число, тип]; тип 0 удар · 1 крит · 2 уміння (сторона — хто б'є) · 3 ухилення · 4 блок Шкіри · 5 відродження (сторона — хто ожив, число — здоров'я) · 6 вибув · 7 наступний (число — номер)
  function paPlay(o) {
    if (!o || !o.ev) return;
    const S = [o.me.map((p) => ({ ...p, cur: p.hp })), o.opp.team.map((p) => ({ ...p, cur: p.hp }))], ix = [0, 0];
    const old = document.getElementById('paFx'); if (old) old.remove();
    const fx = document.createElement('div'); fx.id = 'paFx'; fx.className = 'pafx';
    fx.innerHTML = `<div class="pafx-top"><b>🐾 ${T('pa_t')}</b><button class="btn" id="paSkip">${T('pa_skip')} ⏭</button></div><div class="pafx-ar"><div class="pafx-sd" data-sd="0"></div><div class="pafx-vs">${T('pa_vs')}</div><div class="pafx-sd" data-sd="1"></div></div><div class="pafx-res" id="paRes"></div>`;
    document.body.appendChild(fx);
    const names = [T('pa_you'), o.opp.name];
    const side = (s) => fx.querySelector(`[data-sd="${s}"]`);
    const drawSide = (s) => {
      const p = S[s][ix[s]], pct = Math.max(0, Math.min(100, p.cur / p.hp * 100));
      side(s).innerHTML = `<div class="pafx-nm">${esc(names[s])}</div><div class="pafx-tm">${S[s].map((q, i) => `<img class="${q.ko ? 'ko' : ''}${i === ix[s] ? ' cur' : ''}" src="${paImg(q.sp)}" alt="">`).join('')}</div><div class="pafx-pet${p.ko ? ' ko' : ''}"><img src="${paImg(p.sp)}" alt=""><div class="pafx-fl"></div></div><b class="pafx-pn">${T('pet_' + p.sp)} ${'★'.repeat(p.s)}</b><div class="pafx-hp"><i style="width:${pct}%"></i><span>${Math.max(0, Math.round(p.cur))}</span></div>`;
    };
    const float = (s, txt, cls) => { const f = side(s).querySelector('.pafx-fl'); if (!f) return; const n = document.createElement('span'); n.className = 'pafx-n ' + (cls || ''); n.textContent = txt; n.style.left = (30 + Math.random() * 40) + '%'; f.appendChild(n); setTimeout(() => n.remove(), 1100); };
    const shake = (s) => { const p = side(s).querySelector('.pafx-pet'); if (!p) return; p.classList.remove('hit'); void p.offsetWidth; p.classList.add('hit'); };
    drawSide(0); drawSide(1);
    const apply = (e) => {
      const [, sd, v, ty] = e, tg = 1 - sd;
      if (ty <= 2) { const p = S[tg][ix[tg]]; p.cur = Math.max(0, p.cur - v); drawSide(tg); shake(tg); float(tg, (ty === 2 ? (PETIC[S[sd][ix[sd]].sp] || '✨') + ' ' : '') + '−' + v + (ty === 1 ? '!' : ''), ty === 1 ? 'crit' : ty === 2 ? 'sp' : ''); }
      else if (ty === 3) float(tg, '💨 ' + T('pa_ev_dodge'), 'mis');
      else if (ty === 4) float(tg, '🪨 ' + T('pa_ev_block'), 'mis');
      else if (ty === 5) { const p = S[sd][ix[sd]]; p.cur = v; drawSide(sd); float(sd, '🔥 ' + T('pa_ev_reb'), 'sp'); }
      else if (ty === 6) { const p = S[sd][ix[sd]]; p.cur = 0; p.ko = 1; drawSide(sd); float(sd, '💀', 'ko'); }
      else if (ty === 7) { ix[sd] = v; drawSide(sd); }
    };
    const ev = o.ev, speed = Math.max(3, (o.t || 30) / 9); let k = 0, t0 = performance.now(), done = false, raf = 0;
    const finish = () => {
      if (done) return; done = true; cancelAnimationFrame(raf);
      while (k < ev.length) apply(ev[k++]);
      const rw = o.rw || {}, d = Number(o.delta) || 0;
      const res = document.getElementById('paRes');
      res.innerHTML = `<div class="pafx-rb ${o.win ? 'win' : 'lose'}"><h3>${o.win ? '🏆 ' + T('pa_win') : T('pa_lose')}</h3>${o.bot || o.quiet || o.pair ? `<p class="hint">${T(o.bot ? 'pa_bot_res' : o.pair ? 'pa_pair' : 'pa_quiet')}</p>` : o.rating != null ? `<p>${T('pa_delta', { d: (d > 0 ? '+' : '') + d, r: o.rating })}</p>` : ''}<p>${T('pa_rw', { mk: rw.mk || 0, mki: mki(), n: rw.n || 0, m: TMI[rw.mat] || '' })}</p><button class="btn pri" id="paOk">OK</button></div>`;
      res.classList.add('on'); haptic(o.win ? 'heavy' : 'light');
      document.getElementById('paOk').onclick = () => { fx.remove(); dirty.parena = 1; flush(); };
      const sk = document.getElementById('paSkip'); if (sk) sk.style.visibility = 'hidden';
    };
    const tick = () => { const st = (performance.now() - t0) / 1000 * speed; while (k < ev.length && ev[k][0] <= st) apply(ev[k++]); if (k >= ev.length) { setTimeout(finish, 700); return; } raf = requestAnimationFrame(tick); };
    document.getElementById('paSkip').onclick = finish;
    raf = requestAnimationFrame(tick);
  }

  // ---------- журнал ----------
  try {
    LOGT.exp = (a) => T('log_exp', { p: T('pet_' + a[0]), l: T('land_' + a[1]), h: a[2], n: a[3], m: TMI[{ w: 'f', s: 's', m: 'h' }[a[1]]] || '', s: a[4] ? T('log_exps') : '' });
    LOGT.trn = (a) => { const br = ((R0() || {}).br || {})[a[0]]; return T('log_trn', { p: T('pet_' + a[0]), b: br ? T('tb_' + br[a[1]].id) : '#' + (a[1] + 1), r: a[2] }); };
    LOGT.trnM = (a) => { const mb = ((R0() || {}).mb || {})[a[0]]; return T('log_trnm', { p: T('pet_' + a[0]), m: mb ? T('mm_' + mb[a[1]][a[2]].id) : '★' }); };
    LOGT.pa = (a) => T(a[0] ? 'log_pa_w' : 'log_pa_l', { n: esc(a[1] || '') });
    if (LGF.pet) for (const k of ['exp', 'trn', 'trnM']) if (!LGF.pet.includes(k)) LGF.pet.push(k);
    if (LGF.fight && !LGF.fight.includes('pa')) LGF.fight.push('pa');
  } catch (e) { }

  return { on: live };
  };

  // ---------- вигляд ----------
  const css = `
.ptabs{overflow-x:auto;scrollbar-width:none}.ptabs::-webkit-scrollbar{display:none}.ptabs button{flex:1 0 auto;padding:0 8px}.trn-no{color:var(--mut)}
.trn-res{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:13px;margin-top:6px}.trn-res b{color:var(--gold)}
.trn-ex .ic img{width:42px;height:42px;object-fit:contain}.trn-ex.done{border-left-color:var(--green)}
.trn-exfree{display:flex;align-items:center;gap:10px;width:100%;margin:6px 0;padding:10px;border:1px dashed #f2c14e66;border-radius:12px;background:#f2c14e0a;color:var(--gold);font:inherit;font-size:14px;text-align:left;cursor:pointer}
.trn-exfree span{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;border:1px solid #f2c14e88;font-size:18px}
.trn-sps{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:none}
.trn-sp{flex:0 0 auto;width:70px;background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:4px 2px;color:var(--text);display:flex;flex-direction:column;align-items:center;font:inherit;cursor:pointer}
.trn-sp.on{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold) inset}.trn-sp img{width:46px;height:46px;object-fit:contain}.trn-sp small{font-size:11px}.trn-sp em{font-style:normal;font-size:10px;color:var(--gold);letter-spacing:.5px}
.trn-br{border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin-top:8px;background:#ffffff05}.trn-br.on{border-color:#56c27199;background:#56c27108}
.trn-brh{display:flex;align-items:center;gap:8px}.trn-brh b{flex:1}.trn-rk{color:var(--gold);font-weight:700;font-size:13px}.trn-act{color:var(--green);font-size:12px}.trn-set{padding:4px 10px;font-size:12px}
.trn-pips{display:flex;gap:3px;margin:6px 0}.trn-pips i{flex:1;height:5px;border-radius:3px;background:#ffffff14}.trn-pips i.on{background:var(--gold)}
.trn-cost{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;font-size:13px;margin:6px 0 2px}.trn-cost .trn-cl{color:var(--mut);font-size:12px}.trn-cost .no{color:var(--red)}.trn-cost small{opacity:.6;font-size:11px}
.trn-test{flex-wrap:wrap;gap:6px}.trn-test .btn{flex:1 1 auto;font-size:12px;padding:6px 8px}
.trn-upfx{position:relative;width:120px;height:120px;margin:0 auto 6px;display:grid;place-items:center}.trn-upfx img{width:100%;height:100%;object-fit:contain;position:relative;z-index:1;animation:trnPop .6s var(--ease,ease) both}.trn-upfx i{position:absolute;inset:8%;border-radius:50%;background:radial-gradient(circle,#f2c14e66 0%,#f2c14e00 70%);animation:trnGlow 1.6s ease-in-out infinite}
@keyframes trnPop{0%{transform:scale(.6);opacity:0}70%{transform:scale(1.08);opacity:1}100%{transform:none}}@keyframes trnGlow{0%,100%{transform:scale(.9);opacity:.6}50%{transform:scale(1.15);opacity:1}}
.trn-ba{display:flex;align-items:center;gap:8px;margin:8px 0;text-align:center}.trn-ba div{flex:1;padding:8px;border-radius:10px;background:var(--panel2)}.trn-ba small{display:block;color:var(--mut);font-size:11px}.trn-ba span{color:var(--gold);font-size:18px}
.pa-shadow{font-style:normal;color:var(--mut)}.pa-quiet{color:#ffb15a}
.trn-back{font-size:12px;padding:6px 10px}
.trn-bar{position:relative;height:6px;border-radius:3px;background:#ffffff14;margin:6px 0;overflow:hidden}.trn-bar i{position:absolute;inset:0 auto 0 0;background:var(--gold)}.trn-bar s{position:absolute;top:0;bottom:0;width:2px;background:#fff8}
.trn-ms{margin-top:6px;padding:6px 8px;border-radius:10px;background:#8e44ad14;border:1px dashed #b07cd855}.trn-mh{font-size:12px;color:#d6b4ff;margin-bottom:4px}.trn-mh small{color:var(--mut)}
.trn-mo{display:flex;align-items:center;gap:8px;padding:5px 0;border-top:1px solid #ffffff10}.trn-mo>div{flex:1;min-width:0}.trn-mo b{display:block;font-size:13px}.trn-mo small{display:block;color:var(--mut);font-size:11px}.trn-mo .btn{padding:4px 10px;font-size:12px}
.trn-m{margin-top:6px;padding:6px 8px;border-radius:10px;background:#8e44ad1f;border:1px solid #b07cd877}.trn-m b{color:#d6b4ff}
.trn-gl{margin:8px 0;padding:8px 10px;border-radius:10px;background:#f2c14e10;font-size:13px}.trn-gl b{color:var(--gold)}.trn-hold{align-items:center;gap:8px;margin:6px 0}.trn-hold span{flex:1;font-size:13px}
.trn-soul{color:#8fd0ff;font-weight:700}
.exm-l{color:var(--mut);font-size:12px;margin-top:8px}.exm-row{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}
.exm-opt{flex:1 1 28%;min-width:78px;background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:6px 4px;color:var(--text);text-align:center;font:inherit;font-size:12px;display:flex;flex-direction:column;align-items:center;gap:1px;cursor:pointer;position:relative}
.exm-opt.on{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold) inset}.exm-opt:disabled{opacity:.45}.exm-opt img{width:42px;height:42px;object-fit:contain}.exm-opt b{font-size:15px}.exm-opt small{color:var(--mut);font-size:11px}.exm-opt em{font-style:normal;color:var(--green);font-size:11px}
.exm-sum{display:flex;flex-direction:column;gap:2px;margin-top:10px;padding:8px 10px;border-radius:10px;background:#f2c14e10;font-size:13px}.exm-sum b{color:var(--gold)}.exm-sum .warn{color:#ffb15a}
.pa-h{margin:10px 0 6px}.pa-team{display:flex;gap:6px}.pa-slot{flex:1;display:flex;flex-direction:column;align-items:center;text-align:center;background:var(--panel2);border:1px solid var(--line);border-radius:12px;padding:6px 2px;font-size:12px}
.pa-slot img{width:56px;height:56px;object-fit:contain}.pa-slot small{font-size:11px;color:var(--gold)}.pa-slot small.g{color:var(--green)}
.pa-minis{display:flex;gap:6px;margin-top:4px}.pa-mini{display:flex;align-items:center;gap:2px;font-size:10px;color:var(--gold)}.pa-mini img{width:26px;height:26px;object-fit:contain}
.pa-rank .rrow{display:flex;align-items:center;gap:8px;padding:7px 10px;border-bottom:1px solid var(--line);font-size:13px}.pa-rank .rrow.me{background:#f2c14e14}.pa-rank .pl{width:26px;text-align:center}.pa-rank .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pa-rank .nm small.sub{display:block;color:var(--mut);font-size:11px}.pa-rank .v{font-weight:700;white-space:nowrap}
.pafx{position:fixed;inset:0;z-index:19;background:linear-gradient(180deg,#0b090dcc 0%,#0b090d55 35%,#0b090dee 100%),url(assets/pets/squad_hall.webp) center/cover #0b090d;display:flex;flex-direction:column;padding:max(12px,env(safe-area-inset-top)) 10px 16px;color:var(--text)}
.pafx-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.pafx-ar{flex:1;display:flex;align-items:center;gap:4px}
.pafx-sd{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0}.pafx-vs{color:var(--gold);font-weight:800;font-size:13px;opacity:.8}
.pafx-nm{font-weight:700;font-size:13px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pafx-tm{display:flex;gap:4px}.pafx-tm img{width:28px;height:28px;object-fit:contain;opacity:.55;border-radius:8px}.pafx-tm img.cur{opacity:1;box-shadow:0 0 0 1px var(--gold)}.pafx-tm img.ko{filter:grayscale(1);opacity:.25}
.pafx-pet{position:relative;width:min(40vw,170px);aspect-ratio:1;display:grid;place-items:center}.pafx-pet img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 6px 14px #000a)}.pafx-pet.ko img{filter:grayscale(1) brightness(.5);transform:rotate(-8deg);transition:.3s}
.pafx-pet.hit{animation:pafxHit .28s}@keyframes pafxHit{0%,100%{transform:none}25%{transform:translateX(-6px)}60%{transform:translateX(5px)}}
.pafx-fl{position:absolute;inset:0;pointer-events:none}.pafx-n{position:absolute;top:30%;transform:translateX(-50%);font-weight:800;font-size:18px;color:#ff6b6b;text-shadow:0 2px 4px #000;animation:pafxUp 1.1s ease-out forwards;white-space:nowrap}
.pafx-n.crit{color:var(--gold);font-size:22px}.pafx-n.sp{color:#8fd0ff}.pafx-n.mis{color:#cfc7d8;font-size:14px}.pafx-n.ko{font-size:30px}
@keyframes pafxUp{0%{opacity:0;margin-top:10px}15%{opacity:1}100%{opacity:0;margin-top:-50px}}
.pafx-pn{font-size:13px}.pafx-hp{position:relative;width:88%;height:12px;border-radius:7px;background:#ffffff14;overflow:hidden}.pafx-hp i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#c0392b,#56c271);transition:width .2s}.pafx-hp span{position:relative;display:block;text-align:center;font-size:10px;line-height:12px;text-shadow:0 1px 2px #000}
.pafx-res{display:none}.pafx-res.on{display:block}.pafx-rb{margin-top:10px;padding:14px;border-radius:14px;background:var(--panel);border:1px solid var(--line);text-align:center}.pafx-rb.win{border-color:#f2c14e99}.pafx-rb h3{margin:0 0 6px}.pafx-rb.win h3{color:var(--gold)}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  if (!document.getElementById('p-parena')) { const a = document.getElementById('p-arena'), p = document.createElement('div'); p.className = 'pane'; p.id = 'p-parena'; if (a && a.parentNode) a.parentNode.insertBefore(p, a.nextSibling); }
})();
