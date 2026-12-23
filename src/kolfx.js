// 17.12 (Влад «Підготувати новорічні івенти, оформлення, завдання і подарунки»): «Зимова Зоря» 19.12 – 10.01 (внутрішні ключі kol_*; Влад 17.12: без яскравої прив'язки до українських чи російських свят — нейтральні назви).
// Сервер — game/koliada.ts (V.kol: колядки дня, зірки, віхи, лавка, подарунки; дії kolClaim / kolGift / kolShop, eggFrag — обмін уламків).
// Модуль вантажить game.js (як zpfx.js), тексти — тут. Плашка на головному екрані під плашкою боса; вікно — modal(…, 'kol').
// Оформлення кодом, без кредитів (порада «5А»): сніг над боєм (вимикач у вікні події, пам'ятає пристрій), гірлянда вгорі арени, іній у вікнах.
(function () {
  const I18N = window.I18N; if (!I18N) return;
  const TX = {
    uk: {
      kol_t: 'Зимова Зоря', kol_sub: 'Новорічна подія',
      kol_lore: 'Над Попелястими землями зійшла Зимова Зоря. Поки вона сяє, Хранитель обіцяє подарунки кожному, хто не сидить без діла. Виконуй завдання Зорі, збирай зірки — і на 1 000 зірок отримаєш образ «Носій Зорі».',
      kol_left: 'До кінця: {t}', kol_over: 'Подія завершилась. Забрати віхи й витратити зірки можна ще {t}',
      kol_q_t: 'Завдання Зорі', kol_q_h: 'Нові щодня о 02:00 за Києвом. Кожна — ⭐ {s}, усі три — ще ⭐ {a}.', kol_q_all: 'Усі три виконано: +⭐ {a}',
      kol_q_daily: 'Забери щоденну нагороду', kol_q_kills: 'Перемож {n} ворогів', kol_q_dng: 'Пройди {n} підземелля', kol_q_chests: 'Відкрий {n} скринь',
      kol_q_dis: 'Розбери або продай {n} речей', kol_q_arena: '{n} бої на арені', kol_q_cgold: 'Внеси {n} золота в казну клану', kol_q_feed: 'Нагодуй вихованця {n} рази',
      kol_stars: 'зірок', kol_me: 'Твої зірки', kol_bal: 'на рахунку: ⭐ {n}',
      kol_ms_t: 'Шлях Зорі', kol_ms_h: 'Витрачені в лавці зірки шкалу не зменшують.', kol_claim: '🎁 Забрати ({n})', kol_none: 'Поки нічого забрати',
      kol_done: '✓ забрано', kol_can: 'можна забрати', kol_lock: 'ще ⭐ {n}', kol_got: '✨ Отримано',
      kol_shop_t: 'Святкова лавка', kol_shop_h: 'За зірки. Ліміт — на всю подію.', kol_buy: '⭐ {s}', kol_sold: 'розібрано', kol_lim: 'лишилось {n}',
      kol_frag: 'Уламки яєць: 👑 {l}/{m} · 🪨 {y}/{m}', kol_frag_go: '🥚 Обміняти {m} → яйце',
      kol_g_nick: 'Ніч Дарувальника', kol_g_xmas: 'Різдво', kol_g_ny: 'Новий рік', kol_g_kutia: 'Ніч Зорі',
      kol_g_nick_h: 'Зимовий Дарувальник залишив подарунок під подушкою. Хто вчора забрав щоденну нагороду — отримує одразу, решта — крижинку. Що в подарунку, залежить від твого етапу й серії щоденних нагород (від 3 і від 7 днів — більше).',
      kol_g_h: 'Святковий подарунок — забери, поки свято: ще {t}.', kol_g_take: '🎁 Забрати подарунок', kol_g_got: '✓ подарунок забрано',
      kol_rz: '🧊 Під подушкою — крижинка. Виконай {n} завдання Зорі сьогодні, і вона розтане на подарунок.', kol_rz_ok: '🎁 Крижинка розтанула — ось подарунок!',
      kol_cal: 'Святковий календар', kol_cal_nick: 'сб 19.12 – нд 20.12', kol_cal_xmas: '25–26.12', kol_cal_ny: '01–02.01', kol_cal_kutia: '07–08.01',
      kol_snow_on: '❄️ Сніг: увімк', kol_snow_off: '❄️ Сніг: вимк',
      kol_how: 'Як це працює', kol_how1: 'Щодня — 3 завдання зі звичайної гри (той самий набір у всіх). Зірки нараховуються одразу, щойно завдання виконано.',
      kol_how2: '50 зірок на день: за 20 днів з 23 набереш 1 000 і отримаєш «Носія Зорі» (+1% Сили, +3% золота й досвіду, як кожен скін) і Зимову рамку. Пропустив кілька днів — не страшно.',
      kol_g_n0: '📜 Дарувальник ледве тебе знайшов: каже, ти заходиш рідше, ніж він. Подарунок скромний, зате чесний. Заходь частіше — він памʼятливий.', kol_g_n1: '📜 Записка від Дарувальника: «Непогано! Ще трохи старанності — і наступного року мішок буде важчим. Я все бачу. Ну, майже все».', kol_g_n2: '📜 Дарувальник записав тебе в Книгу Найчемніших. Каже, біля щоденної нагороди тебе бачили частіше, ніж його біля каміна. Мішок для тебе — найважчий.', kol_rz2: '🧊 Під подушкою — крижинка й записка: «Вчора тебе тут не було. Виконай {n} завдання Зорі сьогодні — і вона розтане на подарунок. Без образ!»',
      kol_gl_n: 'Сніговий голем', kol_gl_t: '❄️ Сніговий голем повалений: +{n} ⭐', kol_gl_c: '❄️ Големи сьогодні: {n}/{m} (кожен 500-й ворог, +{s} ⭐)',
      kol_gr_n: 'Гремлін-крадій', kol_how4: 'На час свята всі звичайні вороги — Гремліни-крадії (ті самі сила й здобич). Сніговий голем — кожен 500-й ворог дня, лише в бою на екрані: офлайн і без дотиків його немає.',
      kol_how3: 'Подія триває до неділі 10.01, 21:00 за Києвом. Нічого платного в ній немає.',
      santa_tri: 'Крюк-цукерка!', santa_breath: 'Мішком!', santa_fall_s: 'Очки — за кожну прожиту секунду, рани й прийоми', santa_stood_s: 'Найкращий бій — повні 30 секунд', santa_tk_fire: 'встояв проти мішка', santa_tk_crit: 'крит крізь вугілля', santa_dark: 'Із завірюхи світяться червоні очі…', santa_awake: 'Злий Санта прокинувся · {h}', santa_pts_u: 'очок трофея', santa_lock: 'ще {n}',
      santa_n: 'Злий Санта', santa_wk: 'Злий Санта · тиждень {n}/3', santa_h: 'Бос сервера: до {n} боїв на день по 30 с. Очки бою — від того, як довго встояв, ран і прийомів, а не від сили: слабкий і топ мають рівні шанси.',
      santa_ab_fire: 'Мішок без дна', santa_ab_stone: 'Вугілля в панчоху', santa_ab_shadow: 'Крюк-цукерка',
      santa_abh_fire: 'Санта б\'є мішком на 10, 20 і 30 с — встоїш з половиною здоров\'я, отримаєш прийом.', santa_abh_stone: 'Вугілля гасить звичайні удари, крит і укус Вовка проходять повністю.', santa_abh_shadow: 'Кожен 3-й удар крюком — потрійний; ухилення й шкура дають прийоми.',
      santa_day: 'Уміння дня', santa_go: '⚔️ Бій із Сантою ({n}/{m})', santa_go0: 'Бої на сьогодні скінчились', santa_srv: 'Весь сервер: {a} / {b} очок', santa_mul: 'Самоцвіти й Есенція трофея ×{m}',
      santa_tr: '🏆 Трофей тижня', santa_pts: '{n} очок', santa_claim: '🎁 Забрати ({n})', santa_upd: '🎁 Забрати доплату', santa_none: 'Поки нічого забрати',
      santa_kz: '🔥 Казан Санти ×{n}', santa_kz_h: 'Переплавляє {k} прадавніх із Сумки — обираєш сам, як у Кузні — в {s} Сувої і {e} Есенції. Наступне переплавлення — на 1 прадавню більше.', santa_kz_where: 'Казан не потрапляє в Сумку: він чекає тут, у картці Злого Санти, трохи нижче — «🔥 Казан Санти». Там обери прадавні, які не шкода, і переплав їх у Сувої та Есенцію.', santa_kz_pt: 'Що кинути в Казан? {a}/{b}', santa_kz_ph: 'Вільні прадавні із Сумки: без самоцвітів, зірок, перековок і замка. Надіті не показуються.', santa_kz_ok: '🔥 Переплавити', santa_kz_need: 'Обери ще {n}', santa_kz_none: 'Немає вільних прадавніх', santa_kz_full: 'Уже обрано {n} — зніми одну, щоб замінити', santa_kz_go: 'Обрати {k} прадавніх', santa_kz_few: 'Потрібно {k} вільних прадавніх, у Сумці {h}',
      santa_bag: '🎒 З мішка', santa_got: 'Забрано з трофея', santa_xb: '+{p}% досвіду {h} год', santa_kzr: 'Казан', santa_fr: 'рамка й титул', santa_end: 'Бої до: {t}',
      santa_formula: '({t} с + {w} ран + {k} прийомів) × 100 / {d} = {s} очок (не більше 100)', santa_kzd: '🔥 Переплавлено {k} прадавніх: +{s} Сувої, +{e} Есенції',
      santa_how: 'Як рахується', santa_how1: 'Бій — 30 с проти Санти на твоєму рекомендованому рівні. Очки бою (до 100) йдуть у твій трофей тижня і в спільне здоров\'я Санти.', santa_how2: 'Коли весь сервер знімає 25 / 50 / 75 / 100 %, Самоцвіти й Есенція трофея множаться для всіх (і за вже забрані — доплата).', santa_how3: 'Незабране наприкінці тижня видається автоматично. Казани й лічильник Казана — на всю подію.',
      ttl_santa: 'Гроза Санти', pf_tt_santa_h: 'трофей Злого Санти, рівень 6', pf_fr_santa: 'Борода Санти', pf_fr_santa_h: 'трофей Злого Санти, рівень 6',
      kol_pm_t: 'Королівський мішок', kol_pm_h: 'Другий ряд тих самих віх Шляху: рідкісні яйця, Самоцвіти, 850 Попелу й образ «Крижаний Владар» з рамкою «Іній Владаря». Купиш пізніше — забереш усе вже пройдене. Діє до кінця події.', kol_pm_on: 'Мішок твій: королівські нагороди забираються разом зі звичайними.', kol_pm_buy: '👑 Відкрити: {s} ⭐ або ${u}', shop_i_kolpass: '👑 Королівський мішок', sk_n_vladar: 'Крижаний Владар', pf_fr_vladar: 'Іній Владаря', pf_fr_vladar_h: 'Королівський мішок', sk_src_kpass: 'Королівський мішок Зимової Зорі', kol_skin: 'Скін «Носій Зорі»', kol_fr: 'Рамка «Зимова»', kol_fl: 'уламок Коронного яйця', kol_fy: 'уламок Кам\'яного яйця',
      log_kol_ms: '⭐ Зимова Зоря: віха {n} зірок', log_kol_gift: '🎁 Зимова Зоря: {g}', log_kol_rz: '🧊 Зимова Зоря: крижинка під подушкою', log_kol_shop: '⭐ Святкова лавка: {x} ×{n}',
      sk_n_caroler: 'Носій Зорі', sk_src_event: 'Зимова Зоря · 1 000 ⭐',
    },
    ru: {
      kol_t: 'Зимняя Звезда', kol_sub: 'Новогоднее событие',
      kol_lore: 'Над Пепельными землями взошла Зимняя Звезда. Пока она сияет, Хранитель обещает подарки каждому, кто не сидит без дела. Выполняй задания Звезды, собирай звёзды — и за 1 000 звёзд получишь образ «Несущий Звезду».',
      kol_left: 'До конца: {t}', kol_over: 'Событие завершилось. Забрать вехи и потратить звёзды можно ещё {t}',
      kol_q_t: 'Задания Звезды', kol_q_h: 'Новые каждый день в 02:00 по Киеву. Каждая — ⭐ {s}, все три — ещё ⭐ {a}.', kol_q_all: 'Все три выполнены: +⭐ {a}',
      kol_q_daily: 'Забери ежедневную награду', kol_q_kills: 'Победи {n} врагов', kol_q_dng: 'Пройди {n} подземелья', kol_q_chests: 'Открой {n} сундуков',
      kol_q_dis: 'Разбери или продай {n} вещей', kol_q_arena: '{n} боя на арене', kol_q_cgold: 'Внеси {n} золота в казну клана', kol_q_feed: 'Покорми питомца {n} раза',
      kol_stars: 'звёзд', kol_me: 'Твои звёзды', kol_bal: 'на счету: ⭐ {n}',
      kol_ms_t: 'Путь Звезды', kol_ms_h: 'Потраченные в лавке звёзды шкалу не уменьшают.', kol_claim: '🎁 Забрать ({n})', kol_none: 'Пока нечего забрать',
      kol_done: '✓ забрано', kol_can: 'можно забрать', kol_lock: 'ещё ⭐ {n}', kol_got: '✨ Получено',
      kol_shop_t: 'Праздничная лавка', kol_shop_h: 'За звёзды. Лимит — на всё событие.', kol_buy: '⭐ {s}', kol_sold: 'разобрано', kol_lim: 'осталось {n}',
      kol_frag: 'Осколки яиц: 👑 {l}/{m} · 🪨 {y}/{m}', kol_frag_go: '🥚 Обменять {m} → яйцо',
      kol_g_nick: 'Ночь Дарителя', kol_g_xmas: 'Рождество', kol_g_ny: 'Новый год', kol_g_kutia: 'Ночь Звезды',
      kol_g_nick_h: 'Зимний Даритель оставил подарок под подушкой. Кто вчера забрал ежедневную награду — получает сразу, остальные — льдинку. Что в подарке, зависит от твоего этапа и серии ежедневных наград (от 3 и от 7 дней — больше).',
      kol_g_h: 'Праздничный подарок — забери, пока праздник: ещё {t}.', kol_g_take: '🎁 Забрать подарок', kol_g_got: '✓ подарок забран',
      kol_rz: '🧊 Под подушкой — льдинка. Выполни {n} задания Звезды сегодня, и она растает в подарок.', kol_rz_ok: '🎁 Льдинка растаяла — вот подарок!',
      kol_cal: 'Праздничный календарь', kol_cal_nick: 'сб 19.12 – вс 20.12', kol_cal_xmas: '25–26.12', kol_cal_ny: '01–02.01', kol_cal_kutia: '07–08.01',
      kol_snow_on: '❄️ Снег: вкл', kol_snow_off: '❄️ Снег: выкл',
      kol_how: 'Как это работает', kol_how1: 'Каждый день — 3 задания из обычной игры (одинаковый набор у всех). Звёзды начисляются сразу, как только задание выполнено.',
      kol_how2: '50 звёзд в день: за 20 дней из 23 наберёшь 1 000 и получишь «Несущего Звезду» (+1% Силы, +3% золота и опыта, как каждый скин) и Зимнюю рамку. Пропустил несколько дней — не страшно.',
      kol_g_n0: '📜 Дарователь еле тебя нашёл: говорит, ты заходишь реже, чем он. Подарок скромный, зато честный. Заходи почаще — он памятливый.', kol_g_n1: '📜 Записка от Дарователя: «Неплохо! Ещё немного старания — и в следующем году мешок будет тяжелее. Я всё вижу. Ну, почти всё».', kol_g_n2: '📜 Дарователь записал тебя в Книгу Самых Послушных. Говорит, у ежедневной награды тебя видели чаще, чем его у камина. Мешок для тебя — самый тяжёлый.', kol_rz2: '🧊 Под подушкой — льдинка и записка: «Вчера тебя тут не было. Выполни {n} задания Звезды сегодня — и она растает в подарок. Без обид!»',
      kol_gl_n: 'Снежный голем', kol_gl_t: '❄️ Снежный голем повержен: +{n} ⭐', kol_gl_c: '❄️ Големы сегодня: {n}/{m} (каждый 500-й враг, +{s} ⭐)',
      kol_gr_n: 'Гремлин-воришка', kol_how4: 'На время праздника все обычные враги — Гремлины-воришки (та же сила и добыча). Снежный голем — каждый 500-й враг дня, только в бою на экране: офлайн и без касаний его нет.',
      kol_how3: 'Событие длится до воскресенья 10.01, 21:00 по Киеву. Ничего платного в нём нет.',
      santa_tri: 'Крюк-леденец!', santa_breath: 'Мешком!', santa_fall_s: 'Очки — за каждую прожитую секунду, раны и приёмы', santa_stood_s: 'Лучший бой — полные 30 секунд', santa_tk_fire: 'выстоял против мешка', santa_tk_crit: 'крит сквозь уголь', santa_dark: 'Из метели светятся красные глаза…', santa_awake: 'Злой Санта проснулся · {h}', santa_pts_u: 'очков трофея', santa_lock: 'ещё {n}',
      santa_n: 'Злой Санта', santa_wk: 'Злой Санта · неделя {n}/3', santa_h: 'Босс сервера: до {n} боёв в день по 30 с. Очки боя — от того, как долго выстоял, ран и приёмов, а не от силы: у слабого и топа равные шансы.',
      santa_ab_fire: 'Бездонный мешок', santa_ab_stone: 'Уголь в носок', santa_ab_shadow: 'Крюк-леденец',
      santa_abh_fire: 'Санта бьёт мешком на 10, 20 и 30 с — выстоишь с половиной здоровья, получишь приём.', santa_abh_stone: 'Уголь гасит обычные удары, крит и укус Волка проходят полностью.', santa_abh_shadow: 'Каждый 3-й удар крюком — тройной; уклонение и шкура дают приёмы.',
      santa_day: 'Умение дня', santa_go: '⚔️ Бой с Сантой ({n}/{m})', santa_go0: 'Бои на сегодня закончились', santa_srv: 'Весь сервер: {a} / {b} очков', santa_mul: 'Самоцветы и Эссенция трофея ×{m}',
      santa_tr: '🏆 Трофей недели', santa_pts: '{n} очков', santa_claim: '🎁 Забрать ({n})', santa_upd: '🎁 Забрать доплату', santa_none: 'Пока нечего забрать',
      santa_kz: '🔥 Котёл Санты ×{n}', santa_kz_h: 'Переплавляет {k} древних из Сумки — выбираешь сам, как в Кузнице — в {s} Свитка и {e} Эссенции. Следующая переплавка — на 1 древнюю больше.', santa_kz_where: 'Котёл не попадает в Сумку: он ждёт здесь, в карточке Злого Санты, чуть ниже — «🔥 Котёл Санты». Там выбери древние, которых не жалко, и переплавь их в Свитки и Эссенцию.', santa_kz_pt: 'Что бросить в Котёл? {a}/{b}', santa_kz_ph: 'Свободные древние из Сумки: без самоцветов, звёзд, перековок и замка. Надетые не показываются.', santa_kz_ok: '🔥 Переплавить', santa_kz_need: 'Выбери ещё {n}', santa_kz_none: 'Нет свободных древних', santa_kz_full: 'Уже выбрано {n} — сними одну, чтобы заменить', santa_kz_go: 'Выбрать {k} древних', santa_kz_few: 'Нужно {k} свободных древних, в Сумке {h}',
      santa_bag: '🎒 Из мешка', santa_got: 'Забрано из трофея', santa_xb: '+{p}% опыта {h} ч', santa_kzr: 'Котёл', santa_fr: 'рамка и титул', santa_end: 'Бои до: {t}',
      santa_formula: '({t} с + {w} ран + {k} приёмов) × 100 / {d} = {s} очков (не больше 100)', santa_kzd: '🔥 Переплавлено {k} древних: +{s} Свитка, +{e} Эссенции',
      santa_how: 'Как считается', santa_how1: 'Бой — 30 с против Санты на твоём рекомендуемом уровне. Очки боя (до 100) идут в твой трофей недели и в общее здоровье Санты.', santa_how2: 'Когда весь сервер снимает 25 / 50 / 75 / 100 %, Самоцветы и Эссенция трофея умножаются для всех (и за уже забранные — доплата).', santa_how3: 'Незабранное в конце недели выдаётся автоматически. Котлы и счётчик Котла — на всё событие.',
      ttl_santa: 'Гроза Санты', pf_tt_santa_h: 'трофей Злого Санты, уровень 6', pf_fr_santa: 'Борода Санты', pf_fr_santa_h: 'трофей Злого Санты, уровень 6',
      kol_pm_t: 'Королевский мешок', kol_pm_h: 'Второй ряд тех же вех Пути: редкие яйца, Самоцветы, 850 Пепла и образ «Ледяной Владыка» с рамкой «Иней Владыки». Купишь позже — заберёшь всё уже пройденное. Действует до конца события.', kol_pm_on: 'Мешок твой: королевские награды забираются вместе с обычными.', kol_pm_buy: '👑 Открыть: {s} ⭐ или ${u}', shop_i_kolpass: '👑 Королевский мешок', sk_n_vladar: 'Ледяной Владыка', pf_fr_vladar: 'Иней Владыки', pf_fr_vladar_h: 'Королевский мешок', sk_src_kpass: 'Королевский мешок Зимней Звезды', kol_skin: 'Скин «Несущий Звезду»', kol_fr: 'Рамка «Зимняя»', kol_fl: 'осколок Коронного яйца', kol_fy: 'осколок Каменного яйца',
      log_kol_ms: '⭐ Зимняя Звезда: веха {n} звёзд', log_kol_gift: '🎁 Зимняя Звезда: {g}', log_kol_rz: '🧊 Зимняя Звезда: льдинка под подушкой', log_kol_shop: '⭐ Праздничная лавка: {x} ×{n}',
      sk_n_caroler: 'Несущий Звезду', sk_src_event: 'Зимняя Звезда · 1 000 ⭐',
    },
    en: {
      kol_t: 'Winter Star', kol_sub: 'New Year event',
      kol_lore: 'The Winter Star has risen over the Ashen lands. While it shines, the Keeper promises gifts to everyone who keeps busy. Complete star tasks, collect stars, and at 1,000 stars you get the “Star Bearer” look.',
      kol_left: 'Ends in: {t}', kol_over: 'The event is over. You can claim milestones and spend stars for {t} more',
      kol_q_t: 'Star tasks', kol_q_h: 'New ones every day at 00:00 UTC. Each gives ⭐ {s}, all three give ⭐ {a} more.', kol_q_all: 'All three done: +⭐ {a}',
      kol_q_daily: 'Claim the daily reward', kol_q_kills: 'Defeat {n} enemies', kol_q_dng: 'Clear {n} dungeons', kol_q_chests: 'Open {n} chests',
      kol_q_dis: 'Dismantle or sell {n} items', kol_q_arena: '{n} arena battles', kol_q_cgold: 'Put {n} gold into the clan treasury', kol_q_feed: 'Feed your pet {n} times',
      kol_stars: 'stars', kol_me: 'Your stars', kol_bal: 'to spend: ⭐ {n}',
      kol_ms_t: 'Star path', kol_ms_h: 'Spending stars in the shop does not lower your path.', kol_claim: '🎁 Claim ({n})', kol_none: 'Nothing to claim yet',
      kol_done: '✓ claimed', kol_can: 'ready', kol_lock: '⭐ {n} to go', kol_got: '✨ Received',
      kol_shop_t: 'Holiday shop', kol_shop_h: 'For stars. Limits are for the whole event.', kol_buy: '⭐ {s}', kol_sold: 'sold out', kol_lim: '{n} left',
      kol_frag: 'Egg shards: 👑 {l}/{m} · 🪨 {y}/{m}', kol_frag_go: '🥚 Trade {m} → egg',
      kol_g_nick: 'Gift-Giver\'s Night', kol_g_xmas: 'Christmas', kol_g_ny: 'New Year', kol_g_kutia: 'Star Night',
      kol_g_nick_h: 'The Winter Gift-Giver left a present under your pillow. If you claimed yesterday\'s daily reward, it is yours right away; everyone else finds an icicle. The gift depends on your stage and daily reward streak (3+ and 7+ days give more).',
      kol_g_h: 'Holiday gift: claim it while the holiday lasts, {t} left.', kol_g_take: '🎁 Claim the gift', kol_g_got: '✓ gift claimed',
      kol_rz: '🧊 There is an icicle under your pillow. Complete {n} star tasks today and it melts into a gift.', kol_rz_ok: '🎁 The icicle melted into a gift!',
      kol_cal: 'Holiday calendar', kol_cal_nick: 'Sat 19.12 – Sun 20.12', kol_cal_xmas: '25–26.12', kol_cal_ny: '01–02.01', kol_cal_kutia: '07–08.01',
      kol_snow_on: '❄️ Snow: on', kol_snow_off: '❄️ Snow: off',
      kol_how: 'How it works', kol_how1: 'Every day there are 3 tasks from normal play (the same set for everyone). Stars are added as soon as a task is done.',
      kol_how2: '50 stars a day: in 20 of the 23 days you reach 1,000 and get the “Star Bearer” (+1% Power, +3% gold and XP, like every skin) and the Winter frame. Missing a few days is fine.',
      kol_g_n0: '📜 The Gift-Giver barely found you: he says you drop by less often than he does. The gift is modest but honest. Come by more often, he remembers.', kol_g_n1: '📜 A note from the Gift-Giver: “Not bad! A bit more effort and next year the sack will be heavier. I see everything. Well, almost.”', kol_g_n2: '📜 The Gift-Giver put you in the Book of the Very Good. He says you were seen at the daily reward more often than he is seen by the fireplace. Your sack is the heaviest.', kol_rz2: '🧊 Under your pillow: an icicle and a note. “You were not here yesterday. Complete {n} star tasks today and it melts into a gift. No hard feelings!”',
      kol_gl_n: 'Snow Golem', kol_gl_t: '❄️ Snow Golem defeated: +{n} ⭐', kol_gl_c: '❄️ Golems today: {n}/{m} (every 500th enemy, +{s} ⭐)',
      kol_gr_n: 'Gift-Thief Gremlin', kol_how4: 'During the holiday every ordinary enemy is a Gift-Thief Gremlin (same strength and loot). The Snow Golem is every 500th enemy of the day, only while you watch the fight: none offline or when idle.',
      kol_how3: 'The event lasts until Sunday 10.01, 19:00 UTC. Nothing in it is paid.',
      santa_tri: 'Candy Hook!', santa_breath: 'Sack swing!', santa_fall_s: 'Points come from every second survived, wounds and tricks', santa_stood_s: 'Best fight: the full 30 seconds', santa_tk_fire: 'withstood the sack', santa_tk_crit: 'crit through the coal', santa_dark: 'Red eyes glow through the blizzard…', santa_awake: 'Evil Santa woke up · {h}', santa_pts_u: 'trophy points', santa_lock: '{n} to go',
      santa_n: 'Evil Santa', santa_wk: 'Evil Santa · week {n}/3', santa_h: 'Server boss: up to {n} fights a day, 30 s each. Fight points come from how long you last, wounds and tricks, not raw power: weak and top players have equal chances.',
      santa_ab_fire: 'Bottomless Sack', santa_ab_stone: 'Coal in the Stocking', santa_ab_shadow: 'Candy Hook',
      santa_abh_fire: 'Santa swings the sack at 10, 20 and 30 s — stay above half health to earn a trick.', santa_abh_stone: 'Coal dampens normal hits; crits and the Wolf bite go through in full.', santa_abh_shadow: 'Every 3rd hook strike is triple; dodges and the skin earn tricks.',
      santa_day: 'Skill of the day', santa_go: '⚔️ Fight Santa ({n}/{m})', santa_go0: 'No fights left today', santa_srv: 'Whole server: {a} / {b} points', santa_mul: 'Trophy Gems and Essence ×{m}',
      santa_tr: '🏆 Weekly trophy', santa_pts: '{n} points', santa_claim: '🎁 Claim ({n})', santa_upd: '🎁 Claim top-up', santa_none: 'Nothing to claim yet',
      santa_kz: '🔥 Santa\'s Cauldron ×{n}', santa_kz_h: 'Melts {k} Ancient items from your Bag (you choose them, like in the Forge) into {s} Scrolls and {e} Essence. Each next melt takes 1 more Ancient.', santa_kz_where: 'The Cauldron does not go to your Bag: it waits right here in the Evil Santa card, a bit lower, as “🔥 Santa\'s Cauldron”. Pick Ancient items you can spare there and melt them into Scrolls and Essence.', santa_kz_pt: 'What goes into the Cauldron? {a}/{b}', santa_kz_ph: 'Free Ancient items from your Bag: no gems, stars, rerolls or pin. Equipped items are not shown.', santa_kz_ok: '🔥 Melt', santa_kz_need: 'Pick {n} more', santa_kz_none: 'No free Ancient items', santa_kz_full: '{n} already chosen: remove one to swap', santa_kz_go: 'Choose {k} Ancient items', santa_kz_few: 'Needs {k} free Ancient items, you have {h}',
      santa_bag: '🎒 From the sack', santa_got: 'Claimed from the trophy', santa_xb: '+{p}% XP for {h} h', santa_kzr: 'Cauldron', santa_fr: 'frame and title', santa_end: 'Fights until: {t}',
      santa_formula: '({t} s + {w} wounds + {k} tricks) × 100 / {d} = {s} points (max 100)', santa_kzd: '🔥 Melted {k} Ancient items: +{s} Scrolls, +{e} Essence',
      santa_how: 'How it works', santa_how1: 'A fight is 30 s against Santa at your recommended level. Fight points (up to 100) go to your weekly trophy and to Santa\'s shared health.', santa_how2: 'When the whole server takes off 25 / 50 / 75 / 100 %, trophy Gems and Essence are multiplied for everyone (with a top-up for levels already claimed).', santa_how3: 'Anything unclaimed at week end is given automatically. Cauldrons and the Cauldron counter last the whole event.',
      ttl_santa: 'Santa\'s Bane', pf_tt_santa_h: 'Evil Santa trophy, level 6', pf_fr_santa: 'Santa\'s Beard', pf_fr_santa_h: 'Evil Santa trophy, level 6',
      kol_pm_t: 'Royal Sack', kol_pm_h: 'A second row on the same Path milestones: rare eggs, Gems, 850 Ash and the Ice Sovereign skin with the Sovereign Frost frame. Buy later and you still get everything already reached. Lasts until the event ends.', kol_pm_on: 'The Sack is yours: royal rewards are claimed together with the regular ones.', kol_pm_buy: '👑 Unlock: {s} ⭐ or ${u}', shop_i_kolpass: '👑 Royal Sack', sk_n_vladar: 'Ice Sovereign', pf_fr_vladar: 'Sovereign Frost', pf_fr_vladar_h: 'Royal Sack', sk_src_kpass: 'Winter Star Royal Sack', kol_skin: '“Star Bearer” skin', kol_fr: '“Winter” frame', kol_fl: 'Crown egg shard', kol_fy: 'Stone egg shard',
      log_kol_ms: '⭐ Winter Star: {n} stars milestone', log_kol_gift: '🎁 Winter Star: {g}', log_kol_rz: '🧊 Winter Star: an icicle under the pillow', log_kol_shop: '⭐ Holiday shop: {x} ×{n}',
      sk_n_caroler: 'Star Bearer', sk_src_event: 'Winter Star · 1,000 ⭐',
    },
  };
  TX.es = Object.assign({}, TX.en, {
    kol_t: 'Estrella de Invierno', kol_sub: 'Evento de Año Nuevo', kol_left: 'Termina en: {t}', kol_q_t: 'Tareas de la Estrella', kol_stars: 'estrellas', kol_me: 'Tus estrellas',
    kol_ms_t: 'Camino de la Estrella', kol_claim: '🎁 Reclamar ({n})', kol_none: 'Nada que reclamar aún', kol_shop_t: 'Tienda festiva', kol_g_take: '🎁 Reclamar el regalo',
    kol_g_nick: 'Noche del Dador', kol_g_xmas: 'Navidad', kol_g_ny: 'Año Nuevo', kol_g_kutia: 'Noche de la Estrella', kol_snow_on: '❄️ Nieve: sí', kol_snow_off: '❄️ Nieve: no',
    kol_g_n0: '📜 El Dador casi no te encuentra: dice que vienes menos que él. El regalo es modesto pero honesto. Ven más a menudo, tiene buena memoria.', kol_g_n1: '📜 Nota del Dador: «¡Nada mal! Un poco más de empeño y el año que viene el saco pesará más. Lo veo todo. Bueno, casi».', kol_g_n2: '📜 El Dador te apuntó en el Libro de los Más Buenos. Dice que te vieron en la recompensa diaria más que a él junto a la chimenea. Tu saco es el más pesado.', kol_rz2: '🧊 Bajo la almohada: un carámbano y una nota. «Ayer no estabas. Completa {n} tareas de la Estrella hoy y se derretirá en un regalo. ¡Sin rencor!»',
    kol_gl_n: 'Gólem de nieve', kol_gl_t: '❄️ Gólem de nieve derrotado: +{n} ⭐', kol_gl_c: '❄️ Gólems hoy: {n}/{m} (cada enemigo 500, +{s} ⭐)',
    sk_n_caroler: 'Portador de la Estrella', sk_src_event: 'Estrella de Invierno · 1.000 ⭐',
  });
  for (const l of Object.keys(TX)) if (I18N[l] && I18N[l].t) Object.assign(I18N[l].t, TX[l]);
  const ERRS = {
    uk: { kol_over: 'Зимова Зоря завершилась', kol_none: 'Поки нічого забрати', kol_nogift: 'Сьогодні святкового подарунка немає', kol_gift_got: 'Подарунок уже забрано', kol_limit: 'Ліміт лавки на подію вичерпано', kol_stars: 'Не вистачає зірок', santa_off: 'Санта зараз не приймає бій', santa_used: 'Бої з Сантою на сьогодні скінчились', santa_nothing: 'Поки нічого забрати', santa_no_kz: 'Немає Казана Санти', santa_kz_items: 'Не вистачає вільних прадавніх у Сумці' },
    ru: { kol_over: 'Зимняя Звезда завершилась', kol_none: 'Пока нечего забрать', kol_nogift: 'Сегодня праздничного подарка нет', kol_gift_got: 'Подарок уже забран', kol_limit: 'Лимит лавки на событие исчерпан', kol_stars: 'Не хватает звёзд', santa_off: 'Санта сейчас не принимает бой', santa_used: 'Бои с Сантой на сегодня закончились', santa_nothing: 'Пока нечего забрать', santa_no_kz: 'Нет Котла Санты', santa_kz_items: 'Не хватает свободных древних в Сумке' },
    en: { kol_over: 'Winter Star is over', kol_none: 'Nothing to claim yet', kol_nogift: 'There is no holiday gift today', kol_gift_got: 'Gift already claimed', kol_limit: 'Shop limit for the event reached', kol_stars: 'Not enough stars', santa_off: 'Santa is not taking fights now', santa_used: 'No Santa fights left today', santa_nothing: 'Nothing to claim yet', santa_no_kz: 'No Santa\'s Cauldron', santa_kz_items: 'Not enough free Ancient items in the Bag' },
  }; ERRS.es = ERRS.en;
  for (const l of Object.keys(ERRS)) if (I18N[l]) I18N[l].err = Object.assign(I18N[l].err || {}, ERRS[l]);

  const CSS = `.kolos{display:flex;align-items:center;gap:8px;width:calc(100% - 16px);margin:6px 8px 0;padding:7px 12px 7px 8px;border-radius:12px;border:1.5px solid #e5b04a;color:#fff3dc;font-weight:800;font-size:13px;position:relative;overflow:hidden;background:linear-gradient(100deg,#3a1418,#1c1a33 60%,#12233a)}
.kolos-ic{width:28px;height:28px;flex:none;background:url(assets/kol/star.webp?v=1) center/contain no-repeat;animation:kolspin 12s linear infinite}
.kolos-t{flex:1;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kolos-c{font-variant-numeric:tabular-nums;color:#ffd36b}.kolos .dot{position:absolute;top:5px;right:5px;width:8px;height:8px;border-radius:50%;background:#ff4d4d;box-shadow:0 0 6px #ff4d4d}
.kolw{position:relative}.kolb{position:relative;height:110px;border-radius:14px;overflow:hidden;margin:0 0 8px;background:linear-gradient(90deg,#0b0f1fcc 0,#0b0f1f66 55%,transparent 80%),url(assets/kol/banner.webp?v=1) 70% 40%/cover,#0f1a33}
.kolb .st{position:absolute;right:26px;top:16px;width:46px;height:46px;background:radial-gradient(circle,#fff6d0 0 18%,transparent 19%),conic-gradient(#ffd36b 0 6%,transparent 6% 12.5%,#ffd36b 12.5% 18.5%,transparent 18.5% 25%,#ffd36b 25% 31%,transparent 31% 37.5%,#ffd36b 37.5% 43.5%,transparent 43.5% 50%,#ffd36b 50% 56%,transparent 56% 62.5%,#ffd36b 62.5% 68.5%,transparent 68.5% 75%,#ffd36b 75% 81%,transparent 81% 87.5%,#ffd36b 87.5% 93.5%,transparent 93.5%);border-radius:50%;filter:drop-shadow(0 0 10px #ffcf6b);animation:kolspin 24s linear infinite}
.kolb .sk{position:absolute;left:6px;bottom:-6px;height:118px}.kolb .tt{position:absolute;left:112px;right:78px;top:22px;text-align:left}.kolb .tt b{display:block;font-size:18px;line-height:1.15;color:#ffe7a0;text-shadow:0 2px 6px #000}.kolb .tt span{font-size:12px;color:#f4eadb}
.kolb .sn{position:absolute;inset:0;pointer-events:none}.kolb .sn i{position:absolute;width:4px;height:4px;border-radius:50%;background:#fff;opacity:.8;animation:kolfall 6s linear infinite}
.kolb .hill{position:absolute;left:0;right:0;bottom:0;height:16px;background:#dde7f0;border-radius:60% 60% 0 0/100% 100% 0 0;opacity:.9}
.koll{font-size:13px;margin:0 0 6px;opacity:.9}.koltm{font-size:12px;color:#ffd36b;margin:0 0 8px}
.kolc{border-color:#e5b04a55!important}.kolc h4{margin:0 0 4px}
.kolq{display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid #ffffff12}.kolq:first-of-type{border-top:0}.kolq .n{width:24px;height:24px;flex:none;border-radius:50%;display:grid;place-items:center;font-weight:800;background:#ffffff12;font-size:12px}
.kolq.ok .n{background:#4f9a5a;color:#fff}.kolq .b{flex:1;min-width:0;text-align:left}.kolq .b b{font-size:13px;display:block}.kolq .pb{height:5px;border-radius:3px;background:#ffffff14;margin-top:4px;overflow:hidden}.kolq .pb i{display:block;height:100%;background:linear-gradient(90deg,#e5b04a,#ffd36b)}
.kolq .s{font-weight:800;color:#ffd36b;font-size:13px;white-space:nowrap}
.kolme{display:flex;align-items:baseline;gap:6px;margin:2px 0 6px}.kolme b{font-size:26px;color:#ffe7a0}.kolme small{margin-left:auto;opacity:.85}
.kolbar{position:relative;height:10px;border-radius:5px;background:#ffffff14;margin:10px 12px 16px}.kolbar>i{position:absolute;left:0;top:0;bottom:0;border-radius:5px;background:linear-gradient(90deg,#c0392b,#e5b04a,#ffd36b)}
.kolbar u{position:absolute;top:-4px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:#2a2030;border:2px solid #e5b04a66;text-decoration:none}.kolbar u.on{background:#ffd36b;border-color:#fff3}
.kolr{display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid #ffffff12}.kolr .n{width:54px;flex:none;font-weight:800;color:#ffd36b;font-size:13px;white-space:nowrap}.kolr .rw{flex:1;justify-content:flex-start;display:flex;flex-wrap:wrap;gap:6px;align-items:center}.kolr .s{font-size:11px;opacity:.8;white-space:nowrap}
.kolsa{border-color:#ff5a4a55;background:linear-gradient(180deg,#2a1420cc,#151020cc)}.kolsaban{position:relative;height:120px;border-radius:12px;overflow:hidden;margin:-2px 0 8px}.kolsaban img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:60% 22%}.kolsaban b{position:absolute;left:10px;bottom:26px;font-size:16px;color:#fff;text-shadow:0 2px 6px #000}.kolsaban span{position:absolute;left:10px;bottom:8px;font-size:12.5px;color:#ffe0d0;text-shadow:0 1px 4px #000}
.kolsad{display:flex;gap:10px;align-items:flex-start;margin:6px 0;padding:9px 11px;border-radius:12px;border:1px solid #ffffff22;background:#1d141e}.kolsad .ic{font-size:26px;line-height:1}.kolsad b{display:block;font-size:14px;color:#ffb39b}.kolsad p{margin:3px 0 0;font-size:12.5px;line-height:1.35;opacity:.9}
.kolsrv{margin:6px 0 2px}.kolsrv .r{display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px}.kolsrv .r b{color:#ffd36b}.kolsrv .kolbar{margin-bottom:16px}.kolsrv em{position:absolute;top:12px;transform:translateX(-50%);font-size:10.5px;font-style:normal;opacity:.8;white-space:nowrap}.kolsrv em:last-child{transform:translateX(-100%)}
.kolkz{margin-top:10px;padding:9px 11px;border-radius:12px;background:#2a1a12;border:1px solid #ff9a4a44}.kolkz b{color:#ffb36b}
.kolpm{border-color:#7fb4ff66;background:linear-gradient(180deg,#1c2a4ccc,#141a2acc)}.kolpmban{position:relative;height:104px;border-radius:12px;overflow:hidden;margin:-2px 0 8px;background:linear-gradient(90deg,#0b1330ee 0,#0b133088 45%,transparent 70%),url(assets/kol/pm_banner.webp?v=1) right center/cover;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;text-align:left;padding:0 12px}.kolpmban b{font-size:18px;max-width:58%;line-height:1.15;color:#dff0ff;text-shadow:0 2px 6px #000}.kolpmban span{margin-top:4px;font-weight:800;color:#ffd36b;font-size:15px;text-shadow:0 1px 4px #000}.kolpm.on{border-color:#ffd36b88}.kolpmb{background:linear-gradient(180deg,#5b8cff,#3a5bd6)!important;color:#fff!important}.kolr.got{opacity:.55}.kolr.ok .s{color:#9be36b;opacity:1;font-weight:800}
.kz{display:inline-flex;align-items:center;gap:3px;font-weight:700;font-size:13px}.kz img{width:22px;height:22px;object-fit:contain}.kz img.eg{width:20px;height:24px}.kz img.sk{width:30px;height:30px;border-radius:8px;background:#ffcf6b22}.kz img.fr{width:26px;height:26px}
.kolg{border:1.5px solid #e5b04a;border-radius:14px;padding:10px;margin:0 0 8px;background:linear-gradient(135deg,#3a1418,#1c1a33)}.kolg h4{margin:0 0 4px;color:#ffe7a0}.kolg p{margin:0 0 6px;font-size:13px}.kolg .gv{float:right;height:74px;margin:-4px -2px 0 6px}.kolg .rw{clear:both;display:flex;gap:8px;flex-wrap:wrap;margin:0 0 8px}
.kolsh{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px}.kolsh .it{border:1px solid #ffffff1a;border-radius:10px;padding:6px;text-align:center;font-size:12px}.kolsh .it img{width:34px;height:34px;object-fit:contain;display:block;margin:0 auto 2px}.kolsh .it .btn{width:100%;margin-top:4px;padding:5px 0;font-size:12px}
.kolcal{display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:12px}.kolcal div{border-radius:8px;padding:6px;background:#ffffff0d}.kolcal div.got{opacity:.55}.kolcal div.now{outline:1.5px solid #ffd36b}.kolcal b{display:block;font-size:12px}
.kolgot{border-radius:12px;padding:8px;margin:0 0 8px;background:#4f9a5a33;border:1px solid #4f9a5a;animation:kolpop .5s ease both}.kolgot div{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}
.kolsnow{position:absolute;inset:0;pointer-events:none;z-index:3;overflow:hidden}.kolgar{position:absolute;left:0;right:0;top:-2px;height:14px;pointer-events:none;z-index:4;opacity:.9}
.kolgar i{position:absolute;top:var(--y);left:var(--x);width:6px;height:8px;border-radius:50% 50% 45% 45%;background:var(--c);box-shadow:0 0 8px var(--c);animation:kolblink 2.4s ease-in-out infinite;animation-delay:var(--d)}
.kolfrost{position:fixed;left:0;top:0;pointer-events:none;z-index:60;opacity:.9}
body.kolon .tabs{background:linear-gradient(180deg,#17253d,#0f1828);border-top:1px solid #9fd8ff55;border-bottom-color:#9fd8ff33}
body.kolon .tabs button{color:#a9c3da}body.kolon .tabs button.act{color:#eaf7ff;border-color:#8fd3ff;text-shadow:0 0 8px #8fd3ff88}
body.kolon .tabs button.tshop i{box-shadow:0 0 16px #9fdcffaa,0 2px 0 #00000080;border-color:#e6f6ff}body.kolon .tabs button.tshop span{color:#ffe7a0}
body.kolon .qrow .qb{position:relative;border-color:#8fd3ff55;background:linear-gradient(180deg,#1b2a42,#141b29)}
body.kolon .qrow .qb::before{content:"";position:absolute;left:6px;right:6px;top:-3px;height:7px;border-radius:7px 7px 50% 50%/7px 7px 6px 6px;background:linear-gradient(#ffffff,#dcefff);box-shadow:0 1px 2px #0006;pointer-events:none}
body.kolon .slot{border-color:#8fd3ff40!important}
.kolgr{display:flex;gap:8px;align-items:center;margin:8px 0 0;padding:6px 8px;border-radius:10px;background:#0f1828;border:1px solid #8fd3ff33;text-align:left;font-size:13px}.kolgr img{width:40px;height:auto;flex:none}.kolgr small{font-size:11.5px}
.kolj{font-style:italic;color:#cfe8ff;margin:0 0 6px;font-size:13px}
body.kolon #mbox{box-shadow:inset 0 10px 18px -12px #cfe8ff,inset 0 0 0 1px #cfe8ff22}
@keyframes kolfall{from{transform:translateY(-10px)}to{transform:translateY(120px)}}@keyframes kolspin{to{transform:rotate(360deg)}}@keyframes kolblink{0%,100%{opacity:1}50%{opacity:.35}}@keyframes kolpop{from{transform:scale(.9);opacity:0}}
@media (prefers-reduced-motion:reduce){.kolb .st,.kolb .sn i,.kolgar i,.kolgot{animation:none!important}}`;
  { const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }

  let H = null; const V0 = () => (H && H.V()) || null, Kv = () => (V0() && V0().kol) || null;
  const T = (k, o) => H.T(k, o), api = (a, x) => H.api(a, x), modal = (...a) => H.modal(...a), toast = (x) => H.toast(x), haptic = (x) => { try { H.haptic(x); } catch (e) { /* без вібрації */ } };
  const tLeft = (ms) => H.tLeft(ms), errT = (e) => H.errT(e), now = () => Date.now();
  const nf = (n) => { const L = H ? H.lang() : 'uk'; try { return Math.floor(n).toLocaleString(L === 'en' ? 'en-US' : L === 'ru' ? 'ru-RU' : 'uk-UA'); } catch (e) { return String(Math.floor(n)); } };
  const zi = (src, c) => `<img class="${c || ''}" src="${src}" alt="">`;
  const rw = (r) => [r.s ? `<span class="kz">⭐${r.s}</span>` : '', r.ash ? `<span class="kz">${zi('assets/res/ash.webp?v=1')}${r.ash}</span>` : '', r.ch ? `<span class="kz">${zi(`assets/res/chest${r.ch[0]}.webp?v=1`)}×${r.ch[1]}</span>` : '',
    r.cat ? `<span class="kz">${zi('assets/res/cat.webp?v=1')}×${r.cat}</span>` : '', r.fl ? `<span class="kz">${zi('assets/eggs/frag_l.webp?v=1')}×${r.fl}</span>` : '', r.fy ? `<span class="kz">${zi('assets/eggs/frag_y.webp?v=1')}×${r.fy}</span>` : '',
    r.egg ? `<span class="kz">${zi(`assets/eggs/egg_${r.egg}.webp?v=1`, 'eg')}</span>` : '', r.ec ? `<span class="kz">${zi('assets/eggs/egg_c.webp?v=1', 'eg')}${r.ec > 1 ? '×' + r.ec : ''}</span>` : '', r.er ? `<span class="kz">${zi('assets/eggs/egg_r.webp?v=1', 'eg')}${r.er > 1 ? '×' + r.er : ''}</span>` : '', r.skin ? `<span class="kz">${zi(`assets/skins/${r.skin === 'vladar' ? '11_vladar' : '03_caroler'}.webp?v=1`, 'sk')}</span>` : '', r.frame ? `<span class="kz">${zi(`assets/frm/${r.frame}.webp?v=1`, 'fr')}</span>` : ''].filter(Boolean).join('');
  const shN = (r) => { const n = r ? (r.cat || r.ash || (r.ch && r.ch[1]) || r.ec || 0) : 0; return n > 1 ? ' ×' + n : ''; };
  const SH_IMG = { chest: 'res/chest3', cat: 'res/cat', fl: 'eggs/frag_l', fy: 'eggs/frag_y', egg: 'eggs/egg_r', eggc: 'eggs/egg_c', ash: 'res/ash' };
  let got = null, gmsg = '';

  // журнал і фільтр «нагороди» — у таблицях game.js
  function hooks() {
    if (!H) return;
    try { if (H.LOGT && !H.LOGT.kol) H.LOGT.kol = (a) => a[0] === 'ms' ? T('log_kol_ms', { n: nf(a[2] || 0) }) : a[0] === 'gift' ? T('log_kol_gift', { g: T('kol_g_' + a[1]) }) : a[0] === 'rz' ? T('log_kol_rz') : T('log_kol_shop', { x: T('kol_sh_' + a[1]), n: a[2] }); } catch (e) { /* немає LOGT */ }
    try { if (H.LGF && H.LGF.rew && !H.LGF.rew.includes('kol')) H.LGF.rew.push('kol'); } catch (e) { /* немає LGF */ }
  }
  for (const l of Object.keys(TX)) if (I18N[l] && I18N[l].t) {
    const D = I18N[l].t; D.kol_sh_chest = D.kol_sh_chest || ({ uk: 'Епічна скриня', ru: 'Эпический сундук', en: 'Epic chest' }[l] || 'Epic chest');
    D.kol_sh_cat = D.kol_sh_cat || ({ uk: 'Самоцвіт', ru: 'Самоцвет', en: 'Gemstone' }[l] || 'Gemstone'); D.kol_sh_fl = D.kol_fl; D.kol_sh_fy = D.kol_fy;
    D.kol_sh_egg = ({ uk: 'Рідкісне яйце', ru: 'Редкое яйцо', en: 'Rare egg', es: 'Huevo raro' }[l] || 'Rare egg'); D.kol_sh_eggc = ({ uk: 'Звичайне яйце', ru: 'Обычное яйцо', en: 'Common egg', es: 'Huevo común' }[l] || 'Common egg'); D.kol_sh_ash = ({ uk: 'Попіл', ru: 'Пепел', en: 'Ash', es: 'Ceniza' }[l] || 'Ash');
  }
  window.kolMod = function (ctx) { H = ctx; hooks(); try { pill(); decor(); } catch (e) { /* ще немає екрана */ } };

  // ---------- оформлення: сніг над боєм, гірлянда, іній у вікнах ----------
  const snowOn = () => { try { return localStorage.getItem('kolSnow') !== '0'; } catch (e) { return true; } };
  let cv = null, fl = [], raf = 0;
  function snowStart(host) {
    if (cv || !host) return; cv = document.createElement('canvas'); cv.className = 'kolsnow'; host.appendChild(cv);
    const rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fit = () => { cv.width = host.clientWidth; cv.height = host.clientHeight; }; fit();
    // 18.12 (Влад: «кращих сніжинок»): шестипроменеві сніжинки трьох розмірів (намальовані раз) + дрібний сніг для глибини
    const SP = [4, 6, 9].map((r) => { const o = document.createElement('canvas'), d = Math.ceil(r * 2 + 6); o.width = o.height = d; const x = o.getContext('2d');
      x.translate(d / 2, d / 2); x.strokeStyle = '#f4fbff'; x.lineCap = 'round'; x.lineWidth = r > 9 ? 1.6 : 1.2; x.shadowColor = '#bfe6ff'; x.shadowBlur = 3;
      for (let i = 0; i < 6; i++) { x.save(); x.rotate(i * Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -r);
        for (const q of [.45, .72]) { const b = r * (q > .5 ? .22 : .3); x.moveTo(0, -r * q); x.lineTo(b, -r * q - b); x.moveTo(0, -r * q); x.lineTo(-b, -r * q - b); }
        x.stroke(); x.restore(); }
      x.fillStyle = '#ffffff'; x.beginPath(); x.arc(0, 0, r > 9 ? 1.8 : 1.2, 0, 6.29); x.fill(); return o; });
    fl = Array.from({ length: rm ? 0 : 44 }, (_, i) => { const big = i < 16; return { x: Math.random(), y: Math.random(), s: big ? SP[i % 3] : null, r: big ? 0 : .8 + Math.random() * 1.4,
      v: big ? .22 + Math.random() * .3 + (i % 3) * .08 : .12 + Math.random() * .2, w: Math.random() * 6.28, a: Math.random() * 6.28, va: (Math.random() - .5) * .04, o: big ? .75 + Math.random() * .25 : .55 }; });
    const c = cv.getContext('2d'); let t0 = 0;
    const step = (t) => { raf = requestAnimationFrame(step); if (t - t0 < 33) return; t0 = t; // ~30 кадрів/с — легко для слабких телефонів
      if (cv.width !== host.clientWidth) fit(); c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = '#fff';
      for (const f of fl) { f.y += f.v / cv.height * 3; f.w += .03; f.a += f.va; if (f.y > 1.04) { f.y = -.04; f.x = Math.random(); }
        const X = (f.x + Math.sin(f.w) * .012) * cv.width, Y = f.y * cv.height; c.globalAlpha = f.o;
        if (f.s) { c.save(); c.translate(X, Y); c.rotate(f.a); c.drawImage(f.s, -f.s.width / 2, -f.s.height / 2); c.restore(); } else { c.beginPath(); c.arc(X, Y, f.r, 0, 6.29); c.fill(); } }
      c.globalAlpha = 1; };
    if (!rm) raf = requestAnimationFrame(step);
  }
  function snowStop() { if (raf) cancelAnimationFrame(raf); raf = 0; if (cv) cv.remove(); cv = null; }
  function garland(host) {
    if (!host || host.querySelector('.kolgar')) return; const g = document.createElement('div'); g.className = 'kolgar'; const C = ['#e5b04a', '#d45c48', '#7bd389', '#7cc9d6'];
    let h = '<svg width="100%" height="14" preserveAspectRatio="none" viewBox="0 0 100 14" style="position:absolute;inset:0"><path d="M0 2 Q12.5 10 25 2 Q37.5 10 50 2 Q62.5 10 75 2 Q87.5 10 100 2" stroke="#4a3d57" stroke-width="1.2" fill="none" vector-effect="non-scaling-stroke"/></svg>';
    for (let i = 0; i < 16; i++) { const x = (i + .5) / 16, ph = (x * 4) % 1, y = 2 + 8 * 4 * ph * (1 - ph) * .9; h += `<i style="--x:calc(${(x * 100).toFixed(1)}% - 4px);--y:${y.toFixed(1)}px;--c:${C[i % 4]};--d:${(i % 4) * .6}s"></i>`; }
    g.innerHTML = h; host.appendChild(g);
  }
  // 18.12 (Влад: «невеликий заморозок по краям екрану»): іній по периметру — дрібні крижані кристали густіше біля краю, малюються раз (і при зміні розміру)
  function frostDraw(cvf) {
    const W = window.innerWidth, H2 = window.innerHeight, dp = Math.min(2, window.devicePixelRatio || 1); cvf.width = W * dp; cvf.height = H2 * dp; cvf.style.width = W + 'px'; cvf.style.height = H2 + 'px';
    const x = cvf.getContext('2d'); x.scale(dp, dp); let sd = 11; const R = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    // м'яке біле світіння краю
    for (const [x0, y0, x1, y1, w, h, sx, sy] of [[0, 0, 0, 26, W, 26, 0, 0], [0, H2, 0, H2 - 26, W, 26, 0, H2 - 26], [0, 0, 22, 0, 22, H2, 0, 0], [W, 0, W - 22, 0, 22, H2, W - 22, 0]]) {
      const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(220,242,255,.3)'); g.addColorStop(1, 'rgba(220,242,255,0)'); x.fillStyle = g; x.fillRect(sx, sy, w, h); }
    x.lineCap = 'round';
    const flake = (cx, cy, r, a, al) => { x.strokeStyle = `rgba(240,250,255,${al})`; x.lineWidth = r > 5 ? 1 : .8;
      for (let i = 0; i < 6; i++) { const t = a + i * Math.PI / 3, ex = cx + Math.cos(t) * r, ey = cy + Math.sin(t) * r; x.beginPath(); x.moveTo(cx, cy); x.lineTo(ex, ey);
        if (r > 4) { const mx = cx + Math.cos(t) * r * .55, my = cy + Math.sin(t) * r * .55, b = r * .3; x.moveTo(mx, my); x.lineTo(mx + Math.cos(t + .7) * b, my + Math.sin(t + .7) * b); x.moveTo(mx, my); x.lineTo(mx + Math.cos(t - .7) * b, my + Math.sin(t - .7) * b); }
        x.stroke(); } };
    const n = Math.round((W + H2) * .13);
    for (let i = 0; i < n; i++) { const side = R() * (2 * W + 2 * H2), d = -Math.log(1 - R() * .97) * 5; let cx, cy;
      if (side < W) { cx = side; cy = d; } else if (side < 2 * W) { cx = side - W; cy = H2 - d; } else if (side < 2 * W + H2) { cx = d; cy = side - 2 * W; } else { cx = W - d; cy = side - 2 * W - H2; }
      // у кутах густіше: другий кристал поруч
      const corner = (cx < 70 || cx > W - 70) && (cy < 70 || cy > H2 - 70);
      const al = Math.max(.1, .55 - d / 40); flake(cx, cy, 2 + R() * (corner ? 5 : 3), R() * 6.28, al);
      if (corner) flake(cx + (R() - .5) * 30, cy + (R() - .5) * 30, 2 + R() * 4, R() * 6.28, al * .8); }
  }
  let frostRz = null;
  function frost(on) {
    let f = document.getElementById('kolFrost'); if (!on) { if (f) f.remove(); if (frostRz) window.removeEventListener('resize', frostRz); frostRz = null; return; } if (f) return;
    f = document.createElement('canvas'); f.id = 'kolFrost'; f.className = 'kolfrost'; document.body.appendChild(f);
    try { frostDraw(f); } catch (e) { f.remove(); return; }
    let tm = 0; frostRz = () => { clearTimeout(tm); tm = setTimeout(() => { try { frostDraw(f); } catch (e) { /* */ } }, 200); }; window.addEventListener('resize', frostRz);
  }
  function decor() {
    const k = Kv(), live = !!(k && k.live), a = document.getElementById('arena');
    document.body.classList.toggle('kolon', live);
    if (!a) return; if (live && getComputedStyle(a).position === 'static') a.style.position = 'relative';
    if (live) garland(a); else { const g = a.querySelector('.kolgar'); if (g) g.remove(); }
    if (live && snowOn()) snowStart(a); else snowStop();
    frost(live && snowOn());
  }

  // ---------- вікно події ----------
  function giftHtml(k) {
    const g = k.gift; if (!g || !k.live) return '';
    if (g.got === 2) return `<div class="kolg"><h4>🎁 ${T('kol_g_' + g.id)}</h4><p>${T('kol_g_got')}</p></div>`;
    if (g.rz) { const d = (k.q || []).filter((q) => q.ok).length; return `<div class="kolg"><img class="gv" src="assets/kol/giver.webp?v=1" alt=""><h4>🧊 ${T('kol_g_nick')}</h4><p>${T('kol_rz2', { n: k.rzN })}</p><p class="hint" style="margin:0">${d}/${k.rzN}</p></div>`; }
    return `<div class="kolg">${g.id === 'nick' ? '<img class="gv" src="assets/kol/giver.webp?v=1" alt="">' : ''}<h4>🎁 ${T('kol_g_' + g.id)}</h4>${g.id === 'nick' && g.act !== undefined ? `<p class="kolj">${T('kol_g_n' + g.act)}</p>` : ''}<p>${g.id === 'nick' ? T('kol_g_nick_h') : T('kol_g_h', { t: tLeft(g.to - now()) })}</p><div class="rw">${rw(g.r)}</div><button class="btn pri" data-kol="gift" style="width:100%">${T('kol_g_take')}</button></div>`;
  }
  // ---------- Злий Санта (18.12): картка у вікні події; бій — повтор рушієм Цербера (cerfx.js, тема 'santa') ----------
  let sGot = null;
  const sR = (r) => [r.cat ? `<span class="kz">${zi('assets/res/cat.webp?v=1')}×${r.cat}</span>` : '', r.es ? `<span class="kz">${zi('assets/res/ess.webp?v=1')}×${r.es}</span>` : '',
    r.sc ? `<span class="kz">${zi('assets/res/scroll.webp?v=1')}×${r.sc}</span>` : '', r.kz ? `<span class="kz">🔥${T('santa_kzr')}${r.kz > 1 ? ' ×' + r.kz : ''}</span>` : '',
    r.xb ? `<span class="kz">📈${T('santa_xb', { p: r.xb[0], h: r.xb[1] })}</span>` : '', r.prU ? `<span class="kz">🎅${T('santa_fr')}</span>` : ''].join('');
  function santaHtml() {
    const S = V0() && V0().santa; if (!S) return '';
    const t = now(), sv = S.srv, top = S.thr[S.thr.length - 1], pct = Math.min(100, S.pts / top * 100), IC = { fire: '🎒', stone: '🪨', shadow: '🍭' };
    let h = `<div class="card kolc kolsa"><div class="kolsaban"><img src="assets/kol/santa_poster.jpg?v=1" alt=""><b>🎅 ${T('santa_wk', { n: S.n })}</b><span>⏳ ${S.live ? T('santa_end', { t: tLeft(S.end - t) }) : '—'}</span></div>
<p class="hint" style="margin:0 0 6px">${T('santa_h', { n: S.fights })}</p>`;
    if (sGot) h += `<div class="kolgot"><b>${sGot.t}</b><div>${sGot.r.map(sR).join('')}</div>${sGot.w ? `<p class="hint" style="margin:6px 0 0">${T('santa_kz_where')}</p>` : ''}</div>`;
    h += `<div class="kolsad ${S.ab === 'sack' ? 'fire' : S.ab === 'coal' ? 'stone' : 'shadow'}"><div class="ic">${IC[S.ab === 'sack' ? 'fire' : S.ab === 'coal' ? 'stone' : 'shadow']}</div><div><b>${T('santa_day')}: ${T('santa_ab_' + (S.ab === 'sack' ? 'fire' : S.ab === 'coal' ? 'stone' : 'shadow'))}</b><p>${T('santa_abh_' + (S.ab === 'sack' ? 'fire' : S.ab === 'coal' ? 'stone' : 'shadow'))}</p></div></div>`;
    h += `<div class="kolsrv"><div class="r"><span>${T('santa_srv', { a: nf(sv.total), b: nf(sv.hp) })}</span><b>${Math.floor(sv.frac * 100)}%</b></div><div class="kolbar"><i style="width:${(sv.frac * 100).toFixed(1)}%"></i>${sv.st.map((v, i) => `<u class="${sv.frac >= v ? 'on' : ''}" style="left:${v * 100}%"></u><em style="left:${v * 100}%">×${sv.mul[i + 1]}</em>`).join('')}</div>
<small class="hint">${T('santa_mul', { m: String(sv.m).replace('.', ',') })}</small></div>`;
    h += S.live ? `<button class="btn pri" data-san="atk" style="width:100%;margin:8px 0 4px" ${S.left ? '' : 'disabled'}>${S.left ? T('santa_go', { n: S.left, m: S.fights }) : T('santa_go0')}</button>` : '';
    h += `<h4 style="margin:10px 0 4px">${T('santa_tr')}</h4><div class="kolme"><b>${nf(S.pts)}</b><span>${T('santa_pts', { n: '' }).trim()}</span></div>
<div class="kolbar"><i style="width:${pct.toFixed(1)}%"></i>${S.thr.map((v) => `<u class="${S.pts >= v ? 'on' : ''}" style="left:${(v / top * 100).toFixed(1)}%"></u>`).join('')}</div>`;
    S.thr.forEach((v, i) => { const gt = i < S.got, can = !gt && S.pts >= v;
      h += `<div class="kolr${gt ? ' got' : can ? ' ok' : ''}"><div class="n">${i + 1} · ${nf(v)}</div><div class="rw">${sR(S.lvR[i])}</div><div class="s">${gt ? T('kol_done') : can ? T('kol_can') : T('santa_lock', { n: nf(v - S.pts) })}</div></div>`; });
    h += `<button class="btn pri" data-san="claim" style="width:100%;margin-top:6px" ${S.can > 0 || S.up ? '' : 'disabled'}>${S.can > 0 ? T('santa_claim', { n: S.can }) : S.up ? T('santa_upd') : T('santa_none')}</button>`;
    const K = S.kz; if (K.n > 0) h += `<div class="kolkz"><b>${T('santa_kz', { n: K.n })}</b><p class="hint" style="margin:2px 0 6px">${T('santa_kz_h', { k: K.need, s: K.sc, e: K.es })}</p><button class="btn" data-san="kz" style="width:100%" ${K.have >= K.need ? '' : 'disabled'}>${K.have >= K.need ? T('santa_kz_go', { k: K.need }) : T('santa_kz_few', { k: K.need, h: K.have })}</button></div>`;
    h += `<details class="dinfo"><summary>ℹ️ ${T('santa_how')}</summary><p>${T('santa_how1')}</p><p>${T('santa_how2')}</p><p>${T('santa_how3')}</p></details></div>`;
    return h;
  }
  function santaFight() {
    if (busy) return; busy = true;
    api('santaAtk', {}).then((r) => {
      const o = r.out || {}, b = o.bag || {}; sGot = null; haptic('heavy'); draw();
      const res = `<p class="fm">${T('santa_bag')}: ${sR(b)}</p>`;
      if (window.cerPlay) window.cerPlay(Object.assign({}, o, { pts: o.p }), { T, fmt: nf, esc: (x) => x, bid: 'santa', name: '', ab: {}, div: S_DIV, res });
      else { sGot = { t: `+${o.p} · ${T('santa_bag')}`, r: [b] }; draw(); }
    }).catch((e) => toast(errT(e))).finally(() => { busy = false; });
  }
  const S_DIV = 95; // = SANTA.div на сервері
  function html(k) {
    const t = now(), top = k.ms[k.ms.length - 1], pct = Math.min(100, k.tot / top * 100);
    const sn = Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 37) % 96}%;top:${-10 + (i * 23) % 40}px;animation-delay:-${((i * .53) % 6).toFixed(2)}s"></i>`).join('');
    let h = `<div class="kolw"><div class="kolb"><div class="sn">${sn}</div><img class="sk" src="assets/kol/giver.webp?v=1" alt=""><div class="tt"><b>⭐ ${T('kol_t')}</b><span>${T('kol_sub')}</span></div></div>
<p class="koll">${T('kol_lore')}</p><div class="koltm">⏳ ${k.live ? T('kol_left', { t: tLeft(k.end - t) }) : T('kol_over', { t: tLeft(k.claimEnd - t) })}</div>`;
    if (got && got.length) h += `<div class="kolgot"><b>${T('kol_got')}</b><div>${got.map((r) => rw(r)).join('')}</div></div>`;
    else if (gmsg) h += `<div class="kolgot"><b>${gmsg}</b></div>`;
    h += giftHtml(k);
    h += santaHtml();
    if (k.live && k.q.length) {
      h += `<div class="card kolc"><h4>📜 ${T('kol_q_t')}</h4><p class="hint" style="margin:0 0 4px">${T('kol_q_h', { s: k.qS, a: k.allS })}</p>`;
      k.q.forEach((q, i) => { h += `<div class="kolq${q.ok ? ' ok' : ''}"><div class="n">${q.ok ? '✓' : i + 1}</div><div class="b"><b>${T('kol_q_' + q.k, { n: nf(q.n) })}</b><div class="pb"><i style="width:${Math.round(q.c / q.n * 100)}%"></i></div></div><div class="s">${q.ok ? '✓' : nf(q.c) + '/' + nf(q.n)} · ⭐${k.qS}</div></div>`; });
      if (k.all) h += `<p class="hint" style="margin:4px 0 0;color:#9be36b">${T('kol_q_all', { a: k.allS })}</p>`;
      if (k.gr) h += `<div class="kolgr"><img src="assets/kol/golem.webp?v=1" alt=""><span>${k.gr.lmax ? T('kol_gl_c', { n: k.gr.ln || 0, m: k.gr.lmax, s: k.gr.ls }) : ''}<br><small class="hint">${T('kol_how4')}</small></span></div>`;
      h += `</div>`;
    }
    h += `<div class="card kolc"><h4>⭐ ${T('kol_ms_t')}</h4><div class="kolme"><b>${nf(k.tot)}</b><span>${T('kol_stars')}</span><small>${T('kol_bal', { n: nf(k.bal) })}</small></div>
<div class="kolbar"><i style="width:${pct.toFixed(1)}%"></i>${k.ms.map((v, i) => `<u class="${k.tot >= v ? 'on' : ''}" style="left:${(v / top * 100).toFixed(1)}%"></u>`).join('')}</div>`;
    k.ms.forEach((v, i) => { const gt = !!(k.got & (1 << i)), can = !gt && k.tot >= v;
      h += `<div class="kolr${gt ? ' got' : can ? ' ok' : ''}"><div class="n">⭐${nf(v)}</div><div class="rw">${rw(k.msR[i])}</div><div class="s">${gt ? T('kol_done') : can ? T('kol_can') : T('kol_lock', { n: nf(v - k.tot) })}</div></div>`; });
    const P = k.pass, cl = k.ms.filter((v, i) => k.tot >= v && !(k.got & (1 << i))).length + (P && P.prem ? k.ms.filter((v, i) => k.tot >= v && !(P.got & (1 << i))).length : 0);
    h += `<p class="hint" style="margin:6px 0">${T('kol_ms_h')}</p><button class="btn pri" data-kol="claim" style="width:100%" ${cl ? '' : 'disabled'}>${cl ? T('kol_claim', { n: cl }) : T('kol_none')}</button></div>`;
    if (P) { // 18.12: «Королівський мішок» — другий ряд тих самих віх
      h += `<div class="card kolc kolpm${P.prem ? ' on' : ''}"><div class="kolpmban"><b>👑 ${T('kol_pm_t')}</b>${P.buy ? `<span>⭐ ${nf(P.stars)}</span>` : P.prem ? `<span>✓</span>` : ''}</div><p class="hint" style="margin:0 0 4px">${T(P.prem ? 'kol_pm_on' : 'kol_pm_h')}</p>`;
      k.ms.forEach((v, i) => { const gt = !!(P.got & (1 << i)), can = P.prem && !gt && k.tot >= v;
        h += `<div class="kolr${gt ? ' got' : can ? ' ok' : ''}"><div class="n">⭐${nf(v)}</div><div class="rw">${rw(P.r[i])}</div><div class="s">${gt ? T('kol_done') : !P.prem ? '🔒' : can ? T('kol_can') : T('kol_lock', { n: nf(v - k.tot) })}</div></div>`; });
      if (P.buy) h += `<button class="btn pri kolpmb" data-kolpm="1" style="width:100%;margin-top:6px">${T('kol_pm_buy', { s: nf(P.stars), u: P.usd })}</button>`;
      h += `</div>`;
    }
    h += `<div class="card kolc"><h4>🛍️ ${T('kol_shop_t')}</h4><p class="hint" style="margin:0 0 6px">${T('kol_shop_h')}<br><b style="color:#ffd36b">⭐ ${nf(k.bal)}</b></p><div class="kolsh">`;
    k.shop.forEach((s) => { h += `<div class="it"><img src="assets/${SH_IMG[s.k]}.webp?v=1" alt=""><div>${T('kol_sh_' + s.k)}${shN(s.r)}</div><small class="hint">${s.left > 0 ? T('kol_lim', { n: s.left }) : T('kol_sold')}</small><button class="btn${k.bal >= s.s && s.left > 0 ? ' pri' : ''}" data-kolb="${s.k}" ${k.bal >= s.s && s.left > 0 ? '' : 'disabled'}>${T('kol_buy', { s: s.s })}</button></div>`; });
    const m = 20, ef = k.eggf || {}; h += '</div>'; if ((ef.l || 0) >= m || (ef.y || 0) >= m) h += `<p class="hint" style="margin:8px 0 4px">${T('kol_frag', { l: ef.l || 0, y: ef.y || 0, m })}</p>`;
    if ((ef.l || 0) >= m || (ef.y || 0) >= m) h += `<button class="btn" data-kolf="${(ef.l || 0) >= m ? 'l' : 'y'}" style="width:100%">${T('kol_frag_go', { m })}</button>`;
    h += `</div><div class="card kolc"><h4>📅 ${T('kol_cal')}</h4><div class="kolcal">${k.gifts.map((g) => `<div class="${g.got === 2 ? 'got' : t >= g.from && t < g.to ? 'now' : ''}"><b>${T('kol_g_' + g.id)}</b>${T('kol_cal_' + g.id)}${g.got === 2 ? ' ✓' : ''}</div>`).join('')}</div></div>`;
    h += `<button class="btn" data-kol="snow" style="width:100%;margin:2px 0 8px">${snowOn() ? T('kol_snow_on') : T('kol_snow_off')}</button>
<details class="dinfo"><summary>ℹ️ ${T('kol_how')}</summary><p>${T('kol_how1')}</p><p>${T('kol_how2')}</p><p>${T('kol_how4')}</p><p>${T('kol_how3')}</p></details></div>`;
    return h;
  }
  let busy = false;
  function run(a, x, done) {
    if (busy) return; busy = true;
    api(a, x).then((r) => { done(r.out || {}); haptic('heavy'); draw(); }).catch((e) => toast(errT(e))).finally(() => { busy = false; });
  }
  function bind(el) {
    const on = (s, f) => el.querySelectorAll(s).forEach((b) => { b.onclick = () => f(b); });
    on('[data-kol="claim"]', () => run('kolClaim', {}, (o) => { got = [...(o.got || []), ...(o.pm || [])].map((x) => x.r); gmsg = ''; }));
    on('[data-kol="gift"]', () => run('kolGift', {}, (o) => { if (o.rz) { got = null; gmsg = '🌿 ' + T('kol_rz', { n: o.need || 3 }); } else { got = [o.r || {}]; gmsg = ''; } }));
    on('[data-kolb]', (b) => run('kolShop', { k: b.dataset.kolb, n: 1 }, (o) => { const s = (Kv().shop || []).find((x) => x.k === o.k); got = s ? [s.r] : null; gmsg = ''; }));
    on('[data-kolpm]', () => { try { if (H.shopPick) H.shopPick('kolpass', 1); else H.shopBuy('kolpass', 'stars'); } catch (e) { toast(errT(e)); } }); // 19.12 (Влад): усі способи оплати, як у товарів
    on('[data-kolf]', (b) => run('eggFrag', { e: b.dataset.kolf }, () => { got = [{ egg: 'r' }]; gmsg = ''; }));
    on('[data-san="atk"]', () => santaFight());
    on('[data-san="claim"]', () => run('santaClaim', {}, (o) => { const r = [...(o.got || []), ...(o.up && (o.up.cat || o.up.es) ? [o.up] : [])]; sGot = { t: T('santa_got'), r, w: r.some((x) => x && x.kz) }; })); // 23.12 (Влад: «забрав казан… де воно знаходиться — не зрозуміло»)
    on('[data-san="kz"]', () => H.kzPick && H.kzPick(((V0() || {}).santa || { kz: {} }).kz.need, (ids) => run('santaKazan', { ids }, (o) => { sGot = { t: T('santa_kzd', { k: o.burn, s: o.sc, e: o.es }), r: [] }; })));
    on('[data-kol="snow"]', () => { try { localStorage.setItem('kolSnow', snowOn() ? '0' : '1'); } catch (e) { /* без сховища */ } decor(); draw(); });
  }
  function draw() { const w = document.querySelector('#mbox .kolw'), k = Kv(); if (!w || !k) return; const p = w.parentNode; w.outerHTML = html(k); const n = p.querySelector('.kolw'); if (n) bind(n); }
  window.kolOpen = function () {
    const k = Kv(); if (!k || !H) return; got = null; gmsg = ''; hooks(); haptic('medium');
    modal(html(k), null, null, () => { const w = document.querySelector('#mbox .kolw'); if (w) bind(w); }, 'kol');
  };
  // плашка на головному екрані (під плашкою боса)
  let rzSeen = false;
  function pill() {
    if (!H) return; const k = Kv(); let b = document.getElementById('kolBtn'); hooks();
    const g = k && k.gift && k.live && !k.gift.got ? 1 : 0, can = k ? (k.can || 0) : 0;
    if (!k || (!k.live && !can)) { if (b) b.style.display = 'none'; return; }
    if (!b) { const a = document.getElementById('sBos'); if (!a || !a.parentNode) return; b = document.createElement('button'); b.className = 'kolos'; b.id = 'kolBtn'; b.innerHTML = '<span class="kolos-ic"></span><span class="kolos-t"></span><span class="kolos-c"></span>'; a.parentNode.insertBefore(b, a.nextSibling); b.onclick = () => window.kolOpen(); }
    b.style.display = '';
    b.querySelector('.kolos-t').textContent = T('kol_t') + (g ? ' · 🎁 ' + T('kol_g_' + k.gift.id) : '');
    const qd = (k.q || []).filter((q) => q.ok).length;
    b.querySelector('.kolos-c').textContent = can ? '🎁 ' + can : k.live ? '✅ ' + qd + '/' + (k.q || []).length : '🏁';
    let d = b.querySelector('.dot'); if (can && !d) { d = document.createElement('i'); d.className = 'dot'; b.appendChild(d); } else if (!can && d) d.remove();
    if (k.gift && k.gift.got === 2 && rzSeen === 'rz') { rzSeen = true; toast(T('kol_rz_ok')); } else if (k.gift && k.gift.rz) rzSeen = 'rz';
    const tm = document.querySelector('#mbox .kolw .koltm'); if (tm) tm.textContent = '⏳ ' + (k.live ? T('kol_left', { t: tLeft(k.end - now()) }) : T('kol_over', { t: tLeft(k.claimEnd - now()) }));
  }
  // ---------- Гремлін-крадій (18.12): вигляд у бою й повідомлення про зірку ----------
  // Сервер рахує вбитих за день (gr.c) і гремлінів (gr.n). Клієнт між оновленнями лічить появи ворогів і показує гремліна там, де має бути сотий.
  let grSeen = -1, grSp = 0, glN = -1, glShown = -1;
  window.kolSpawn = function (m) {
    const k = Kv(), g = k && k.live && k.gr; if (!g || !m || m.boss) return;
    if (g.c !== grSeen) { grSeen = g.c; grSp = 0; } grSp++;
    // 18.12: Сніговий голем — кожен 500-й ворог дня, до lmax на день
    if (g.lev && (g.ln || 0) < g.lmax) { const nl = g.lev * ((g.ln || 0) + 1); if (g.c + grSp >= nl && glShown !== nl) { glShown = nl; m.n = T('kol_gl_n'); m.sp = 'kol/golem'; m.gl = 1; return; } }
    // 18.12 (Влад: «гремлін заміняє всіх монстрів на період івенту»): усі звичайні вороги — гремліни, лише вигляд, без зірок
    m.n = T('kol_gr_n'); m.sp = 'kol/gremlin';
  };
  function grTick() {
    const k = Kv(), g = k && k.gr; if (!g) return;     if (glN >= 0 && (g.ln || 0) > glN && H && H.toast) { try { H.toast(T('kol_gl_t', { n: ((g.ln || 0) - glN) * (g.ls || 5) })); } catch (e) { /* */ } } glN = g.ln || 0;
  }
  setInterval(() => { try { pill(); decor(); grTick(); } catch (e) { /* game.js ще не готовий */ } }, 1000);
  let last = '';
  setInterval(() => { try { const k = Kv(); const s = k ? JSON.stringify([k.tot, k.bal, k.got, k.q, k.gift, k.shop]) : ''; if (s !== last) { last = s; if (!busy && !got && !gmsg) draw(); } } catch (e) { /* немає вікна */ } }, 2000);
})();
