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
      pa_top: 'Рейтинг тижня', pa_top_h: 'Місце — за приростом рейтингу за тиждень (пн 00:00 — нд 19:00 UTC): виграші й програші в нападі та програні захисти. У грошові призи — від {n} рейтингових боїв за тиждень і з приростом понад 0. Щопонеділка рейтинг Арени звірів починається з 1000.',
      pa_pot: 'Пул Арени звірів цього тижня: ${u} на топ-{n}', pa_pot0: 'Цього тижня Арена звірів — без грошових призів: рейтинг на честь і Мітки.', pa_back: '‹ Назад', pa_top_empty: 'Ще ніхто не бився цього тижня',
      pa_rules: 'Перемога: +2 Мітки й 3 матеріали, поразка: +1 Мітка й 1 матеріал. Безкоштовно — {n} боїв на день (новий день — 00:00 UTC), далі — квитки за Попіл. Поки ти офлайн, суперники б’ються з твоєю трійкою.',
      pa_fights_n: 'боїв: {n}', pa_you: 'ти', pa_ev_dodge: 'ухилився', pa_ev_block: 'блок', pa_ev_reb: 'відродився!', pa_vs: 'проти',
      log_exp: '🧭 {p} — з походу ({l}, {h} год): +{n} {m}{s}', log_exps: ' · 💠 Душа звіра', log_trn: '🪢 {p}: вітка «{b}» — ранг {r}', log_pa_w: '🐾 Арена звірів: перемога над {n}', log_pa_l: '🐾 Арена звірів: поразка від {n}',
      top_parena: '🐾 Арена звірів', trn_soon: 'Дресирувальник прийде в понеділок 07.12 о 00:00 UTC',
      trn_up_t: 'Нова сила вітки', trn_was: 'Було', trn_is: 'Стало', pa_bot: 'тінь — без рейтингу', pa_bot_res: 'Бій з тінню: рейтинг не змінюється — лише Мітки й матеріали.', pa_quiet: 'Нд 19:00 — пн 00:00 UTC: бої без рейтингу (тиждень закрито), Мітки й матеріали — як завжди.',
      ex_nopets0: 'У похід іде будь-який вихованець з яйця, крім активного. Цербер стереже скарби й не ходить. Вилупи ще одного вихованця — і він зможе піти.', trn_nopet0: 'Дресирувальник працює з вихованцями з яєць. Цербер — вартовий, віток у нього немає. Вилупи вихованця в Інкубаторі.', pa_need3: 'Спершу збери трійку', pa_pair: 'З цим суперником цього тижня вже 3 рейтингові бої — цей без рейтингу, лише Мітки й матеріали.', pa_last: 'Поки трійка неповна, суперники б’ються з твоєю останньою повною трійкою.', ex_pa_back: 'Трійка Арени звірів неповна — збери її знову.', pa_err: 'Не вдалося завантажити Арену звірів.', ex_back_btn: 'Повернути',
      race_pause_t: 'Гонку кланів поставлено на паузу', race_past: 'Нижче — підсумок останньої гонки (Скорпіон): хто в клані скільки набрав.', race_pause: 'Цього тижня гонки немає: Скорпіон закопався в пісок, Печера зачинена. Коли клани знову змагатимуться — скажемо в новинах.',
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
      pa_top: 'Рейтинг недели', pa_top_h: 'Место — по приросту рейтинга за неделю (пн 00:00 — вс 19:00 UTC): победы и поражения в нападении и проигранные защиты. В денежные призы — от {n} рейтинговых боёв за неделю и с приростом больше 0. Каждый понедельник рейтинг Арены зверей начинается с 1000.',
      pa_pot: 'Пул Арены зверей на этой неделе: ${u} на топ-{n}', pa_pot0: 'На этой неделе Арена зверей — без денежных призов: рейтинг на честь и Метки.', pa_back: '‹ Назад', pa_top_empty: 'На этой неделе ещё никто не сражался',
      pa_rules: 'Победа: +2 Метки и 3 материала, поражение: +1 Метка и 1 материал. Бесплатно — {n} боёв в день (новый день — 00:00 UTC), дальше — билеты за Пепел. Пока ты офлайн, соперники сражаются с твоей тройкой.',
      pa_fights_n: 'боёв: {n}', pa_you: 'ты', pa_ev_dodge: 'увернулся', pa_ev_block: 'блок', pa_ev_reb: 'возродился!', pa_vs: 'против',
      log_exp: '🧭 {p} — из похода ({l}, {h} ч): +{n} {m}{s}', log_exps: ' · 💠 Душа зверя', log_trn: '🪢 {p}: ветка «{b}» — ранг {r}', log_pa_w: '🐾 Арена зверей: победа над {n}', log_pa_l: '🐾 Арена зверей: поражение от {n}',
      top_parena: '🐾 Арена зверей', trn_soon: 'Дрессировщик придёт в понедельник 07.12 в 00:00 UTC',
      trn_up_t: 'Новая сила ветки', trn_was: 'Было', trn_is: 'Стало', pa_bot: 'тень — без рейтинга', pa_bot_res: 'Бой с тенью: рейтинг не меняется — только Метки и материалы.', pa_quiet: 'Вс 19:00 — пн 00:00 UTC: бои без рейтинга (неделя закрыта), Метки и материалы — как всегда.',
      ex_nopets0: 'В поход идёт любой питомец из яйца, кроме активного. Цербер сторожит сокровища и не ходит. Выведи ещё одного питомца — и он сможет пойти.', trn_nopet0: 'Дрессировщик работает с питомцами из яиц. Цербер — сторож, веток у него нет. Выведи питомца в Инкубаторе.', pa_need3: 'Сначала собери тройку', pa_pair: 'С этим соперником на этой неделе уже 3 рейтинговых боя — этот без рейтинга, только Метки и материалы.', pa_last: 'Пока тройка неполная, соперники сражаются с твоей последней полной тройкой.', ex_pa_back: 'Тройка Арены зверей неполная — собери её снова.', pa_err: 'Не удалось загрузить Арену зверей.', ex_back_btn: 'Вернуть',
      race_pause_t: 'Гонка кланов на паузе', race_past: 'Ниже — итоги последней гонки (Скорпион): кто в клане сколько набрал.', race_pause: 'На этой неделе гонки нет: Скорпион закопался в песок, Пещера закрыта. Когда кланы снова будут соревноваться — скажем в новостях.',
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
      pa_top: 'Weekly ranking', pa_top_h: 'Place is by rating gained this week (Mon 00:00 — Sun 19:00 UTC): attack wins and losses plus lost defenses. Cash prizes need {n}+ rated fights this week and a gain above 0. Every Monday the Beast Arena rating starts again at 1000.',
      pa_pot: 'Beast Arena pool this week: ${u} for the top {n}', pa_pot0: 'This week the Beast Arena has no cash prizes: rating for glory, plus Marks.', pa_back: '‹ Back', pa_top_empty: 'Nobody has fought this week yet',
      pa_rules: 'Win: +2 Marks and 3 materials, loss: +1 Mark and 1 material. {n} free fights a day (new day — 00:00 UTC), then tickets for Ash. While you’re offline, opponents fight your trio.',
      pa_fights_n: 'fights: {n}', pa_you: 'you', pa_ev_dodge: 'dodged', pa_ev_block: 'block', pa_ev_reb: 'reborn!', pa_vs: 'vs',
      log_exp: '🧭 {p} returned from an expedition ({l}, {h} h): +{n} {m}{s}', log_exps: ' · 💠 Beast Soul', log_trn: '🪢 {p}: branch “{b}” — rank {r}', log_pa_w: '🐾 Beast Arena: won against {n}', log_pa_l: '🐾 Beast Arena: lost to {n}',
      top_parena: '🐾 Beast Arena', trn_soon: 'The Tamer arrives on Monday 07.12 at 00:00 UTC',
      trn_up_t: 'Branch grows stronger', trn_was: 'Was', trn_is: 'Now', pa_bot: 'shadow — no rating', pa_bot_res: 'A fight with a shadow: your rating doesn’t change — Marks and materials only.', pa_quiet: 'Sun 19:00 — Mon 00:00 UTC: fights give no rating (the week is closed); Marks and materials as usual.',
      ex_nopets0: 'Any pet hatched from an egg can go except the active one. Cerberus guards the treasure and doesn’t go. Hatch another pet and it can go.', trn_nopet0: 'The Tamer works with pets hatched from eggs. Cerberus is a guardian with no branches. Hatch a pet in the Incubator.', pa_need3: 'Build your trio first', pa_pair: 'You’ve already had 3 rated fights with this opponent this week — this one gives no rating, only Marks and materials.', pa_last: 'While your trio is incomplete, opponents fight your last full trio.', ex_pa_back: 'Your Beast Arena trio is incomplete — rebuild it.', pa_err: 'Couldn’t load the Beast Arena.', ex_back_btn: 'Call back',
      race_pause_t: 'The clan race is paused', race_past: 'Below are the results of the last race (Scorpion): how many points each clan member scored.', race_pause: 'No race this week: the Scorpion has burrowed into the sand and the Cave is shut. We’ll announce in the news when clans compete again.',
    },
  };
  // ---------- 05.12: уміння вихованців v4 (Влад 04.12: 3 вітки — атакуюча, захисна, добувна; 40 рівнів; на 20-му — 1 з 3 майстерностей назавжди) ----------
  const TX4 = {
    uk: {
      trn_intro: 'Вихованці, що не б’ються, ходять у походи й приносять матеріали та свою здобич. За матеріали Дресирувальник учить вихованців: у кожного 3 вітки по 40 рівнів — довго й непросто.',
      trn_br_t: 'Вітки вмінь', trn_b0: 'Напад', trn_b1: 'Захист', trn_b2: 'Здобич',
      trn_lvl: 'рівень {r}/{n}', trn_up: 'Покращити до {r}', trn_upd: '{b}: рівень {r}!', trn_now: 'Зараз', trn_next: 'далі', trn_none: 'нічого',
      trn_m_t: 'Майстерність — вибір назавжди', trn_m_h: 'На 20 рівні вітки (з 20 рівня вихованця) обираєш одну з трьох — дві інші закриються назавжди. Рівні 21–40 качають обрану.',
      trn_m_lock: 'відкриється на 20 рівні вітки', trn_m_pet: 'потрібен 20 рівень вихованця', trn_m_at: 'на 40 рівні', trn_m_pick: 'Обрати', trn_m_q: 'Обрати «{m}» назавжди?', trn_m_qh: 'Дві інші майстерності цієї вітки закриються. Змінити вибір не можна.', trn_m_ok: 'Так, назавжди',
      trn_m_done: 'Майстерність: «{m}»', trn_m_need: 'Щоб качати далі 20 рівня — обери майстерність', trn_m_cur: 'Майстерність «{m}»',
      trn_gx: 'Похід на 12 год принесе ще', trn_gx0: 'Поки Здобич 0, вихованець приносить лише матеріали землі', trn_gx_lvl: 'Кожен рівень Здобичі — більше', trn_up_t: 'Нова сила вітки',
      tbk_bd: '+{v}% шкоди по босах', tbk_pa_atk: '+{v}% атаки в Арені звірів', tbk_pa_ally_def: 'Арена звірів: двоє інших у трійці +{v}% захисту', tbk_pa_ally_hp: 'Арена звірів: двоє інших у трійці +{v}% здоров’я', tbk_pa_ally_atk: 'Арена звірів: двоє інших у трійці +{v}% атаки',
      g_ch: 'епічні скрині {x}', g_leg: 'легендарна річ {x}', g_anc: 'прадавня річ {x}', g_eter: '✨ вічна річ {x}', g_ess: 'Есенція {x}', g_scroll: 'Сувій вічності {x}', g_mk: 'Мітки {x}', g_souls: 'Іскри {x}', g_ash: 'Попіл {x}', g_egg_f: 'Вогняне яйце {x}', g_egg_c: 'звичайне яйце {x}', g_mat: 'матеріали кузні {x}', g_shards: 'уламки {x}', g_cat: 'Самоцвіти {x}', g_tmat: 'матеріали Дресирувальника {x}', g_gold: 'золото {x}', g_jack: 'скарб ×20 золота {x}', g_gem: 'камені для гнізд {x}', g_key: 'ключі підземель {x}', g_sl: 'Душа звіра — шанс ще {x}',
      g_hold: 'Речі з походу чекають місця в сумці: {n}', g_hold_btn: 'Забрати в сумку', g_vault: 'у сховищі', g_jackpot: '💰 Скарб!',
      tb_fur: 'Густе хутро', tb_nose: 'Нюх', tb_vein: 'Кам’яна жила', tb_shiny: 'Блискуче', tb_lib: 'Нічна бібліотека', tb_chill: 'Холодний дотик', tb_wander: 'Блукання', tb_ember: 'Збирач Іскор', tb_trophy: 'Печерні трофеї',
      mm_bleed: 'Кровотеча', mm_trail: 'Гарячий слід', mm_grip: 'Хватка', mm_breath: 'Друге дихання', mm_howl: 'Виття', mm_leader: 'Вожак', mm_pack: 'Зграя', mm_ancient: 'Давній слід', mm_eternal: 'Вічний нюх',
      mm_rockfall: 'Обвал', mm_fist: 'Кам’яний кулак', mm_rift: 'Розлом', mm_monolith: 'Моноліт', mm_granite: 'Гранітна шкіра', mm_bulwark: 'Кам’яний заслін', mm_deep: 'Глибока шахта', mm_gemvein: 'Самоцвітна жила', mm_scales: 'Кам’яна луска',
      mm_eye: 'Око в око', mm_flock: 'Зграя круків', mm_peck: 'Виклювати очі', mm_detour: 'Обхідний шлях', mm_wings: 'Тінь крил', mm_sentry: 'Вартовий', mm_hoard: 'Скарбничка', mm_magpie: 'Сорочий скарб', mm_lucky: 'Монетка на щастя',
      mm_huntress: 'Мисливиця ночі', mm_silent: 'Безшумний політ', mm_owleye: 'Совине око', mm_fog: 'Туман', mm_branch: 'Тиха гілка', mm_advice: 'Мудра порада', mm_books: 'Книжниця', mm_scroll: 'Місячний сувій', mm_mentor: 'Наставниця',
      mm_curse: 'Прокляття', mm_cold: 'Холод', mm_possess: 'Вселитися', mm_bodiless: 'Безтілесний', mm_shade: 'Відплата тіні', mm_veil: 'Завіса', mm_graveyard: 'Цвинтар зброї', mm_shepherd: 'Пастир звірів', mm_night: 'Нічне блукання',
      mm_inferno: 'Пекло', mm_wave: 'Вогняна хвиля', mm_ashes: 'Попіл в очі', mm_life2: 'Друге життя', mm_flameshield: 'Полум’яний щит', mm_wing: 'Крило над трійкою', mm_bonfire: 'Велике багаття', mm_ash: 'Попіл відродження', mm_egg: 'Вогняне яйце',
      mm_concussion: 'Струс', mm_club: 'Дубина', mm_quake: 'Землетрус', mm_boulder: 'Валун', mm_thick: 'Товста шкіра', mm_shield: 'Заслін', mm_load: 'Важка ноша', mm_keys: 'Ключник Печери', mm_gems: 'Самоцвіти печери',
      pa_intro: 'Трійка твоїх вихованців проти трійки іншого гравця. Усі б’ються як вихованці 30 рівня: важать вид, зірки, спорядження вихованця й вітки ⚔️ Напад і 🛡 Захист. Загін і Цербер тут не діють.',
      log_trn: '🪢 {p}: «{b}» — рівень {r}', log_trnm: '🪢 {p}: майстерність «{m}»', trn_m_soon2: 'Майстерності відкриються {d} — тоді обереш і качатимеш далі 20', trn_12h: 'за похід 12 год', ctx_hero: 'Бій героя', ctx_pa: 'Арена звірів', ctx_none: 'не діє', ctx_both: 'в Арені звірів — так само',
      tbk2_atk: '+{v}% атаки', tbk2_hp: '+{v}% здоров’я', tbk2_def: '+{v}% захисту', tbk2_cd: '+{v}% сили криту', tbk2_ab: '+{v}% до вміння «{a}»', tbk2_bd: '+{v}% шкоди по босах', tbk2_pa_atk: '+{v}% атаки', tbk2_pa_ally_hp: 'двоє інших у трійці +{v}% здоров’я',
      trn_m_soon: 'відкриються {d}', trn_m_pre: 'Цифри попередні: до {d} Дресирувальник може дати кожній майстерності свою механіку. Обирати можна буде з {d}.', trn_m_egg: 'скоро', trn_m_res: 'Майстерність обрано', ex_rare: '{p} приніс з походу',
      g_ch2: '🧰 епічні скрині +{n}', g_got: 'Здобич',
      trn_br_hint: 'У бою героя діють ⚔️ Напад і 🛡 Захист активного вихованця, в Арені звірів — кожного з трійки. Основа діє однаково, майстерність — як підписано біля неї. 🧺 Здобич працює, коли вихованець у поході. Арена героїв і рейтинг Сили — без віток. Рівень вітки — не вище рівня вихованця + 10.',
      ex_hint: 'У похід іде будь-який вихованець, крім активного й Цербера. Поки він у поході, не дає бонусу Загону, а в Арені звірів тебе захищає остання повна трійка. Окрім матеріалів землі, кожен вид приносить свою здобич — за рівнем вітки 🧺 Здобич на старті походу. Прискорень немає.',
      pa_rules: 'Перемога: +2 Мітки й 3 матеріали, поразка: +1 Мітка й 1 матеріал; бої за квитки — лише Мітки. Безкоштовно — {n} боїв на день (новий день — 00:00 UTC), далі — квитки за Попіл. Поки ти офлайн, суперники б’ються з твоєю трійкою.',
      trn_cost_res: 'з 11 рівня — ще золото, уламки чи Іскри; з 21-го — Душі звіра й улюблений ресурс виду',
    },
    ru: {
      trn_intro: 'Питомцы, которые не сражаются, ходят в походы и приносят материалы и свою добычу. За материалы Дрессировщик учит питомцев: у каждого 3 ветки по 40 уровней — долго и непросто.',
      trn_br_t: 'Ветки умений', trn_b0: 'Нападение', trn_b1: 'Защита', trn_b2: 'Добыча',
      trn_lvl: 'уровень {r}/{n}', trn_up: 'Улучшить до {r}', trn_upd: '{b}: уровень {r}!', trn_now: 'Сейчас', trn_next: 'дальше', trn_none: 'ничего',
      trn_m_t: 'Мастерство — выбор навсегда', trn_m_h: 'На 20 уровне ветки (с 20 уровня питомца) выбираешь одно из трёх — два других закроются навсегда. Уровни 21–40 качают выбранное.',
      trn_m_lock: 'откроется на 20 уровне ветки', trn_m_pet: 'нужен 20 уровень питомца', trn_m_at: 'на 40 уровне', trn_m_pick: 'Выбрать', trn_m_q: 'Выбрать «{m}» навсегда?', trn_m_qh: 'Два других мастерства этой ветки закроются. Изменить выбор нельзя.', trn_m_ok: 'Да, навсегда',
      trn_m_done: 'Мастерство: «{m}»', trn_m_need: 'Чтобы качать дальше 20 уровня — выбери мастерство', trn_m_cur: 'Мастерство «{m}»',
      trn_gx: 'Поход на 12 ч принесёт ещё', trn_gx0: 'Пока Добыча 0, питомец приносит только материалы земли', trn_gx_lvl: 'Каждый уровень Добычи — больше', trn_up_t: 'Новая сила ветки',
      tbk_bd: '+{v}% урона по боссам', tbk_pa_atk: '+{v}% атаки на Арене зверей', tbk_pa_ally_def: 'Арена зверей: двое других в тройке +{v}% защиты', tbk_pa_ally_hp: 'Арена зверей: двое других в тройке +{v}% здоровья', tbk_pa_ally_atk: 'Арена зверей: двое других в тройке +{v}% атаки',
      g_ch: 'эпические сундуки {x}', g_leg: 'легендарная вещь {x}', g_anc: 'древняя вещь {x}', g_eter: '✨ вечная вещь {x}', g_ess: 'Эссенция {x}', g_scroll: 'Свиток вечности {x}', g_mk: 'Метки {x}', g_souls: 'Искры {x}', g_ash: 'Пепел {x}', g_egg_f: 'Огненное яйцо {x}', g_egg_c: 'обычное яйцо {x}', g_mat: 'материалы кузни {x}', g_shards: 'осколки {x}', g_cat: 'Самоцветы {x}', g_tmat: 'материалы Дрессировщика {x}', g_gold: 'золото {x}', g_jack: 'клад ×20 золота {x}', g_gem: 'камни для гнёзд {x}', g_key: 'ключи подземелий {x}', g_sl: 'Душа зверя — шанс ещё {x}',
      g_hold: 'Вещи из похода ждут места в сумке: {n}', g_hold_btn: 'Забрать в сумку', g_vault: 'в хранилище', g_jackpot: '💰 Клад!',
      tb_fur: 'Густой мех', tb_nose: 'Нюх', tb_vein: 'Каменная жила', tb_shiny: 'Блестящее', tb_lib: 'Ночная библиотека', tb_chill: 'Холодное касание', tb_wander: 'Скитания', tb_ember: 'Собиратель Искр', tb_trophy: 'Пещерные трофеи',
      mm_bleed: 'Кровотечение', mm_trail: 'Горячий след', mm_grip: 'Хватка', mm_breath: 'Второе дыхание', mm_howl: 'Вой', mm_leader: 'Вожак', mm_pack: 'Стая', mm_ancient: 'Древний след', mm_eternal: 'Вечный нюх',
      mm_rockfall: 'Обвал', mm_fist: 'Каменный кулак', mm_rift: 'Разлом', mm_monolith: 'Монолит', mm_granite: 'Гранитная кожа', mm_bulwark: 'Каменный заслон', mm_deep: 'Глубокая шахта', mm_gemvein: 'Самоцветная жила', mm_scales: 'Каменная чешуя',
      mm_eye: 'Глаз в глаз', mm_flock: 'Стая воронов', mm_peck: 'Выклевать глаза', mm_detour: 'Обходной путь', mm_wings: 'Тень крыльев', mm_sentry: 'Часовой', mm_hoard: 'Копилка', mm_magpie: 'Сорочий клад', mm_lucky: 'Монетка на удачу',
      mm_huntress: 'Охотница ночи', mm_silent: 'Бесшумный полёт', mm_owleye: 'Совиный глаз', mm_fog: 'Туман', mm_branch: 'Тихая ветка', mm_advice: 'Мудрый совет', mm_books: 'Книжница', mm_scroll: 'Лунный свиток', mm_mentor: 'Наставница',
      mm_curse: 'Проклятие', mm_cold: 'Холод', mm_possess: 'Вселение', mm_bodiless: 'Бестелесный', mm_shade: 'Расплата тени', mm_veil: 'Завеса', mm_graveyard: 'Кладбище оружия', mm_shepherd: 'Пастырь зверей', mm_night: 'Ночные скитания',
      mm_inferno: 'Пекло', mm_wave: 'Огненная волна', mm_ashes: 'Пепел в глаза', mm_life2: 'Вторая жизнь', mm_flameshield: 'Пламенный щит', mm_wing: 'Крыло над тройкой', mm_bonfire: 'Большой костёр', mm_ash: 'Пепел возрождения', mm_egg: 'Огненное яйцо',
      mm_concussion: 'Сотрясение', mm_club: 'Дубина', mm_quake: 'Землетрясение', mm_boulder: 'Валун', mm_thick: 'Толстая кожа', mm_shield: 'Заслон', mm_load: 'Тяжёлая ноша', mm_keys: 'Ключник Пещеры', mm_gems: 'Самоцветы пещеры',
      pa_intro: 'Тройка твоих питомцев против тройки другого игрока. Все сражаются как питомцы 30 уровня: важны вид, звёзды, снаряжение питомца и ветки ⚔️ Нападение и 🛡 Защита. Отряд и Цербер здесь не действуют.',
      log_trn: '🪢 {p}: «{b}» — уровень {r}', log_trnm: '🪢 {p}: мастерство «{m}»', trn_m_soon2: 'Мастерства откроются {d} — тогда выберешь и будешь качать дальше 20', trn_12h: 'за поход 12 ч', ctx_hero: 'Бой героя', ctx_pa: 'Арена зверей', ctx_none: 'не действует', ctx_both: 'на Арене зверей — так же',
      tbk2_atk: '+{v}% атаки', tbk2_hp: '+{v}% здоровья', tbk2_def: '+{v}% защиты', tbk2_cd: '+{v}% силы крита', tbk2_ab: '+{v}% к умению «{a}»', tbk2_bd: '+{v}% урона по боссам', tbk2_pa_atk: '+{v}% атаки', tbk2_pa_ally_hp: 'двое других в тройке +{v}% здоровья',
      trn_m_soon: 'откроются {d}', trn_m_pre: 'Цифры предварительные: до {d} Дрессировщик может дать каждому мастерству свою механику. Выбирать можно будет с {d}.', trn_m_egg: 'скоро', trn_m_res: 'Мастерство выбрано', ex_rare: '{p} принёс из похода',
      g_ch2: '🧰 эпические сундуки +{n}', g_got: 'Добыча',
      trn_br_hint: 'В бою героя действуют ⚔️ Нападение и 🛡 Защита активного питомца, на Арене зверей — каждого из тройки. Основа действует одинаково, мастерство — как подписано рядом с ним. 🧺 Добыча работает, когда питомец в походе. Арена героев и рейтинг Силы — без веток. Уровень ветки — не выше уровня питомца + 10.',
      ex_hint: 'В поход идёт любой питомец, кроме активного и Цербера. Пока он в походе, не даёт бонуса Отряду, а на Арене зверей тебя защищает последняя полная тройка. Кроме материалов земли, каждый вид приносит свою добычу — по уровню ветки 🧺 Добыча на старте похода. Ускорений нет.',
      pa_rules: 'Победа: +2 Метки и 3 материала, поражение: +1 Метка и 1 материал; бои за билеты — только Метки. Бесплатно — {n} боёв в день (новый день — 00:00 UTC), дальше — билеты за Пепел. Пока ты офлайн, соперники сражаются с твоей тройкой.',
      trn_cost_res: 'с 11 уровня — ещё золото, осколки или Искры; с 21-го — Души зверя и любимый ресурс вида',
    },
    en: {
      trn_intro: 'Pets that aren’t fighting go on expeditions and bring back materials and their own loot. With the materials the Tamer trains your pets: each has 3 branches of 40 levels — a long, hard road.',
      trn_br_t: 'Skill branches', trn_b0: 'Attack', trn_b1: 'Defense', trn_b2: 'Gathering',
      trn_lvl: 'level {r}/{n}', trn_up: 'Train to {r}', trn_upd: '{b}: level {r}!', trn_now: 'Now', trn_next: 'next', trn_none: 'nothing',
      trn_m_t: 'Mastery — a choice for good', trn_m_h: 'At branch level 20 (pet level 20+) you pick one of three — the other two close forever. Levels 21–40 train the chosen one.',
      trn_m_lock: 'opens at branch level 20', trn_m_pet: 'needs pet level 20', trn_m_at: 'at level 40', trn_m_pick: 'Choose', trn_m_q: 'Choose “{m}” for good?', trn_m_qh: 'The other two masteries of this branch will close. You can’t change it later.', trn_m_ok: 'Yes, for good',
      trn_m_done: 'Mastery: “{m}”', trn_m_need: 'Pick a mastery to train beyond level 20', trn_m_cur: 'Mastery “{m}”',
      trn_gx: 'A 12 h expedition also brings', trn_gx0: 'At Gathering 0 the pet brings only land materials', trn_gx_lvl: 'Each Gathering level brings more', trn_up_t: 'New branch power',
      tbk_bd: '+{v}% damage to bosses', tbk_pa_atk: '+{v}% attack in the Beast Arena', tbk_pa_ally_def: 'Beast Arena: the other two in the trio get +{v}% defense', tbk_pa_ally_hp: 'Beast Arena: the other two in the trio get +{v}% health', tbk_pa_ally_atk: 'Beast Arena: the other two in the trio get +{v}% attack',
      g_ch: 'epic chests {x}', g_leg: 'legendary item {x}', g_anc: 'ancient item {x}', g_eter: '✨ eternal item {x}', g_ess: 'Essence {x}', g_scroll: 'Scroll of Eternity {x}', g_mk: 'Marks {x}', g_souls: 'Embers {x}', g_ash: 'Ash {x}', g_egg_f: 'Fire Egg {x}', g_egg_c: 'common egg {x}', g_mat: 'forge materials {x}', g_shards: 'shards {x}', g_cat: 'Gems {x}', g_tmat: 'Tamer materials {x}', g_gold: 'gold {x}', g_jack: '×20 gold treasure {x}', g_gem: 'socket jewels {x}', g_key: 'dungeon keys {x}', g_sl: 'Beast Soul — extra chance {x}',
      g_hold: 'Expedition items waiting for bag space: {n}', g_hold_btn: 'Move to bag', g_vault: 'in the vault', g_jackpot: '💰 Treasure!',
      tb_fur: 'Thick Fur', tb_nose: 'Keen Nose', tb_vein: 'Stone Vein', tb_shiny: 'Shiny Things', tb_lib: 'Night Library', tb_chill: 'Cold Touch', tb_wander: 'Wandering', tb_ember: 'Ember Gatherer', tb_trophy: 'Cave Trophies',
      mm_bleed: 'Bleed', mm_trail: 'Hot Trail', mm_grip: 'Death Grip', mm_breath: 'Second Wind', mm_howl: 'Howl', mm_leader: 'Pack Leader', mm_pack: 'The Pack', mm_ancient: 'Ancient Trail', mm_eternal: 'Eternal Scent',
      mm_rockfall: 'Rockfall', mm_fist: 'Stone Fist', mm_rift: 'Rift', mm_monolith: 'Monolith', mm_granite: 'Granite Skin', mm_bulwark: 'Stone Bulwark', mm_deep: 'Deep Mine', mm_gemvein: 'Gem Vein', mm_scales: 'Stone Scales',
      mm_eye: 'Eye to Eye', mm_flock: 'Raven Flock', mm_peck: 'Eye Peck', mm_detour: 'Detour', mm_wings: 'Wing Shadow', mm_sentry: 'Sentry', mm_hoard: 'Hoard', mm_magpie: 'Magpie Stash', mm_lucky: 'Lucky Coin',
      mm_huntress: 'Night Huntress', mm_silent: 'Silent Flight', mm_owleye: 'Owl Eye', mm_fog: 'Fog', mm_branch: 'Quiet Branch', mm_advice: 'Wise Counsel', mm_books: 'Bookworm', mm_scroll: 'Moon Scroll', mm_mentor: 'Mentor',
      mm_curse: 'Curse', mm_cold: 'Chill', mm_possess: 'Possession', mm_bodiless: 'Bodiless', mm_shade: 'Shade’s Revenge', mm_veil: 'Veil', mm_graveyard: 'Weapon Graveyard', mm_shepherd: 'Beast Shepherd', mm_night: 'Night Wandering',
      mm_inferno: 'Inferno', mm_wave: 'Fire Wave', mm_ashes: 'Ash in the Eyes', mm_life2: 'Second Life', mm_flameshield: 'Flame Shield', mm_wing: 'Sheltering Wing', mm_bonfire: 'Great Bonfire', mm_ash: 'Ash of Rebirth', mm_egg: 'Fire Egg',
      mm_concussion: 'Concussion', mm_club: 'Club', mm_quake: 'Quake', mm_boulder: 'Boulder', mm_thick: 'Thick Hide', mm_shield: 'Bulwark', mm_load: 'Heavy Load', mm_keys: 'Cave Keykeeper', mm_gems: 'Cave Gems',
      pa_intro: 'Your trio of pets against another player’s trio. Everyone fights as a level 30 pet: species, stars, pet gear and the ⚔️ Attack and 🛡 Defense branches matter. The Squad and Cerberus don’t work here.',
      log_trn: '🪢 {p}: “{b}” — level {r}', log_trnm: '🪢 {p}: mastery “{m}”', trn_m_soon2: 'Masteries open on {d} — then you pick one and train beyond 20', trn_12h: 'per 12 h expedition', ctx_hero: 'Hero fights', ctx_pa: 'Beast Arena', ctx_none: 'no effect', ctx_both: 'same in the Beast Arena',
      tbk2_atk: '+{v}% attack', tbk2_hp: '+{v}% health', tbk2_def: '+{v}% defense', tbk2_cd: '+{v}% crit damage', tbk2_ab: '+{v}% {a}', tbk2_bd: '+{v}% damage to bosses', tbk2_pa_atk: '+{v}% attack', tbk2_pa_ally_hp: 'the other two in the trio get +{v}% health',
      trn_m_soon: 'open on {d}', trn_m_pre: 'Numbers are preliminary: by {d} the Tamer may give each mastery its own mechanic. You can choose from {d}.', trn_m_egg: 'soon', trn_m_res: 'Mastery chosen', ex_rare: '{p} brought back',
      g_ch2: '🧰 epic chests +{n}', g_got: 'Loot',
      trn_br_hint: 'In hero fights ⚔️ Attack and 🛡 Defense of the active pet work; in the Beast Arena — of each pet in the trio. The base works the same everywhere; a mastery works as labelled next to it. 🧺 Gathering works while the pet is on an expedition. The hero Arena and Power ranking ignore branches. A branch level can’t exceed the pet level + 10.',
      ex_hint: 'Any pet can go except the active one and Cerberus. While away it gives no Squad bonus, and in the Beast Arena your last full trio defends you. Besides land materials, every species brings its own loot — by its 🧺 Gathering level when the expedition starts. No speed-ups.',
      pa_rules: 'Win: +2 Marks and 3 materials, loss: +1 Mark and 1 material; ticket fights give Marks only. {n} free fights a day (new day — 00:00 UTC), then tickets for Ash. While you’re offline, opponents fight your trio.',
      trn_cost_res: 'from level 11 — also gold, shards or Embers; from 21 — Beast Souls and the species’ favourite resource',
    },
  };
  const ERRX4 = {
    uk: { trn_m_egg: 'Майстерності Здобичі Фенікса відкриються, коли Дресирувальник розбереться з Вогняним яйцем', trn_m_soon: 'Цю майстерність ще не можна обрати — майстерності відкриються 21.12', trn_need_m: 'Спершу обери майстерність цієї вітки', trn_m_lvl: 'Майстерність відкривається на 20 рівні вітки', trn_m_set: 'Майстерність уже обрано — назавжди', no_cat: 'Не вистачає Самоцвітів', no_ess: 'Не вистачає Есенції', no_hold: 'Речей, що чекають, немає', trn_petlv: 'Рівень вітки — не вище рівня вихованця + 10' },
    ru: { trn_m_egg: 'Мастерства Добычи Феникса откроются, когда Дрессировщик разберётся с Огненным яйцом', trn_m_soon: 'Это мастерство пока нельзя выбрать — мастерства откроются 21.12', trn_need_m: 'Сначала выбери мастерство этой ветки', trn_m_lvl: 'Мастерство открывается на 20 уровне ветки', trn_m_set: 'Мастерство уже выбрано — навсегда', no_cat: 'Не хватает Самоцветов', no_ess: 'Не хватает Эссенции', no_hold: 'Ожидающих вещей нет', trn_petlv: 'Уровень ветки — не выше уровня питомца + 10' },
    en: { trn_m_egg: 'Phoenix Gathering masteries open once the Tamer sorts out the Fire Egg', trn_m_soon: 'This mastery can’t be chosen yet — masteries open on 21.12', trn_need_m: 'Pick this branch’s mastery first', trn_m_lvl: 'Mastery opens at branch level 20', trn_m_set: 'The mastery is already chosen — for good', no_cat: 'Not enough Gems', no_ess: 'Not enough Essence', no_hold: 'No items waiting', trn_petlv: 'A branch level can’t exceed the pet level + 10' },
  };
  const ERRX = {
    uk: { trn_soon: 'Дресирувальник прийде в понеділок 07.12 о 00:00 UTC', trn_br_soon: 'Вітки вмінь ще не відкрито', exp_active: 'Активний вихованець б’ється з героєм — у похід іде інший', exp_guard: 'Цербер стереже скарби й у походи не ходить', exp_full: 'Усі місця походів зайняті', exp_busy: 'Цей вихованець зараз у поході', exp_wait: 'Вихованець ще не повернувся', bad_land: 'Невідома земля', bad_dur: 'Така тривалість недоступна', no_branch: 'У цього вихованця немає віток', trn_petlv: 'Потрібен вищий рівень вихованця', no_tmat: 'Не вистачає матеріалів', no_soul: 'Не вистачає Душ звіра', no_marks: 'Не вистачає Міток', pa_team3: 'Потрібна трійка вихованців різних видів', pa_dup: 'Види в трійці мають бути різні', pa_bad_pet: 'Цей вихованець не б’ється на Арені звірів', bad_opp: 'Суперника вже немає — онови список', bad_exp: 'Цього походу вже немає — онови вкладку', test_off: 'На тестовому сервері це вимкнено', test_only: 'Тестовий сервер — лише для команди', bad_k: 'Невідома тестова дія' },
    ru: { trn_soon: 'Дрессировщик придёт в понедельник 07.12 в 00:00 UTC', trn_br_soon: 'Ветки умений ещё не открыты', exp_active: 'Активный питомец сражается с героем — в поход идёт другой', exp_guard: 'Цербер сторожит сокровища и в походы не ходит', exp_full: 'Все места походов заняты', exp_busy: 'Этот питомец сейчас в походе', exp_wait: 'Питомец ещё не вернулся', bad_land: 'Неизвестная земля', bad_dur: 'Такая длительность недоступна', no_branch: 'У этого питомца нет веток', trn_petlv: 'Нужен более высокий уровень питомца', no_tmat: 'Не хватает материалов', no_soul: 'Не хватает Душ зверя', no_marks: 'Не хватает Меток', pa_team3: 'Нужна тройка питомцев разных видов', pa_dup: 'Виды в тройке должны быть разными', pa_bad_pet: 'Этот питомец не сражается на Арене зверей', bad_opp: 'Соперника уже нет — обнови список', bad_exp: 'Этого похода уже нет — обнови вкладку', test_off: 'На тестовом сервере это выключено', test_only: 'Тестовый сервер — только для команды', bad_k: 'Неизвестное тестовое действие' },
    en: { trn_soon: 'The Tamer arrives on Monday 07.12 at 00:00 UTC', trn_br_soon: 'Skill branches aren’t open yet', exp_active: 'The active pet fights beside the hero — send another one', exp_guard: 'Cerberus guards the treasure and doesn’t go on expeditions', exp_full: 'All expedition slots are taken', exp_busy: 'This pet is away on an expedition', exp_wait: 'The pet isn’t back yet', bad_land: 'Unknown land', bad_dur: 'That duration isn’t available', no_branch: 'This pet has no branches', trn_petlv: 'The pet needs a higher level', no_tmat: 'Not enough materials', no_soul: 'Not enough Beast Souls', no_marks: 'Not enough Marks', pa_team3: 'You need a trio of different species', pa_dup: 'Species in the trio must differ', pa_bad_pet: 'This pet doesn’t fight in the Beast Arena', bad_opp: 'That opponent is gone — refresh the list', bad_exp: 'That expedition is gone — reopen the tab', test_off: 'Disabled on the test server', test_only: 'The test server is for the team only', bad_k: 'Unknown test action' },
  };
  // v5 (Влад 05.12): три локації походів (4 / 8 / 12 год), прискорення, Вогняне яйце, бій Арени «як у Героях», гроші Арени від 10 учасників
  const TX5 = {
    uk: {
      loc_4: 'Тихе узлісся', loc_8: 'Туманні болота', loc_12: 'Руїни Давніх',
      locd_4: 'Близько й спокійно: матеріали, Мітки й корм. Рідкісного тут не буває.',
      locd_8: 'Далі й небезпечніше: більше матеріалів, шанс Душі звіра, рідкісне — з половинним шансом.',
      locd_12: 'Найдовший похід: найбільше матеріалів, найвищий шанс Душі звіра й повний шанс рідкісного.',
      ex_where: 'Куди', ex_what: 'Що шукати', ex_home: '+25% улюблене', ex_find: 'Що можна знайти · {p}', ex_tap: 'Торкнись локації — побачиш, що там можна знайти',
      ex_rare0: 'Рідкісного тут не буває', ex_rare5: 'Рідкісне — з половинним шансом', ex_rare1: 'Рідкісне — з повним шансом',
      ex_mat: '{m} ≈ {n}', ex_marks2: 'Мітки +{k}', ex_feed2: 'корм для вихованців ×{f}', ex_gx5: 'Здобич {p} (вітка 🧺)',
      ex_hint: 'У похід іде будь-який вихованець, крім активного й Цербера. Поки він у поході, не дає бонусу Загону, а в Арені звірів тебе захищає остання повна трійка. Здобич рахується на старті походу. Прискорити можна рекламою (−1 год) або Попелом.',
      ex_speed_q: '{p}: прискорити похід?', ex_speed_h: 'Похід закінчиться зараз, здобич — уся. Ціна — {k} Попелу за кожну годину, що лишилась: це дорого, вигідніше дочекатися.', ex_speed_ok: 'Прискорити за {c}',
      ex_ad_b: '−1 год', ex_ad_gap: 'Наступне скорочення походу за рекламу — пізніше (раз на годину)', ex_ad_lim2: 'На сьогодні скорочення походів за рекламу скінчились', ex_ad_hn: '«Без реклами»: кнопка одразу скорочує похід на 1 год, без відео — до {m} разів на день, не частіше раз на годину.', ex_ad_h: 'Реклама скорочує похід на 1 год: до {m} переглядів на день, не частіше раз на годину.', ex_ad_wait: 'наступна через {t}', ex_ad_lim: 'на сьогодні все',
      egg_f: 'Вогняне яйце', egg_f_h: '🔥 З Вогняного яйця вилуплюється Цербер або Циклопеня (24 год).', g_egg_f: 'Вогняне яйце (Цербер або Циклопеня) {x}',
      pa_go: 'Бій!', pa_sk_wolf: 'Укус!', pa_sk_cyc: 'Тупіт!', pa_sk_raven: 'Подвійний удар!', pa_sk_owl: 'Прозріння!', pa_sk_ghost: 'Ухилення!', pa_sk_phoenix: 'Відродження!', pa_sk_golem: 'Кам’яна шкіра!', ex_sp_lim: 'Прискорень за Попіл на сьогодні лишилось: {l} з {m} (нові — о 00:00 UTC)', ex_sp_left: 'лишилось {l}/{m}', ex_sp_none: 'на сьогодні все',
      pa_queue: 'Черга ходів', pa_turn: 'хід', pa_cash_need: 'Гроші діляться, коли в грошових місцях щонайменше {n} гравців (зараз {k}). Інакше частка Арени звірів лишається в пулі на наступний тиждень.',
      pa_rules: 'Перемога: +2 Мітки й 3 матеріали, поразка: +1 Мітка й 1 матеріал; бої за квитки — лише Мітки. Безкоштовно — {n} боїв на день (новий день — 00:00 UTC), далі — квитки за Попіл. Поки ти офлайн, суперники б’ються з твоєю трійкою.',
      pa_intro: 'Трійка твоїх вихованців проти трійки іншого гравця. Усі шість б’ються разом, як у Героях: кожен ходить у свою чергу за швидкістю й б’є випадкового суперника. Усі — як вихованці 30 рівня; зірки й спорядження дають разом лише до +3%, вирішують вітки ⚔️ і 🛡 Дресирувальника й вибір трійки. Загін і Цербер тут не діють.',
      ctx_bd: '+{v}% атаки', log_adexp: '📺 {p}: похід −{m} хв',
      trn_m_pre: 'Цифри попередні: до {d} Дресирувальник може їх підправити. Обирати можна буде з {d}.', pet_race_only: 'З Вогняного яйця (похід Фенікса) · не продається', pet_race_get: 'з Вогняного яйця — похід Фенікса', dd_tm_h: '🦷 Перші {n} заходів дня дають ще трохи матеріалів віток Дресирувальника.',
      pa_rules: 'Перемога: +2 Мітки й 3 матеріали, поразка: +1 Мітка й 1 матеріал; бої за квитки дають лише Мітки, але йдуть у рейтинг, як і безкоштовні. Безкоштовно — {n} боїв на день (новий день — 00:00 UTC), далі — квитки за Попіл. Поки ти офлайн, суперники б’ються з твоєю трійкою.', ex_price: 'Ціна змінилась — відкрий вікно ще раз',
    },
    ru: {
      loc_4: 'Тихая опушка', loc_8: 'Туманные болота', loc_12: 'Руины Древних',
      locd_4: 'Близко и спокойно: материалы, Метки и корм. Редкого здесь не бывает.',
      locd_8: 'Дальше и опаснее: больше материалов, шанс Души зверя, редкое — с половинным шансом.',
      locd_12: 'Самый долгий поход: больше всего материалов, самый высокий шанс Души зверя и полный шанс редкого.',
      ex_where: 'Куда', ex_what: 'Что искать', ex_home: '+25% любимое', ex_find: 'Что можно найти · {p}', ex_tap: 'Коснись локации — увидишь, что там можно найти',
      ex_rare0: 'Редкого здесь не бывает', ex_rare5: 'Редкое — с половинным шансом', ex_rare1: 'Редкое — с полным шансом',
      ex_mat: '{m} ≈ {n}', ex_marks2: 'Метки +{k}', ex_feed2: 'корм для питомцев ×{f}', ex_gx5: 'Добыча {p} (ветка 🧺)',
      ex_hint: 'В поход идёт любой питомец, кроме активного и Цербера. Пока он в походе, не даёт бонуса Отряду, а на Арене зверей тебя защищает последняя полная тройка. Добыча считается на старте похода. Ускорить можно рекламой (−1 ч) или Пеплом.',
      ex_speed_q: '{p}: ускорить поход?', ex_speed_h: 'Поход закончится сейчас, добыча — вся. Цена — {k} Пепла за каждый оставшийся час: это дорого, выгоднее дождаться.', ex_speed_ok: 'Ускорить за {c}',
      ex_ad_b: '−1 ч', ex_ad_gap: 'Следующее сокращение похода за рекламу — позже (раз в час)', ex_ad_lim2: 'На сегодня сокращения походов за рекламу закончились', ex_ad_hn: '«Без рекламы»: кнопка сразу сокращает поход на 1 ч, без видео — до {m} раз в день, не чаще раза в час.', ex_ad_h: 'Реклама сокращает поход на 1 ч: до {m} просмотров в день, не чаще раза в час.', ex_ad_wait: 'следующая через {t}', ex_ad_lim: 'на сегодня всё',
      egg_f: 'Огненное яйцо', egg_f_h: '🔥 Из Огненного яйца вылупляется Цербер или Циклопёнок (24 ч).', g_egg_f: 'Огненное яйцо (Цербер или Циклопёнок) {x}',
      pa_go: 'Бой!', pa_sk_wolf: 'Укус!', pa_sk_cyc: 'Топот!', pa_sk_raven: 'Двойной удар!', pa_sk_owl: 'Прозрение!', pa_sk_ghost: 'Уклонение!', pa_sk_phoenix: 'Возрождение!', pa_sk_golem: 'Каменная кожа!', ex_sp_lim: 'Ускорений за Пепел на сегодня осталось: {l} из {m} (новые — в 00:00 UTC)', ex_sp_left: 'осталось {l}/{m}', ex_sp_none: 'на сегодня всё',
      pa_queue: 'Очередь ходов', pa_turn: 'ход', pa_cash_need: 'Деньги делятся, когда в денежных местах не меньше {n} игроков (сейчас {k}). Иначе доля Арены зверей остаётся в пуле на следующую неделю.',
      pa_rules: 'Победа: +2 Метки и 3 материала, поражение: +1 Метка и 1 материал; бои за билеты — только Метки. Бесплатно — {n} боёв в день (новый день — 00:00 UTC), дальше — билеты за Пепел. Пока ты офлайн, соперники сражаются с твоей тройкой.',
      pa_intro: 'Тройка твоих питомцев против тройки другого игрока. Все шесть бьются вместе, как в Героях: каждый ходит в свою очередь по скорости и бьёт случайного соперника. Все — как питомцы 30 уровня; звёзды и снаряжение дают вместе лишь до +3%, решают ветки ⚔️ и 🛡 Дрессировщика и выбор тройки. Отряд и Цербер здесь не действуют.',
      ctx_bd: '+{v}% атаки', log_adexp: '📺 {p}: поход −{m} мин',
      trn_m_pre: 'Цифры предварительные: до {d} Дрессировщик может их поправить. Выбирать можно будет с {d}.', pet_race_only: 'Из Огненного яйца (поход Феникса) · не продаётся', pet_race_get: 'из Огненного яйца — поход Феникса', dd_tm_h: '🦷 Первые {n} заходов дня дают ещё немного материалов веток Дрессировщика.',
      pa_rules: 'Победа: +2 Метки и 3 материала, поражение: +1 Метка и 1 материал; бои за билеты дают только Метки, но идут в рейтинг, как и бесплатные. Бесплатно — {n} боёв в день (новый день — 00:00 UTC), дальше — билеты за Пепел. Пока ты офлайн, соперники сражаются с твоей тройкой.', ex_price: 'Цена изменилась — открой окно ещё раз',
    },
    en: {
      loc_4: 'Quiet Edgewood', loc_8: 'Misty Fens', loc_12: 'Ruins of the Ancients',
      locd_4: 'Close and calm: materials, Marks and pet food. Nothing rare here.',
      locd_8: 'Farther and riskier: more materials, a Beast Soul chance, rare loot at half chance.',
      locd_12: 'The longest trip: the most materials, the best Beast Soul chance and full chance of rare loot.',
      ex_where: 'Where', ex_what: 'What to look for', ex_home: '+25% favorite', ex_find: 'What can be found · {p}', ex_tap: 'Tap a location to see what can be found there',
      ex_rare0: 'Nothing rare here', ex_rare5: 'Rare loot — half chance', ex_rare1: 'Rare loot — full chance',
      ex_mat: '{m} ≈ {n}', ex_marks2: 'Marks +{k}', ex_feed2: 'pet food ×{f}', ex_gx5: '{p} loot (🧺 branch)',
      ex_hint: 'Any pet can go except the active one and Cerberus. While away it gives no Squad bonus, and in the Beast Arena your last full trio defends you. Loot is set when the expedition starts. Speed it up with an ad (−1 h) or with Ash.',
      ex_speed_q: '{p}: speed up the expedition?', ex_speed_h: 'The expedition ends now with all its loot. Price — {k} Ash per remaining hour: it is expensive, waiting pays off better.', ex_speed_ok: 'Speed up for {c}',
      ex_ad_b: '−1 h', ex_ad_gap: 'Next ad cut for an expedition — later (once an hour)', ex_ad_lim2: 'No more expedition ad cuts today', ex_ad_hn: '“No ads”: the button cuts the expedition by 1 h right away, no video — up to {m} times a day, at most once an hour.', ex_ad_h: 'An ad cuts the expedition by 1 h: up to {m} views a day, at most once an hour.', ex_ad_wait: 'next in {t}', ex_ad_lim: 'done for today',
      egg_f: 'Fire Egg', egg_f_h: '🔥 A Fire Egg hatches into Cerberus or a Cyclops cub (24 h).', g_egg_f: 'Fire Egg (Cerberus or Cyclops cub) {x}',
      pa_go: 'Fight!', pa_sk_wolf: 'Bite!', pa_sk_cyc: 'Stomp!', pa_sk_raven: 'Double strike!', pa_sk_owl: 'Insight!', pa_sk_ghost: 'Evasion!', pa_sk_phoenix: 'Rebirth!', pa_sk_golem: 'Stone skin!', ex_sp_lim: 'Ash speed-ups left today: {l} of {m} (new ones at 00:00 UTC)', ex_sp_left: '{l}/{m} left', ex_sp_none: 'done for today',
      pa_queue: 'Turn order', pa_turn: 'turn', pa_cash_need: 'Cash is shared when at least {n} players are in the paid places (now {k}). Otherwise the Beast Arena share stays in the pool for next week.',
      pa_rules: 'Win: +2 Marks and 3 materials, loss: +1 Mark and 1 material; ticket fights give Marks only. {n} free fights a day (new day — 00:00 UTC), then tickets for Ash. While you’re offline, opponents fight your trio.',
      pa_intro: 'Your trio of pets against another player’s trio. All six fight at once, like in Heroes: each takes its turn by speed and hits a random enemy. Everyone fights as a level 30 pet; stars and gear add at most +3% together — the Tamer’s ⚔️ and 🛡 branches and your trio decide. The Squad and Cerberus don’t work here.',
      ctx_bd: '+{v}% attack', log_adexp: '📺 {p}: expedition −{m} min',
      trn_m_pre: 'Numbers are preliminary: the Tamer may adjust them by {d}. You can choose from {d}.', pet_race_only: 'From a Fire Egg (Phoenix expeditions) · cannot be sold', pet_race_get: 'from a Fire Egg — Phoenix expeditions', dd_tm_h: '🦷 The first {n} runs of the day also give a few Tamer branch materials.',
      pa_rules: 'Win: +2 Marks and 3 materials, loss: +1 Mark and 1 material; ticket fights give only Marks but count for the ranking like free ones. {n} free fights a day (new day — 00:00 UTC), then tickets for Ash. While you’re offline, opponents fight your trio.', ex_price: 'The price changed — open the window again',
    },
  };
  const ERRX5 = { uk: { exp_speed_lim: 'На сьогодні прискорень за Попіл більше немає — нові о 00:00 UTC', exp_done: 'Вихованець уже вдома — забирай', exp_price: 'Ціна змінилась — відкрий вікно ще раз', trn_price: 'Ціна змінилась — відкрий вікно ще раз', trn_changed: 'Рівень вітки вже змінився — відкрий вікно ще раз', pet_race: 'Циклопеня не продається' }, ru: { exp_speed_lim: 'На сегодня ускорений за Пепел больше нет — новые в 00:00 UTC', exp_done: 'Питомец уже дома — забирай', exp_price: 'Цена изменилась — открой окно ещё раз', trn_price: 'Цена изменилась — открой окно ещё раз', trn_changed: 'Уровень ветки уже изменился — открой окно ещё раз', pet_race: 'Циклопёнок не продаётся' }, en: { exp_speed_lim: 'No more Ash speed-ups today — new ones at 00:00 UTC', exp_done: 'The pet is already home — claim it', exp_price: 'The price changed — open the window again', trn_price: 'The price changed — open the window again', trn_changed: 'The branch level already changed — open the window again', pet_race: 'The Cyclops Cub cannot be sold' } };
  const TX6 = { // 05.12 (Влад «Б»): печатки віток і екран вітки
    uk: { trn_upmax: 'До {r} рівня (+{n})', trn_upmax_q: 'Покращити до {r} рівня?', trn_upmax_h: 'Ціна — за всі рівні разом.', trn_upmax_r0: 'Далі бракує ресурсів.', trn_upmax_r1: 'Далі потрібен вищий рівень вихованця.', trn_upmax_r2: 'Далі — вибір майстерності на 20 рівні.', trn_upmax_r3: 'Далі — майстерність на 20 рівні, для неї потрібен 20 рівень вихованця.', trn_upmax_less: 'Ресурси змінились — вистачило на {a} з {b} рівнів', trn_upmax_ok: 'Покращити', trn_s0: 'Ще не прокачано', trn_s_tap: 'Торкнись печатки — рівні, майстерність і покращення', trn_lvlup: 'Рівень {r}!', trn_more: 'Далі', trn_full: '40 — повна сила', trn_max: 'Повна сила', trn_s_mpick: 'обери майстерність', trn_s_msoon: 'майстерність з {d}', trn_s_how: 'Як працюють вітки', trn_s_base: 'основа — повна', tbs_atk: 'Атака', tbs_hp: 'Здоров’я', tbs_def: 'Захист', tbs_cd: 'Сила криту', tbs_ab: 'Вміння «{a}»', tbs_bd: 'Шкода по босах', tbs_pa_atk: 'Атака', tbs_pa_ally_hp: 'Здоров’я двох інших у трійці' },
    ru: { trn_upmax: 'До {r} уровня (+{n})', trn_upmax_q: 'Улучшить до {r} уровня?', trn_upmax_h: 'Цена — за все уровни вместе.', trn_upmax_r0: 'Дальше не хватает ресурсов.', trn_upmax_r1: 'Дальше нужен более высокий уровень питомца.', trn_upmax_r2: 'Дальше — выбор мастерства на 20 уровне.', trn_upmax_r3: 'Дальше — мастерство на 20 уровне, для него нужен 20 уровень питомца.', trn_upmax_less: 'Ресурсы изменились — хватило на {a} из {b} уровней', trn_upmax_ok: 'Улучшить', trn_s0: 'Ещё не прокачано', trn_s_tap: 'Коснись печати — уровни, мастерство и улучшение', trn_lvlup: 'Уровень {r}!', trn_more: 'Дальше', trn_full: '40 — полная сила', trn_max: 'Полная сила', trn_s_mpick: 'выбери мастерство', trn_s_msoon: 'мастерство с {d}', trn_s_how: 'Как работают ветки', trn_s_base: 'основа — полная', tbs_atk: 'Атака', tbs_hp: 'Здоровье', tbs_def: 'Защита', tbs_cd: 'Сила крита', tbs_ab: 'Умение «{a}»', tbs_bd: 'Урон по боссам', tbs_pa_atk: 'Атака', tbs_pa_ally_hp: 'Здоровье двух других в тройке' },
    en: { trn_upmax: 'Train to {r} (+{n})', trn_upmax_q: 'Train to level {r}?', trn_upmax_h: 'The cost covers all levels together.', trn_upmax_r0: 'Beyond that you lack resources.', trn_upmax_r1: 'Beyond that your pet needs a higher level.', trn_upmax_r2: 'Next: pick a mastery at level 20.', trn_upmax_r3: 'Next: a mastery at level 20 — it needs pet level 20.', trn_upmax_less: 'Resources changed — enough for {a} of {b} levels', trn_upmax_ok: 'Train', trn_s0: 'Not trained yet', trn_s_tap: 'Tap a seal for levels, mastery and upgrades', trn_lvlup: 'Level {r}!', trn_more: 'Next', trn_full: '40 — full power', trn_max: 'Full power', trn_s_mpick: 'pick a mastery', trn_s_msoon: 'mastery from {d}', trn_s_how: 'How branches work', trn_s_base: 'base — full', tbs_atk: 'Attack', tbs_hp: 'Health', tbs_def: 'Defense', tbs_cd: 'Crit damage', tbs_ab: '{a}', tbs_bd: 'Damage to bosses', tbs_pa_atk: 'Attack', tbs_pa_ally_hp: 'Health of the other two in the trio' },
  };
  const PA2 = Date.now() >= Date.UTC(2026, 11, 11, 21, 0); // Влад 11.12 23:19: «увімкни вже» // 14.12 (Влад 11.12): Арена звірів «справжня сила» — нові тексти й рівні з пн 00:00 UTC
  const TX7 = !PA2 ? { uk: {}, ru: {}, en: {} } : {
    uk: { pa_intro: 'Трійка твоїх вихованців проти трійки іншого гравця. Тепер важить справжня сила: рівень вихованця, зірки, спорядження й вітки ⚔️ і 🛡 Дресирувальника. Сильніша трійка майже завжди виграє — прокачуй вихованців і бери в трійку найсильніших. Загін і Цербер тут не діють.', pa_lv: 'рів. {n}' },
    ru: { pa_intro: 'Тройка твоих питомцев против тройки другого игрока. Теперь важна настоящая сила: уровень питомца, звёзды, снаряжение и ветки ⚔️ и 🛡 Дрессировщика. Более сильная тройка почти всегда побеждает — прокачивай питомцев и бери в тройку самых сильных. Отряд и Цербер здесь не действуют.', pa_lv: 'ур. {n}' },
    en: { pa_intro: 'Your trio of pets against another player’s trio. Real strength now matters: pet level, stars, gear and the Tamer’s ⚔️ and 🛡 branches. The stronger trio almost always wins — level up your pets and put your strongest in the trio. The Squad and Cerberus don’t work here.', pa_lv: 'Lv {n}' },
  };
  const TX8 = { // 14.12 (Влад: «очки гравці десь бачать?»): Попіл за місця тижня, хто вже в призах, ліміт боїв з одним суперником
    uk: { pa_elo: 'Рейтинг — за Ело, як у шахах. Перемога над рівним суперником дає +16, над сильнішим більше (до +32), над слабшим менше. Поразка забирає очки за тим самим правилом. Якщо нападник тебе переміг, ти втрачаєш половину його приросту, і це мінус і в прирості тижня. Якщо твоя трійка вистояла, рейтинг росте на половину, але в приріст тижня це не йде.', pa_exp: 'за бій {w} / {l}', pa_defs_b: '🛡 Захисти', pa_defs_t: '🛡 Захисти цього тижня', pa_defs_sum: 'Нападів на тебе: {n}. Трійка вистояла: {won} ({rp} рейтингу), програла: {lost} ({rm} рейтингу, стільки ж мінус у прирості тижня).', pa_defs_none: 'Цього тижня на тебе ще не нападали.', pa_def_ok: 'вистояли', pa_def_lost: 'програли', pa_def_unr: 'без рейтингу', pa_defs_last: 'Останні {n}:', pa_ash_h: 'Попіл за місце тижня (від {n} боїв і з приростом понад 0):', pa_need_f: 'До призів тижня бракує боїв: {k}.', pa_need_g: 'Для призів тижня потрібен приріст понад 0.', pa_ok_me: '✅ Ти вже береш участь у призах тижня.', pa_ok_h: '✅ — уже в призах (від {n} боїв і приріст понад 0).', pa_pair_h: 'З тим самим суперником — до 3 рейтингових боїв на тиждень, далі бої без рейтингу.' },
    ru: { pa_elo: 'Рейтинг — по Эло, как в шахматах. Победа над равным соперником даёт +16, над более сильным больше (до +32), над более слабым меньше. Поражение забирает очки по тому же правилу. Если нападающий тебя победил, ты теряешь половину его прироста, и это минус и в приросте недели. Если твоя тройка выстояла, рейтинг растёт на половину, но в прирост недели это не идёт.', pa_exp: 'за бой {w} / {l}', pa_defs_b: '🛡 Защиты', pa_defs_t: '🛡 Защиты этой недели', pa_defs_sum: 'Нападений на тебя: {n}. Тройка выстояла: {won} ({rp} рейтинга), проиграла: {lost} ({rm} рейтинга, столько же минус в приросте недели).', pa_defs_none: 'На этой неделе на тебя ещё не нападали.', pa_def_ok: 'выстояли', pa_def_lost: 'проиграли', pa_def_unr: 'без рейтинга', pa_defs_last: 'Последние {n}:', pa_ash_h: 'Пепел за место недели (от {n} боёв и с приростом больше 0):', pa_need_f: 'До призов недели не хватает боёв: {k}.', pa_need_g: 'Для призов недели нужен прирост больше 0.', pa_ok_me: '✅ Ты уже участвуешь в призах недели.', pa_ok_h: '✅ — уже в призах (от {n} боёв и прирост больше 0).', pa_pair_h: 'С одним и тем же соперником — до 3 рейтинговых боёв в неделю, дальше бои без рейтинга.' },
    en: { pa_elo: 'Rating works like chess Elo. Beating an equal opponent gives +16, a stronger one more (up to +32), a weaker one less. A loss takes points by the same rule. If an attacker beats you, you lose half of their gain, and that also counts against your weekly gain. If your trio holds, your rating rises by half, but that doesn’t count toward the weekly gain.', pa_exp: 'per fight {w} / {l}', pa_defs_b: '🛡 Defenses', pa_defs_t: '🛡 Defenses this week', pa_defs_sum: 'Attacks on you: {n}. Your trio held: {won} ({rp} rating), lost: {lost} ({rm} rating, the same minus in your weekly gain).', pa_defs_none: 'Nobody has attacked you this week yet.', pa_def_ok: 'held', pa_def_lost: 'lost', pa_def_unr: 'unrated', pa_defs_last: 'Last {n}:', pa_ash_h: 'Ash for your weekly place ({n}+ fights and a gain above 0):', pa_need_f: '{k} more fights to qualify for weekly prizes.', pa_need_g: 'Weekly prizes need a gain above 0.', pa_ok_me: '✅ You already qualify for weekly prizes.', pa_ok_h: '✅ — qualifies for prizes ({n}+ fights and a gain above 0).', pa_pair_h: 'Up to 3 rated fights a week against the same opponent; after that, fights are unrated.' },
  };
  const PA_ASH = [[1, 1, 300], [2, 3, 200], [4, 10, 100], [11, 50, 30]]; // Попіл за місця тижня Арени звірів — як PRIZES у game/index.ts (rating_place_ash, топ-50)
  for (const l of ['uk', 'ru', 'en']) if (I18N[l]) { Object.assign(I18N[l].t, TX[l], TX4[l], TX5[l], TX6[l], TX7[l], TX8[l]); I18N[l].err = Object.assign(I18N[l].err || {}, ERRX[l], ERRX4[l], ERRX5[l]); } // TX4 — v4 поверх v3, TX5 — 05.12 поверх v4

  // game.js — замикання: помічники й стан дає сам (window.trnMod(H)), G і V — через H.G() / H.V()
  window.trnMod = function (H) {
  const { T, act, api, modal, toast, haptic, fmt, hms, esc, petImg, RIS, RIC, PETS_ORD, PET_GUARD, PETIC, dirty, flush, errT, tLeft, LOGT, LGF } = H;
  const TME = { f: '🦷', s: '🛡', h: '🌱', sl: '💠' }, LANDI = { w: '🌲', s: '🪨', m: '🌼' }, BRI = ['🦷', '🛡', '🌱']; // емодзі — лише для журналу й сповіщень (тост не пускає <img>)
  const TMI = { f: RIS('tf'), s: RIS('ts'), h: RIS('th'), sl: RIS('tsl') }; // 05.12 (Влад): намальовані Ікла, Луска, Насіння, Душа звіра
  const LOCI = (h) => 'assets/exp/exp' + h + '.webp?v=1', EGGI = (e) => 'assets/eggs/egg_' + e + '.webp?v=1'; // три локації походів (4 / 8 / 12 год) і яйця
  const ABK = { wolf: 'bite', golem: 'skin', raven: 'loot', owl: 'sight', ghost: 'dodge', phoenix: 'rebirth', cyc: 'stomp' };
  const R0 = () => { const V = H.V(); return (V && V.trn) || null; }, live = () => { const R = R0(); return !!(R && R.live); };
  const n1 = (x) => Math.round(x * 10) / 10;
  const eff = (sp, b, r) => T('tbk_' + b.k, { v: n1(b.v * r), a: T('ab_' + ABK[sp]) });
  const mki = () => RIS('tmk');
  // 06.12 (Влад): «мінімальний опис, де і які ресурси можна знаходити» — розгортка «ℹ️ Де взяти?» під ресурсами Дресури й біля ціни рівня вітки
  const TXS = {
    uk: { trn_src_q: 'Де взяти?',
      trn_src_m: '<b>Ікла, Луска, Насіння</b> — походи (обери «{w}»; улюблений матеріал виду +25%), Арена звірів (3 за перемогу, 1 за поразку; бої за квитки — без них), щоденні підземелля (трохи, лише перші 5 заходів дня), {g} (майстерність «{gm}»).',
      trn_src_sl: '<b>Душі звіра</b> — походи на 8 год (шанс 10%) і 12 год (20%); {h} (майстерність «{hm}») приносить частіше.',
      trn_src_mk: '<b>Мітки</b> — щоденні підземелля, походи, Арена звірів, пороги Жнив від 4 500; ще Здобич: {c} і {o} (майстерність «{om}»).',
      trn_src_x: '<b>Золото, уламки, Іскри, Самоцвіти, Есенція, матеріали кузні</b> (вищі рівні віток) — як і раніше: бої, підземелля, скрині, розбір речей; частину приносить Здобич вихованців у походах.' },
    ru: { trn_src_q: 'Где взять?',
      trn_src_m: '<b>Клыки, Чешуя, Семена</b> — походы (выбери «{w}»; любимый материал вида +25%), Арена зверей (3 за победу, 1 за поражение; бои за билеты — без них), ежедневные подземелья (немного, только первые 5 заходов дня), {g} (мастерство «{gm}»).',
      trn_src_sl: '<b>Души зверя</b> — походы на 8 ч (шанс 10%) и 12 ч (20%); {h} (мастерство «{hm}») приносит чаще.',
      trn_src_mk: '<b>Метки</b> — ежедневные подземелья, походы, Арена зверей, пороги Жатвы от 4 500; ещё Добыча: {c} и {o} (мастерство «{om}»).',
      trn_src_x: '<b>Золото, осколки, Искры, Самоцветы, Эссенция, материалы кузни</b> (высокие уровни веток) — как и раньше: бои, подземелья, сундуки, разбор вещей; часть приносит Добыча питомцев в походах.' },
    en: { trn_src_q: 'Where to get?',
      trn_src_m: '<b>Fangs, Scales, Seeds</b> — expeditions (pick “{w}”; a species’ favorite material +25%), Beast Arena (3 per win, 1 per loss; ticket fights give none), daily dungeons (a little, first 5 runs a day only), {g} (mastery “{gm}”).',
      trn_src_sl: '<b>Beast Souls</b> — 8 h expeditions (10% chance) and 12 h (20%); {h} (mastery “{hm}”) finds them more often.',
      trn_src_mk: '<b>Marks</b> — daily dungeons, expeditions, Beast Arena, Harvest thresholds from 4,500; also Loot: {c} and {o} (mastery “{om}”).',
      trn_src_x: '<b>Gold, shards, Embers, Gems, Essence, forge materials</b> (higher branch levels) — as before: fights, dungeons, chests, salvaging items; pets on expeditions bring some as Loot.' },
  };
  for (const l of ['uk', 'ru', 'en']) if (I18N[l]) Object.assign(I18N[l].t, TXS[l]);
  const TXM = { // 07.12 (Влад): описи майстерностей (21–40 рівень вітки)
    uk: {"md_bleed": "Вовк рве жертву, і рани не загоюються — найсильніше проти босів.", "md_trail": "Іде гарячим слідом здобичі — герой сильніше б’є в кожному бою.", "md_grip": "Мертва хватка зубів — сильніша атака Вовка на Арені звірів.", "md_breath": "Друге дихання в довгому бою — більше здоров’я героя.", "md_howl": "Виття лякає ворогів — більше захисту героя.", "md_leader": "Вожак веде зграю — двоє інших у трійці на Арені звірів мають більше здоров’я.", "md_pack": "Кличе зграю на полювання — частіше приносить легендарні речі.", "md_ancient": "Чує давні сліди — частіше приносить прадавні речі.", "md_eternal": "Найтонший нюх — шанс на прадавню й навіть вічну річ.", "md_rockfall": "Обрушує каміння на велетнів — найсильніше проти босів.", "md_fist": "Кам’яний кулак у кожному ударі — герой сильніше б’є в кожному бою.", "md_rift": "Розколює землю під суперником — сильніша атака Голема на Арені звірів.", "md_monolith": "Стоїть, як моноліт — більше здоров’я героя.", "md_granite": "Гранітна шкіра гасить удари — більше захисту героя.", "md_bulwark": "Закриває союзників собою — двоє інших у трійці на Арені звірів мають більше здоров’я.", "md_deep": "Копає глибше — більше матеріалів кузні з походу.", "md_gemvein": "Знаходить самоцвітну жилу — шанс принести Самоцвіт.", "md_scales": "Обтрушує кам’яну луску — приносить матеріали Дресирувальника.", "md_eye": "Б’є просто в око — найсильніше проти босів.", "md_flock": "Кличе зграю круків — герой сильніше б’є в кожному бою.", "md_peck": "Виклює очі суперникам — сильніша атака Ворона на Арені звірів.", "md_detour": "Знає обхідні шляхи — більше здоров’я героя.", "md_wings": "Тінь крил ховає героя — більше захисту героя.", "md_sentry": "Вартує з висоти — двоє інших у трійці на Арені звірів мають більше здоров’я.", "md_hoard": "Тягне блискуче в скарбничку — більше золота з походу.", "md_magpie": "Сорочий потяг до каменів — шанс принести камені для гнізд.", "md_lucky": "Монетка на щастя — рідкісний шанс на скарб ×20 золота.", "md_huntress": "Нічна мисливиця вистежує найбільшу здобич — найсильніше проти босів.", "md_silent": "Безшумно падає згори — герой сильніше б’є в кожному бою.", "md_owleye": "Совине око бачить слабке місце — сильніша атака Сови на Арені звірів.", "md_fog": "Туман ховає героя від ударів — більше здоров’я героя.", "md_branch": "Тиха гілка, де не дістануть — більше захисту героя.", "md_advice": "Мудра порада союзникам — двоє інших у трійці на Арені звірів мають більше здоров’я.", "md_books": "Носить старі книжки — більше Есенції з походу.", "md_scroll": "Знаходить місячні сувої — більший шанс на Сувій вічності.", "md_mentor": "Навчає інших вихованців — приносить Мітки.", "md_curse": "Проклинає велетнів — найсильніше проти босів.", "md_cold": "Холод мертвих сковує ворогів — герой сильніше б’є в кожному бою.", "md_possess": "Вселяється в суперника — сильніша атака Привида на Арені звірів.", "md_bodiless": "Удари проходять крізь нього — більше здоров’я героя.", "md_shade": "Тінь мститься за кожен удар — більше захисту героя.", "md_veil": "Завіса над трійкою — двоє інших у трійці на Арені звірів мають більше здоров’я.", "md_graveyard": "Нишпорить на цвинтарі зброї — більше уламків з походу.", "md_shepherd": "Пасе душі звірів — шанс принести Душу звіра.", "md_night": "Блукає вночі — шанс принести яйце вихованця.", "md_inferno": "Розпалює пекло — найсильніше проти босів.", "md_wave": "Вогняна хвиля з кожним ударом — герой сильніше б’є в кожному бою.", "md_ashes": "Сипле попіл в очі суперникам — сильніша атака Фенікса на Арені звірів.", "md_life2": "Друге життя з полум’я — більше здоров’я героя.", "md_flameshield": "Полум’яний щит — більше захисту героя.", "md_wing": "Крило над трійкою — двоє інших у трійці на Арені звірів мають більше здоров’я.", "md_bonfire": "Велике багаття — більше Іскор з походу.", "md_ash": "Попіл відродження — приносить Попіл з походу.", "md_egg": "Шанс знайти Вогняне яйце: з нього Цербер або Циклопеня.", "md_concussion": "Оглушає велетнів дубиною — найсильніше проти босів.", "md_club": "Важка дубина — герой сильніше б’є в кожному бою.", "md_quake": "Землетрус збиває суперників з ніг — сильніша атака Циклопеняти на Арені звірів.", "md_boulder": "Ховає героя за валуном — більше здоров’я героя.", "md_thick": "Товста шкіра — більше захисту героя.", "md_shield": "Заслін для трійки — двоє інших у трійці на Арені звірів мають більше здоров’я.", "md_load": "Важка ноша — більше Міток з походу.", "md_keys": "Ключник Печери — шанс принести ключ підземелля.", "md_gems": "Шукає самоцвіти печери — шанс принести Самоцвіт."},
    ru: {"md_bleed": "Волк рвёт добычу, и раны не заживают — сильнее всего против боссов.", "md_trail": "Идёт по горячему следу добычи — герой сильнее бьёт в каждом бою.", "md_grip": "Мёртвая хватка зубов — сильнее атака Волка на Арене зверей.", "md_breath": "Второе дыхание в долгом бою — больше здоровья героя.", "md_howl": "Вой пугает врагов — больше защиты героя.", "md_leader": "Вожак ведёт стаю — двое других в тройке на Арене зверей получают больше здоровья.", "md_pack": "Зовёт стаю на охоту — чаще приносит легендарные вещи.", "md_ancient": "Чует древние следы — чаще приносит древние вещи.", "md_eternal": "Самый тонкий нюх — шанс на древнюю и даже вечную вещь.", "md_rockfall": "Обрушивает камни на великанов — сильнее всего против боссов.", "md_fist": "Каменный кулак в каждом ударе — герой сильнее бьёт в каждом бою.", "md_rift": "Раскалывает землю под соперником — сильнее атака Голема на Арене зверей.", "md_monolith": "Стоит, как монолит — больше здоровья героя.", "md_granite": "Гранитная кожа гасит удары — больше защиты героя.", "md_bulwark": "Закрывает союзников собой — двое других в тройке на Арене зверей получают больше здоровья.", "md_deep": "Копает глубже — больше материалов кузни из похода.", "md_gemvein": "Находит самоцветную жилу — шанс принести Самоцвет.", "md_scales": "Стряхивает каменную чешую — приносит материалы Дрессировщика.", "md_eye": "Бьёт прямо в глаз — сильнее всего против боссов.", "md_flock": "Зовёт стаю воронов — герой сильнее бьёт в каждом бою.", "md_peck": "Выклёвывает глаза соперникам — сильнее атака Ворона на Арене зверей.", "md_detour": "Знает обходные пути — больше здоровья героя.", "md_wings": "Тень крыльев прячет героя — больше защиты героя.", "md_sentry": "Сторожит с высоты — двое других в тройке на Арене зверей получают больше здоровья.", "md_hoard": "Тащит блестящее в копилку — больше золота из похода.", "md_magpie": "Сорочья тяга к камням — шанс принести камни для гнёзд.", "md_lucky": "Монетка на удачу — редкий шанс на клад ×20 золота.", "md_huntress": "Ночная охотница выслеживает самую крупную добычу — сильнее всего против боссов.", "md_silent": "Бесшумно падает сверху — герой сильнее бьёт в каждом бою.", "md_owleye": "Совиный глаз видит слабое место — сильнее атака Совы на Арене зверей.", "md_fog": "Туман прячет героя от ударов — больше здоровья героя.", "md_branch": "Тихая ветка, где не достанут — больше защиты героя.", "md_advice": "Мудрый совет союзникам — двое других в тройке на Арене зверей получают больше здоровья.", "md_books": "Носит старые книги — больше Эссенции из похода.", "md_scroll": "Находит лунные свитки — больше шанс на Свиток вечности.", "md_mentor": "Учит других питомцев — приносит Метки.", "md_curse": "Проклинает великанов — сильнее всего против боссов.", "md_cold": "Холод мёртвых сковывает врагов — герой сильнее бьёт в каждом бою.", "md_possess": "Вселяется в соперника — сильнее атака Призрака на Арене зверей.", "md_bodiless": "Удары проходят сквозь него — больше здоровья героя.", "md_shade": "Тень мстит за каждый удар — больше защиты героя.", "md_veil": "Завеса над тройкой — двое других в тройке на Арене зверей получают больше здоровья.", "md_graveyard": "Рыщет на кладбище оружия — больше обломков из похода.", "md_shepherd": "Пасёт души зверей — шанс принести Душу зверя.", "md_night": "Бродит ночью — шанс принести яйцо питомца.", "md_inferno": "Разжигает пекло — сильнее всего против боссов.", "md_wave": "Огненная волна с каждым ударом — герой сильнее бьёт в каждом бою.", "md_ashes": "Сыплет пепел в глаза соперникам — сильнее атака Феникса на Арене зверей.", "md_life2": "Вторая жизнь из пламени — больше здоровья героя.", "md_flameshield": "Пламенный щит — больше защиты героя.", "md_wing": "Крыло над тройкой — двое других в тройке на Арене зверей получают больше здоровья.", "md_bonfire": "Большой костёр — больше Искр из похода.", "md_ash": "Пепел возрождения — приносит Пепел из похода.", "md_egg": "Шанс найти Огненное яйцо: из него Цербер или Циклопёнок.", "md_concussion": "Оглушает великанов дубиной — сильнее всего против боссов.", "md_club": "Тяжёлая дубина — герой сильнее бьёт в каждом бою.", "md_quake": "Землетрясение сбивает соперников с ног — сильнее атака Циклопёнка на Арене зверей.", "md_boulder": "Прячет героя за валуном — больше здоровья героя.", "md_thick": "Толстая шкура — больше защиты героя.", "md_shield": "Заслон для тройки — двое других в тройке на Арене зверей получают больше здоровья.", "md_load": "Тяжёлая ноша — больше Меток из похода.", "md_keys": "Ключник Пещеры — шанс принести ключ подземелья.", "md_gems": "Ищет самоцветы пещеры — шанс принести Самоцвет."},
    en: {"md_bleed": "The wolf tears its prey and the wounds won’t close — strongest against bosses.", "md_trail": "It follows the prey’s hot trail — your hero hits harder in every fight.", "md_grip": "A death grip of the jaws — The Wolf attacks harder in the Beast Arena.", "md_breath": "A second wind in a long fight — more hero health.", "md_howl": "The howl unnerves enemies — more hero defense.", "md_leader": "The leader guides the pack — the other two in your Beast Arena trio get more health.", "md_pack": "Calls the pack to hunt — brings legendary items more often.", "md_ancient": "Smells ancient trails — brings ancient items more often.", "md_eternal": "The keenest nose — a chance at ancient and even eternal items.", "md_rockfall": "Brings rocks down on giants — strongest against bosses.", "md_fist": "A stone fist behind every blow — your hero hits harder in every fight.", "md_rift": "Splits the ground under the rival — The Golem attacks harder in the Beast Arena.", "md_monolith": "Stands like a monolith — more hero health.", "md_granite": "Granite skin absorbs blows — more hero defense.", "md_bulwark": "Shields its allies with its body — the other two in your Beast Arena trio get more health.", "md_deep": "Digs deeper — more forge materials per expedition.", "md_gemvein": "Finds a gem vein — a chance to bring a Gem.", "md_scales": "Sheds stone scales — brings Tamer materials.", "md_eye": "Strikes right in the eye — strongest against bosses.", "md_flock": "Calls a flock of ravens — your hero hits harder in every fight.", "md_peck": "Pecks at the rivals’ eyes — The Raven attacks harder in the Beast Arena.", "md_detour": "Knows the safe detours — more hero health.", "md_wings": "The shadow of its wings hides the hero — more hero defense.", "md_sentry": "Keeps watch from above — the other two in your Beast Arena trio get more health.", "md_hoard": "Hoards shiny things — more gold per expedition.", "md_magpie": "A magpie’s love of stones — a chance to bring socket gems.", "md_lucky": "A lucky coin — a rare chance at a ×20 gold treasure.", "md_huntress": "The night huntress stalks the biggest prey — strongest against bosses.", "md_silent": "Drops silently from above — your hero hits harder in every fight.", "md_owleye": "The owl’s eye spots the weak point — The Owl attacks harder in the Beast Arena.", "md_fog": "Fog hides the hero from blows — more hero health.", "md_branch": "A quiet branch out of reach — more hero defense.", "md_advice": "Wise advice for its allies — the other two in your Beast Arena trio get more health.", "md_books": "Carries old books — more Essence per expedition.", "md_scroll": "Finds moon scrolls — a better chance at a Scroll of Eternity.", "md_mentor": "Teaches other pets — brings Marks.", "md_curse": "Curses the giants — strongest against bosses.", "md_cold": "The chill of the dead binds enemies — your hero hits harder in every fight.", "md_possess": "Possesses its rival — The Ghost attacks harder in the Beast Arena.", "md_bodiless": "Blows pass right through it — more hero health.", "md_shade": "The shade avenges every blow — more hero defense.", "md_veil": "A veil over the trio — the other two in your Beast Arena trio get more health.", "md_graveyard": "Searches the weapon graveyard — more shards per expedition.", "md_shepherd": "Herds beast souls — a chance to bring a Beast Soul.", "md_night": "Wanders at night — a chance to bring a pet egg.", "md_inferno": "Kindles an inferno — strongest against bosses.", "md_wave": "A wave of fire with every blow — your hero hits harder in every fight.", "md_ashes": "Throws ash in the rivals’ eyes — The Phoenix attacks harder in the Beast Arena.", "md_life2": "A second life from the flames — more hero health.", "md_flameshield": "A shield of flame — more hero defense.", "md_wing": "A wing over the trio — the other two in your Beast Arena trio get more health.", "md_bonfire": "A great bonfire — more Sparks per expedition.", "md_ash": "Ash of rebirth — brings Ash from expeditions.", "md_egg": "A chance to find a Fire Egg: it hatches a Cerberus or a Cyclops cub.", "md_concussion": "Stuns giants with its club — strongest against bosses.", "md_club": "A heavy club — your hero hits harder in every fight.", "md_quake": "A quake knocks rivals off their feet — The Cyclops cub attacks harder in the Beast Arena.", "md_boulder": "Hides the hero behind a boulder — more hero health.", "md_thick": "Thick hide — more hero defense.", "md_shield": "A wall for the trio — the other two in your Beast Arena trio get more health.", "md_load": "A heavy load — more Marks per expedition.", "md_keys": "Cave keykeeper — a chance to bring a dungeon key.", "md_gems": "Hunts cave gems — a chance to bring a Gem."},
  };
  for (const l of ['uk', 'ru', 'en']) if (I18N[l]) Object.assign(I18N[l].t, TXM[l]);
  const srcBox = () => `<details class="trn-src"><summary>ℹ️ ${T('trn_src_q')}</summary>` +
    `<p>${TMI.f}${TMI.s}${TMI.h} ${T('trn_src_m', { w: T('ex_what'), g: T('pet_golem'), gm: T('mm_scales') })}</p>` +
    `<p>${TMI.sl} ${T('trn_src_sl', { h: T('pet_ghost'), hm: T('mm_shepherd') })}</p>` +
    `<p>${mki()} ${T('trn_src_mk', { c: T('pet_cyc'), o: T('pet_owl'), om: T('mm_mentor') })}</p>` +
    `<p>${RIS('gold')}${RIS('shards')}${RIS('souls')} ${T('trn_src_x')}</p></details>`;
  window.trnOn = live;
  dirty.parena = 1;

  // ---------- вкладка «Дресирувальник» у Вихованцях ----------
  let trnSp = null, exT = 0;
  const exS = { sp: null, land: null, h: 4 };
  function resRow(R) {
    const m = R.tm || {};
    return `<div class="trn-res">${['f', 's', 'h', 'sl'].map((k) => `<span>${TMI[k]} <b>${fmt(m[k] || 0)}</b> ${T('tm_' + k)}</span>`).join('')}<span>${mki()} <b>${fmt(R.tmk || 0)}</b> ${T('tm_mk')}</span></div>${srcBox()}`;
  }
  function exCard(R, P) {
    const E = R.exp, ex = R.ex || [], now = Date.now(), AD = E.ad || {}, G = H.G();
    let h = `<div class="card"><h4>🧭 ${T('ex_t')} · ${ex.length}/${E.slots}</h4>`;
    ex.forEach((x) => {
      const left = Math.max(0, x.end - now), mk = E.lands[x.land], cost = Math.max(1, Math.ceil(left / 3600e3)) * (E.speedAsh || 20);
      const adOk = (AD.n || 0) < (AD.max || 0) && now >= (AD.next || 0), adT = (AD.n || 0) >= (AD.max || 0) ? T('ex_ad_lim') : now < (AD.next || 0) ? T('ex_ad_wait', { t: hms(AD.next - now) }) : '';
      h += `<div class="item trn-ex${left ? '' : ' done'}" style="--loc:url(${LOCI(x.h)})"><div class="ic"><img src="${petImg(x.sp, (P.list[x.sp] || {}).l)}" alt=""></div><div class="info"><div class="nm">${T('pet_' + x.sp)} → ${T('loc_' + x.h)}</div><div class="sub">${T('ex_h', { h: x.h })} · ${TMI[mk]} ${T('tm_' + mk)}${E.soul[x.h] ? ' · ' + TMI.sl + ' ' + Math.round(E.soul[x.h] * 100) + '%' : ''}</div><div class="st">${left ? '⏳ ' + hms(left) : '✅ ' + T('ex_back')}</div></div><div class="acts">${left ? `<button class="btn trn-back" data-exc="${x.sp}">↩ ${T('ex_back_btn')}</button>` : `<button class="btn pri" data-exg="${x.sp}">${T('take')}</button>`}</div>` +
        (left ? `<div class="trn-spd"><button class="btn" data-exad="${x.sp}" ${adOk && !H.busy() ? '' : 'disabled'}>${H.noAd && H.noAd() ? '⏩' : '📺'} ${T('ex_ad_b')}${adT ? ` <small>${adT}</small>` : ''}</button><button class="btn" data-exsp="${x.sp}" data-c="${cost}" ${(G.ash || 0) >= cost && (E.speedN || 0) < (E.speedMax || 5) && !H.busy() ? '' : 'disabled'}>⚡ ⚱️ ${fmt(cost)} <small>${(E.speedN || 0) < (E.speedMax || 5) ? T('ex_sp_left', { l: (E.speedMax || 5) - (E.speedN || 0), m: E.speedMax || 5 }) : T('ex_sp_none')}</small></button></div>` : '') + `</div>`;
    });
    for (let i = ex.length; i < E.slots; i++) h += `<button class="trn-exfree" data-exnew="1"><span>+</span>${T('ex_free')}</button>`;
    if (R.exh) h += `<div class="row trn-hold"><span>📦 ${T('g_hold', { n: R.exh })}</span><button class="btn pri" data-exhold="1">${T('g_hold_btn')}</button></div>`;
    return h + `<p class="hint">${T('ex_hint')}</p>${ex.length ? `<p class="hint">${H.noAd && H.noAd() ? '⏩ ' + T('ex_ad_hn', { m: AD.max || 6 }) : '📺 ' + T('ex_ad_h', { m: AD.max || 6 })}</p>` : ''}</div>`;
  }
  function costLine(need) {
    return `<div class="trn-cost"><span class="trn-cl">${T('trn_cost')}:</span>${need.map(([ic, nm, n, have]) => `<span class="${have >= n ? 'ok' : 'no'}" title="${nm}">${ic} ${fmt(n)}<small>/${fmt(have)}</small></span>`).join('')}</div>${need.some(([, , n, have]) => have < n) ? srcBox() : ''}`; // чогось бракує — одразу видно, де взяти
  }
  // ---------- v4: вітки (⚔️ Напад · 🛡 Захист · ⛏ Здобич), 40 рівнів, майстерність на 20-му назавжди ----------
  const BRI4 = ['⚔️', '🛡', '🧺']; // 🧺 — не ⛏: iconize міняє ⛏ на значок Матеріалу I (критик 05.12)
  const fx = (v) => (v < 1 ? Math.round(v * 1000) / 10 + '%' : '≈' + fmt(v >= 100 ? Math.round(v) : n1(v)));
  const GK = ['ch', 'leg', 'anc', 'eter', 'ess', 'scroll', 'mk', 'souls', 'ash', 'egg', 'mat', 'shards', 'cat', 'tmat', 'gold', 'jack', 'gem', 'key', 'sl'];
  const gList = (sp, o) => GK.filter((k) => o && o[k] > 0).map((k) => T(k === 'egg' ? (sp === 'phoenix' ? 'g_egg_f' : 'g_egg_c') : 'g_' + k, { x: fx(o[k]) })); // очікування за похід 12 год; < 1 — шанс
  const bEff = (b, L) => (b.k === 'loot' ? '' : eff4(b.k, b.v * Math.min(L, 20)));
  const eff4 = (k, v, sp) => T('tbk_' + k, { v: n1(v), a: T('ab_' + ABK[sp || trnSp]) });
  const d2 = (ms) => { const d = new Date(ms || 0); return String(d.getUTCDate()).padStart(2, '0') + '.' + String(d.getUTCMonth() + 1).padStart(2, '0'); };
  const mCtx = (x, v, sp) => { // майстерність ⚔️/🛡: окремо бій героя й Арена звірів (критики 05.12: «бос» в Арені — нуль, решта — наполовину, pa_* — лише Арена)
    const C = (R0() || {}).cfg || {}, half = C.arenaHalf ?? 0.5, t = (k, w) => T('tbk2_' + k, { v: n1(w), a: T('ab_' + ABK[sp]) });
    const pa = x.k.startsWith('pa_'), hero = pa ? T('ctx_none') : t(x.k, v), ar = pa ? t(x.k, v) : x.k === 'bd' ? (C.bdK ? T('ctx_bd', { v: n1(v * C.bdK) }) : T('ctx_none')) : t(x.k, v * half * (x.k === 'cd' ? 5 / 3 : 1)); // 05.12: «бос» в Арені — частина як атака (cfg.bdK)
    return `${T('ctx_hero')}: ${hero} · ${T('ctx_pa')}: ${ar}`;
  };
  const bCtx = (b, L, sp) => { // основа: бій героя й Арена звірів (у вихованця в Арені сила криту з вітки ×5/3) — коло 2 критиків
    const v = b.v * Math.min(L, 20), t = (w) => T('tbk2_' + b.k, { v: n1(w), a: T('ab_' + ABK[sp]) });
    return `${T('ctx_hero')}: ${t(v)} · ${T('ctx_pa')}: ${t(b.k === 'cd' ? v * 5 / 3 : v)}`;
  };
  const mOf = (R, sp, bi) => { const m = ((R.m || {})[sp] || [-1, -1, -1])[bi]; return m >= 0 ? m : -1; };
  function costNeed(R, c, bi) {
    const G = H.G(), mk = R.cfg.matBy[bi], need = [[TMI[mk], T('tm_' + mk), c.mat, (R.tm || {})[mk] || 0], [mki(), T('tm_mk'), c.marks, R.tmk || 0]];
    if (c.soul) need.push([TMI.sl, T('tm_sl'), c.soul, (R.tm || {}).sl || 0]);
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
    if (m >= 0) { const x = ms[m], M = Math.max(0, L - C.base); return `<div class="trn-m on"><b>★ ${T('trn_m_cur', { m: T('mm_' + x.id) })}</b><span class="trn-md">${T('md_' + x.id)}</span><div class="sub">${x.k === 'loot' ? T('trn_gx_lvl') : (M ? `${T('trn_now')}: <b class="up">${mCtx(x, x.v * M, sp)}</b><br>` : '') + T('trn_m_at') + ': ' + mCtx(x, x.v * 20, sp)}</div></div>`; }
    const live = !!R.mLive, open = live && L >= C.base && pl >= C.mPetLv;
    let h = `<div class="trn-ms"><div class="trn-mh">★ ${T('trn_m_t')}${open ? '' : ` · <small>${!live ? T('trn_m_soon', { d: d2(R.mFrom) }) : T(L >= C.base ? 'trn_m_pet' : 'trn_m_lock')}</small>`}</div>`;
    ms.forEach((x, mi) => {
      const egg = sp === 'phoenix' && bi === 2 && !R.fireEgg, what = egg && x.id === 'egg' ? '🔥🥚 ' + T('g_egg_f', { x: '' }) : x.k === 'loot' ? gList(sp, ((R.gm || {})[sp] || [])[mi]).join(' · ') : mCtx(x, x.v * 20, sp);
      h += `<div class="trn-mo"><div><b>${T('mm_' + x.id)}</b><span class="trn-md">${T('md_' + x.id)}</span><small>${T('trn_m_at')}: ${what}</small></div>${egg ? `<em class="trn-soon">${T('trn_m_egg')}</em>` : open ? `<button class="btn" data-tms="${bi}:${mi}">${T('trn_m_pick')}</button>` : ''}</div>`;
    });
    return h + `<p class="hint">${T('trn_m_h')}</p>${live ? '' : `<p class="hint">${T('trn_m_pre', { d: d2(R.mFrom) })}</p>`}</div>`;
  }
  function brCard(R, P) {
    if (!R.brLive) { const d = new Date(R.brFrom || 0), dd = String(d.getUTCDate()).padStart(2, '0') + '.' + String(d.getUTCMonth() + 1).padStart(2, '0'); return `<div class="card"><h4>🪢 ${T('trn_br_soon_t', { d: dd })}</h4><p class="hint">${T('trn_br_soon_h', { d: dd })}</p></div>`; }
    const sps = PETS_ORD.filter((sp) => P.list[sp] && R.br[sp]);
    if (!sps.length) return `<div class="card"><h4>🪢 ${T('trn_br_t')}</h4><p class="hint">${T(PET_GUARD.some((g) => P.list[g]) ? 'trn_nopet0' : 'trn_nopet')}</p></div>`;
    if (!trnSp || !sps.includes(trnSp)) trnSp = sps.includes(P.act) ? P.act : sps[0];
    const sp = trnSp, lv = (R.r || {})[sp] || [0, 0, 0], C = R.cfg, pl = (P.list[sp] || {}).l || 1;
    let h = `<div class="card"><h4>🪢 ${T('trn_br_t')}</h4><div class="trn-sps">${sps.map((s) => `<button class="trn-sp${s === sp ? ' on' : ''}" data-tsp="${s}"><img src="${petImg(s, P.list[s].l)}" alt=""><small>${T('pet_' + s)}</small><em>${((R.r || {})[s] || [0, 0, 0]).join(' · ')}</em></button>`).join('')}</div>`;
    R.br[sp].forEach((b, bi) => { h += sealH(R, P, sp, bi); }); // 05.12 (Влад «Б»): печатка вітки; усе інше — на екрані вітки
    h += `<p class="hint trn-stap">${T('trn_s_tap')}</p>`;
    return h + `<details class="pinfo"><summary>${T('trn_s_how')}</summary><p class="hint">${T('trn_br_hint')}</p><p class="hint">${T('trn_cost_res')}</p></details></div>`;
  }
  // ---------- 05.12 (Влад «Б»): печатки віток, екран вітки й екран «Рівень N!» ----------
  const TRA = (k) => 'assets/trn/' + k + '.webp?v=1', BRE = ['br_atk', 'br_def', 'br_loot'], BRC = ['#ff5a4a', '#4ac8ff', '#8fdc5a'];
  const ringH = (p, c) => { const r = 38, C = 2 * Math.PI * r; return `<svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="${r}" fill="none" stroke="#ffffff18" stroke-width="5"/>${p > 0 ? `<circle cx="42" cy="42" r="${r}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(C * Math.min(1, p)).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 42 42)"/>` : ''}</svg>`; };
  const atkImg = (sp) => 'assets/pa/atk_' + sp + '.webp?v=4'; // 07.12: v4 — Голем без третьої руки
  function upState(R, P, sp, bi) { // чи можна покращити (та сама перевірка, що була на кнопці)
    const lv = (R.r || {})[sp] || [0, 0, 0], L = lv[bi] || 0, c = ((R.nx || {})[sp] || [])[bi], m = mOf(R, sp, bi), pl = (P.list[sp] || {}).l || 1;
    if (!c) return { L, c, m, pl, max: true, ok: false };
    const need = costNeed(R, c, bi), lvOk = pl >= c.petLv, mOk = !c.mast || m >= 0;
    return { L, c, m, pl, need, lvOk, mOk, ok: lvOk && mOk && need.every((x) => x[3] >= x[2]) };
  }
  function sealH(R, P, sp, bi) {
    const b = R.br[sp][bi], C = R.cfg, u = upState(R, P, sp, bi), L = u.L, m = u.m;
    let line = '';
    if (b.k === 'loot') { const g = gList(sp, (R.gx || {})[sp]); line = g.length ? g.slice(0, 2).join(' · ') : T('trn_s0'); }
    else line = L ? `<b class="up">${eff4(b.k, b.v * Math.min(L, C.base), sp)}</b>` : T('trn_s0');
    const mx = m >= 0 ? R.mb[sp][bi][m] : null;
    const chip = mx ? `★ ${T('mm_' + mx.id)}` : L >= C.base - 5 ? `★ ${!R.mLive ? T('trn_s_msoon', { d: d2(R.mFrom) }) : L >= C.base ? (u.pl >= C.mPetLv ? T('trn_s_mpick') : T('trn_m_pet')) : T('trn_m_t')}` : '';
    return `<button class="trn-seal s${bi}" data-tso="${bi}" style="--c:${BRC[bi]}"><span class="trn-ring">${ringH(L / C.max, BRC[bi])}<img src="${TRA(BRE[bi])}" alt=""><em>${L}/${C.max}</em></span>` +
      `<span class="trn-sx"><b>${BRI4[bi]} ${T('trn_b' + bi)} · ${T('tb_' + b.id)}</b><small>${line}</small>${chip ? `<i>${chip}</i>` : ''}</span>` +
      `<span class="trn-sgo${u.ok ? ' on' : ''}">${u.max ? '★' : `▲<br>${L + 1}`}</span></button>`;
  }
  let tsBi = 0;
  function tsRows(R, sp, bi, L, next = true, Lt = L + 1) { // критики 05.12: коротко — назва ліворуч, числа праворуч; Lt — до якого рівня (06.12: «на максимум»)
    const b = R.br[sp][bi], C = R.cfg, m = mOf(R, sp, bi), mx = m >= 0 ? R.mb[sp][bi][m] : null, half = C.arenaHalf ?? 0.5;
    const pct = (v) => '+' + n1(v) + '%', lbl = (k) => T('tbs_' + k, { a: T('ab_' + ABK[sp]) });
    const row = (lb, a, z) => `<div class="ts-r"><small>${lb}</small><div>${a != null ? `<span class="was">${a}</span> <em>→</em> ` : ''}<b class="up">${z}</b></div></div>`;
    if (b.k === 'loot') { const g = gList(sp, (R.gx || {})[sp]); return row(T('trn_gx'), null, g.length ? g.join(' · ') : T('trn_gx0')).replace('class="ts-r"', 'class="ts-r wrap"') + (next ? `<p class="hint">${T('trn_gx_lvl')}</p>` : ''); }
    const pa = (v) => (b.k === 'cd' ? v * 5 / 3 : v), v0 = b.v * Math.min(L, C.base), v1 = b.v * Math.min(Lt, C.base);
    let h = '';
    if (next && L < C.base) h += row(`${T('ctx_hero')} · ${lbl(b.k)}`, L ? pct(v0) : T('trn_none'), pct(v1)) + row(`${T('ctx_pa')} · ${lbl(b.k)}`, L ? pct(pa(v0)) : T('trn_none'), pct(pa(v1)));
    else h += row(`${T('ctx_hero')} · ${lbl(b.k)}${L >= C.base ? ` <i>(${T('trn_s_base')})</i>` : ''}`, null, L ? pct(v0) : T('trn_none')) + row(`${T('ctx_pa')} · ${lbl(b.k)}`, null, L ? pct(pa(v0)) : T('trn_none'));
    if (mx && mx.k !== 'loot' && L >= C.base) {
      const mv = (n) => mx.v * Math.max(0, n - C.base), pk = mx.k.startsWith('pa_');
      const heroV = (n) => (pk ? null : mv(n)), arV = (n) => (pk ? mv(n) : mx.k === 'bd' ? (C.bdK ? mv(n) * C.bdK : null) : mv(n) * half * (mx.k === 'cd' ? 5 / 3 : 1));
      const nm = '★ ' + T('mm_' + mx.id), L1 = next ? Lt : L;
      const r2 = (ctx, f, k) => { const a = f(L), z = f(L1); if (z == null) return ''; return row(`${nm} · ${ctx} · ${lbl(k)}`, next ? (L > C.base ? pct(a) : T('trn_none')) : null, pct(z)); };
      h += r2(T('ctx_hero'), heroV, mx.k) + r2(T('ctx_pa'), arV, mx.k === 'bd' ? 'pa_atk' : mx.k);
    }
    return h;
  }

  function tsH() {
    const R = R0(), G = H.G(), P = G.pet, sp = trnSp, bi = tsBi; if (!R || !sp || !R.br[sp]) return '';
    const b = R.br[sp][bi], C = R.cfg, u = upState(R, P, sp, bi), L = u.L, m = u.m, mx = m >= 0 ? R.mb[sp][bi][m] : null, mxu = ((R.mx || {})[sp] || [])[bi]; // mxu — сервер: до якого рівня вистачає ресурсів (06.12)
    let h = `<div class="ts-tabs">${R.br[sp].map((x, i) => `<button class="${i === bi ? 'on' : ''}" data-tsb="${i}" style="--c:${BRC[i]}"><img src="${TRA(BRE[i])}" alt=""><small>${((R.r || {})[sp] || [0, 0, 0])[i] || 0}</small></button>`).join('')}</div>`;
    h += `<div class="ts-t"><h2>${BRI4[bi]} ${T('trn_b' + bi)} · ${T('tb_' + b.id)}</h2><small>${T('pet_' + sp)} ${'★'.repeat((P.list[sp] || {}).s || 1)}${mx ? ' · ★ ' + T('mm_' + mx.id) : ''}</small></div>`;
    h += `<div class="ts-stage" style="--c:${BRC[bi]}"><i class="ts-glow"></i><img class="ts-emb" src="${TRA(BRE[bi])}" alt=""><img class="ts-pet" src="${petImg(sp, (P.list[sp] || {}).l)}" data-atk="${atkImg(sp)}" alt=""></div>`;
    h += u.max ? `<div class="ts-big"><b>${L} ★</b></div><p class="ts-maxt">${T('trn_max')}</p>` : `<div class="ts-big"><span>${L}</span><em>➜</em><b>${L + 1}</b></div>`;
    h += `<div class="ts-ba">${tsRows(R, sp, bi, L, !u.max)}</div>`;
    h += `<div class="ts-mil" style="--c:${BRC[bi]}"><span>${L}</span><div class="ts-bar"><i style="width:${Math.min(100, L / C.max * 100)}%"></i>${[5, 10, 15, 20, 25, 30, 35].map((x) => `<s class="${x === C.base ? 'm' : ''}${L >= x ? ' on' : ''}" style="left:${x / C.max * 100}%"></s>`).join('')}</div><span>${T('trn_full')}</span></div>`;
    if (L >= C.base - 5 || m >= 0) h += `<div class="ts-m">${mCard(R, sp, bi, L, u.pl)}</div>`;
    if (!u.max) h += `<div class="ts-cost">${costLine(u.need)}${u.lvOk ? '' : `<p class="nr-lack">❗ ${T('trn_petlv', { n: u.c.petLv, p: T('pet_' + sp) })}</p>`}${u.mOk ? '' : `<p class="nr-lack">★ ${R.mLive ? T('trn_m_need') : T('trn_m_soon2', { d: d2(R.mFrom) })}</p>`}<button class="btn${u.ok ? ' pri' : ''} ts-up" id="tsUp" ${u.ok && !H.busy() ? '' : 'disabled'}>${T('trn_up', { r: L + 1 })}</button>${u.ok && mxu && mxu.n >= 2 ? `<button class="btn ts-upm" id="tsUpM" ${H.busy() ? 'disabled' : ''}>▲▲ ${T('trn_upmax', { r: mxu.l, n: mxu.n })}</button>` : ''}</div>`;
    return h;
  }
  let tsLite = false;
  function tsRender() { // лише вміст .ts-in — шар «Рівень N!» і ✕ лишаються (критики 05.12)
    const o = document.getElementById('trnScr'); if (!o) return;
    let nb = o.querySelector('.ts-in');
    if (!nb) { o.insertAdjacentHTML('afterbegin', `<div class="ts-in"></div><button class="ts-x" id="tsX">✕</button>`); nb = o.querySelector('.ts-in'); o.querySelector('#tsX').onclick = () => { o.remove(); haptic('light'); }; }
    const h = tsH(); if (h === nb._h) return; nb._h = h; // 06.12 (критики): той самий вміст — не чіпати (без блимання вихованця й загублених натискань)
    const y = nb.scrollTop; nb.innerHTML = h; nb.scrollTop = y;
    const pet = nb.querySelector('.ts-pet'); if (pet && pet.dataset.atk) { const im = new Image(); im.onload = () => { if (pet.isConnected) pet.src = im.src; }; im.src = pet.dataset.atk; } // поза атаки — коли завантажилась
    nb.querySelectorAll('[data-tsb]').forEach((x) => x.onclick = () => { tsBi = +x.dataset.tsb; haptic('light'); nb.scrollTop = 0; tsRender(); });
    const up = nb.querySelector('#tsUp'); if (up) up.onclick = () => tsUp(); const upm = nb.querySelector('#tsUpM'); if (upm) upm.onclick = () => tsUpMax();
    nb.querySelectorAll('[data-tms]').forEach((x) => x.onclick = () => mPick(x.dataset.tms));
  }

  function trnOpen(bi) {
    const R = R0(); if (!R || !trnSp || !R.br[trnSp]) return;
    tsBi = bi; try { tsLite = (H.fxOn && !H.fxOn()) || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { tsLite = false; }
    const old = document.getElementById('trnScr'); if (old) old.remove();
    const o = document.createElement('div'); o.id = 'trnScr'; o.className = 'trnscr' + (tsLite ? ' lite' : ''); document.body.appendChild(o); tsRender(); haptic('light');
  }
  function tsUpMax() { // 06.12 (Влад): «на максимальну кількість своїх ресурсів» — одне підтвердження з ціною всіх рівнів
    const sp = trnSp, bi = tsBi, R = R0(), x = (((R || {}).mx || {})[sp] || [])[bi]; if (!x || H.busy()) return;
    const br = R.br[sp][bi], C = R.cfg, L0 = ((R.r || {})[sp] || [0, 0, 0])[bi] || 0, pl = ((H.G().pet || {}).list[sp] || {}).l || 1;
    const why = x.l >= C.max ? '' : x.l >= pl + C.petPlus ? T('trn_upmax_r1') : x.l === C.base && mOf(R, sp, bi) < 0 ? (pl < C.mPetLv ? T('trn_upmax_r3') : !R.mLive ? T('trn_m_soon2', { d: d2(R.mFrom) }) + '.' : T('trn_upmax_r2')) : T('trn_upmax_r0'); // та сама черговість, що на сервері (trnUpErr): рівень вихованця → майстерність → ресурси // чому саме до цього рівня — та сама межа, що на сервері (майстерність — як на екрані вітки)
    const ba = br.k === 'loot' ? `<div class="ts-ba"><div class="ts-r wrap"><small>${T('trn_was')}</small><div><span class="was">${gList(sp, (R.gx || {})[sp]).join(' · ') || T('trn_none')}</span></div></div><div class="ts-r wrap"><small>${T('trn_is')} · ${T('trn_12h')}</small><div><b class="up">${gList(sp, x.g).join(' · ') || T('trn_gx_lvl')}</b></div></div></div>` : `<div class="ts-ba">${tsRows(R, sp, bi, L0, true, x.l)}</div>`; // що дасть (⛏ Здобич — похід 12 год на цільовому рівні, з сервера)
    modal(`<img class="trn-qemb" src="${TRA(BRE[bi])}" alt=""><h3>${T('trn_upmax_q', { r: x.l })}</h3><p>${BRI4[bi]} ${T('trn_b' + bi)} · ${T('tb_' + br.id)} — ${T('pet_' + sp)}</p><p class="up">${L0} ➜ ${x.l}</p>${ba}${costLine(costNeed(R, x.c, bi))}<p class="hint">${T('trn_upmax_h')} ${why}</p>`, T('trn_upmax_ok'), () => tsUp(x, L0, sp, bi), null, 'trnupm'); // вид і вітка — ті, для яких відкрито вікно
  }
  function tsUp(x, from, sp = trnSp, bi = tsBi) { // x — прев'ю «на максимум» (з вікна підтвердження) або нічого — один рівень
    const R = R0(), br = R.br[sp][bi], L0 = ((R.r || {})[sp] || [0, 0, 0])[bi] || 0, gx0 = gList(sp, (R.gx || {})[sp]).join(' · '), many = !!(x && x.n > 1);
    const pr = act('trnUp', many ? { sp, bi, n: x.n, from: from ?? L0, to: x.l, pv: x.c } : { sp, bi }, (r) => { // from/to/pv — сервер не дасть вище підтвердженого рівня й не візьме більше показаної ціни (критики 06.12)
      haptic('heavy'); const L1 = (r.out || {}).lvl || L0 + 1, Lf = (r.out || {}).from ?? L1 - 1, R1 = R0() || R, C = R1.cfg; // Lf — з сервера (вікно могло бути застарілим)
      const rows0 = br.k === 'loot' ? '' : tsRows(R, sp, bi, Lf, true, L1); // було → стало за всі рівні разом (сервер міг дати менше, якщо ресурси змінились)
      const ba = br.k === 'loot' ? `<div class="ts-r wrap"><small>${T('trn_was')}</small><div><span class="was">${gx0 || T('trn_none')}</span></div></div><div class="ts-r wrap"><small>${T('trn_is')}</small><div><b class="up">${gList(sp, (R1.gx || {})[sp]).join(' · ') || T('trn_gx_lvl')}</b></div></div>` : rows0;
      paD = null; dirty.pet = 1;
      const o = document.getElementById('trnScr'); if (!o) { toast(`${T('trn_lvlup', { r: L1 })} ${BRI4[bi]} ${T('tb_' + br.id)} — ${T('pet_' + sp)}`); flush(); return; } // екран вітки закрили під час запиту — хоча б тост
      const ok = document.createElement('div'); ok.className = 'ts-ok'; ok.style.setProperty('--c', BRC[bi]);
      const pi = petImg(sp, (H.G().pet.list[sp] || {}).l);
      ok.innerHTML = `<i class="ts-rays"></i><div class="ts-okc"><h1>${T('trn_lvlup', { r: L1 })}</h1><div class="sub">${BRI4[bi]} ${T('trn_b' + bi)} · ${T('tb_' + br.id)} — ${T('pet_' + sp)}${L1 - Lf > 1 ? ` · ${Lf} ➜ ${L1}` : ''}</div><img class="ts-oemb" src="${TRA(BRE[bi])}" alt=""><img class="ts-opet" src="${atkImg(sp)}" onerror="this.onerror=null;this.src='${pi}'" alt=""><div class="ts-ba">${ba}</div>${many && (r.out || {}).n && r.out.n < x.n ? `<p class="hint">${T('trn_upmax_less', { a: r.out.n, b: x.n })}</p>` : ''}${L1 === C.base ? `<p class="hint">★ ${T('trn_m_h')}</p>` : ''}<button class="btn pri" id="tsOk">${T('trn_more')}</button></div><button class="ts-x" id="tsOkX">✕</button>`;
      o.appendChild(ok); const off = () => { ok.remove(); haptic('light'); tsRender(); }; ok.querySelector('#tsOk').onclick = off; ok.querySelector('#tsOkX').onclick = off;
      setTimeout(tsRender, 0); flush(); // критики 05.12: перемалювати, коли act уже зняв «зайнято» — інакше кнопка лишалась сірою
    });
    if (many && pr && pr.then) pr.then((r) => { if (!r && H.sync) setTimeout(() => H.sync(true), 50); }); // 06.12 (критики): будь-яка помилка «на максимум» (вікно застаріло) — свіжі дані, щоб ▲▲ не лишалась зі старою ціною
  }

  function mPick(v) { // майстерність — з екрана вітки (те саме вікно підтвердження)
    const [bi, mi] = v.split(':').map(Number), sp = trnSp, x = R0().mb[sp][bi][mi];
    modal(`<div class="big">★</div><h3>${T('trn_m_q', { m: T('mm_' + x.id) })}</h3><p>${T('pet_' + sp)} · ${BRI4[bi]} ${T('trn_b' + bi)}</p><p>${T('md_' + x.id)}</p><p class="up">${T('trn_m_at')}${x.k === 'loot' ? ' (' + T('trn_12h') + ')' : ''}: ${x.k === 'loot' ? gList(sp, ((R0().gm || {})[sp] || [])[mi]).join(' · ') : mCtx(x, x.v * 20, sp)}</p><p class="hint">${T('trn_m_qh')}</p>`, T('trn_m_ok'), () => act('trnMast', { sp, bi, mi }, () => { haptic('heavy'); const what = x.k === 'loot' ? gList(sp, ((R0().gm || {})[sp] || [])[mi]).join(' · ') : mCtx(x, x.v * 20, sp); paD = null; dirty.pet = 1; setTimeout(tsRender, 0); setTimeout(() => modal(`<div class="trn-upfx"><img src="${petImg(sp, (H.G().pet.list[sp] || {}).l)}" alt=""><i></i></div><h3>★ ${T('trn_m_res')}: ${T('mm_' + x.id)}</h3><p>${BRI4[bi]} ${T('trn_b' + bi)}</p><p class="up">${T('trn_m_at')}: ${what}</p>`, 'OK', null, null, 'trnmres'), 50); flush(); }), null, 'trnm');
  }
  window.trnSec = function () {
    const G = H.G(); if (!live() || !G || !G.pet) return '';
    const R = R0(), P = G.pet;
    clearTimeout(exT);
    const nx = Math.min(...(R.ex || []).map((x) => x.end - Date.now()).filter((x) => x > 0), 6e4);
    if ((R.ex || []).length) exT = setTimeout(() => { dirty.pet = 1; flush(); }, Math.max(1e3, nx + 500));
    const tst = H.V().test ? `<div class="row trn-test">${[['trn', '+матеріали'], ['exp', 'походи — вдома'], ['pa', 'бої Арени знову'], ['trnReset', 'вітки з нуля']].map(([k, n]) => `<button class="btn" data-ttg="${k}">🧪 ${n}</button>`).join('')}</div>` : ''; // лише тестовий сервер
    return `<div class="card trn-hd"><h4>🪢 ${T('trn_t')}</h4><p class="hint">${T('trn_intro')}</p>${resRow(R)}${tst}</div>` + exCard(R, P) + brCard(R, P);
  };

  // вікно «Відправити в похід»: вихованець, земля, тривалість — усе видно одразу (червона лінія 1: гравець бачить, що дасть дія)
  function exFree(R, P) { const bz = new Set((R.ex || []).map((x) => x.sp)); return PETS_ORD.filter((sp) => P.list[sp] && !PET_GUARD.includes(sp) && sp !== P.act && !bz.has(sp)); }
  function gxH(R, sp, h) { // ⛏ Здобич у вікні походу: очікування для вибраної тривалості (з 12 год за GHM / GRM)
    const o = (R.gx || {})[sp], C = R.cfg || {}; if (!o || !Object.keys(o).length) return `<span class="trn-no">🧺 ${T('trn_gx0')}</span>`;
    const RARE = { leg: 1, anc: 1, eter: 1, ess: 1, scroll: 1, ash: 1, egg: 1, jack: 1, sl: 1, cat: 1, gem: 1, key: 1 }, k = (C.ghm || {})[h] ?? 1, kr = (C.grm || {})[h] ?? 1, y = {};
    for (const x in o) y[x] = o[x] * (RARE[x] ? kr : k);
    const g = gList(sp, y); return g.length ? `<span>🧺 ${g.join(' · ')}</span>` : `<span class="trn-no">🧺 ${T('trn_gx0')}</span>`;
  }
  function exBody() { // 05.12 (Влад): три локації — 4 / 8 / 12 год, кожна зі своїм виглядом; під обраною — що там можна знайти; окремо — що шукати
    const R = R0(), P = H.G().pet, E = R.exp, C = R.cfg || {}, pets = exFree(R, P), sp = exS.sp, home = E.home[sp];
    const y4 = ((R.exY || {})[sp] || {})[exS.land] || 0, nOf = (hh) => Math.round(y4 * (E.base[hh] || E.base[4]) / E.base[4]), mk = E.lands[exS.land];
    const inPa = ((R.pa || {}).team || []).includes(sp), pl = (P.list[sp] || {}).l || 1, feedT = Math.min(2, Math.floor(Math.min(pl, 29) / 10));
    const det = (hh) => { const rr = (C.grm || {})[hh] ?? 1;
      return `<div class="exl-d"><b>${T('ex_find', { p: T('pet_' + sp) })}</b><div class="exl-g"><span>${TMI[mk]} ${T('ex_mat', { m: T('tm_' + mk), n: nOf(hh) })}</span><span>${mki()} ${T('ex_marks2', { k: E.marks[hh] })}</span><span>${RIS('m' + (feedT + 1))} ${T('ex_feed2', { f: E.feed[hh] })}</span>${E.soul[hh] ? `<span>${TMI.sl} ${T('tm_sl')} — ${Math.round(E.soul[hh] * 100)}%</span>` : ''}</div>` +
        `<div class="exl-gx">${gxH(R, sp, hh)}</div>${Object.keys((R.gx || {})[sp] || {}).length ? `<small class="exl-r r${rr >= 1 ? 2 : rr > 0 ? 1 : 0}">${T(rr >= 1 ? 'ex_rare1' : rr > 0 ? 'ex_rare5' : 'ex_rare0')}</small>` : ''}</div>`; };
    return `<h3>🧭 ${T('ex_t')}</h3><div class="exm-l">${T('ex_who')}</div><div class="exm-row">${pets.map((s) => `<button class="exm-opt${s === sp ? ' on' : ''}" data-exs="${s}"><img src="${petImg(s, P.list[s].l)}" alt=""><span>${T('pet_' + s)}</span><small>${T('lvl', { n: P.list[s].l })}</small></button>`).join('')}</div>` +
      `<div class="exm-l">${T('ex_what')}</div><div class="exm-row exm-mats">${['w', 's', 'm'].map((l) => `<button class="exm-opt exm-mat${l === exS.land ? ' on' : ''}" data-exl="${l}">${TMI[E.lands[l]]}<span>${T('tm_' + E.lands[l])}</span>${home === l ? `<em>${T('ex_home')}</em>` : ''}</button>`).join('')}</div>` +
      `<div class="exm-l">${T('ex_where')}</div><div class="exl-list">${E.hours.map((hh) => `<button class="exl${hh === exS.h ? ' on' : ''}" data-exh="${hh}" style="--loc:url(${LOCI(hh)})"><span class="exl-t"><b>${T('loc_' + hh)}</b><em>⏳ ${T('ex_h', { h: hh })}</em></span>${hh === exS.h ? `<small>${T('locd_' + hh)}</small>` : ''}</button>` + (hh === exS.h ? det(hh) : '')).join('')}</div>` +
      (inPa ? `<p class="hint warn">${T('ex_pa_warn', { p: T('pet_' + sp) })}</p>` : '');
  }
  function exBind() {
    const b = document.getElementById('exBox'); if (!b) return;
    const re = () => { b.innerHTML = exBody(); exBind(); };
    b.querySelectorAll('[data-exs]').forEach((x) => x.onclick = () => { exS.sp = x.dataset.exs; exS.land = (R0().exp.home || {})[exS.sp] || exS.land; haptic('light'); re(); });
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
  const LG = () => { try { return (H.lang && H.lang()) || 'uk'; } catch (e) { return 'uk'; } }; // критик 05.12: LANG — усередині game.js, модуль його не бачить
  const slotNm = (k) => { try { return ((I18N[LG()] || I18N.uk).slot || {})[k] || ''; } catch (e) { return ''; } };
  const rarNm = (r) => { try { return ((I18N[LG()] || I18N.uk).rar || [])[r] || ''; } catch (e) { return ''; } }; // назви рідкостей — як у Сумці
  function glH(sp, g) { // що принесла ⛏ Здобич
    if (!g || !Object.keys(g).length) return '';
    const L = [], G = H.G();
    if (g.it) g.it.forEach((x) => L.push(`<span class="rar${x.r}">${x.r >= 6 ? '✨ ' : ''}${esc(slotNm(x.slot))} <small>(${esc(rarNm(x.r))})</small>${x.at === 'vault' ? ' · ' + T('g_vault') : x.at === 'hold' ? ' · 📦' : x.at === 'dis' ? ' · 🔩' : ''}</span>`));
    const n = (k, ic) => { if (g[k]) L.push(`${ic} +${fmt(g[k])}`); };
    if (g.ch) L.push(T('g_ch2', { n: g.ch })); n('ess', RIS('ess')); if (g.scroll) L.push(`📜 +${g.scroll}`); n('mk', mki()); n('souls', RIS('souls')); n('ash', RIS('ash'));
    if (g.egg) L.push(`<img class="egg-l" src="${EGGI(g.egg === 'f' ? 'f' : 'c')}" alt=""> ${g.egg === 'f' ? T('egg_f') : '+1'}`); if (g.mat) L.push(`${RIS('m' + (g.mat[0] + 1))} +${fmt(g.mat[1])}`); n('shards', RIS('shards')); n('cat', RIS('cat'));
    if (g.tmat) L.push(`${TMI[g.tmat[0]]} +${g.tmat[1]}`); if (g.gold) L.push(`${g.jack ? T('g_jackpot') + ' ' : ''}${RIS('gold')} +${fmt(g.gold)}`); if (g.gem) L.push(`💍 +${g.gem[1]}`); if (g.key) L.push(`🗝️ +${g.key[1]}`); if (g.sl) L.push(TMI.sl + ' +1');
    void G; return `<div class="trn-gl"><b>🧺 ${T('g_got')}</b><div>${L.join(' · ')}</div></div>`;
  }
  window.trnBind = function (E) {
    if (document.getElementById('trnScr')) setTimeout(tsRender, 0); // 06.12 (критики): вкладку перемальовано новими даними (sync після «ціна змінилась», повернення з походу) — екран вітки теж, щоб ▲▲ не лишалась зі старою ціною
    if (!live()) return;
    E.querySelectorAll('[data-exnew]').forEach((b) => b.onclick = () => { haptic('light'); exNew(); });
    E.querySelectorAll('[data-ttg]').forEach((b) => b.onclick = () => act('testGive', { k: b.dataset.ttg }, () => { toast('🧪 ✓'); paD = null; dirty.pet = 1; }));
    E.querySelectorAll('[data-exg]').forEach((b) => b.onclick = () => act('expClaim', { sp: b.dataset.exg }, (r) => {
      const o = r.out || {}; haptic('heavy');
      const gl0 = o.gl || {}, big = (gl0.it || []).filter((x) => x.r >= 5 && x.at !== 'dis').sort((a, b) => b.r - a.r)[0]; // прадавня чи вічна — вікном на весь екран (правило Влада 01.12)
      const main = `<p>${T('ex_got', { p: T('pet_' + o.sp), n: o.n, m: TMI[o.mat] + ' ' + T('tm_' + o.mat) })}${o.soul ? ' · ' + TMI.sl : ''}</p><p class="hint">${T('tm_mk')} ${mki()} +${o.marks}${o.feedN ? ' · +' + o.feedN + ' ' + RIC('m' + ((o.feedT | 0) + 1)) : ''}</p>`;
      const rare = big ? { to: H.itImg && H.itImg(big, big.r), glow: (H.RAR[big.r] || {}).c, name: rarNm(big.r) + ' · ' + slotNm(big.slot) } : gl0.scroll ? { to: 'assets/res/scroll.webp', glow: '#c9a2ff', name: T('g_scroll', { x: '+' + gl0.scroll }) } : gl0.egg ? { to: EGGI(gl0.egg === 'f' ? 'f' : 'c'), glow: gl0.egg === 'f' ? '#ff7a2f' : '#ffd36a', name: gl0.egg === 'f' ? T('egg_f') : T('g_egg_c', { x: '+1' }) } : gl0.jack ? { to: 'assets/res/gold.webp', glow: '#ffd36a', name: T('g_jackpot') } : null; // коло 2: рідкісне (Сувій, яйце, скарб) — теж вікном
      if (rare && rare.to && window.astFx && H.fxOn && H.fxOn()) { window.astFx({ win: true, from: petImg(o.sp, (H.G().pet.list[o.sp] || {}).l), to: rare.to, c0: '#9a8cc7', glow: rare.glow || '#ffd36a', name: rare.name, sub: T('ex_rare', { p: T('pet_' + o.sp) }), html: glH(o.sp, gl0) + main, btn: 'OK', skip: T('hfx_skip'), close: T('m_close'), haptic }); dirty.pet = 1; return; }
      modal(`<div class="exl-hero" style="--loc:url(${LOCI(o.h)})"><img src="${petImg(o.sp, (H.G().pet.list[o.sp] || {}).l)}" alt=""><b>${T('loc_' + o.h)}</b></div><h3>${T('ex_got', { p: T('pet_' + o.sp), n: o.n, m: TMI[o.mat] + ' ' + T('tm_' + o.mat) })}</h3>${o.soul ? `<p class="trn-soul">${TMI.sl} ${T('ex_got_soul').replace('💠', '').trim()}</p>` : ''}${glH(o.sp, o.gl)}${H.G().maxStage >= ((R0().pa || {}).stage || 10) && ((R0().pa || {}).team || []).length < 3 && ((R0().pa || {}).w || (R0().pa || {}).l) ? `<p class="hint">🐾 ${T('ex_pa_back')}</p>` : ''}<p class="hint">${T('tm_mk')} ${mki()} +${o.marks}${o.feedN ? ' · +' + o.feedN + ' ' + RIC('m' + ((o.feedT | 0) + 1)) : ''}</p>`, 'OK', null, null, 'exgot');
      dirty.pet = 1;
    }));
    E.querySelectorAll('[data-exc]').forEach((b) => b.onclick = () => {
      const sp = b.dataset.exc;
      modal(`<div class="big">🧭</div><h3>${T('ex_cancel_q', { p: T('pet_' + sp) })}</h3><p class="hint">${T('ex_cancel_h')}</p>`, T('ex_cancel_btn'), () => act('expCancel', { sp }, () => { haptic('light'); dirty.pet = 1; }), null, 'excancel');
    });
    E.querySelectorAll('[data-tsp]').forEach((b) => b.onclick = () => { trnSp = b.dataset.tsp; haptic('light'); dirty.pet = 1; flush(); });
    E.querySelectorAll('[data-tso]').forEach((b) => b.onclick = () => trnOpen(+b.dataset.tso)); // 05.12 (Влад «Б»): екран вітки
    E.querySelectorAll('[data-exsp]').forEach((b) => b.onclick = () => { const sp = b.dataset.exsp, c = +b.dataset.c, k = (R0().exp || {}).speedAsh || 20; // 05.12: прискорення за Попіл — з підтвердженням (дорого)
      modal(`<div class="exl-hero" style="--loc:url(${LOCI(((R0().ex || []).find((x) => x.sp === sp) || {}).h || 4)})"><img src="${petImg(sp, (H.G().pet.list[sp] || {}).l)}" alt=""></div><h3>${T('ex_speed_q', { p: T('pet_' + sp) })}</h3><p class="hint">${T('ex_speed_h', { k })}</p><p class="hint">${T('ex_sp_lim', { l: Math.max(0, ((R0().exp || {}).speedMax || 5) - ((R0().exp || {}).speedN || 0)), m: (R0().exp || {}).speedMax || 5 })}</p>`, T('ex_speed_ok', { c: '⚱️ ' + fmt(c) }), () => act('expSpeed', { sp, max: c }, () => { haptic('medium'); dirty.pet = 1; }), null, 'exspeed'); });
    E.querySelectorAll('[data-exad]').forEach((b) => b.onclick = () => { const sp = b.dataset.exad; if (!H.adGo) return toast(T('ad_soon')); if (H.errCtx) H.errCtx({ ad_gap: T('ex_ad_gap'), ad_limit: T('ex_ad_lim2') }); Promise.resolve(act('adIntent', { k: 'exp:' + sp }, () => H.adGo('exp:' + sp))).finally(() => H.errCtx && H.errCtx(null)); }); // 05.12: реклама −1 год походу; 10.12: свої тексти помилок (раніше — «для яйця»)
    E.querySelectorAll('[data-exhold]').forEach((b) => b.onclick = () => act('expHold', {}, (r) => { haptic('medium'); toast(T('vault_took', { n: (r.out || {}).n || 0 })); dirty.pet = 1; }));
    E.querySelectorAll('[data-tup]').forEach((b) => b.onclick = () => { const bi = +b.dataset.tup, sp = trnSp, R = R0(), br = R.br[sp][bi], L0 = ((R.r || {})[sp] || [0, 0, 0])[bi] || 0; act('trnUp', { sp, bi }, (r) => {
      haptic('heavy'); const L1 = (r.out || {}).lvl || L0 + 1, R1 = R0() || R, m = mOf(R1, sp, bi), mx = m >= 0 ? R1.mb[sp][bi][m] : null, C = R1.cfg;
      const was = br.k === 'loot' ? gList(sp, (R.gx || {})[sp]).join(' · ') : (bEff(br, L0) || T('trn_none')) + (mx && mx.k !== 'loot' && L0 > C.base ? ' · ' + mCtx(mx, mx.v * (L0 - C.base), sp) : '');
      const is = br.k === 'loot' ? (gList(sp, (R1.gx || {})[sp]).join(' · ') || T('trn_gx_lvl')) : bEff(br, L1) + (mx && mx.k !== 'loot' && L1 > C.base ? ' · ' + mCtx(mx, mx.v * (L1 - C.base), sp) : '');
      modal(`<div class="trn-upfx"><img src="${petImg(sp, (H.G().pet.list[sp] || {}).l)}" alt=""><i></i></div><h3>${BRI4[bi]} ${T('tb_' + br.id)} · ${T('trn_lvl', { r: L1, n: C.max })}</h3><div class="trn-ba"><div><small>${T('trn_was')}</small><b>${was || T('trn_none')}</b></div><span>→</span><div><small>${T('trn_is')}</small><b class="up">${is}</b></div></div>${L1 === C.base ? `<p class="hint">★ ${T('trn_m_h')}</p>` : ''}`, 'OK', null, null, 'trnup'); paD = null; dirty.pet = 1; }); });
    E.querySelectorAll('[data-tms]').forEach((b) => b.onclick = () => { const [bi, mi] = b.dataset.tms.split(':').map(Number), sp = trnSp, x = R0().mb[sp][bi][mi];
      modal(`<div class="big">★</div><h3>${T('trn_m_q', { m: T('mm_' + x.id) })}</h3><p>${T('pet_' + sp)} · ${BRI4[bi]} ${T('trn_b' + bi)}</p><p class="up">${T('trn_m_at')}${x.k === 'loot' ? ' (' + T('trn_12h') + ')' : ''}: ${x.k === 'loot' ? gList(sp, ((R0().gm || {})[sp] || [])[mi]).join(' · ') : mCtx(x, x.v * 20, sp)}</p><p class="hint">${T('trn_m_qh')}</p>`, T('trn_m_ok'), () => act('trnMast', { sp, bi, mi }, () => { haptic('heavy'); const what = x.k === 'loot' ? gList(sp, ((R0().gm || {})[sp] || [])[mi]).join(' · ') : mCtx(x, x.v * 20, sp); setTimeout(() => modal(`<div class="trn-upfx"><img src="${petImg(sp, (H.G().pet.list[sp] || {}).l)}" alt=""><i></i></div><h3>★ ${T('trn_m_res')}: ${T('mm_' + x.id)}</h3><p>${BRI4[bi]} ${T('trn_b' + bi)}</p><p class="up">${T('trn_m_at')}: ${what}</p>`, 'OK', null, null, 'trnmres'), 50); paD = null; dirty.pet = 1; }), null, 'trnm'); });
  };

  // ---------- Арена звірів (підвкладка Арени) ----------
  let paD = null, paLoading = false, paView = 'main', paTopD = null, paTopAt = 0;
  const paImg = (sp) => petImg(sp, 30); // у бою всі — як вихованці 30 рівня
  const mini = (p) => `<span class="pa-mini" title="${T('pet_' + p.sp)}"><img src="${paImg(p.sp)}" alt=""><small>${p.l ? T('pa_lv', { n: p.l }) + ' ' : ''}${p.s}★${p.a ? ' 🪢' + p.a : ''}${p.rk ? ' ★' : ''}</small></span>`; // l — рівень (з 14.12) // v4: a — сума рівнів ⚔️ + 🛡, rk — є майстерність
  function paLoad() { if (paLoading) return; paLoading = true; api('pa', {}).then((r) => { paD = r.out; }).catch((e) => { toast(errT(e)); paD = { err: 1 }; }).finally(() => { paLoading = false; dirty.parena = 1; flush(); }); }
  let paTopBusy = false;
  function paTopLoad() { if (paTopBusy) return; paTopBusy = true; api('paTop', {}).then((r) => { paTopD = r.out; paTopAt = Date.now(); }).catch((e) => { toast(errT(e)); paTopD = { rows: [], err: 1, pot: 0 }; paTopAt = Date.now(); }).finally(() => { paTopBusy = false; dirty.parena = 1; flush(); }); } // критик 04.12: помилка — показ з 🔄, а не нескінченні запити
  function weekLeft() { const n = new Date(Date.now()), d = (7 - n.getUTCDay()) % 7; let t = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + d, 19); if (t <= Date.now()) t += 7 * 864e5; return t - Date.now(); }
  window.PA_TOP = { ash: () => PA_ASH.map(([from, to, ash]) => ({ from, to, ash })), left: weekLeft }; // 27.12: для вкладки «Арена звірів» у Рейтингах (game.js renderRank)
  window.paRender = function () {
    const el = document.getElementById('p-parena'); if (!el) return;
    const R = R0(); if (!R || !R.live) { el.innerHTML = `<div class="empty">${T('trn_soon')}</div>`; return; }
    const G = H.G(), A = R.pa || {}, P = G.pet || { list: {} };
    if (G.maxStage < (A.stage || 10)) { el.innerHTML = `<div class="empty">${T('pa_unlock', { n: A.stage || 10 })}</div>`; return; }
    if (!H.fxOn || H.fxOn()) paPreload();
    if (paView === 'top') return paTopView(el, A);
    if (!paD) { el.innerHTML = `<div class="empty">${T('loading')}</div>`; paLoad(); return; }
    if (paD.err) { el.innerHTML = `<div class="empty">${T('pa_err')}</div><div class="row"><button class="btn" id="paRetry">🔄 ${T('refresh')}</button></div>`; document.getElementById('paRetry').onclick = () => { paD = null; paRender(); }; return; }
    const me = paD.me || A.snap, myP = paD.power || 0;
    let h = `<div class="card arenah"><div><b>🐾 ${paD.rating || 1000}</b><span>${T('pa_rating')}</span></div><div><b>⚔️ ${A.left}/${A.daily}</b><span>${T('pa_left')}</span></div><div><b>${mki()} ${fmt(R.tmk || 0)}</b><span>${T('tm_mk')}</span></div></div>`;
    h += `<p class="hint" style="margin:0 0 6px">${T('pa_wl', { w: A.w || 0, l: A.l || 0 })}</p><div class="row" style="margin:0 0 8px"><button class="btn" id="paDefB">${T('pa_defs_b')}</button><button class="btn" id="paTopB">🏆 ${T('pa_top')}</button></div>`;
    h += `<div class="card"><h4>${T('pa_team_t')}${me ? ` · <span class="sub">${T('pa_power', { n: fmt(myP) })}</span>` : ''}</h4>`;
    if (me) h += `<div class="pa-team">${me.map((p) => `<div class="pa-slot"><img src="${paImg(p.sp)}" alt=""><b>${T('pet_' + p.sp)}</b><small>${p.l ? T('pa_lv', { n: p.l }) + ' · ' : ''}${'★'.repeat(p.s)}</small><small class="g">${(() => { const l = (R.r || {})[p.sp] || [0, 0, 0]; return l[0] || l[1] ? '⚔️' + l[0] + ' · 🛡' + l[1] : '—'; })()}</small></div>`).join('')}</div>`;
    else h += `<p class="hint">${T('pa_team_none')}</p>`;
    if (!me && (A.w || A.l)) h += `<p class="hint">${T('pa_last')}</p>`;
    h += `<div class="row"><button class="btn${me ? '' : ' pri'}" id="paTeamB">${T('pa_team_edit')}</button></div></div>`;
    if (paD.quiet) h += `<p class="hint pa-quiet">⏸ ${T('pa_quiet')}</p>`;
    h += `<h4 class="pa-h">${T('pa_opps')}</h4>`;
    (paD.opps || []).forEach((o, i) => {
      const c = o.power > myP * 1.05 ? '#e0484e' : o.power < myP * 0.95 ? '#56c271' : '#f2c14e';
      h += `<div class="item pa-opp" style="border-left-color:${c}"><div class="info"><div class="nm">${esc(o.name)}</div><div class="sub">${T('lvl', { n: o.lvl })} · ${o.bot ? `<i class="pa-shadow">👤 ${T('pa_bot')}</i>` : '🐾 ' + o.rating}${o.bot || paD.quiet ? '' : (() => { const e = 1 / (1 + Math.pow(10, ((Number(o.rating) || 1000) - (Number(paD.rating) || 1000)) / 400)); return ` · <span class="pa-exp">${T('pa_exp', { w: '+' + Math.round(32 * (1 - e)), l: '−' + Math.round(32 * e) })}</span>`; })()} · <span style="color:${c}">${fmt(o.power)}</span></div><div class="pa-minis">${(o.team || []).map(mini).join('')}</div></div><div class="acts"><button class="btn pri" data-paf="${i}" ${A.left && me && !H.busy() ? '' : 'disabled'}>${T('pa_fight')}</button></div></div>`;
    });
    h += `<div class="row"><button class="btn" id="paRef">🔄 ${T('pa_refresh')}</button><button class="btn" id="paTk" ${me && G.ash >= A.ticket && !H.busy() ? '' : 'disabled'}>🎟️ ${T('pa_ticket')} ⚱️ ${A.ticket}</button></div><p class="hint">${me ? T('pa_ticket_h') : T('pa_need3')}</p>`;
    h += `<div class="card"><p class="hint" style="margin:0">${T('pa_intro')}</p><p class="hint">${T('pa_rules', { n: A.daily })} ${T('pa_pair_h')}</p><p class="hint">${T('pa_elo')}</p></div>`;
    el.innerHTML = h;
    const db = document.getElementById('paDefB'); if (db) db.onclick = () => { haptic('light'); paDefs(); };
    const tb = document.getElementById('paTopB'); if (tb) tb.onclick = () => { haptic('light'); paView = 'top'; if (!paTopD || Date.now() - paTopAt > 3e4) paTopD = null; paRender(); };
    document.getElementById('paTeamB').onclick = () => paTeamPick();
    document.getElementById('paRef').onclick = () => act('paRefresh', {}, (r) => { paD = r.out; haptic('light'); });
    document.getElementById('paTk').onclick = () => act('paTicket', {}, (r) => { haptic('medium'); toast('🎟️ +1'); });
    el.querySelectorAll('[data-paf]').forEach((b) => b.onclick = () => act('paFight', { i: +b.dataset.paf, n: ((paD.opps || [])[+b.dataset.paf] || {}).name }, (r) => { haptic('medium'); paPlay(r.out); paD = null; }));
  };
  // 14.12 (Влад: «як нараховується рейтинг»): захисти тижня — хто нападав, чим скінчилось, скільки рейтингу (сервер paDefs, лише читання)
  let paDefBusy = false;
  function paDefs() {
    if (paDefBusy) return; paDefBusy = true;
    api('paDefs', {}).then((r) => {
      const d = r.out || {}, p2 = (n) => String(n).padStart(2, '0'), tm = (t) => { const x = new Date(t); return `${p2(x.getDate())}.${p2(x.getMonth() + 1)} ${p2(x.getHours())}:${p2(x.getMinutes())}`; }, sg = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
      const rows = (d.rows || []).map((x) => `<div class="rrow"><span class="nm"><b>${esc(x.name)}</b><small class="sub">${tm(x.t)}</small></span><span class="v">${x.ok ? '🛡 ' + T('pa_def_ok') : '💀 ' + T('pa_def_lost')}<small style="opacity:.7"> · ${x.rated ? sg(x.ch) : T('pa_def_unr')}</small></span></div>`).join('');
      modal(`<h3>${T('pa_defs_t')}</h3>${d.n ? `<p class="hint">${T('pa_defs_sum', { n: d.n, won: d.won || 0, rp: sg(d.rp || 0), lost: d.lost || 0, rm: sg(d.rm || 0) })}</p>${rows ? `<p class="sub">${T('pa_defs_last', { n: (d.rows || []).length })}</p><div class="rank pa-rank">${rows}</div>` : ''}` : `<p class="hint">${T(d.err ? 'pa_err' : 'pa_defs_none')}</p>`}<p class="hint">${T('pa_elo')}</p>`, 'OK');
    }).catch((e) => toast(errT(e))).finally(() => { paDefBusy = false; });
  }
  function paTopView(el, A) {
    if (!paTopD) { el.innerHTML = `<div class="row"><button class="btn" id="paBack">${T('pa_back')}</button></div><div class="empty">${T('loading')}</div>`; document.getElementById('paBack').onclick = () => { paView = 'main'; paRender(); }; paTopLoad(); return; }
    const d = paTopD, row = (r) => `<div class="rrow${r.me ? ' me' : ''}"><span class="pl">${!r.cp ? '—' : r.cp <= 3 ? ['🥇', '🥈', '🥉'][r.cp - 1] : r.cp}</span><span class="nm"><b>${esc(r.name)}</b>${r.me ? ` <small>(${T('pa_you')})</small>` : ''}<small class="sub">${T('lvl', { n: r.lvl })} · ${T('pa_fights_n', { n: r.f })}</small></span><span class="v pv"><small class="pg">${Number(r.v) > 0 ? '+' : ''}${r.v}${r.cp ? ' ✅' : ''}</small><small class="pr">${r.r}</small></span><span class="pz">${r.usd ? '$' + Number(r.usd).toFixed(2) : ''}</span></div>`; // 17.12: сума в $ не обрізається (гравець: «не видно яка нагорода в $»)
    let h = `<div class="row"><button class="btn" id="paBack">${T('pa_back')}</button><button class="btn" id="paTopR">🔄 ${T('refresh')}</button></div><div class="card"><h4>🏆 ${T('pa_top')}</h4>${d.err ? '' : `<p class="hint">${d.pot > 0 ? T('pa_pot', { u: Number(d.pot).toFixed(2), n: d.cn || 25 }) : T('pa_pot0')}</p>`}<p class="hint">${T('pa_top_h', { n: d.min || A.cashMin || 10 })}</p>${(() => { const mn = d.min || A.cashMin || 10, m = d.me; return `<p class="hint" style="margin-bottom:0">${T('pa_ash_h', { n: mn })}</p><div class="chips">${PA_ASH.map(([x, y, a]) => `<span class="chip">${x === y ? x : x + '–' + y}: ⚱️${a}</span>`).join('')}</div><p class="hint">${T('pa_ok_h', { n: mn })}</p>${d.err || !m ? '' : `<p class="sub">${m.cp ? T('pa_ok_me') : (m.f || 0) < mn ? T('pa_need_f', { k: mn - (m.f || 0) }) : T('pa_need_g')}</p>`}`; })()}${d.pot > 0 && d.cashNeed && (d.cashN || 0) < d.cashNeed ? `<p class="hint warn">${T('pa_cash_need', { n: d.cashNeed, k: d.cashN || 0 })}</p>` : ''}<p class="sub">⏳ ${tLeft(weekLeft())}</p></div>`;
    h += '<div class="rank pa-rank">' + (d.rows.length ? d.rows.map(row).join('') : `<div class="empty">${T(d.err ? 'pa_err' : 'pa_top_empty')}</div>`) + '</div>';
    if (d.me && !d.rows.some((r) => r.me)) h += '<div class="rank pa-rank" style="margin-top:8px">' + row(d.me) + '</div>';
    el.innerHTML = h;
    document.getElementById('paBack').onclick = () => { paView = 'main'; haptic('light'); paRender(); };
    document.getElementById('paTopR').onclick = () => { paTopD = null; paRender(); };
  }
  function paTeamPick() {
    const R = R0(), P = H.G().pet, bz = new Set((R.ex || []).map((x) => x.sp)), sps = PETS_ORD.filter((sp) => P.list[sp] && R.br[sp]);
    let sel = ((R.pa || {}).team || []).filter((sp) => sps.includes(sp) && !bz.has(sp));
    const body = () => `<h3>🐾 ${T('pa_team_pick')}</h3><div class="exm-row">${sps.map((sp) => { const b = bz.has(sp), on = sel.includes(sp); return `<button class="exm-opt${on ? ' on' : ''}" data-pts="${sp}" ${b ? 'disabled' : ''}><img src="${paImg(sp)}" alt=""><span>${T('pet_' + sp)}</span><small>${b ? '🧭 ' + T('pa_busy') : (PA2 ? T('pa_lv', { n: P.list[sp].l || 1 }) + ' · ' : '') + P.list[sp].s + '★'}</small>${on ? `<em>✓ ${sel.indexOf(sp) + 1}</em>` : ''}</button>`; }).join('')}</div><p class="hint">${sel.length}/3</p>`;
    const bind = () => { const b = document.getElementById('paPick'); if (!b) return; b.querySelectorAll('[data-pts]').forEach((x) => x.onclick = () => { const sp = x.dataset.pts; sel = sel.includes(sp) ? sel.filter((y) => y !== sp) : sel.length < 3 ? [...sel, sp] : sel; haptic('light'); b.innerHTML = body(); bind(); }); };
    modal(`<div id="paPick">${body()}</div>`, T('save'), () => { if (sel.length !== 3) { toast(T('pa_pick3')); return false; } act('paTeam', { team: sel }, () => { haptic('medium'); toast(T('pa_team_ok')); paD = null; }); }, bind, 'pateam');
  }

  // ---------- повтор бою Арени звірів: «як у Героях» (Влад 05.12) ----------
  // події сервера: [t, сторона нападника, № нападника, № цілі, число, тип]; тип 0 удар · 1 крит · 2 уміння · 3 ухилення · 5 відродження цілі (число — здоров'я) · 6 ціль вибула.
  // Події одного ходу мають той самий час і нападника — показуємо їх одним ходом: нападник підбігає (Сова — б'є здалеку), б'є, повертається.
  // Анімація (Влад 05.12 «додай анімацію, відмалюй для всіх»): поза атаки кожного виду (assets/pa/atk_*), ефекти ударів і вмінь (assets/pa/fx_*), дихання, струс поля, вихід на арену, відродження, вибув.
  const PA_A = (k) => 'assets/pa/' + k + '.webp?v=4';
  const PA_FX = { wolf: 'slash', golem: 'slash', raven: 'slash', owl: 'slash', ghost: 'slash', phoenix: 'slash', cyc: 'slash' }; // звичайний удар — нейтральні кігті в кольорі виду (критик 05.12: ефекти вмінь — лише на вміннях)
  const PA_SK = { wolf: 'bite', cyc: 'stomp', raven: 'dbl' }; // уміння (тип 2)
  const PA_RANGED = { owl: 1 };
  const PA_IDLE = { wolf: 1, golem: 1, owl: 1, ghost: 1, phoenix: 1 }; // копії звичайних поз без білих плям — лише для бою
  let paPre = false;
  const paPreload = () => { if (paPre) return; paPre = true; try { ['wolf', 'golem', 'raven', 'owl', 'ghost', 'phoenix', 'cyc'].forEach((sp) => { new Image().src = PA_A('atk_' + sp);  }); ['slash', 'crit', 'bite', 'stomp', 'skin', 'dbl', 'sight', 'mist', 'reb', 'ko'].forEach((k) => { new Image().src = PA_A('fx_' + k); }); new Image().src = 'assets/pets/pa_bg.webp?v=1'; } catch (e) { } };
  let paSpd = 2;
  function paPlay(o) {
    if (!o || !o.ev) return;
    let lite = false; try { lite = (H.fxOn && !H.fxOn()) || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { }
    if (!lite) paPreload();
    const U = [o.me.map((p) => ({ ...p, cur: p.hp })), o.opp.team.map((p) => ({ ...p, cur: p.hp }))];
    const old = document.getElementById('paFx'); if (old) old.remove();
    const fx = document.createElement('div'); fx.id = 'paFx'; fx.className = 'pafx' + (lite ? ' lite' : '');
    const POS = [[[24, 20], [33, 48], [24, 76]], [[76, 20], [67, 48], [76, 76]]]; // ліворуч — твоя трійка, праворуч — суперник (середній — трохи попереду, як загони в Героях)
    const unit = (sd, i) => { const p = U[sd][i], [x, y] = POS[sd][i]; return `<div class="pu s${sd} pu-in" data-u="${sd}:${i}" style="left:${x}%;top:${y}%;--d:${(i * 0.12 + sd * 0.05).toFixed(2)}s;--bd:${(Math.random() * 1.6).toFixed(2)}s"><div class="pu-b"><div class="pu-h"><img class="pu-i" src="${paImg(p.sp)}"${PA_IDLE[p.sp] ? ` data-idle="${PA_A('idle_' + p.sp)}"` : ''} alt=""><img class="pu-a" src="${PA_A('atk_' + p.sp)}" alt=""></div></div><div class="pu-fx"></div><div class="pu-fl"></div><div class="pu-hp"><i style="width:100%"></i><span>${Math.round(p.cur)}</span></div><small>${T('pet_' + p.sp)}${p.l ? ' ' + p.l : ''} ${'★'.repeat(p.s)}</small></div>`; };
    fx.innerHTML = `<div class="pafx-top"><b>🐾 ${T('pa_t')}</b><span class="pafx-ctl"><button class="btn" id="paSpd">×${paSpd}</button><button class="btn" id="paSkip">${T('pa_skip')} ⏭</button></span></div>` +
      `<div class="pafx-names"><b class="pafx-me">${esc(T('pa_you'))}</b><i>${T('pa_vs')}</i><b class="pafx-op">${esc(o.opp.name)}</b></div>` +
      `<div class="pafx-field" id="paField">${[0, 1].map((sd) => U[sd].map((_, i) => unit(sd, i)).join('')).join('')}<div class="pafx-fl"></div><div class="pafx-ban" id="paBan">⚔️ ${T('pa_go')}</div></div>` +
      `<div class="pafx-q"><small>${T('pa_queue')}</small><div id="paQ"></div></div><div class="pafx-res" id="paRes"></div>`;
    fx.style.overflowY = 'auto'; // критик 05.12: на низьких вікнах кнопка OK підсумку — в межах прокрутки
    document.body.appendChild(fx);
    const field = fx.querySelector('#paField');
    fx.querySelectorAll('.pu-in').forEach((x) => { const off = () => x.classList.remove('pu-in'); x.addEventListener('animationend', (e) => { if (e.animationName === 'puIn') off(); }); setTimeout(off, 1600); });
    fx.querySelectorAll('.pu-i[data-idle]').forEach((m) => { const im = new Image(); im.onload = () => { if (m.isConnected) m.src = im.src; }; im.src = m.dataset.idle; }); // критики 05.12: чиста копія — лише коли завантажилась
    fx.querySelectorAll('.pu-a').forEach((m) => { const ok = () => { const h = m.closest('.pu-h'); if (h && m.naturalWidth) h.classList.add('ok'); }; if (m.complete) ok(); else m.addEventListener('load', ok); });
    const el = (sd, i) => fx.querySelector(`[data-u="${sd}:${i}"]`);
    let quiet = false; // «Пропустити»: решта ходів — без цифр і анімацій
    const kS = () => (paSpd >= 4 ? 0.5 : paSpd >= 2 ? 0.75 : 1); // критик 05.12: ефекти коротшають разом із ходом
    const once = new Set(); const bannerOnce = (key, txt) => banner(txt, key);
    const draw = (sd, i) => { const p = U[sd][i], e = el(sd, i); if (!e) return; const pct = Math.max(0, Math.min(100, p.cur / p.hp * 100)); e.querySelector('.pu-hp i').style.width = pct + '%'; e.querySelector('.pu-hp span').textContent = Math.max(0, Math.round(p.cur)); e.classList.toggle('ko', !!p.ko); e.classList.toggle('low', pct > 0 && pct < 30); };
    const flL = field.querySelector('.pafx-fl'), flS = {}; // критик 05.12: цифри — над усіма вихованцями
    const float = (sd, i, txt, cls) => { if (quiet) return; const e = el(sd, i); if (!e || !flL) return; const fr = field.getBoundingClientRect(), r = (e.querySelector('.pu-b') || e).getBoundingClientRect(), n = document.createElement('span'); n.className = 'pafx-n ' + (cls || ''); n.textContent = txt; n.style.left = Math.round(r.left - fr.left + r.width * (0.35 + Math.random() * 0.3)) + 'px'; const kk = sd + ':' + i, now = Date.now(), st = flS[kk] && now - flS[kk].t < 450 ? (flS[kk].n + 1) % 3 : 0; flS[kk] = { t: now, n: st }; n.style.top = Math.max(4, Math.round(r.top - fr.top + r.height * 0.3 - st * 28)) + 'px'; const f = flL; const d = Math.round(1100 * kS()); n.style.animationDuration = d + 'ms'; f.appendChild(n); { const w = n.offsetWidth, fw = field.clientWidth, x = parseFloat(n.style.left); n.style.left = Math.round(Math.max(w / 2 + 4, Math.min(fw - w / 2 - 4, x))) + 'px'; } setTimeout(() => n.remove(), d + 100); };
    const vfx = (sd, i, k, cls, by) => { if (quiet || lite) return; const e = el(sd, i); if (!e) return; const f = e.querySelector('.pu-fx'), m = document.createElement('img'); m.onerror = () => m.remove(); m.src = PA_A('fx_' + k); m.alt = ''; m.className = 'vfx ' + (cls || '') + (by ? ' t-' + by : ''); m.style.setProperty('--r', (Math.random() * 50 - 25).toFixed(0) + 'deg'); if (sd === 0) m.style.setProperty('--sx', '-1'); const d = Math.round((/huge/.test(cls || '') ? 900 : 550) * kS()); m.style.animationDuration = d + 'ms'; f.appendChild(m); setTimeout(() => m.remove(), d + 50); }; // дзеркало — за стороною нападника (sd — ціль)
    const anim = (node, cls, ms) => { if (quiet || lite || !node) return; node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); setTimeout(() => node.classList.remove(cls), ms); };
    const shake = (sd, i) => { const e = el(sd, i); if (e) anim(e.querySelector('.pu-h'), 'hit', 300); };
    const quake = (big) => { if (paSpd < 4) anim(field, big ? 'quake2' : 'quake', big ? 420 : 300); };
    let bOn = false, bEnd = 0, bT = 0, bK = -1; // критики 05.12: банер — у межах свого ходу; кілька вмінь одного ходу — одним рядком; наступний хід чекає
    const banner = (txt, key) => { if (quiet || lite || paSpd >= 4) return; if (key) { if (once.has(key)) return; once.add(key); } const b = fx.querySelector('#paBan'); if (!b) return; const d = Math.round(900 * kS());
      if (bOn && bK === k) { if (!b.textContent.includes(txt)) b.textContent += ' · ' + txt; } else b.textContent = txt; bK = k; b.classList.toggle('multi', b.textContent.includes(' · ')); // критик 05.12: кілька вмінь — менший шрифт і перенос, не за край екрана // один хід — один рядок; новий хід — новий банер
      b.style.animationDuration = d + 'ms'; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); bOn = true; bEnd = Date.now() + d; clearTimeout(bT); bT = setTimeout(() => { b.classList.remove('on'); bOn = false; }, d); };
    const big = () => !lite && paSpd < 4; // банер видно — у цифрі лише значок
    const SKN = (sp) => T('pa_sk_' + sp);
    // ходи: послідовні події з тим самим часом і нападником
    const ev = o.ev, G = []; for (const e of ev) { const g = G[G.length - 1]; if (g && g[0][0] === e[0] && g[0][1] === e[1] && g[0][2] === e[2]) g.push(e); else G.push([e]); }
    const done1 = new Set(); // критик 05.12: «Пропустити» посеред ходу — подія не губиться й не грається двічі
    const apply = (e) => {
      if (done1.has(e)) return; done1.add(e);
      const [, sd, ai, ti, v, ty] = e, tg = 1 - sd, T0 = U[tg][ti], A0 = U[sd][ai];
      if (ty <= 2) {
        T0.cur = Math.max(0, T0.cur - v); draw(tg, ti); shake(tg, ti);
        vfx(tg, ti, ty === 2 ? (PA_SK[A0.sp] || 'slash') : 'slash', ty === 2 ? 'big' : ''); // критики 05.12: звичайний удар — нейтральний, без кольору вміння
        if (ty === 1) { if (A0.sp === 'owl') { vfx(tg, ti, 'sight', 'big'); bannerOnce('owl', SKN('owl')); } else { vfx(tg, ti, 'crit', 'big'); quake(true); } }
        if (ty === 2) { banner(SKN(A0.sp)); if (A0.sp === 'cyc') quake(true); }
        if (T0.sp === 'golem' && T0.cur > 0) { vfx(tg, ti, 'skin', 'soft'); bannerOnce('golem', SKN('golem')); }
        float(tg, ti, (ty === 2 ? (PETIC[A0.sp] || '✨') + ' ' + (big() ? '' : SKN(A0.sp) + ' ') : '') + '−' + v + (ty === 1 ? '!' : ''), ty === 1 ? 'crit' : ty === 2 ? 'sp' : '');
      } else if (ty === 3) { vfx(tg, ti, 'mist', 'big'); const x = el(tg, ti); anim(x && x.querySelector('.pu-h'), 'dodge', 500); float(tg, ti, big() ? '💨' : '💨 ' + T('pa_ev_dodge'), 'mis'); banner(SKN('ghost')); }
      else if (ty === 5) { T0.cur = v; draw(tg, ti); vfx(tg, ti, 'reb', 'huge'); float(tg, ti, big() ? '🔥' : '🔥 ' + T('pa_ev_reb'), 'sp'); anim(el(tg, ti), 'reb', 900); banner(SKN('phoenix')); }
      else if (ty === 6) { T0.cur = 0; T0.ko = 1; draw(tg, ti); vfx(tg, ti, 'ko', 'huge'); float(tg, ti, '💀', 'ko'); }
    };
    const queue = (k) => { const q = document.getElementById('paQ'); if (!q) return; q.innerHTML = G.slice(k, k + 7).map((g, j) => { const [, sd, ai] = g[0]; return `<img class="q s${sd}${j ? '' : ' now'}" src="${paImg(U[sd][ai].sp)}" alt="">`; }).join(''); };
    let k = 0, done = false, tm = 0;
    const finish = () => {
      if (done) return; done = true; clearTimeout(tm); quiet = true;
      for (const g of G) g.forEach(apply); k = G.length;
      fx.querySelectorAll('.pu').forEach((x) => { x.classList.remove('act', 'atk', 'tgt'); x.style.transform = ''; });
      queue(G.length);
      const win = !!o.win; fx.querySelectorAll('.pu.s' + (win ? 0 : 1)).forEach((x) => { if (!x.classList.contains('ko')) x.classList.add('win'); });
      const rw = o.rw || {}, d = Number(o.delta) || 0, res = document.getElementById('paRes');
      res.innerHTML = `<div class="pafx-rb ${o.win ? 'win' : 'lose'}"><h3>${o.win ? '🏆 ' + T('pa_win') : T('pa_lose')}</h3>${o.bot || o.quiet || o.pair ? `<p class="hint">${T(o.bot ? 'pa_bot_res' : o.pair ? 'pa_pair' : 'pa_quiet')}</p>` : o.rating != null ? `<p>${T('pa_delta', { d: (d > 0 ? '+' : '') + d, r: o.rating })}</p>` : ''}<p>${(rw.n ? T('pa_rw', { mk: rw.mk || 0, mki: mki(), n: rw.n, m: TMI[rw.mat] || '' }) : '+' + (rw.mk || 0) + ' ' + mki())}</p><button class="btn pri" id="paOk">OK</button></div>`;
      res.classList.add('on'); fx.classList.add('fin'); haptic(o.win ? 'heavy' : 'light');
      document.getElementById('paOk').onclick = () => { fx.remove(); dirty.parena = 1; flush(); };
      const sk = document.getElementById('paSkip'), sp = document.getElementById('paSpd'); if (sk) sk.style.visibility = 'hidden'; if (sp) sp.style.visibility = 'hidden';
    };
    const step = () => {
      if (done) return; if (bOn) { const w = Math.min(1200, bEnd - Date.now()); if (w > 30) { tm = setTimeout(step, w); return; } } // хід чекає, поки дочитається банер
      fx.querySelectorAll('.pu.tgt').forEach((x) => x.classList.remove('tgt')); // критик 05.12: ціль піднята лише на свій хід
 if (k >= G.length) { tm = setTimeout(finish, 600); return; }
      const g = G[k++], [, sd, ai, ti] = g[0], a = el(sd, ai), t = el(1 - sd, ti), ms = 760 / paSpd, sp = U[sd][ai].sp;
      queue(k - 1);
      if (a && t && !U[sd][ai].ko) {
        const ra = a.getBoundingClientRect(), rt = t.getBoundingClientRect(), far = PA_RANGED[sp], kx = lite ? 0 : far ? 0.12 : 0.62;
        a.classList.add('act', 'atk'); a.style.transition = `transform ${Math.round(ms * 0.3)}ms cubic-bezier(.3,.0,.4,1)`; a.style.transform = `translate(${Math.round((rt.left - ra.left) * kx)}px,${Math.round((rt.top - ra.top) * kx)}px) scale(1.08)`;
        if (far && !quiet && !lite) { const b = document.createElement(g.some((e) => e[5] === 1) ? 'img' : 'i'); if (b.tagName === 'IMG') { b.onerror = () => b.remove(); b.alt = ''; b.src = PA_A('fx_sight'); } b.className = 'pa-bolt' + (b.tagName === 'IMG' ? '' : ' orb'); const fr = field.getBoundingClientRect(); b.style.left = (ra.left + ra.width / 2 - fr.left) + 'px'; b.style.top = (ra.top + ra.height * 0.4 - fr.top) + 'px'; b.style.setProperty('--tx', Math.round(rt.left - ra.left) + 'px'); b.style.setProperty('--ty', Math.round(rt.top - ra.top) + 'px'); b.style.animationDuration = Math.round(ms * 0.32) + 'ms'; field.appendChild(b); setTimeout(() => b.remove(), ms); }
        tm = setTimeout(() => {
          if (done) return; t.classList.add('tgt'); g.forEach((e, j) => setTimeout(() => { if (!done) apply(e); }, j * Math.round(ms * 0.16)));
          if (g.some((e) => e[5] === 1)) haptic('light');
          tm = setTimeout(() => { if (done) return; a.style.transition = `transform ${Math.round(ms * 0.3)}ms ease-out`; a.style.transform = ''; a.classList.remove('atk'); tm = setTimeout(() => { a.classList.remove('act'); step(); }, Math.round(ms * 0.36)); }, Math.round(ms * 0.34));
        }, Math.round(ms * 0.3));
      } else { g.forEach(apply); step(); }
    };
    document.getElementById('paSkip').onclick = finish;
    document.getElementById('paSpd').onclick = (e) => { paSpd = paSpd >= 4 ? 1 : paSpd * 2; e.currentTarget.textContent = '×' + paSpd; haptic('light'); };
    queue(0); banner('⚔️ ' + T('pa_go')); tm = setTimeout(step, 1100);
  }

  // ---------- журнал ----------
  try {
    LOGT.exp = (a) => T('log_exp', { p: T('pet_' + a[0]), l: T('loc_' + a[2]), h: a[2], n: a[3], m: TME[{ w: 'f', s: 's', m: 'h' }[a[1]]] || '', s: a[4] ? T('log_exps') : '' }); // 05.12: місце — локація за тривалістю
    LOGT.adExp = (a) => T('log_adexp', { p: T('pet_' + a[0]), m: a[1] });
    LOGT.trn = (a) => { const br = ((R0() || {}).br || {})[a[0]]; return T('log_trn', { p: T('pet_' + a[0]), b: br ? T('tb_' + br[a[1]].id) : '#' + (a[1] + 1), r: a[2] }) + (a[3] > 1 ? ' (+' + a[3] + ')' : ''); };
    LOGT.trnM = (a) => { const mb = ((R0() || {}).mb || {})[a[0]]; return T('log_trnm', { p: T('pet_' + a[0]), m: mb ? T('mm_' + mb[a[1]][a[2]].id) : '★' }); };
    LOGT.pa = (a) => T(a[0] ? 'log_pa_w' : 'log_pa_l', { n: esc(a[1] || '') });
    if (LGF.pet) for (const k of ['exp', 'trn', 'trnM', 'adExp']) if (!LGF.pet.includes(k)) LGF.pet.push(k);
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
.trn-src{margin:6px 0 2px;font-size:12px;color:var(--mut)}.trn-src summary{cursor:pointer;color:var(--gold);list-style:none;display:inline-block}.trn-src summary::-webkit-details-marker{display:none}.trn-src[open] summary{margin-bottom:4px}.trn-src p{margin:3px 0;line-height:1.35}.trn-src b{color:var(--text)}.trn-src img{vertical-align:-3px}
.trn-cost{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;font-size:13px;margin:6px 0 2px}.trn-cost .trn-cl{color:var(--mut);font-size:12px}.trn-cost .no{color:var(--red)}.trn-cost small{opacity:.6;font-size:11px}
.trn-test{flex-wrap:wrap;gap:6px}.trn-test .btn{flex:1 1 auto;font-size:12px;padding:6px 8px}
.trn-upfx{position:relative;width:120px;height:120px;margin:0 auto 6px;display:grid;place-items:center}.trn-upfx img{width:100%;height:100%;object-fit:contain;position:relative;z-index:1;animation:trnPop .6s var(--ease,ease) both}.trn-upfx i{position:absolute;inset:8%;border-radius:50%;background:radial-gradient(circle,#f2c14e66 0%,#f2c14e00 70%);animation:trnGlow 1.6s ease-in-out infinite}
@keyframes trnPop{0%{transform:scale(.6);opacity:0}70%{transform:scale(1.08);opacity:1}100%{transform:none}}@keyframes trnGlow{0%,100%{transform:scale(.9);opacity:.6}50%{transform:scale(1.15);opacity:1}}
.trn-ba{display:flex;align-items:center;gap:8px;margin:8px 0;text-align:center}.trn-ba div{flex:1;padding:8px;border-radius:10px;background:var(--panel2)}.trn-ba small{display:block;color:var(--mut);font-size:11px}.trn-ba span{color:var(--gold);font-size:18px}
.pa-shadow{font-style:normal;color:var(--mut)}.pa-quiet{color:#ffb15a}
.trn-back{font-size:12px;padding:6px 10px}
.trn-bar{position:relative;height:6px;border-radius:3px;background:#ffffff14;margin:6px 0;overflow:hidden}.trn-bar i{position:absolute;inset:0 auto 0 0;background:var(--gold)}.trn-bar s{position:absolute;top:0;bottom:0;width:2px;background:#fff8}
.trn-ms{margin-top:6px;padding:6px 8px;border-radius:10px;background:#8e44ad14;border:1px dashed #b07cd855}.trn-mh{font-size:12px;color:#d6b4ff;margin-bottom:4px}.trn-mh small{color:var(--mut)}
.trn-mo{display:flex;align-items:center;gap:8px;padding:5px 0;border-top:1px solid #ffffff10}.trn-mo>div{flex:1;min-width:0}.trn-mo b{display:block;font-size:13px}.trn-md{display:block;font-size:12px;line-height:1.35;color:#d8cbb4;margin:1px 0 2px}.trn-m.on .trn-md{margin:3px 0}.trn-mo small{display:block;color:var(--mut);font-size:11px}.trn-mo .btn{padding:4px 10px;font-size:12px}
.trn-soon{font-style:normal;font-size:11px;color:#ffb15a;border:1px solid #ffb15a66;border-radius:8px;padding:2px 8px}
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
.pa-rank .rrow{display:flex;align-items:center;gap:8px;padding:7px 10px;border-bottom:1px solid var(--line);font-size:13px}.pa-rank .rrow.me{background:#f2c14e14}.pa-rank .pl{width:26px;text-align:center}.pa-rank .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pa-rank .nm small.sub{display:block;color:var(--mut);font-size:11px}.pa-rank .v{font-weight:700;white-space:nowrap}.pa-rank .pl,.pa-rank .v,.pa-rank .pz{flex:none;overflow:visible;text-overflow:clip}.pa-rank .pv{text-align:right;line-height:1.25}.pa-rank .pv small{display:block;position:static;margin:0}.pa-rank .pv .pg{font-size:13px}.pa-rank .pv .pr{font-size:11px;font-weight:400;color:var(--mut)}.pa-rank .pz{width:54px;text-align:right;font-weight:800;font-size:14px;color:var(--gold);white-space:nowrap}
.pafx{position:fixed;inset:0;z-index:19;background:linear-gradient(180deg,#0b090dcc 0%,#0b090d55 35%,#0b090dee 100%),url(assets/pets/squad_hall.webp) center/cover #0b090d;display:flex;flex-direction:column;padding:max(12px,env(safe-area-inset-top)) 10px 16px;color:var(--text)}
.pafx-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.pafx-ar{flex:1;display:flex;align-items:center;gap:4px}
.pafx-sd{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0}.pafx-vs{color:var(--gold);font-weight:800;font-size:13px;opacity:.8}
.pafx-nm{font-weight:700;font-size:13px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pafx-tm{display:flex;gap:4px}.pafx-tm img{width:28px;height:28px;object-fit:contain;opacity:.55;border-radius:8px}.pafx-tm img.cur{opacity:1;box-shadow:0 0 0 1px var(--gold)}.pafx-tm img.ko{filter:grayscale(1);opacity:.25}
.pafx-pet{position:relative;width:min(40vw,170px);aspect-ratio:1;display:grid;place-items:center}.pafx-pet img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 6px 14px #000a)}.pafx-pet.ko img{filter:grayscale(1) brightness(.5);transform:rotate(-8deg);transition:.3s}
.pafx-pet.hit{animation:pafxHit .28s}@keyframes pafxHit{0%,100%{transform:none}25%{transform:translateX(-6px)}60%{transform:translateX(5px)}}
.pafx-fl{position:absolute;inset:0;pointer-events:none;z-index:6}.pafx-n{position:absolute;top:30%;transform:translateX(-50%);font-weight:800;font-size:18px;color:#ff6b6b;text-shadow:0 2px 4px #000;animation:pafxUp 1.1s ease-out forwards;white-space:nowrap}
.pafx-n.crit{color:var(--gold);font-size:22px}.pafx-n.sp{color:#8fd0ff}.pafx-n.mis{color:#cfc7d8;font-size:14px}.pafx-n.ko{font-size:30px}
@keyframes pafxUp{0%{opacity:0;margin-top:10px}15%{opacity:1}100%{opacity:0;margin-top:-50px}}
.pafx-pn{font-size:13px}.pafx-hp{position:relative;width:88%;height:12px;border-radius:7px;background:#ffffff14;overflow:hidden}.pafx-hp i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#c0392b,#56c271);transition:width .2s}.pafx-hp span{position:relative;display:block;text-align:center;font-size:10px;line-height:12px;text-shadow:0 1px 2px #000}
.pafx-res{display:none}.pafx-res.on{display:block}.pafx-rb{margin-top:10px;padding:14px;border-radius:14px;background:var(--panel);border:1px solid var(--line);text-align:center}.pafx-rb.win{border-color:#f2c14e99}.pafx-rb h3{margin:0 0 6px}.pafx-rb.win h3{color:var(--gold)}
/* 05.12 (Влад): локації походів, прискорення, бій «як у Героях» */
.trn-res .hic,.trn-cost .hic,.exl-g .hic,.trn-gl .hic,.trn-ex .sub .hic,.pafx-rb .hic{width:18px;height:18px;vertical-align:-4px}
.trn-ex{position:relative;flex-wrap:wrap;overflow:hidden;background:linear-gradient(90deg,var(--panel) 30%,#1a141ccc 70%,#1a141c88),var(--loc) right center/auto 100% no-repeat}
.trn-spd{flex:1 0 100%;display:flex;gap:6px;margin-top:6px}.trn-spd .btn{flex:1;font-size:12px;padding:5px 6px}.trn-spd small{display:block;font-size:10px;opacity:.7}
.exl-list{display:flex;flex-direction:column;gap:6px;margin:4px 0}
.exl{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:78px;padding:8px 10px;border-radius:12px;border:1px solid var(--line);color:#fff;text-align:left;font:inherit;cursor:pointer;
  background:linear-gradient(90deg,#0b090ddd 0%,#0b090d99 45%,#0b090d22 100%),var(--loc) center/cover;box-shadow:inset 0 0 0 1px #ffffff08}
.exl.on{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold) inset,0 4px 14px #f2c14e22}
.exl-t{display:flex;align-items:baseline;gap:8px;width:100%}.exl-t b{font-size:15px;text-shadow:0 1px 3px #000}.exl-t em{margin-left:auto;font-style:normal;font-size:12px;color:var(--gold);background:#0b090daa;border-radius:8px;padding:1px 7px}
.exl small{max-width:78%;font-size:11px;line-height:1.3;color:#e8e0ee;text-shadow:0 1px 2px #000}
.exl-d{margin:-2px 0 4px;padding:8px 10px;border-radius:0 0 12px 12px;border:1px solid #f2c14e55;border-top:0;background:#f2c14e0d;font-size:13px}
.exl-d>b{display:block;color:var(--gold);font-size:12px;margin-bottom:4px}.exl-g{display:flex;flex-wrap:wrap;gap:4px 12px}.exl-gx{margin-top:4px;font-size:12px;color:#ffe9b0}
.exl-r{display:block;margin-top:4px;font-size:11px}.exl-r.r0{color:var(--mut)}.exl-r.r1{color:#8fd0ff}.exl-r.r2{color:#d6b4ff}
.exm-mat .hic{width:26px;height:26px}.exm-mats .exm-opt{padding:4px;flex-direction:row;justify-content:center;gap:4px;flex-wrap:wrap}.exm-mats em{flex:1 0 100%}
#exBox .exm-opt img{width:34px;height:34px}#exBox .exm-row{margin:2px 0}#exBox .exm-l{margin-top:6px}
.exl:not(.on){min-height:46px;justify-content:center}
.petinc .egg-i{width:40px!important;height:40px!important;vertical-align:middle!important}
.exl-hero{position:relative;height:110px;margin:-4px -4px 8px;border-radius:12px;background:linear-gradient(0deg,#0b090dcc,#0b090d00 60%),var(--loc) center/cover;display:flex;align-items:flex-end;justify-content:space-between;padding:6px 10px}
.exl-hero img{height:92px;width:92px;object-fit:contain;filter:drop-shadow(0 4px 10px #000c)}.exl-hero b{color:var(--gold);font-size:13px;text-shadow:0 1px 3px #000}
.hint.warn{color:#ffb15a}
.pafx{background:linear-gradient(180deg,#0b090dee 0%,#0b090d33 14%,#0b090d22 80%,#0b090dee 100%),url(assets/pets/pa_bg.webp?v=1) center/cover #0b090d}
.pafx-ctl{display:flex;gap:6px}.pafx-ctl .btn{padding:5px 10px;font-size:12px}
.pafx-names{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;padding:0 4px}.pafx-names b{max-width:42%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pafx-names .pafx-me{color:#8fd0ff}.pafx-names .pafx-op{color:#ff8a8a}.pafx-names i{font-style:normal;color:var(--gold);font-size:12px}
.pafx-field{position:relative;flex:1;min-height:min(300px,50vh);margin:4px 0}
.pu{position:absolute;width:min(27vw,118px);transform:none;margin:calc(min(27vw,118px) * -.55) 0 0 calc(min(27vw,118px) * -.5);display:flex;flex-direction:column;align-items:center;gap:2px;z-index:1;will-change:transform}
.pu.act{z-index:3}.pu.tgt{z-index:5}.pu.act .pu-b::before{content:'';position:absolute;inset:6% 6% -2%;border-radius:50%;background:radial-gradient(closest-side,#f2c14e55,#f2c14e00);z-index:-1}
.pu-b{position:relative;width:100%;aspect-ratio:1}.pu-b img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 8px 8px #000b)}
.pu.s1 .pu-b img{transform:scaleX(-1)}
.pu-b::after{content:'';position:absolute;left:18%;right:18%;bottom:2%;height:10%;border-radius:50%;z-index:-2}.pu.s0 .pu-b::after{background:radial-gradient(closest-side,#3aa0ff88,#3aa0ff00)}.pu.s1 .pu-b::after{background:radial-gradient(closest-side,#ff4a4a88,#ff4a4a00)}
.pu-b.hit{animation:pafxHit .28s}
.pu-hp{position:relative;width:86%;height:9px;border-radius:5px;background:#000a;overflow:hidden;box-shadow:0 0 0 1px #ffffff22}.pu-hp i{position:absolute;inset:0 auto 0 0;transition:width .2s}.pu.s0 .pu-hp i{background:linear-gradient(90deg,#2d7fd4,#5fc0ff)}.pu.s1 .pu-hp i{background:linear-gradient(90deg,#c0392b,#ff7a6b)}
.pu-hp span{position:absolute;inset:0;font-size:8px;line-height:9px;text-align:center;color:#fff;text-shadow:0 1px 1px #000}
.pu small{font-size:10px;color:#f4ecd8;text-shadow:0 1px 2px #000;white-space:nowrap}
.pu.low .pu-hp{box-shadow:0 0 0 1px #ff5a5a88}
.pu.ko .pu-i{filter:grayscale(.85) brightness(.62);opacity:.85;transition:.35s}.pu.ko .pu-a{opacity:0!important}.pu.ko .pu-hp,.pu.ko small{opacity:.45}
.pu.reb .pu-b{animation:pafxReb .8s}@keyframes pafxReb{0%{filter:none}40%{filter:drop-shadow(0 0 16px #ff8a2f) brightness(1.5)}100%{filter:none}}
.pu-fl{position:absolute;left:0;right:0;top:0;height:70%;pointer-events:none;z-index:4}
.pafx-q{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:12px;background:#0b090dcc;border:1px solid var(--line)}.pafx-q small{color:var(--mut);font-size:11px;white-space:nowrap}
#paQ{display:flex;gap:4px;overflow:hidden}#paQ img{width:30px;height:30px;object-fit:contain;border-radius:8px;background:#ffffff0a;padding:1px}#paQ img.s0{box-shadow:0 0 0 1px #5fc0ff88}#paQ img.s1{box-shadow:0 0 0 1px #ff7a6b88}#paQ img.s1{transform:scaleX(-1)}#paQ img.now{width:36px;height:36px}#paQ img.now.s0{box-shadow:0 0 0 2px #5fc0ff,0 3px 0 0 var(--gold)}#paQ img.now.s1{box-shadow:0 0 0 2px #ff7a6b,0 3px 0 0 var(--gold)}
.pafx-res.on{position:relative;z-index:6}.pafx.fin .pafx-q{display:none}
/* 05.12 (Влад): анімація бою — вихід на арену, дихання, поза атаки, ефекти, струс, відродження, вибув, перемога */
.pu-in{animation:puIn .6s cubic-bezier(.2,.9,.3,1.15) both;animation-delay:var(--d)}.pu.s0{--from:-60vw}.pu.s1{--from:60vw}
@keyframes puIn{0%{opacity:0;translate:var(--from) 0}100%{opacity:1;translate:0 0}}
.pu-b{animation:puIdle 2.6s ease-in-out infinite;animation-delay:var(--bd)}@keyframes puIdle{0%,100%{translate:0 0;scale:1}50%{translate:0 -4px;scale:1.025}}
.pu.ko .pu-b,.pu.atk .pu-b{animation:none}
.pu-h{position:relative;width:100%;height:100%}.pu-h img{position:absolute;inset:0;transition:opacity .07s}.pu-a{opacity:0}.pu.atk .pu-h.ok .pu-i{opacity:0}.pu.atk .pu-h.ok .pu-a{opacity:1}
.pu.s1 .pu-h img{transform:scaleX(-1)}
.pu-h.hit{animation:puHit .3s}@keyframes puHit{0%{transform:none;filter:none}20%{transform:translateX(-8px);filter:brightness(1.7) saturate(1.6) drop-shadow(0 0 10px #ff3b3b)}55%{transform:translateX(6px)}100%{transform:none;filter:none}}
.pu-h.dodge{animation:puDodge .5s}.pu.s0{--dx:-16px}.pu.s1{--dx:16px}@keyframes puDodge{0%{opacity:1;transform:none}40%{opacity:.25;transform:translate(var(--dx),-6px)}100%{opacity:1;transform:none}}
.pu.ko .pu-h{animation:puKo .7s forwards}@keyframes puKo{to{transform:translateY(12px) rotate(-12deg);opacity:.8}}
.pu.win .pu-b{animation:puWin .55s ease-in-out infinite alternate}@keyframes puWin{to{translate:0 -10px}}
.pu-fx{position:absolute;left:0;right:0;top:0;aspect-ratio:1;pointer-events:none;z-index:3}
.vfx{position:absolute;left:50%;top:50%;width:80%;margin:-40% 0 0 -40%;animation:vfx .55s ease-out forwards;transform:rotate(var(--r)) scaleX(var(--sx,1))}
.vfx.big{width:105%;margin:-52.5% 0 0 -52.5%}.vfx.huge{width:140%;margin:-70% 0 0 -70%;animation-duration:.9s}.vfx.soft{width:92%;margin:-46% 0 0 -46%;opacity:.55}
@keyframes vfx{0%{opacity:0;scale:.35}20%{opacity:1;scale:1.05}100%{opacity:0;scale:1.28}}
.pa-bolt{position:absolute;width:46px;height:46px;margin:-23px 0 0 -23px;z-index:5;pointer-events:none;animation:paBolt linear forwards;filter:drop-shadow(0 0 8px #5ff)}.pa-bolt.orb{width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;filter:drop-shadow(0 0 6px #fff);background:radial-gradient(#ffffff,#d9d2e6 50%,#d9d2e600 72%)}
@keyframes paBolt{0%{transform:translate(0,0) scale(.4);opacity:.8}100%{transform:translate(var(--tx),var(--ty)) scale(1.15);opacity:1}}
.pafx-field.quake{animation:quake .3s}.pafx-field.quake2{animation:quake .45s}
@keyframes quake{0%,100%{transform:none}20%{transform:translate(-6px,3px)}40%{transform:translate(6px,-3px)}60%{transform:translate(-4px,-2px)}80%{transform:translate(3px,2px)}}
.pafx-ban{position:absolute;left:50%;top:-26px;transform:translate(-50%,0) scale(.6);opacity:0;z-index:7;font-weight:800;font-size:24px;line-height:1.1;color:#ffd36a;text-shadow:0 2px 0 #000,0 0 18px #ff8a2f,0 0 2px #000;white-space:nowrap;pointer-events:none;max-width:96%;text-align:center}.pafx-ban.multi{white-space:normal;width:max-content;font-size:19px}
.pafx-ban.on{animation:ban .9s ease-out}
@keyframes ban{0%{opacity:0;transform:translate(-50%,0) scale(.5)}20%{opacity:1;transform:translate(-50%,0) scale(1.12)}70%{opacity:1;transform:translate(-50%,0) scale(1)}100%{opacity:0;transform:translate(-50%,-30%) scale(1)}}
.pafx.lite *{animation:none!important;transition:none!important}.pafx.lite .vfx,.pafx.lite .pa-bolt,.pafx.lite .pafx-ban{display:none}
@media (max-height:640px){.pafx .pafx-n{animation-name:pafxUp2}}@keyframes pafxUp2{0%{opacity:0;margin-top:10px}15%{opacity:1}100%{opacity:0;margin-top:-24px}}
@media (prefers-reduced-motion:reduce){.pafx *{animation:none!important;transition:none!important}.pafx .vfx,.pafx .pa-bolt,.pafx .pafx-ban{display:none}}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const css6 = `
/* 05.12 (Влад «Б»): печатки віток */
.trn-seal{position:relative;display:flex;align-items:center;gap:10px;width:100%;margin:8px 0;padding:10px 10px 10px 8px;border-radius:16px;background:linear-gradient(180deg,#1b171f,#141117);border:1px solid var(--line);overflow:hidden;text-align:left;color:var(--text)}
.trn-seal::before{content:'';position:absolute;left:-30px;top:-30px;width:150px;height:150px;border-radius:50%;background:var(--c);opacity:.2;filter:blur(18px);pointer-events:none}
.trn-ring{position:relative;flex:0 0 76px;height:76px}.trn-ring svg{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 0 3px var(--c))}.trn-ring img{position:absolute;inset:8px;width:60px;height:60px;object-fit:contain;filter:drop-shadow(0 3px 4px #000)}
.trn-ring em{position:absolute;left:50%;bottom:-5px;transform:translateX(-50%);font-style:normal;font-size:10.5px;font-weight:800;background:#0b090d;border:1px solid #ffffff33;border-radius:8px;padding:0 6px;white-space:nowrap}
.trn-sx{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.trn-sx b{font-size:14px}.trn-sx small{font-size:12px;color:#cfc6d8;line-height:1.3}
.trn-sx i{align-self:flex-start;font-style:normal;font-size:11px;padding:2px 8px;border-radius:10px;background:#f2c14e1f;color:var(--gold);border:1px solid #f2c14e4d}
.trn-sgo{flex:0 0 48px;height:48px;border-radius:14px;display:grid;place-items:center;font-weight:900;font-size:12.5px;line-height:1.05;text-align:center;color:#8a8090;background:#2a2530}
.trn-sgo.on{color:#fff;background:linear-gradient(180deg,#d4683f,#9e3d22);box-shadow:0 2px 0 #5a1f10,0 0 12px #d4683f66}
.trn-stap{text-align:center}
@media (max-width:360px){.trn-ring{flex-basis:62px;height:62px}.trn-ring img{inset:7px;width:48px;height:48px}.trn-sx b{font-size:13px}.trn-sx small{font-size:11.5px}.trn-sgo{flex-basis:42px;height:42px}}
/* екран вітки */
.trnscr{position:fixed;inset:0;z-index:19;background:linear-gradient(180deg,#0e0c10ee 0%,#0e0c1055 20%,#0e0c1022 42%,#0e0c10f0 62%,#0e0c10 100%),url(assets/trn/trn_bg.webp?v=1) center top/100% auto no-repeat #0e0c10;background-size:100% 100%,min(100%,520px) auto;color:var(--text)}
.ts-in{position:absolute;top:0;bottom:0;left:0;right:0;margin:0 auto;max-width:520px;overflow-y:auto;padding:max(12px,env(safe-area-inset-top)) 14px max(18px,env(safe-area-inset-bottom))}
.ts-x{position:absolute;right:12px;top:max(12px,env(safe-area-inset-top));width:34px;height:34px;border-radius:50%;background:#3a1416;border:1.5px solid #e0484e;color:#ff6b6b;font-weight:800;font-size:16px;z-index:3}
.ts-tabs{display:flex;gap:8px;justify-content:center;margin:2px 44px 0}.ts-tabs button{position:relative;width:52px;height:52px;border-radius:50%;background:#0b090daa;border:1.5px solid #ffffff22;padding:0}.ts-tabs img{width:44px;height:44px;margin:3px;object-fit:contain;filter:grayscale(.5) brightness(.7)}
.ts-tabs button.on{border-color:var(--c);box-shadow:0 0 12px var(--c)}.ts-tabs button.on img{filter:none}.ts-tabs small{position:absolute;right:-4px;bottom:-4px;font-size:10px;font-weight:800;background:#0b090d;border:1px solid #ffffff33;border-radius:8px;padding:0 4px}
.ts-t{text-align:center;margin-top:8px}.ts-t h2{margin:0;font:700 21px Georgia,'Times New Roman',serif;color:#f5d9a6;text-shadow:0 2px 6px #000}.ts-t small{color:#cfc6d8}
.ts-stage{position:relative;height:272px;margin-top:4px}
.ts-glow{position:absolute;left:50%;top:10px;width:230px;height:230px;margin-left:-115px;border-radius:50%;background:radial-gradient(#ffffff26,transparent 65%);background:radial-gradient(color-mix(in srgb,var(--c) 45%,transparent),transparent 65%);animation:tsGl 2.6s ease-in-out infinite}
@keyframes tsGl{50%{transform:scale(1.08);opacity:.75}}
.ts-emb{position:absolute;left:50%;top:0;width:118px;margin-left:-59px;opacity:.92;filter:drop-shadow(0 0 18px var(--c))}
.ts-pet{position:absolute;left:50%;top:92px;width:182px;height:182px;margin-left:-91px;object-fit:contain;filter:drop-shadow(0 12px 10px #000)}
.ts-big{display:flex;justify-content:center;align-items:baseline;gap:14px;font-weight:900}.ts-big span{font-size:26px;color:#bdb3c7}.ts-big em{font-style:normal;font-size:22px;color:var(--gold)}.ts-big b{font-size:42px;color:#ffd36a;text-shadow:0 0 18px #ff8a2f}
.ts-maxt{text-align:center;margin:0;color:var(--gold)}
.ts-ba{margin-top:8px;border-radius:14px;background:#0b090dcc;border:1px solid #ffffff1a;padding:6px 12px}
.ts-r{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:5px 0;font-size:13px}.ts-r>div{text-align:right;white-space:nowrap}.ts-r small i{font-style:normal;opacity:.7}.ts-r.wrap{display:block}.ts-r.wrap>div{white-space:normal;text-align:left;margin-top:2px}.ts-r+.ts-r{border-top:1px solid #ffffff12}.ts-r small{color:#cfc6d8;font-size:12px}.ts-r .was{color:var(--mut)}.ts-r em{font-style:normal;color:var(--gold)}
.ts-mil{display:flex;align-items:center;gap:8px;margin:12px 2px 4px;font-size:11.5px;color:#cfc6d8}
.ts-bar{position:relative;flex:1;height:8px;border-radius:5px;background:#ffffff14}.ts-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:5px;background:var(--c);box-shadow:0 0 8px var(--c)}
.ts-bar s{position:absolute;top:-3px;width:3px;height:14px;margin-left:-1.5px;border-radius:2px;background:#ffffff33}.ts-bar s.on{background:#f2c14e}.ts-bar s.m{top:-7px;width:16px;height:16px;margin-left:-8px;background:url(assets/trn/mast_frame.webp?v=1) center/contain no-repeat}
.ts-m{margin-top:8px}.ts-m .trn-ms,.ts-m .trn-m{background:#0b090dcc}
.ts-cost{margin-top:10px}.ts-up{display:block;width:100%;padding:13px;font-size:15px}.ts-upm{display:block;width:100%;margin-top:6px;padding:10px;font-size:14px}.trn-qemb{display:block;width:64px;height:64px;margin:0 auto 4px}#mbox .ts-ba{text-align:left}
/* «Рівень N!» */
.ts-ok{position:absolute;inset:0;z-index:5;background:radial-gradient(70% 45% at 50% 40%,#4a1c14 0%,#1a0e10 55%,#0b090d 100%);background:radial-gradient(70% 45% at 50% 40%,color-mix(in srgb,var(--c) 30%,#1a0e10) 0%,#1a0e10 55%,#0b090d 100%);overflow:hidden;animation:tsIn .25s ease-out}
@keyframes tsIn{from{opacity:0}}
.ts-rays{position:absolute;left:50%;top:38%;width:900px;height:900px;margin:-450px 0 0 -450px;border-radius:50%;background:repeating-conic-gradient(#ffd36a22 0 6deg,#0000 6deg 18deg);-webkit-mask:radial-gradient(#000 20%,#0000 62%);mask:radial-gradient(#000 20%,#0000 62%);animation:tsRay 14s linear infinite}
@keyframes tsRay{to{transform:rotate(360deg)}}
.ts-okc{position:absolute;inset:0;overflow-y:auto;display:flex;flex-direction:column;align-items:center;padding:max(48px,env(safe-area-inset-top)) 18px 20px}.ts-okc>*{flex-shrink:0}
.ts-okc h1{margin:0;font:700 34px Georgia,'Times New Roman',serif;color:#ffd36a;text-shadow:0 0 20px #ff8a2f,0 3px 0 #000;animation:tsPop .5s cubic-bezier(.2,1.6,.4,1)}
@keyframes tsPop{from{transform:scale(.4);opacity:0}}
.ts-okc .sub{color:#e8dcc8;margin-top:4px;text-align:center}.ts-oemb{width:110px;margin-top:8px;filter:drop-shadow(0 0 24px var(--c));animation:tsPop .6s .1s both cubic-bezier(.2,1.6,.4,1)}
.ts-opet{width:210px;height:210px;object-fit:contain;margin-top:-28px;filter:drop-shadow(0 12px 10px #000)}
.ts-okc .ts-ba{width:100%;max-width:360px}.ts-okc .btn{width:100%;max-width:360px;margin-top:12px;padding:13px;font-size:15px}
@media (max-height:600px){.ts-okc{padding-top:max(20px,env(safe-area-inset-top))}.ts-okc h1{font-size:28px}.ts-oemb{width:76px}.ts-opet{width:118px!important;height:118px!important;margin-top:-16px}}
@media (max-height:700px){.ts-stage{height:196px}.ts-glow{width:170px;height:170px;margin-left:-85px}.ts-emb{width:86px;margin-left:-43px}.ts-pet{top:58px;width:138px;height:138px;margin-left:-69px}.ts-big b{font-size:34px}.ts-opet{width:160px;height:160px}}
.trnscr.lite *{animation:none!important;transition:none!important}.trnscr.lite .ts-rays{display:none}
@media (prefers-reduced-motion:reduce){.trnscr *{animation:none!important}.trnscr .ts-rays{display:none}}
`;
  const st6 = document.createElement('style'); st6.textContent = css6; document.head.appendChild(st6);
  if (!document.getElementById('p-parena')) { const a = document.getElementById('p-arena'), p = document.createElement('div'); p.className = 'pane'; p.id = 'p-parena'; if (a && a.parentNode) a.parentNode.insertBefore(p, a.nextSibling); }
})();
