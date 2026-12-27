// 24.12 (Влад): Звіролов — клановий бос 28.12–03.01. Той самий розділ клану й загони, що в Печери; бій — сервер game/zvir.ts.
// Модуль вантажить game.js сам (як scfx.js). Тексти — тут, у чотирьох мовах: window.zvApply() підміняє тексти Печери (коли сервер каже V.zvir),
// window.zvRace() — лише тексти гонки (тиждень 28.12); window.zvTab(D, o) — картка вкладки; window.zvPlay(f, o) — повтор бою за журналом.
(function () { const I18N = window.I18N; if (!I18N) return;
  const TX = {
uk: { cyc_end: 'Лігво відкрите ще {d} д {h} год — до неділі 21:00 за Києвом',
      csub_cyc: '🕸️ Звіролов', cyc_t: 'Звіролов', zh_k_cyc: 'Звіролов', cyc_soon: 'Звіролов ще не вийшов на полювання.',
      cyc_lore: 'Він краде циклопенят і тримає їх у клітках посеред лісу, а лігво стереже Пес. Герої ламають його обладунок, вихованці б’ються з Псом і визволяють героїв із сітей.',
      zv_how: 'Загін {a}–{b} учасників клану, бій іде сам 60 с. Збирає будь-хто: безкоштовний збір ({l} на день) списується лише з того, хто зібрав, інші йдуть безкоштовно (до {n} походів на день). Загін чекає {m} хв. Кожна наступна пластина обладунку міцніша, а удари у відповідь — сильніші. На 12, 27 і 42 секунді Звіролов кидає сіті на половину загону: спійманий герой не б’є, поки його трійка з Арени звірів не перегризе мотузки. Активні вихованці підсилюють увесь загін, як у Печері.',
      zv_sq: 'Загін', zv_est: 'Твій прогноз за похід', zv_est_h: 'за загін із трьох таких, як ти', zv_hero: '⚔️ Сила: {p} очок', zv_hero_s: '≈{n} пластин', zv_pets: '🐾 Трійка: {p} очок', zv_pets_s: 'Сила трійки {w} · у сіті {s} с', zv_no3: 'Збери трійку на Арені звірів — вона дає очки й визволяє із сітей швидше.',
      zv_loot: 'Здобич за очками походу', zv_from: 'від {n}', zv_upto: 'до {n}', zv_ess: 'Есенція {p}%', zv_ess_h: 'У легендарній скрині — завжди легендарна річ рівня твого героя. Есенція — з 6 тиру підземель.', zv_open: '🕸️ Зібрати загін',
      zv_cage: 'Клітки клану', zv_cage_h: 'Усі очки клану за тиждень відкривають клітки з циклопенятами. Кожна клітка дає Попіл у казну.', zv_cage_n: '{v} з {n} очок до наступної клітки', zv_cage_all: 'Усі клітки відкрито: {v} очок!', zv_cage_new: '🗝️ Клітку відкрито! У казну клану ⚱️ +{a}',
      race_past_cy: 'Нижче — підсумок останньої гонки (Звіролов): хто в клані скільки набрав.',
      cyc_race_h: 'Лише очки Звіролова 15 найкращих учасників клану (у клані 3+ дні). Призи — кожному, хто набрав за тиждень 300+ очок: 1 місце — ⚱️100, 3 епічні скрині, Есенція, 30 матеріалів IV; 2 — ⚱️70, 2 епічні, 20 IV; 3 — ⚱️50, 2 рідкісні, 15 III; 4–5 — ⚱️30, рідкісна, 10 III; інші — ⚱️20, 5 матеріалів II. Казні клану — ⚱️1000 / 700 / 500 / 300 / 300, і ще до ⚱️700 за клітки. Циклопеня — найактивнішим у топ-5 кланів: першим 10 / 8 / 6 / 4 / 2.',
      cr_h: 'У залік клану йдуть {n} найкращих учасників (у клані 3+ дні) — лише очки Звіролова 🕸️. ✅ — у заліку клану, 🎁 — {m}+ очок: особистий Попіл за місце клану.', race_my: 'Твої очки Звіролова: 🕸️ {s}',
      cyf_t: 'Твій загін полював на Звіролова', log_zvi: '🕸️ Похід на Звіролова: {p} очок, 🧰 {n}', lc_zv: '{n} веде загін 👥{c} на Звіролова · очки: {p}', lc_cage: '🗝️ Клан відкрив клітку Звіролова ({c} з 5): {a} у казну',
      zv_dark: 'У лісі хтось свистить…', zv_awake: '🕸️ Звіролов спускає Пса!', zv_net: '🕸️ Сіті!', zv_free: '🐾 вільний', zv_innet: '🕸️ {s} с', zv_aoe: '💥 Гак — по всіх', zv_away: 'Звіролов тікає в ліс', zv_fall_s: 'Звіролов замикає клітки',
      zv_br: '⚔️ {h} + 🐾 {p} + 10', zv_br2: '🛡 {n} · 🕸 {s} с', zv_res_h: 'Очки: ⚔️ за зламані пластини + 🐾 за Силу трійки, помножені на частку часу в бою (без сітей і після падіння), і ще 10 за похід.' },
    ru: { cyc_end: 'Логово открыто ещё {d} д {h} ч — до воскресенья 21:00 по Киеву',
      csub_cyc: '🕸️ Зверолов', cyc_t: 'Зверолов', zh_k_cyc: 'Зверолов', cyc_soon: 'Зверолов ещё не вышел на охоту.',
      cyc_lore: 'Он крадёт циклопят и держит их в клетках посреди леса, а логово стережёт Пёс. Герои ломают его доспех, питомцы дерутся с Псом и освобождают героев из сетей.',
      zv_how: 'Отряд {a}–{b} участников клана, бой идёт сам 60 с. Собирает кто угодно: бесплатный сбор ({l} в день) списывается только с того, кто собрал, остальные идут бесплатно (до {n} походов в день). Отряд ждёт {m} мин. Каждая следующая пластина доспеха крепче, а ответные удары — сильнее. На 12, 27 и 42 секунде Зверолов бросает сети на половину отряда: пойманный герой не бьёт, пока его тройка с Арены зверей не перегрызёт верёвки. Активные питомцы усиливают весь отряд, как в Пещере.',
      zv_sq: 'Отряд', zv_est: 'Твой прогноз за поход', zv_est_h: 'за отряд из трёх таких, как ты', zv_hero: '⚔️ Сила: {p} очков', zv_hero_s: '≈{n} пластин', zv_pets: '🐾 Тройка: {p} очков', zv_pets_s: 'Сила тройки {w} · в сети {s} с', zv_no3: 'Собери тройку на Арене зверей — она даёт очки и быстрее освобождает из сетей.',
      zv_loot: 'Добыча по очкам похода', zv_from: 'от {n}', zv_upto: 'до {n}', zv_ess: 'Эссенция {p}%', zv_ess_h: 'В легендарном сундуке — всегда легендарная вещь уровня твоего героя. Эссенция — с 6 тира подземелий.', zv_open: '🕸️ Собрать отряд',
      zv_cage: 'Клетки клана', zv_cage_h: 'Все очки клана за неделю открывают клетки с циклопятами. Каждая клетка даёт Пепел в казну.', zv_cage_n: '{v} из {n} очков до следующей клетки', zv_cage_all: 'Все клетки открыты: {v} очков!', zv_cage_new: '🗝️ Клетка открыта! В казну клана ⚱️ +{a}',
      race_past_cy: 'Ниже — итоги последней гонки (Зверолов): кто в клане сколько набрал.',
      cyc_race_h: 'Только очки Зверолова 15 лучших участников клана (в клане 3+ дня). Призы — каждому, кто набрал за неделю 300+ очков: 1 место — ⚱️100, 3 эпических сундука, Эссенция, 30 материалов IV; 2 — ⚱️70, 2 эпических, 20 IV; 3 — ⚱️50, 2 редких, 15 III; 4–5 — ⚱️30, редкий, 10 III; остальные — ⚱️20, 5 материалов II. Казне клана — ⚱️1000 / 700 / 500 / 300 / 300, и ещё до ⚱️700 за клетки. Циклопёнок — самым активным в топ-5 кланов: первым 10 / 8 / 6 / 4 / 2.',
      cr_h: 'В зачёт клана идут {n} лучших участников (в клане 3+ дня) — только очки Зверолова 🕸️. ✅ — в зачёте клана, 🎁 — {m}+ очков: личный Пепел за место клана.', race_my: 'Твои очки Зверолова: 🕸️ {s}',
      cyf_t: 'Твой отряд охотился на Зверолова', log_zvi: '🕸️ Поход на Зверолова: {p} очков, 🧰 {n}', lc_zv: '{n} ведёт отряд 👥{c} на Зверолова · очки: {p}', lc_cage: '🗝️ Клан открыл клетку Зверолова ({c} из 5): {a} в казну',
      zv_dark: 'В лесу кто-то свистит…', zv_awake: '🕸️ Зверолов спускает Пса!', zv_net: '🕸️ Сети!', zv_free: '🐾 свободен', zv_innet: '🕸️ {s} с', zv_aoe: '💥 Крюк — по всем', zv_away: 'Зверолов убегает в лес', zv_fall_s: 'Зверолов запирает клетки',
      zv_br: '⚔️ {h} + 🐾 {p} + 10', zv_br2: '🛡 {n} · 🕸 {s} с', zv_res_h: 'Очки: ⚔️ за сломанные пластины + 🐾 за Силу тройки, умноженные на долю времени в бою (без сетей и после падения), и ещё 10 за поход.' },
    en: { cyc_end: 'The lair stays open for {d} d {h} h, until Sunday 21:00 Kyiv time',
      csub_cyc: '🕸️ Beastcatcher', cyc_t: 'The Beastcatcher', zh_k_cyc: 'The Beastcatcher', cyc_soon: 'The Beastcatcher is not out hunting yet.',
      cyc_lore: 'He steals cyclops cubs and keeps them caged deep in the forest, with a Hound guarding the lair. Heroes break his armor while pets fight the Hound and free heroes from the nets.',
      zv_how: 'A squad of {a}–{b} clan members; the 60 s fight plays by itself. Anyone can gather one: the free gathering ({l} a day) is charged only to the one who gathered it, others go free (up to {n} raids a day). The squad waits {m} min. Each next armor plate is tougher and the blows in return are harder. At 12, 27 and 42 seconds the Beastcatcher nets half the squad: a caught hero can’t attack until their Beast Arena trio bites through the ropes. Active pets buff the whole squad, as in the Cave.',
      zv_sq: 'Squad', zv_est: 'Your forecast per raid', zv_est_h: 'for a squad of three heroes like you', zv_hero: '⚔️ Power: {p} pts', zv_hero_s: '≈{n} plates', zv_pets: '🐾 Trio: {p} pts', zv_pets_s: 'trio Power {w} · {s} s in a net', zv_no3: 'Set up a trio in the Beast Arena: it earns points and frees you from nets faster.',
      zv_loot: 'Loot by raid points', zv_from: '{n}+', zv_upto: 'under {n}', zv_ess: 'Essence {p}%', zv_ess_h: 'A Legendary chest always holds a legendary item of your hero\'s level. Essence — from dungeon tier 6.', zv_open: '🕸️ Gather a squad',
      zv_cage: 'Clan cages', zv_cage_h: 'All clan points of the week open cages with cyclops cubs. Each cage adds Ash to the treasury.', zv_cage_n: '{v} of {n} points to the next cage', zv_cage_all: 'All cages are open: {v} points!', zv_cage_new: '🗝️ Cage opened! Clan treasury ⚱️ +{a}',
      race_past_cy: 'Below are the results of the last race (Beastcatcher): how many points each clan member scored.',
      cyc_race_h: 'Only Beastcatcher points of the clan’s 15 best members (in the clan 3+ days). Prizes go to everyone with 300+ points this week: 1st — ⚱️100, 3 epic chests, Essence, 30 materials IV; 2nd — ⚱️70, 2 epic, 20 IV; 3rd — ⚱️50, 2 rare, 15 III; 4th–5th — ⚱️30, a rare one, 10 III; others — ⚱️20, 5 materials II. Clan treasury — ⚱️1000 / 700 / 500 / 300 / 300, plus up to ⚱️700 for cages. A Cyclops Cub goes to the most active in the top 5 clans: the first 10 / 8 / 6 / 4 / 2.',
      cr_h: 'The clan counts its {n} best members (in the clan 3+ days) — Beastcatcher points only 🕸️. ✅ — counts for the clan, 🎁 — {m}+ points: personal Ash for the clan’s place.', race_my: 'Your Beastcatcher points: 🕸️ {s}',
      cyf_t: 'Your squad hunted the Beastcatcher', log_zvi: '🕸️ Beastcatcher raid: {p} points, 🧰 {n}', lc_zv: '{n} leads a squad 👥{c} against the Beastcatcher · points: {p}', lc_cage: '🗝️ The clan opened a Beastcatcher cage ({c} of 5): {a} to the treasury',
      zv_dark: 'Someone whistles in the forest…', zv_awake: '🕸️ The Beastcatcher unleashes the Hound!', zv_net: '🕸️ Nets!', zv_free: '🐾 free', zv_innet: '🕸️ {s} s', zv_aoe: '💥 Hook — hits everyone', zv_away: 'The Beastcatcher flees into the forest', zv_fall_s: 'The Beastcatcher locks the cages',
      zv_br: '⚔️ {h} + 🐾 {p} + 10', zv_br2: '🛡 {n} · 🕸 {s} s', zv_res_h: 'Points: ⚔️ for broken plates + 🐾 for trio Power, multiplied by the share of time spent fighting (not in nets, not fallen), plus 10 for the raid.' },
    es: { cyc_end: 'La guarida sigue abierta {d} d {h} h, hasta el domingo a las 21:00 (hora de Kiev)',
      csub_cyc: '🕸️ Cazabestias', cyc_t: 'El Cazabestias', zh_k_cyc: 'El Cazabestias', cyc_soon: 'El Cazabestias aún no ha salido de caza.',
      cyc_lore: 'Roba crías de cíclope y las encierra en jaulas en el bosque; un Sabueso vigila la guarida. Los héroes rompen su armadura; las mascotas luchan con el Sabueso y liberan a los héroes de las redes.',
      zv_how: 'Escuadra de {a}–{b} miembros del clan; el combate de 60 s va solo. Cualquiera puede reunirla: la reunión gratis ({l} al día) solo se cobra a quien la reunió, los demás van gratis (hasta {n} incursiones al día). La escuadra espera {m} min. Cada placa de armadura es más dura y los golpes de respuesta, más fuertes. A los 12, 27 y 42 segundos el Cazabestias lanza redes a media escuadra: el héroe atrapado no ataca hasta que su trío de la Arena de bestias muerda las cuerdas. Las mascotas activas refuerzan a toda la escuadra, como en la Cueva.',
      zv_sq: 'Escuadra', zv_est: 'Tu pronóstico por incursión', zv_est_h: 'para una escuadra de tres héroes como tú', zv_hero: '⚔️ Poder: {p} pts', zv_hero_s: '≈{n} placas', zv_pets: '🐾 Trío: {p} pts', zv_pets_s: 'Poder del trío {w} · {s} s en la red', zv_no3: 'Forma un trío en la Arena de bestias: da puntos y te libera antes de las redes.',
      zv_loot: 'Botín según los puntos', zv_from: '{n}+', zv_upto: 'menos de {n}', zv_ess: 'Esencia {p}%', zv_ess_h: 'El cofre legendario siempre da un objeto legendario del nivel de tu héroe. Esencia: desde el nivel 6 de mazmorras.', zv_open: '🕸️ Reunir escuadra',
      zv_cage: 'Jaulas del clan', zv_cage_h: 'Todos los puntos del clan en la semana abren jaulas con crías de cíclope. Cada jaula da Ceniza al tesoro.', zv_cage_n: '{v} de {n} puntos para la próxima jaula', zv_cage_all: '¡Todas las jaulas abiertas: {v} puntos!', zv_cage_new: '🗝️ ¡Jaula abierta! Tesoro del clan ⚱️ +{a}',
      race_past_cy: 'Abajo están los resultados de la última carrera (Cazabestias): cuántos puntos sumó cada miembro del clan.',
      cyc_race_h: 'Solo cuentan los puntos del Cazabestias de los 15 mejores miembros del clan (3+ días en el clan). Premios para todos los que tengan 300+ puntos esta semana: 1.º — ⚱️100, 3 cofres épicos, Esencia, 30 materiales IV; 2.º — ⚱️70, 2 épicos, 20 IV; 3.º — ⚱️50, 2 raros, 15 III; 4.º–5.º — ⚱️30, un raro, 10 III; el resto — ⚱️20, 5 materiales II. Tesoro del clan — ⚱️1000 / 700 / 500 / 300 / 300, y hasta ⚱️700 más por las jaulas. La cría de cíclope es para los más activos del top 5 de clanes: los primeros 10 / 8 / 6 / 4 / 2.',
      cr_h: 'El clan cuenta a sus {n} mejores miembros (3+ días en el clan): solo puntos del Cazabestias 🕸️. ✅: cuenta para el clan; 🎁: {m}+ pts, premio personal por el puesto del clan.', race_my: 'Tus puntos del Cazabestias: 🕸️ {s}',
      cyf_t: 'Tu escuadra cazó al Cazabestias', log_zvi: '🕸️ Incursión al Cazabestias: {p} puntos, 🧰 {n}', lc_zv: '{n} lleva una escuadra 👥{c} contra el Cazabestias · puntos: {p}', lc_cage: '🗝️ El clan abrió una jaula del Cazabestias ({c} de 5): {a} al tesoro',
      zv_dark: 'Alguien silba en el bosque…', zv_awake: '🕸️ ¡El Cazabestias suelta al Sabueso!', zv_net: '🕸️ ¡Redes!', zv_free: '🐾 libre', zv_innet: '🕸️ {s} s', zv_aoe: '💥 Gancho: a todos', zv_away: 'El Cazabestias huye al bosque', zv_fall_s: 'El Cazabestias cierra las jaulas',
      zv_br: '⚔️ {h} + 🐾 {p} + 10', zv_br2: '🛡 {n} · 🕸 {s} s', zv_res_h: 'Puntos: ⚔️ por placas rotas + 🐾 por el Poder del trío, multiplicados por la parte del tiempo en combate (sin redes ni caído), más 10 por la incursión.' },
  };
  const RACE = ['cyc_race_h', 'cr_h', 'race_my', 'race_past_cy'], SWAP = ['csub_cyc', 'cyc_t', 'zh_k_cyc', 'cyc_soon', 'cyc_lore', 'cyf_t', 'cyc_end'].concat(RACE);
  for (const l in TX) if (I18N[l]) for (const k in TX[l]) if (!SWAP.includes(k)) I18N[l].t[k] = TX[l][k]; // власні ключі — завжди (журнал клану, старі походи)
  const put = (ks) => { for (const l in TX) if (I18N[l]) for (const k of ks) I18N[l].t[k] = TX[l][k]; };
  let ap = false, rc = false;
  window.zvApply = () => { if (ap) return; ap = true; put(SWAP); };
  window.zvRace = () => { if (rc) return; rc = true; put(RACE); };
  const CSS = `.zfx{position:fixed;inset:0;z-index:9000;background:#0b080ef2;display:flex;justify-content:center;overflow-y:auto;-webkit-overflow-scrolling:touch}
.zfx .g{width:100%;max-width:460px;margin:auto 0;padding:8px 8px 16px}
.zfx .top{display:flex;align-items:center;gap:8px;padding:6px 4px}
.zfx .top b{flex:1;font-size:16px}
.zfx .pill{background:#0008;border:1px solid #ffffff22;border-radius:999px;padding:4px 10px;font-weight:800;white-space:nowrap;font-variant-numeric:tabular-nums}
.zfx .tb{height:6px;border-radius:4px;background:#0008;overflow:hidden}.zfx .tb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#f3c15b,#ff7a2f)}
.zfx .bf{display:flex;flex-wrap:wrap;gap:5px;padding:7px 2px}
.zfx .bf span{font-size:12px;background:#0006;border:1px solid #ffffff1f;border-radius:8px;padding:2px 7px}
.zfx .ar{position:relative;height:min(62vw,300px);border-radius:14px;overflow:hidden;background:#000 center/cover}
.zfx .ar::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 62%,transparent 40%,#000b 100%);pointer-events:none}
.zfx .shk{animation:zfxShake .35s}
@keyframes zfxShake{20%{transform:translate(-6px,3px)}40%{transform:translate(5px,-4px)}60%{transform:translate(-4px,2px)}80%{transform:translate(3px,-1px)}}
.zfx .cy{position:absolute;left:50%;bottom:2%;height:92%;transform:translateX(-50%);transform-origin:50% 100%;transition:transform .16s,filter .5s;z-index:2}
.zfx .cy img{height:100%;display:block;filter:drop-shadow(0 10px 16px #000)}
.zfx .cy.idle{animation:zfxBr 2.6s ease-in-out infinite}
@keyframes zfxBr{50%{transform:translateX(-50%) scale(1.015,1.03)}}
.zfx .cy.hide{filter:brightness(0) blur(2px);transform:translateX(-50%) translateY(18%) scale(.9)}
.zfx .cy.l{transform:translateX(-60%) rotate(-5deg)}.zfx .cy.r{transform:translateX(-40%) rotate(5deg)}.zfx .cy.up{transform:translateX(-50%) translateY(-8%)}
.zfx .tot{position:absolute;left:8px;top:8px;z-index:4;background:#000b;border:1px solid #ffffff22;border-radius:10px;padding:4px 9px;font-size:11px;opacity:.9}
.zfx .tot b{display:block;color:#f3c15b;font-size:16px;font-variant-numeric:tabular-nums}
.zfx .fx{position:absolute;inset:0;z-index:5;pointer-events:none}
.zfx .nm{position:absolute;font-weight:800;font-size:14px;text-shadow:0 2px 3px #000,0 0 2px #000;animation:zfxUp 1s ease-out forwards;white-space:nowrap}
.zfx .nm.c{color:#f3c15b;font-size:16px}
@keyframes zfxUp{from{transform:translate(-50%,0) scale(.8);opacity:0}15%{opacity:1;transform:translate(-50%,-6px) scale(1.1)}to{transform:translate(-50%,-46px);opacity:0}}
.zfx .sl{position:absolute;width:44px;height:6px;border-radius:6px;background:linear-gradient(90deg,transparent,#fff,transparent);animation:zfxSl .32s ease-out forwards}
.zfx .sl.c{background:linear-gradient(90deg,transparent,#f3c15b,transparent);height:8px}
@keyframes zfxSl{from{opacity:0;transform:rotate(var(--r)) scaleX(.2)}40%{opacity:1}to{opacity:0;transform:rotate(var(--r)) scaleX(1.3)}}
.zfx .wv{position:absolute;left:50%;bottom:2%;width:40px;height:16px;margin-left:-20px;border:3px solid #ffb36b;border-radius:50%;animation:zfxWv .7s ease-out forwards}
@keyframes zfxWv{to{transform:scale(14,5);opacity:0}}
.zfx .bn{position:absolute;left:8px;right:8px;top:40%;z-index:6;text-align:center;font-weight:800;font-size:21px;line-height:1.15;color:#fff;text-shadow:0 3px 10px #000,0 0 3px #000;opacity:0;transition:opacity .3s;pointer-events:none}
.zfx .bn small{display:block;font-size:13px;color:#f3c15b;margin-top:4px}
.zfx .bn.on{opacity:1}
.zfx .dk{position:absolute;inset:0;background:#000;z-index:3;transition:opacity 1.4s}
.zfx .pt{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;padding:8px 0}
.zfx .m{position:relative;background:#140f19;border:1px solid #ffffff1c;border-radius:12px;padding:5px 3px 6px;text-align:center;transition:filter .3s}
.zfx .m .pc{position:relative;height:58px}
.zfx .m .hr{position:absolute;left:50%;top:0;height:58px;transform:translateX(-58%)}
.zfx .m .pe{position:absolute;right:-2px;bottom:-2px;width:32px;filter:drop-shadow(0 2px 2px #000)}
.zfx .m .pe.go{animation:zfxLg .35s}
@keyframes zfxLg{50%{transform:translate(-6px,-14px) scale(1.15)}}
.zfx .m .n{font-size:11px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
.zfx .hp{height:6px;border-radius:4px;background:#000;margin:3px 2px 2px;overflow:hidden}
.zfx .hp i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#3fcf6a,#9be36b);transition:width .25s}
.zfx .m.lo .hp i{background:linear-gradient(90deg,#ff4d5e,#ff8a5b)}
.zfx .m .s{font-size:10.5px;opacity:.7;min-height:14px;font-variant-numeric:tabular-nums;white-space:nowrap}
.zfx .m.hit{animation:zfxHit .3s}.zfx .m.hit::after{content:"";position:absolute;inset:0;border-radius:12px;background:#ff2d3c66;animation:zfxFl .45s forwards;pointer-events:none}
@keyframes zfxFl{to{opacity:0}}
@keyframes zfxHit{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.zfx .m.dd{filter:grayscale(1) brightness(.55)}
.zfx .m .sk{position:absolute;left:50%;top:12px;transform:translateX(-50%);font-size:24px;display:none}
.zfx .m.dd .sk{display:block}
.zfx .m .tg{position:absolute;left:50%;top:-8px;transform:translateX(-50%);font-size:10.5px;font-weight:800;white-space:nowrap;padding:1px 6px;border-radius:6px;background:#000c;opacity:0;transition:opacity .2s;z-index:2}
.zfx .m .tg.on{opacity:1}
.zfx .fi{position:absolute;inset:-6px;border-radius:14px;background:radial-gradient(circle at 50% 70%,#ffcf5a,#ff6a1a88 45%,transparent 70%);animation:zfxFi 1.1s ease-out forwards;pointer-events:none}
@keyframes zfxFi{from{opacity:0;transform:scale(.6)}30%{opacity:1}to{opacity:0;transform:scale(1.25)}}
.zfx .ct{display:flex;gap:8px}.zfx .ct .btn{flex:1}
.zfx .rs{margin-top:8px;background:#1d1724;border:1px solid #ffffff1c;border-radius:14px;padding:10px 12px}
.zfx .rs h3{margin:0 0 6px;color:#f3c15b;font-size:18px}
.zfx .rw{display:grid;grid-template-columns:30px minmax(0,1fr) auto auto;gap:8px;align-items:center;padding:6px 0;border-bottom:1px dashed #ffffff1c;font-size:13.5px}
.zfx .rw img{width:30px}.zfx .rw .t{font-weight:800;white-space:nowrap}.zfx .rw .ok{color:#7be08a}.zfx .rw .die{color:#ff4d5e}
.zfx .rw .p{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}.zfx .rw small{display:block;opacity:.65;font-size:11px}
.zfx .rs .hint{opacity:.75;font-size:12.5px;margin:8px 0 0}
.zfx .ar{background-position:50% 80%}
.zfx .cy{left:62%;height:90%}
.zfx .dg{position:absolute;left:1%;bottom:3%;height:46%;z-index:2;transform-origin:50% 100%;filter:drop-shadow(0 8px 10px #000);animation:zfxDg 1.7s ease-in-out infinite}
@keyframes zfxDg{50%{transform:scale(1.02,.97)}}
.zfx .dg.hide{opacity:0;transform:translateX(-60%)}
.zfx .dg.bt{animation:zfxBt .45s}@keyframes zfxBt{40%{transform:translate(16%,-6%) rotate(5deg)}}
.zfx .dg.ow{animation:zfxOw .35s}@keyframes zfxOw{40%{transform:translateX(-7%);filter:brightness(1.7)}}
.zfx .lp{position:absolute;width:44px;bottom:4%;left:40%;z-index:3;transform:scaleX(-1);filter:drop-shadow(0 3px 3px #000);animation:zfxLp .75s ease-in-out forwards}
@keyframes zfxLp{0%{left:46%;opacity:0}15%{opacity:1}50%{left:25%;bottom:20%}85%{opacity:1}100%{left:46%;opacity:0}}
.zfx .sh{position:absolute;width:15px;height:12px;background:linear-gradient(135deg,#a9a5ad,#56515c);border:1.5px solid #111;border-radius:2px;clip-path:polygon(0 15%,70% 0,100% 60%,45% 100%);animation:zfxSh .8s ease-in forwards}
@keyframes zfxSh{to{transform:translate(var(--x),120px) rotate(400deg);opacity:0}}
.zfx .nt{position:absolute;left:66%;top:30%;width:60px;z-index:5;animation:zfxNt .5s ease-in forwards}
@keyframes zfxNt{from{transform:scale(.3) rotate(-30deg)}to{transform:translate(var(--x),190px) scale(1.25) rotate(20deg);opacity:.2}}
.zfx .m .ne{position:absolute;inset:-3px -2px auto;height:70px;background:center/100% 100% url(assets/zvir/net.webp?v=1);display:none;z-index:2;filter:drop-shadow(0 2px 2px #000)}
.zfx .m.net .ne{display:block;animation:zfxNe .25s}@keyframes zfxNe{from{transform:scale(1.5);opacity:0}}
.zfx .m.net .hr{filter:brightness(.7)!important}
.zfx .m .pl{font-size:11px;font-weight:800;color:#f3c15b;font-variant-numeric:tabular-nums;white-space:nowrap}
.zfx .cg{margin:8px 0;padding:8px 10px;border-radius:10px;background:#f3c15b1f;border:1px solid #f3c15b66;font-weight:700}
.zvtab{position:relative;height:190px!important;background-size:cover;background-position:50% 35%}
.zvl{display:grid;gap:5px;margin:8px 0}
.zvl>div{display:flex;gap:8px;align-items:center;font-size:13px;padding:5px 9px;border-radius:9px;background:#0003;border:1px solid transparent}
.zvl>div.on{border-color:#f3c15b;background:#f3c15b1a}.zvl b{min-width:62px;font-variant-numeric:tabular-nums}.zvl b.lg{min-width:0;color:#f2a33a}.zvl span{flex:1}
.zvb{height:9px;border-radius:6px;background:#0006;overflow:hidden;margin:7px 0}.zvb i{display:block;height:100%;background:linear-gradient(90deg,#f3c15b,#ff7a2f)}
.zvc{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;text-align:center;font-size:12px}
.zvc>div{padding:6px 2px;border-radius:9px;background:#0003;opacity:.75}.zvc>div.on{opacity:1;background:#5fbf6a22;outline:1px solid #7be08a88}.zvc b{display:block;font-size:19px}
.zve{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0}.zve>div{padding:7px 9px;border-radius:10px;background:#0003;font-size:12.5px}.zve b{display:block;font-size:17px;color:#f3c15b}
@media (prefers-reduced-motion:reduce){.zfx *{animation:none!important;transition:none!important}}`;
  let css = false; const putCss = () => { if (css) return; css = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); };

  // картка вкладки: постер, прогноз, кнопка збору, здобич за очками, клітки клану
  window.zvTab = (D, o) => { putCss(); const { T, fmt, can, busy } = o, E = D.est || {}, A = D.loot || [], C = D.cages || [], CI = (g) => `<img class="svi chimg" src="assets/res/chest${g}.webp?v=1" alt=""> `, n = D.cageN || 0, v = D.cagePts || 0, nx = C[n], my = A.findIndex(([a]) => (E.pts || 0) >= a);
    return `<div class="card cyc"><div class="dd-art zvtab" style="background-image:url(assets/zvir/poster.jpg?v=3)"></div><h4>🕸️ ${T('cyc_t')}</h4><p class="hint">${T('cyc_lore')}</p><p class="sub">${T('cyc_me', { l: D.lead, lm: D.leadMax, n: D.dn, nm: D.dayMax, p: fmt(Math.round(D.pts)) })}</p>${o.end}${D.young ? `<p class="dn">${T('cyc_young')}</p>` : ''}
<h4>${T('zv_est')}: ${fmt(E.pts || 0)}</h4><p class="hint">${T('zv_est_h')}</p><div class="zve"><div><b>${T('zv_hero', { p: fmt(E.h || 0) })}</b>${T('zv_hero_s', { n: E.n || 0 })}</div><div><b>${T('zv_pets', { p: fmt(E.p || 0) })}</b>${T('zv_pets_s', { w: E.pw ? fmt(E.pw) : '—', s: o.num(E.net || 12) })}</div></div>${E.pw ? '' : `<p class="dn">${T('zv_no3')}</p>`}
<button class="btn pri" data-cyo="1" style="width:100%" ${can && !busy ? '' : 'disabled'}>${T('zv_open')}</button>
<h4 style="margin-top:12px">${T('zv_loot')}</h4><div class="zvl">${A.map(([a, c, g, m, e, l], i) => `<div class="${i === my ? 'on' : ''}"><b>${a ? T('zv_from', { n: a }) : T('zv_upto', { n: A[i - 1] ? A[i - 1][0] : 0 })}</b><span>${CI(g)}${c} ${T('chest_' + g)} · ⛏️${m}${e ? ' · ' + T('zv_ess', { p: o.num(Math.round(e * 1000) / 10) }) : ''}${l ? ` · <b class="lg">${CI(4)}${l} ${T('chest_4')}</b>` : ''}</span></div>`).join('')}</div><p class="hint">${T('zv_ess_h')}</p>
<p class="hint">${T('zv_how', { a: D.min, b: D.max, l: D.leadMax, m: Math.round(D.ttl / 60), n: D.dayMax })}</p></div>
<div class="card"><h4>🗝️ ${T('zv_cage')}</h4><p class="hint">${T('zv_cage_h')}</p><div class="zvc">${C.map(([p, a], i) => `<div class="${i < n ? 'on' : ''}"><b>${i < n ? '👁️' : '🔒'}</b>${p / 1000}K<br>⚱️${a}</div>`).join('')}</div>${nx ? `<div class="zvb"><i style="width:${Math.min(100, v / nx[0] * 100)}%"></i></div>` : ''}<p class="sub">${nx ? T('zv_cage_n', { v: fmt(v), n: fmt(nx[0]) }) : T('zv_cage_all', { v: fmt(v) })}</p></div>`; };

  window.zvPlay = function (f, o) {
    const open = document.querySelector('.cfx,.sfx,.zfx'); if (open) return open; // подвійне натискання — одне вікно
    const T = o.T, esc = o.esc, fmt = o.fmt, L = f.log || [], R = f.res || [], B = f.buf || {}, TIME = 60, A = 'assets/zvir/';
    const allDead = R.length > 0 && R.every((x) => x.t < TIME), END = allDead ? Math.max(...R.map((x) => x.t)) : TIME, hpR = R.map(() => 1), till = R.map(() => 0), pl = R.map(() => 0);
    putCss();
    const pimg = (x) => x.pet ? `assets/pet_${x.pet}${Math.min(3, Math.max(1, x.pf || 1))}.webp` : '';
    const el = document.createElement('div'); el.className = 'zfx';
    el.innerHTML = `<div class="g"><div class="top"><b>🕸️ ${T('cyc_t')}</b><span class="pill" data-k="ck">⏳ ${TIME} ${T('cyc_s')}</span></div>
<div class="tb"><i data-k="tb"></i></div>
<div class="bf">${[B.skin && '🗿 −' + B.skin + '%', B.dodge && T('cfx_dodge_b', { n: Math.round(B.dodge) }), B.sight && T('cfx_sight', { n: Math.round(B.sight) }), B.bite && T('cfx_bite', { n: Math.round(B.bite) }), B.rebirth && T('cfx_reb', { n: Math.round(B.rebirth) }), B.loot && T('cfx_loot', { n: Math.round(B.loot) }), B.stomp && T('cfx_stomp_b', { n: Math.round(B.stomp) })].filter(Boolean).map((x) => `<span>${x}</span>`).join('')}</div>
<div class="ar" data-k="ar" style="background-image:url(${A}bg.jpg?v=1)"><div class="tot">⚔️ ${T('cfx_tot')}<b data-k="tot">0</b></div>
<img class="dg hide" data-k="dg" src="${A}dog.webp?v=2" alt=""><div class="cy hide" data-k="cy"><img data-k="ci" src="${A}idle.webp?v=3" alt=""></div>
<div class="fx" data-k="fx"></div><div class="bn" data-k="bn"></div><div class="dk" data-k="dk"></div></div>
<div class="pt" style="grid-template-columns:repeat(${Math.max(3, R.length)},minmax(0,1fr))">${R.map((x, i) => `<div class="m" data-m="${i}"><span class="tg"></span><div class="pc">${x.sk && o.skf && o.skf[x.sk] ? `<img class="hr" src="assets/skins/${o.skf[x.sk]}.webp?v=1" alt="">` : `<img class="hr" src="assets/hero.webp" alt="" style="filter:hue-rotate(${[0, 40, -35, 150, -90][i % 5]}deg)">`}${x.pet ? `<img class="pe" src="${pimg(x)}" alt="">` : ''}<span class="ne"></span><span class="sk">💀</span></div><div class="n">${esc(x.name)}</div><div class="hp"><i></i></div><div class="pl">🛡 0</div><div class="s">${T('stage', { n: x.st })}</div></div>`).join('')}</div>
<div class="ct"><button class="btn" data-k="sp">${T('cfx_speed', { n: 4 })}</button><button class="btn" data-k="sk">${T('cfx_skip')}</button></div><div data-k="rs"></div></div>`;
    document.body.appendChild(el);
    const q = (k) => el.querySelector(`[data-k="${k}"]`), M = [...el.querySelectorAll('.m')], ar = q('ar'), fx = q('fx'), cy = q('cy'), ci = q('ci'), dg = q('dg');
    ['swing', 'cast'].forEach((n) => { const i = new Image(); i.src = `${A}${n}.webp?v=3`; });
    let speed = 4, t = 0, k = 0, tot = 0, raf = 0, last = 0, ph = 'intro', tm = [], pt = 0;
    const later = (ms, fn) => tm.push(setTimeout(fn, ms));
    const re = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
    const ban = (h, ms) => { const b = q('bn'); b.innerHTML = h; b.classList.add('on'); later(ms || 1400, () => b.classList.remove('on')); };
    const add = (c, ms, st, src) => { const n = document.createElement(src ? 'img' : 'div'); n.className = c; if (src) n.src = src; for (const p in st) n.style.setProperty(p, st[p]); fx.appendChild(n); setTimeout(() => n.remove(), ms); return n; };
    const float = (x, y, s, c, col) => { const n = add('nm' + (c ? ' c' : ''), 1000, { left: x + '%', top: y + '%' }); if (col) n.style.color = col; n.textContent = s; };
    const tag = (i, s, col) => { const g = M[i] && M[i].querySelector('.tg'); if (!g) return; g.textContent = s; g.style.color = col; g.classList.add('on'); later(900, () => g.classList.remove('on')); };
    const hp = (i, r) => { hpR[i] = r; const c = M[i]; if (!c) return; c.querySelector('.hp i').style.width = Math.max(0, Math.min(1, r)) * 100 + '%'; c.classList.toggle('lo', r < 0.3); };
    const sub = (i, s) => { if (M[i]) M[i].querySelector('.s').textContent = s; };
    const pose = (n, ms) => { ci.src = `${A}${n}.webp?v=3`; cy.classList.remove('idle'); later(ms, () => { ci.src = `${A}idle.webp?v=3`; cy.classList.remove('up', 'l', 'r'); cy.classList.add('idle'); }); };
    const hitOn = ([i, v, r]) => { if (v < 0) { tag(i, T('cfx_dodge'), '#b8e6ff'); return; } if (M[i]) re(M[i], 'hit'); hp(i, r); tag(i, '−' + fmt(v), '#ff6b78'); };
    const unnet = (i, say) => { if (!till[i]) return; till[i] = 0; if (!M[i]) return; M[i].classList.remove('net'); if (say) { tag(i, T('zv_free'), '#9be36b'); sub(i, T('stage', { n: R[i].st })); } };
    function apply(e) {
      const [kd, et] = e;
      if (kd === 'a') { const s = e[2].reduce((a, v) => a + v, 0); tot += s;
        if (s > 0) float(66 + Math.random() * 14, 16 + Math.random() * 14, '+' + fmt(s) + (e[4] ? ' 🐺' : '') + (e[5] ? ' 👁️' : ''), !!e[3]);
        e[2].forEach((v, i) => { if (v > 0) add('sl' + ((e[3] >> i) & 1 ? ' c' : ''), 340, { left: (52 + Math.random() * 18) + '%', top: (25 + Math.random() * 45) + '%', '--r': (Math.random() * 120 - 60) + 'deg' }); });
        let nw = 0; (e[6] || []).forEach((n, i) => { if (n > pl[i]) { nw += n - pl[i]; pl[i] = n; const c = M[i] && M[i].querySelector('.pl'); if (c) c.textContent = '🛡 ' + n; } });
        for (let j = Math.min(4, nw); j > 0; j--) add('sh', 800, { left: (56 + Math.random() * 14) + '%', top: (28 + Math.random() * 30) + '%', '--x': (Math.random() * 90 - 45) + 'px' });
        const go = R.map((x, i) => e[2][i] > 0 && x.pet ? i : -1).filter((i) => i >= 0); // вихованці тих, хто б'ється, по черзі кидаються на Пса
        if (go.length && Math.round(et) % 2 === 0) { add('lp', 750, {}, pimg(R[go[pt++ % go.length]])); later(330, () => re(dg, 'ow')); }
        q('tot').textContent = fmt(tot); }
      else if (kd === 'n') { cy.classList.remove('l', 'r', 'up'); pose('cast', 520); ban(T('zv_net'), 800);
        e[2].forEach(([i, s]) => { till[i] = et + s; add('nt', 500, { '--x': ((i + 0.5) / R.length * 100 - 66) * 3.4 + 'px' }, A + 'net.webp?v=1'); later(320, () => { if (till[i] && M[i]) { M[i].classList.add('net'); sub(i, T('zv_innet', { s: Math.round(s) })); } }); }); }
      else if (kd === 's') { const i = e[2]; if (Math.random() < 0.3) re(dg, 'bt'); cy.classList.add(i < R.length / 2 - 0.5 ? 'l' : i > R.length / 2 - 0.5 ? 'r' : 'up'); pose('swing', 260); later(120, () => hitOn([i, e[3], e[4]])); }
      else if (kd === 'p') { pose('swing', 420); re(dg, 'bt'); later(160, () => { re(ar, 'shk'); add('wv', 700, { left: '62%' }); float(48, 78, T('zv_aoe'), 0, '#ffb36b'); e[2].forEach(hitOn); }); }
      else if (kd === 'x') { unnet(e[2]); const c = M[e[2]]; if (c) { c.classList.add('dd'); hp(e[2], 0); sub(e[2], '💀 ' + Math.floor(et) + ' ' + T('cyc_s')); } }
      else if (kd === 'r') { for (const j of e[2]) { const c = M[j]; if (!c) continue; c.classList.remove('dd'); hp(j, e[3] / 100); sub(j, T('stage', { n: R[j].st })); const fi = document.createElement('div'); fi.className = 'fi'; c.appendChild(fi); setTimeout(() => fi.remove(), 1100); }
        ban(`${T('cfx_reborn')}<small>${T('cfx_reborn_s', { p: Math.round(e[3]) })}</small>`, 1600); }
    }
    function frame(now) {
      if (ph !== 'fight') return;
      const dt = Math.min(0.1, (now - last) / 1000); last = now; t = Math.min(TIME, t + dt * speed);
      while (k < L.length && L[k][1] <= t) apply(L[k++]);
      till.forEach((x, i) => { if (!x) return; if (t >= x) unnet(i, 1); else if (M[i] && M[i].classList.contains('net')) sub(i, T('zv_innet', { s: Math.ceil(x - t) })); });
      q('ck').textContent = '⏳ ' + Math.ceil(TIME - t) + ' ' + T('cyc_s'); q('tb').style.width = (t / TIME * 100) + '%';
      if (t >= TIME || (allDead && k >= L.length)) return finish();
      raf = requestAnimationFrame(frame);
    }
    function finish() {
      if (ph === 'end') return; ph = 'end'; cancelAnimationFrame(raf); tm.forEach(clearTimeout); tm = []; k = L.length;
      for (const e of L) { // здоров'я наприкінці — з усього журналу (відкладені ефекти скасовано вище)
        if (e[0] === 's' && e[3] >= 0) hpR[e[2]] = e[4]; else if (e[0] === 'p') e[2].forEach((h) => { if (h[1] >= 0) hpR[h[0]] = h[2]; }); else if (e[0] === 'r') e[2].forEach((j) => { hpR[j] = e[3] / 100; }); }
      R.forEach((x, i) => { const c = M[i]; till[i] = 0; c.classList.remove('hit', 'net'); c.querySelector('.tg').classList.remove('on'); c.querySelector('.pl').textContent = '🛡 ' + x.n; const d = x.t < TIME; c.classList.toggle('dd', d); hp(i, d ? 0 : Math.max(hpR[i], 0.01)); sub(i, d ? '💀 ' + x.t + ' ' + T('cyc_s') : T('stage', { n: x.st })); });
      fx.innerHTML = ''; ci.src = `${A}idle.webp?v=3`; dg.className = 'dg';
      q('ck').textContent = '⏳ ' + (allDead ? Math.max(0, TIME - END) : 0) + ' ' + T('cyc_s'); q('tb').style.width = (allDead ? END / TIME * 100 : 100) + '%'; q('tot').textContent = fmt(R.reduce((a, x) => a + x.dmg, 0));
      q('dk').style.opacity = 0; cy.className = 'cy idle';
      if (allDead) ban(`${T('cfx_fall', { n: END })}<small>${T('zv_fall_s')}</small>`, 1800);
      else { ban(`${T('cfx_time')}<small>${T('zv_away')}</small>`, 1500); later(1300, () => { cy.className = 'cy hide'; dg.className = 'dg hide'; }); }
      q('sk').hidden = true; q('sp').hidden = true;
      q('rs').innerHTML = `<div class="rs"><h3>${T('cfx_res')}</h3>${f.cage && f.cage.n > 0 ? `<div class="cg">${T('zv_cage_new', { a: f.cage.ash })}</div>` : ''}${R.map((x) => `<div class="rw">${x.pet ? `<img src="${pimg(x)}" alt="">` : '<span></span>'}<div><b>${esc(x.name)}</b><small>${T('zv_br', { h: fmt(Math.round(x.h)), p: fmt(Math.round(x.p)) })}</small><small>${T('zv_br2', { n: x.n, s: x.net })}</small></div><span class="t ${x.t >= TIME ? 'ok' : 'die'}">${x.t >= TIME ? '✓ ' + TIME : '💀 ' + x.t} ${T('cyc_s')}</span><span class="p">${fmt(Math.round(x.pts))}<small>${T('cfx_pts')}</small></span></div>`).join('')}<p class="hint">${T('zv_res_h')}</p>${o.mine || ''}<button class="btn pri" data-k="ok" style="width:100%;margin-top:8px">${T('ok')}</button></div>`;
      q('ok').onclick = close;
    }
    function close() { tm.forEach(clearTimeout); cancelAnimationFrame(raf); ph = 'end'; el.remove(); o.onClose && o.onClose(); }
    q('sp').onclick = () => { speed = speed === 4 ? 8 : speed === 8 ? 2 : 4; q('sp').textContent = T('cfx_speed', { n: speed }); };
    q('sk').onclick = () => { tm.forEach(clearTimeout); tm = []; finish(); };
    R.forEach((x, i) => hp(i, 1));
    if (!L.length) { finish(); return el; }
    later(200, () => { q('dk').style.opacity = 0.6; ban(T('zv_dark'), 1200); });
    later(1400, () => { re(ar, 'shk'); q('dk').style.opacity = 0; cy.classList.remove('hide'); dg.classList.remove('hide'); });
    later(1900, () => { ban(`${T('zv_awake')}<small>${T('cfx_hold', { n: TIME })}</small>`, 1400); cy.classList.add('idle'); });
    later(3200, () => { ph = 'fight'; last = performance.now(); raf = requestAnimationFrame(frame); });
    return el;
  };
})();
