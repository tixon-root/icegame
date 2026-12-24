(() => {
  let tab = 'fight', mode = '1x1', cards = null, state = null, timer = 0, busy = false, seq = -1, target = null, drawn = '', alive = 0;
  const body = () => $('arena-body');
  const active = () => current === 'arena' && !document.hidden;

  /* ── выбор персонажа и команды ── */
  function picker(kind) {
    let team = [...cards.team];
    const m = $('modal'), need = cards.team_size;
    const draw = () => {
      m.innerHTML = `<h2 style="margin-top:0">${kind === 'hero' ? 'Character' : `Команда ${team.length}/${need}`}</h2><div class="mu">${kind === 'hero' ? 'Кто дерётся за вас в бою 1 на 1' : `Выберите ${need} карт для боя 5 на 5`}</div>
        <div class="cards">${cards.cards.map(c => card(c, `data-c="${esc(c.id)}"`, (kind === 'hero' ? c.id === cards.active : team.includes(c.id)) ? 'sel' : '')).join('')}</div>
        ${kind === 'team' ? '<button class="btn blue" data-save>Сохранить команду</button>' : ''}<div class="row"><button class="btn ghost" data-close>Закрыть</button></div>`;
    };
    m.onclick = async e => {
      const c = e.target.closest('[data-c]');
      try {
        if (c && kind === 'hero') { cards = await api('/api/cards/active', { id: c.dataset.c }); m.hidden = true; lobby(); }
        else if (c) { const id = c.dataset.c, i = team.indexOf(id); if (i >= 0) team.splice(i, 1); else if (team.length < need) team.push(id); else return toast(`Максимум ${need}`, 'err'); const y = m.scrollTop; draw(); m.scrollTop = y; hap(); }
        else if (e.target.closest('[data-save]')) { cards = await api('/api/cards/team', { ids: team }); m.hidden = true; lobby(); }
        else if (e.target.closest('[data-close]')) m.hidden = true;
      } catch (er) { toast(clean(er.message), 'err'); }
    };
    draw(); m.hidden = false;
  }

  /* ── лобби ── */
  function ranks() {
    const mine = rankOf(S.rp), next = RANKS[mine + 1];
    return `<div class="box"><div class="head2"><span>${RANKS[mine].name}</span><span class="mu">${fmt(S.rp || 0)} RP${next ? ` · до «${next.name}» ${next.rp - (S.rp || 0)}` : ''}</span></div>
      <div class="ranks">${RANKS.map((r, i) => `<div class="rank ${i <= mine ? 'got' : ''}">${badge(i)}${r.name}</div>`).join('')}</div></div>`;
  }
  function lobby() {
    drawn = 'lobby'; if (tab !== 'fight') return;
    if (!cards.cards.length) { body().innerHTML = note('Для боя нужна карта персонажа.') + '<div class="row"><button class="btn" data-go="cases">Открыть кейс</button></div>' + ranks(); return; }
    const hero = cards.cards.find(c => c.id === cards.active) || cards.cards[0];
    const team = cards.team.map(id => cards.cards.find(c => c.id === id)).filter(Boolean), full = team.length === cards.team_size;
    body().innerHTML = `<div class="modes"><button data-mode="1x1" class="${mode === '1x1' ? 'on' : ''}">1 × 1<small>один персонаж</small></button><button data-mode="5x5" class="${mode === '5x5' ? 'on' : ''}">5 × 5<small>команда из пяти карт</small></button></div>` +
      (mode === '1x1' ? `<div class="hero">${card(hero)}</div><div class="row"><button class="btn ghost" data-pick="hero">Character</button></div>`
        : `<div class="five" style="margin-top:14px">${team.map(c => card(c)).join('')}</div>${team.length ? '' : note('Команда ещё не собрана')}<div class="row"><button class="btn ghost" data-pick="team">Собрать команду ${team.length}/${cards.team_size}</button></div>`) +
      `<div class="row"><button class="btn blue" data-find ${mode === '5x5' && !full ? 'disabled' : ''}>Найти противника онлайн</button></div>
      <p class="mu center" style="margin-top:8px">${state && state.searching && state.searching[mode] ? 'Кто-то уже ищет бой в этом режиме' : 'Бой идёт с живым игроком, который сейчас ищет бой'}. Победа +15 RP, поражение −8 RP</p>` + ranks();
  }
  function searching() {
    drawn = 'queue';
    body().innerHTML = `<div class="box center"><div class="spin"></div><b>Ищем противника ${state.mode === '5x5' ? '5 × 5' : '1 × 1'}</b><div class="mu" id="wait"></div><div class="row"><button class="btn ghost" data-leave>Отменить</button></div></div>`;
  }

  /* ── бой ── */
  const unit = (c, side, i) => card(c, `id="u-${side}-${i}"`, c.hp > 0 ? '' : 'dead', `<span class="hp" style="display:block"><i style="display:block;width:${c.hp / c.max_hp * 100}%"></i></span><small class="hpn" style="display:block">${c.hp}</small>`);
  function battle() {
    const s = state, five = s.mode === '5x5';
    const side = (list, k) => list.map((c, i) => unit(c, k, i)).join('');
    const controls = s.result
      ? `<div class="res ${s.result === 'win' ? 'win' : 'lose'}">${s.result === 'win' ? 'Победа' : 'Поражение'}</div>${s.rated ? '' : '<p class="mu center">Без рейтинга: с этим игроком уже было 3 боя сегодня</p>'}<div class="row"><button class="btn" data-leave>Дальше</button></div>`
      : `<div class="res" id="turn"></div><div class="row"><button class="btn blue" data-hit ${s.turn ? '' : 'disabled'}>Атаковать</button></div><div class="row"><button class="btn ghost" data-leave>Сдаться</button></div>`;
    body().innerHTML = five
      ? `<div class="head2" style="margin-top:8px"><span>${esc(s.name)}</span><span class="mu">${fmt(s.rp)} RP</span></div><div class="five">${side(s.foe, 'f')}</div><div class="five" style="margin-top:22px">${side(s.me, 'm')}</div><div class="head2" style="margin-top:6px"><span>Вы</span><span class="mu">цель — нажмите на карту врага</span></div>${controls}`
      : `<div class="duo"><div><div class="name">Вы</div>${side(s.me, 'm')}</div><b>VS</b><div><div class="name">${esc(s.name)}</div>${side(s.foe, 'f')}</div></div>${controls}`;
    drawn = 'battle' + s.seq + (s.result || '') + s.turn;
    if (five && target != null && s.foe[target] && s.foe[target].hp > 0) $('u-f-' + target).classList.add('aim');
    if (s.last && s.seq !== seq) {
      const a = $(`u-${s.last.mine ? 'm' : 'f'}-${s.last.att}`), t = $(`u-${s.last.mine ? 'f' : 'm'}-${s.last.tgt}`);
      if (a) a.classList.add('go'); if (t) t.classList.add('hit'); hap();
    }
    seq = s.seq;
  }
  function show(s) {
    const was = state; state = s;
    if (s.status === 'idle') { if (drawn !== 'lobby' && cards) lobby(); return; }
    if (tab !== 'fight') return;
    if (s.status === 'queue') { if (drawn !== 'queue') searching(); $('wait').textContent = `${s.wait} с в поиске`; return; }
    if (drawn !== 'battle' + s.seq + (s.result || '') + s.turn) battle();
    if (!s.result && $('turn')) $('turn').textContent = (s.turn ? 'Ваш ход' : 'Ход соперника') + ` · ${s.left} с` + (s.last ? ` · урон ${s.last.dmg}` : '');
    if (s.result && !(was && was.result)) { apply({ rp: s.my_rp ?? S.rp, wins: s.wins ?? S.wins }); hap(s.result === 'win' ? 'ok' : 'err'); loadUser(); }
  }
  /* опрос сервера: чаще во время поиска и боя */
  async function loop(token) {
    while (token === alive) {
      if (active() && tab === 'fight' && !busy) {
        try { const s = await api('/api/pvp'); if (token === alive && !busy) show(s); } catch (e) {}
      }
      await sleep(state && state.status !== 'idle' ? 1200 : 4000);
    }
  }
  async function act(path, data) {
    if (busy) return; busy = true; hap();
    try { show(await api(path, data || {})); }
    catch (e) { toast(clean(e.message), 'err'); }
    busy = false;
  }

  /* ── боссы и турнир ── */
  async function other() {
    const t = tab;
    try {
      const d = await api(t === 'boss' ? '/api/bosses' : '/api/tournament');
      if (t !== tab) return;
      if (t === 'boss') bosses(d); else tour(d);
    } catch (e) { body().innerHTML = note(esc(clean(e.message))); }
  }
  function bosses(d, text) {
    body().innerHTML = (text ? `<div class="box">${String(text).split('\n').map(clean).filter(Boolean).map(esc).join('<br>')}</div>` : '') + (d.bosses.map(b => `<div class="box boss">
      ${b.media ? mediaTag({ url: b.media, video: /\.(mp4|webm)(\?|$)/i.test(b.media) }) : ''}
      <div class="head2"><span>${esc(b.name)}</span><span class="mu">${b.scope === 'world' ? 'мировой' : 'клановый'}</span></div>
      <div class="bar"><i style="width:${b.hp / b.hp_max * 100}%;background:var(--bad)"></i></div><div class="mu">${fmt(b.hp)} / ${fmt(b.hp_max)} HP · уйдёт через ${dur(b.left)}</div>
      <div class="kv"><span>Здоровье отряда</span><b>${fmt(b.squad)} / ${fmt(b.squad_max)}</b></div><div class="kv"><span>Ваш урон</span><b>${fmt(b.my)}</b></div>
      ${b.top.map((p, i) => `<div class="kv mu"><span>${i + 1}. ${esc(p.name)}</span><span>${fmt(p.dmg)}</span></div>`).join('')}
      <div class="row">${!b.cards ? '<button class="btn" data-go="cases">Нужны карты — открыть кейс</button>' : b.wait ? `<button class="btn" disabled>Отряд отдыхает: ${dur(b.wait)}</button>` : `<button class="btn" data-boss="${esc(b.id)}">Атаковать</button>`}</div></div>`).join('')
      || note('Сейчас боссов нет. Когда появится, он будет здесь.'));
  }
  async function bossHit(id) {
    if (busy) return; busy = true; hap();
    try { const r = await api('/api/bosses/attack', { id }); hap('ok'); bosses(await api('/api/bosses'), r.text + (r.killed ? '\nБосс повержен!' : '')); }
    catch (e) { toast(clean(e.message), 'err'); other(); }
    busy = false;
  }
  function tour(d) {
    const t = d.tournament, b = d.battle;
    body().innerHTML = (b ? `<div class="box"><div class="mu">${esc(b.kind)} · до конца ${dur(b.left)}</div><div class="head2" style="margin-top:8px"><span>${esc(b.us)}</span><span>${b.score} : ${b.their}</span><span>${esc(b.them)}</span></div>
        <div class="row"><button class="btn" data-bot="clan" ${b.attack ? '' : 'disabled'}>${b.attack ? 'Атаковать в боте' : 'Атака использована'}</button></div></div>` : '')
      + (t ? `<div class="box"><b>${esc(t.name)}</b><div class="kv"><span>Этап</span><b>${t.status === 'registration' ? 'Регистрация' : t.phase === 'break' ? 'Перерыв' : 'Идут бои'}</b></div>
        <div class="kv"><span>Кланов</span><b>${t.clans}</b></div>${t.left ? `<div class="kv"><span>До следующего этапа</span><b>${dur(t.left)}</b></div>` : ''}<div class="kv"><span>Ваш клан</span><b>${t.joined ? 'участвует' : 'не участвует'}</b></div>
        <div class="row"><button class="btn ghost" data-bot="clan">Открыть клан в боте</button></div></div>` : note('Сейчас активных турниров нет.'));
  }
  async function open() {
    if (ext === false) { body().innerHTML = note('Бои доступны в боте.'); return; }
    if (tab !== 'fight') return other();
    if (!body().innerHTML) body().innerHTML = note('Загрузка…');
    const token = ++alive;
    try {
      [cards, state] = await Promise.all([api('/api/cards'), api('/api/pvp')]);
      if (token !== alive) return;
      drawn = ''; if (state.status === 'idle') lobby(); else show(state);
      loop(token);
    } catch (e) { body().innerHTML = note(esc(clean(e.message))); }
  }
  Pages.arena = {
    init(el) {
      el.innerHTML = '<h2 style="margin-top:4px">Арена</h2><div class="tabs" id="arena-tabs"><button class="on" data-a="fight">Бой</button><button data-a="boss">Боссы</button><button data-a="tour">Турнир</button></div><div id="arena-body"></div>';
      el.onclick = e => {
        const t = e.target.closest('[id^="u-f-"]');
        if (t && state && state.status === 'battle' && state.mode === '5x5') {
          el.querySelectorAll('.aim').forEach(x => x.classList.remove('aim')); target = +t.id.slice(4); if (!t.classList.contains('dead')) t.classList.add('aim'); return;
        }
        const b = e.target.closest('button'); if (!b || b.disabled) return;
        const d = b.dataset;
        if (d.a) { if (busy) return; tab = d.a; alive++; drawn = ''; el.querySelectorAll('#arena-tabs button').forEach(x => x.classList.toggle('on', x === b)); body().innerHTML = note('Загрузка…'); open(); }
        else if (d.mode) { mode = d.mode; lobby(); }
        else if (d.pick) picker(d.pick);
        else if ('find' in d) { target = null; seq = -1; act('/api/pvp/find', { mode }); }
        else if ('leave' in d) { if (b.textContent === 'Сдаться' && !confirm('Сдаться? Это поражение.')) return; act('/api/pvp/leave'); }
        else if ('hit' in d) act('/api/pvp/attack', { target });
        else if (d.boss) bossHit(d.boss);
        else if (d.bot) openBot(d.bot);
      };
    },
    show: open,
    hide() { alive++; $('modal').hidden = true; if (state && state.status === 'queue') { api('/api/pvp/leave', {}).catch(() => {}); state = null; } }
  };
})();
