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
      kol_g_nick_h: 'Зимовий Дарувальник залишив подарунок під подушкою. Хто вчора забрав щоденну нагороду — отримує одразу, решта — крижинку.',
      kol_g_h: 'Святковий подарунок — забери, поки свято: ще {t}.', kol_g_take: '🎁 Забрати подарунок', kol_g_got: '✓ подарунок забрано',
      kol_rz: '🧊 Під подушкою — крижинка. Виконай {n} завдання Зорі сьогодні, і вона розтане на подарунок.', kol_rz_ok: '🎁 Крижинка розтанула — ось подарунок!',
      kol_cal: 'Святковий календар', kol_cal_nick: 'сб 19.12 – нд 20.12', kol_cal_xmas: '25–26.12', kol_cal_ny: '01–02.01', kol_cal_kutia: '07–08.01',
      kol_snow_on: '❄️ Сніг: увімк', kol_snow_off: '❄️ Сніг: вимк',
      kol_how: 'Як це працює', kol_how1: 'Щодня — 3 завдання зі звичайної гри (той самий набір у всіх). Зірки нараховуються одразу, щойно завдання виконано.',
      kol_how2: '50 зірок на день: за 20 днів з 23 набереш 1 000 і отримаєш «Носія Зорі» (+1% Сили, +3% золота й досвіду, як кожен скін) і Зимову рамку. Пропустив кілька днів — не страшно.',
      kol_how3: 'Подія триває до неділі 10.01, 21:00 за Києвом. Нічого платного в ній немає.',
      kol_skin: 'Скін «Носій Зорі»', kol_fr: 'Рамка «Зимова»', kol_fl: 'уламок Коронного яйця', kol_fy: 'уламок Кам\'яного яйця',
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
      kol_g_nick_h: 'Зимний Даритель оставил подарок под подушкой. Кто вчера забрал ежедневную награду — получает сразу, остальные — льдинку.',
      kol_g_h: 'Праздничный подарок — забери, пока праздник: ещё {t}.', kol_g_take: '🎁 Забрать подарок', kol_g_got: '✓ подарок забран',
      kol_rz: '🧊 Под подушкой — льдинка. Выполни {n} задания Звезды сегодня, и она растает в подарок.', kol_rz_ok: '🎁 Льдинка растаяла — вот подарок!',
      kol_cal: 'Праздничный календарь', kol_cal_nick: 'сб 19.12 – вс 20.12', kol_cal_xmas: '25–26.12', kol_cal_ny: '01–02.01', kol_cal_kutia: '07–08.01',
      kol_snow_on: '❄️ Снег: вкл', kol_snow_off: '❄️ Снег: выкл',
      kol_how: 'Как это работает', kol_how1: 'Каждый день — 3 задания из обычной игры (одинаковый набор у всех). Звёзды начисляются сразу, как только задание выполнено.',
      kol_how2: '50 звёзд в день: за 20 дней из 23 наберёшь 1 000 и получишь «Несущего Звезду» (+1% Силы, +3% золота и опыта, как каждый скин) и Зимнюю рамку. Пропустил несколько дней — не страшно.',
      kol_how3: 'Событие длится до воскресенья 10.01, 21:00 по Киеву. Ничего платного в нём нет.',
      kol_skin: 'Скин «Несущий Звезду»', kol_fr: 'Рамка «Зимняя»', kol_fl: 'осколок Коронного яйца', kol_fy: 'осколок Каменного яйца',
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
      kol_g_nick_h: 'The Winter Gift-Giver left a present under your pillow. If you claimed yesterday\'s daily reward, it is yours right away; everyone else finds an icicle.',
      kol_g_h: 'Holiday gift: claim it while the holiday lasts, {t} left.', kol_g_take: '🎁 Claim the gift', kol_g_got: '✓ gift claimed',
      kol_rz: '🧊 There is an icicle under your pillow. Complete {n} star tasks today and it melts into a gift.', kol_rz_ok: '🎁 The icicle melted into a gift!',
      kol_cal: 'Holiday calendar', kol_cal_nick: 'Sat 19.12 – Sun 20.12', kol_cal_xmas: '25–26.12', kol_cal_ny: '01–02.01', kol_cal_kutia: '07–08.01',
      kol_snow_on: '❄️ Snow: on', kol_snow_off: '❄️ Snow: off',
      kol_how: 'How it works', kol_how1: 'Every day there are 3 tasks from normal play (the same set for everyone). Stars are added as soon as a task is done.',
      kol_how2: '50 stars a day: in 20 of the 23 days you reach 1,000 and get the “Star Bearer” (+1% Power, +3% gold and XP, like every skin) and the Winter frame. Missing a few days is fine.',
      kol_how3: 'The event lasts until Sunday 10.01, 19:00 UTC. Nothing in it is paid.',
      kol_skin: '“Star Bearer” skin', kol_fr: '“Winter” frame', kol_fl: 'Crown egg shard', kol_fy: 'Stone egg shard',
      log_kol_ms: '⭐ Winter Star: {n} stars milestone', log_kol_gift: '🎁 Winter Star: {g}', log_kol_rz: '🧊 Winter Star: an icicle under the pillow', log_kol_shop: '⭐ Holiday shop: {x} ×{n}',
      sk_n_caroler: 'Star Bearer', sk_src_event: 'Winter Star · 1,000 ⭐',
    },
  };
  TX.es = Object.assign({}, TX.en, {
    kol_t: 'Estrella de Invierno', kol_sub: 'Evento de Año Nuevo', kol_left: 'Termina en: {t}', kol_q_t: 'Tareas de la Estrella', kol_stars: 'estrellas', kol_me: 'Tus estrellas',
    kol_ms_t: 'Camino de la Estrella', kol_claim: '🎁 Reclamar ({n})', kol_none: 'Nada que reclamar aún', kol_shop_t: 'Tienda festiva', kol_g_take: '🎁 Reclamar el regalo',
    kol_g_nick: 'Noche del Dador', kol_g_xmas: 'Navidad', kol_g_ny: 'Año Nuevo', kol_g_kutia: 'Noche de la Estrella', kol_snow_on: '❄️ Nieve: sí', kol_snow_off: '❄️ Nieve: no',
    sk_n_caroler: 'Portador de la Estrella', sk_src_event: 'Estrella de Invierno · 1.000 ⭐',
  });
  for (const l of Object.keys(TX)) if (I18N[l] && I18N[l].t) Object.assign(I18N[l].t, TX[l]);
  const ERRS = {
    uk: { kol_over: 'Зимова Зоря завершилась', kol_none: 'Поки нічого забрати', kol_nogift: 'Сьогодні святкового подарунка немає', kol_gift_got: 'Подарунок уже забрано', kol_limit: 'Ліміт лавки на подію вичерпано', kol_stars: 'Не вистачає зірок' },
    ru: { kol_over: 'Зимняя Звезда завершилась', kol_none: 'Пока нечего забрать', kol_nogift: 'Сегодня праздничного подарка нет', kol_gift_got: 'Подарок уже забран', kol_limit: 'Лимит лавки на событие исчерпан', kol_stars: 'Не хватает звёзд' },
    en: { kol_over: 'Winter Star is over', kol_none: 'Nothing to claim yet', kol_nogift: 'There is no holiday gift today', kol_gift_got: 'Gift already claimed', kol_limit: 'Shop limit for the event reached', kol_stars: 'Not enough stars' },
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
.kolr.got{opacity:.55}.kolr.ok .s{color:#9be36b;opacity:1;font-weight:800}
.kz{display:inline-flex;align-items:center;gap:3px;font-weight:700;font-size:13px}.kz img{width:22px;height:22px;object-fit:contain}.kz img.eg{width:20px;height:24px}.kz img.sk{width:30px;height:30px;border-radius:8px;background:#ffcf6b22}.kz img.fr{width:26px;height:26px}
.kolg{border:1.5px solid #e5b04a;border-radius:14px;padding:10px;margin:0 0 8px;background:linear-gradient(135deg,#3a1418,#1c1a33)}.kolg h4{margin:0 0 4px;color:#ffe7a0}.kolg p{margin:0 0 6px;font-size:13px}.kolg .gv{float:right;height:74px;margin:-4px -2px 0 6px}.kolg .rw{clear:both;display:flex;gap:8px;flex-wrap:wrap;margin:0 0 8px}
.kolsh{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px}.kolsh .it{border:1px solid #ffffff1a;border-radius:10px;padding:6px;text-align:center;font-size:12px}.kolsh .it img{width:34px;height:34px;object-fit:contain;display:block;margin:0 auto 2px}.kolsh .it .btn{width:100%;margin-top:4px;padding:5px 0;font-size:12px}
.kolcal{display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:12px}.kolcal div{border-radius:8px;padding:6px;background:#ffffff0d}.kolcal div.got{opacity:.55}.kolcal div.now{outline:1.5px solid #ffd36b}.kolcal b{display:block;font-size:12px}
.kolgot{border-radius:12px;padding:8px;margin:0 0 8px;background:#4f9a5a33;border:1px solid #4f9a5a;animation:kolpop .5s ease both}.kolgot div{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}
.kolsnow{position:absolute;inset:0;pointer-events:none;z-index:3;overflow:hidden}.kolgar{position:absolute;left:0;right:0;top:-2px;height:14px;pointer-events:none;z-index:4;opacity:.9}
.kolgar i{position:absolute;top:var(--y);left:var(--x);width:6px;height:8px;border-radius:50% 50% 45% 45%;background:var(--c);box-shadow:0 0 8px var(--c);animation:kolblink 2.4s ease-in-out infinite;animation-delay:var(--d)}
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
    r.egg ? `<span class="kz">${zi('assets/eggs/egg_r.webp?v=1', 'eg')}</span>` : '', r.skin ? `<span class="kz">${zi('assets/skins/03_caroler.webp?v=1', 'sk')}</span>` : '', r.frame ? `<span class="kz">${zi(`assets/frm/${r.frame}.webp?v=1`, 'fr')}</span>` : ''].filter(Boolean).join('');
  const SH_IMG = { chest: 'res/chest3', cat: 'res/cat', fl: 'eggs/frag_l', fy: 'eggs/frag_y', egg: 'eggs/egg_r' };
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
    D.kol_sh_egg = D.kol_sh_egg || ({ uk: 'Рідкісне яйце', ru: 'Редкое яйцо', en: 'Rare egg' }[l] || 'Rare egg');
  }
  window.kolMod = function (ctx) { H = ctx; hooks(); try { pill(); decor(); } catch (e) { /* ще немає екрана */ } };

  // ---------- оформлення: сніг над боєм, гірлянда, іній у вікнах ----------
  const snowOn = () => { try { return localStorage.getItem('kolSnow') !== '0'; } catch (e) { return true; } };
  let cv = null, fl = [], raf = 0;
  function snowStart(host) {
    if (cv || !host) return; cv = document.createElement('canvas'); cv.className = 'kolsnow'; host.appendChild(cv);
    const rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fit = () => { cv.width = host.clientWidth; cv.height = host.clientHeight; }; fit();
    fl = Array.from({ length: rm ? 0 : 36 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.2, v: .15 + Math.random() * .35, w: Math.random() * 6.28 }));
    const c = cv.getContext('2d'); let t0 = 0;
    const step = (t) => { raf = requestAnimationFrame(step); if (t - t0 < 33) return; t0 = t; // ~30 кадрів/с — легко для слабких телефонів
      if (cv.width !== host.clientWidth) fit(); c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = 'rgba(255,255,255,.85)';
      for (const f of fl) { f.y += f.v / cv.height * 3; f.w += .03; if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); } c.beginPath(); c.arc((f.x + Math.sin(f.w) * .01) * cv.width, f.y * cv.height, f.r, 0, 6.29); c.fill(); } };
    if (!rm) raf = requestAnimationFrame(step);
  }
  function snowStop() { if (raf) cancelAnimationFrame(raf); raf = 0; if (cv) cv.remove(); cv = null; }
  function garland(host) {
    if (!host || host.querySelector('.kolgar')) return; const g = document.createElement('div'); g.className = 'kolgar'; const C = ['#e5b04a', '#d45c48', '#7bd389', '#7cc9d6'];
    let h = '<svg width="100%" height="14" preserveAspectRatio="none" viewBox="0 0 100 14" style="position:absolute;inset:0"><path d="M0 2 Q12.5 10 25 2 Q37.5 10 50 2 Q62.5 10 75 2 Q87.5 10 100 2" stroke="#4a3d57" stroke-width="1.2" fill="none" vector-effect="non-scaling-stroke"/></svg>';
    for (let i = 0; i < 16; i++) { const x = (i + .5) / 16, ph = (x * 4) % 1, y = 2 + 8 * 4 * ph * (1 - ph) * .9; h += `<i style="--x:calc(${(x * 100).toFixed(1)}% - 4px);--y:${y.toFixed(1)}px;--c:${C[i % 4]};--d:${(i % 4) * .6}s"></i>`; }
    g.innerHTML = h; host.appendChild(g);
  }
  function decor() {
    const k = Kv(), live = !!(k && k.live), a = document.getElementById('arena');
    document.body.classList.toggle('kolon', live);
    if (!a) return; if (live && getComputedStyle(a).position === 'static') a.style.position = 'relative';
    if (live) garland(a); else { const g = a.querySelector('.kolgar'); if (g) g.remove(); }
    if (live && snowOn()) snowStart(a); else snowStop();
  }

  // ---------- вікно події ----------
  function giftHtml(k) {
    const g = k.gift; if (!g || !k.live) return '';
    if (g.got === 2) return `<div class="kolg"><h4>🎁 ${T('kol_g_' + g.id)}</h4><p>${T('kol_g_got')}</p></div>`;
    if (g.rz) { const d = (k.q || []).filter((q) => q.ok).length; return `<div class="kolg"><img class="gv" src="assets/kol/giver.webp?v=1" alt=""><h4>🧊 ${T('kol_g_nick')}</h4><p>${T('kol_rz', { n: k.rzN })}</p><p class="hint" style="margin:0">${d}/${k.rzN}</p></div>`; }
    return `<div class="kolg">${g.id === 'nick' ? '<img class="gv" src="assets/kol/giver.webp?v=1" alt="">' : ''}<h4>🎁 ${T('kol_g_' + g.id)}</h4><p>${g.id === 'nick' ? T('kol_g_nick_h') : T('kol_g_h', { t: tLeft(g.to - now()) })}</p><div class="rw">${rw(g.r)}</div><button class="btn pri" data-kol="gift" style="width:100%">${T('kol_g_take')}</button></div>`;
  }
  function html(k) {
    const t = now(), top = k.ms[k.ms.length - 1], pct = Math.min(100, k.tot / top * 100);
    const sn = Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 37) % 96}%;top:${-10 + (i * 23) % 40}px;animation-delay:-${((i * .53) % 6).toFixed(2)}s"></i>`).join('');
    let h = `<div class="kolw"><div class="kolb"><div class="sn">${sn}</div><img class="sk" src="assets/kol/giver.webp?v=1" alt=""><div class="tt"><b>⭐ ${T('kol_t')}</b><span>${T('kol_sub')}</span></div></div>
<p class="koll">${T('kol_lore')}</p><div class="koltm">⏳ ${k.live ? T('kol_left', { t: tLeft(k.end - t) }) : T('kol_over', { t: tLeft(k.claimEnd - t) })}</div>`;
    if (got && got.length) h += `<div class="kolgot"><b>${T('kol_got')}</b><div>${got.map((r) => rw(r)).join('')}</div></div>`;
    else if (gmsg) h += `<div class="kolgot"><b>${gmsg}</b></div>`;
    h += giftHtml(k);
    if (k.live && k.q.length) {
      h += `<div class="card kolc"><h4>📜 ${T('kol_q_t')}</h4><p class="hint" style="margin:0 0 4px">${T('kol_q_h', { s: k.qS, a: k.allS })}</p>`;
      k.q.forEach((q, i) => { h += `<div class="kolq${q.ok ? ' ok' : ''}"><div class="n">${q.ok ? '✓' : i + 1}</div><div class="b"><b>${T('kol_q_' + q.k, { n: nf(q.n) })}</b><div class="pb"><i style="width:${Math.round(q.c / q.n * 100)}%"></i></div></div><div class="s">${q.ok ? '✓' : nf(q.c) + '/' + nf(q.n)} · ⭐${k.qS}</div></div>`; });
      if (k.all) h += `<p class="hint" style="margin:4px 0 0;color:#9be36b">${T('kol_q_all', { a: k.allS })}</p>`;
      h += `</div>`;
    }
    h += `<div class="card kolc"><h4>⭐ ${T('kol_ms_t')}</h4><div class="kolme"><b>${nf(k.tot)}</b><span>${T('kol_stars')}</span><small>${T('kol_bal', { n: nf(k.bal) })}</small></div>
<div class="kolbar"><i style="width:${pct.toFixed(1)}%"></i>${k.ms.map((v, i) => `<u class="${k.tot >= v ? 'on' : ''}" style="left:${(v / top * 100).toFixed(1)}%"></u>`).join('')}</div>`;
    k.ms.forEach((v, i) => { const gt = !!(k.got & (1 << i)), can = !gt && k.tot >= v;
      h += `<div class="kolr${gt ? ' got' : can ? ' ok' : ''}"><div class="n">⭐${nf(v)}</div><div class="rw">${rw(k.msR[i])}</div><div class="s">${gt ? T('kol_done') : can ? T('kol_can') : T('kol_lock', { n: nf(v - k.tot) })}</div></div>`; });
    const cl = k.ms.filter((v, i) => k.tot >= v && !(k.got & (1 << i))).length;
    h += `<p class="hint" style="margin:6px 0">${T('kol_ms_h')}</p><button class="btn pri" data-kol="claim" style="width:100%" ${cl ? '' : 'disabled'}>${cl ? T('kol_claim', { n: cl }) : T('kol_none')}</button></div>`;
    h += `<div class="card kolc"><h4>🛍️ ${T('kol_shop_t')}</h4><p class="hint" style="margin:0 0 6px">${T('kol_shop_h')}<br><b style="color:#ffd36b">⭐ ${nf(k.bal)}</b></p><div class="kolsh">`;
    k.shop.forEach((s) => { h += `<div class="it"><img src="assets/${SH_IMG[s.k]}.webp?v=1" alt=""><div>${T('kol_sh_' + s.k)}</div><small class="hint">${s.left > 0 ? T('kol_lim', { n: s.left }) : T('kol_sold')}</small><button class="btn${k.bal >= s.s && s.left > 0 ? ' pri' : ''}" data-kolb="${s.k}" ${k.bal >= s.s && s.left > 0 ? '' : 'disabled'}>${T('kol_buy', { s: s.s })}</button></div>`; });
    const m = 20, ef = k.eggf || {}; h += `</div><p class="hint" style="margin:8px 0 4px">${T('kol_frag', { l: ef.l || 0, y: ef.y || 0, m })}</p>`;
    if ((ef.l || 0) >= m || (ef.y || 0) >= m) h += `<button class="btn" data-kolf="${(ef.l || 0) >= m ? 'l' : 'y'}" style="width:100%">${T('kol_frag_go', { m })}</button>`;
    h += `</div><div class="card kolc"><h4>📅 ${T('kol_cal')}</h4><div class="kolcal">${k.gifts.map((g) => `<div class="${g.got === 2 ? 'got' : t >= g.from && t < g.to ? 'now' : ''}"><b>${T('kol_g_' + g.id)}</b>${T('kol_cal_' + g.id)}${g.got === 2 ? ' ✓' : ''}</div>`).join('')}</div></div>`;
    h += `<button class="btn" data-kol="snow" style="width:100%;margin:2px 0 8px">${snowOn() ? T('kol_snow_on') : T('kol_snow_off')}</button>
<details class="dinfo"><summary>ℹ️ ${T('kol_how')}</summary><p>${T('kol_how1')}</p><p>${T('kol_how2')}</p><p>${T('kol_how3')}</p></details></div>`;
    return h;
  }
  let busy = false;
  function run(a, x, done) {
    if (busy) return; busy = true;
    api(a, x).then((r) => { done(r.out || {}); haptic('heavy'); draw(); }).catch((e) => toast(errT(e))).finally(() => { busy = false; });
  }
  function bind(el) {
    const on = (s, f) => el.querySelectorAll(s).forEach((b) => { b.onclick = () => f(b); });
    on('[data-kol="claim"]', () => run('kolClaim', {}, (o) => { got = (o.got || []).map((x) => x.r); gmsg = ''; }));
    on('[data-kol="gift"]', () => run('kolGift', {}, (o) => { if (o.rz) { got = null; gmsg = '🌿 ' + T('kol_rz', { n: o.need || 3 }); } else { got = [o.r || {}]; gmsg = ''; } }));
    on('[data-kolb]', (b) => run('kolShop', { k: b.dataset.kolb, n: 1 }, (o) => { const s = (Kv().shop || []).find((x) => x.k === o.k); got = s ? [s.r] : null; gmsg = ''; }));
    on('[data-kolf]', (b) => run('eggFrag', { e: b.dataset.kolf }, () => { got = [{ egg: 'r' }]; gmsg = ''; }));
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
  setInterval(() => { try { pill(); decor(); } catch (e) { /* game.js ще не готовий */ } }, 1000);
  let last = '';
  setInterval(() => { try { const k = Kv(); const s = k ? JSON.stringify([k.tot, k.bal, k.got, k.q, k.gift, k.shop]) : ''; if (s !== last) { last = s; if (!busy && !got && !gmsg) draw(); } } catch (e) { /* немає вікна */ } }, 2000);
})();
