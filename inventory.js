(() => {
  let data = null, cat = 'all', sel = null;
  const RAR = { legendary: 't3', epic: 't2', rare: 't1' }, RU = { legendary: 'Легендарный', epic: 'Эпический', rare: 'Редкий' };
  const ICON = { pick: 'pick', util: 'tool', cos: 'mask', nft: 'image', misc: 'chest' };
  const list = () => [
    ...data.cards.map(c => ({ id: 'c' + c.id, cat: 'cards', cls: TIER[c.tier] || 't0', name: c.name, sub: `Карта · атака ${c.atk} · hp ${c.max_hp}`, on: c.id === data.active, card: c, n: 1 })),
    ...data.items.map((x, i) => ({ id: 'i' + (x.iid || i), cat: x.cat, cls: RAR[x.rarity] || 't0', name: x.name, sub: [RU[x.rarity], x.desc].filter(Boolean).join(' · '), on: x.on, item: x, n: x.n }))];
  const pic = x => x.card ? cardImg(x.card) : x.item.media && !x.item.media.video ? mediaTag(x.item.media) : st(ICON[x.cat] || 'chest');
  function draw() {
    const all = list(), shown = all.filter(x => cat === 'all' || x.cat === cat);
    const cats = [{ key: 'all', name: 'Всё' }, { key: 'cards', name: 'Карты' }, ...data.cats].filter(c => c.key === 'all' || all.some(x => x.cat === c.key));
    const s = shown.find(x => x.id === sel) || shown[0]; sel = s && s.id;
    let act = '';
    if (s && s.card) act = s.on ? '<button class="btn ghost" disabled>Это ваш персонаж</button>' : `<button class="btn blue" data-hero="${esc(s.card.id)}">Сделать персонажем</button>`;
    else if (s && s.item.slot) act = `<button class="btn ${s.on ? 'ghost' : 'blue'}" data-equip="${esc(s.item.iid)}" data-on="${s.on ? '' : 1}">${s.on ? 'Снять' : 'Надеть'}</button>`;
    $('inv-body').innerHTML = !all.length ? note('Инвентарь пуст') :
      (s ? `<div class="show ${s.cls}"><div class="pic">${s.item && s.item.media ? mediaTag(s.item.media) : pic(s)}</div><div class="grow"><b style="font-size:18px">${esc(s.name)}</b><div class="mu">${esc(clean(s.sub))}</div><div class="row">${act}</div></div></div>` : '') +
      `<div class="tabs">${cats.map(c => `<button class="${c.key === cat ? 'on' : ''}" data-cat="${esc(c.key)}">${esc(clean(c.name))}</button>`).join('')}</div>` +
      `<div class="slots">${shown.map(x => `<button class="slot ${x.cls} ${x.id === sel ? 'sel' : ''}" data-id="${esc(x.id)}" aria-label="${esc(x.name)}">${pic(x)}${x.on ? `<span class="on">${icon('check')}</span>` : ''}${x.n > 1 ? `<span class="n">×${x.n}</span>` : ''}</button>`).join('')}</div>`;
  }
  async function load() {
    if (ext === false) { $('inv-body').innerHTML = note('Инвентарь доступен в боте.'); return; }
    if (!data) $('inv-body').innerHTML = note('Загрузка…');
    try { data = await api('/api/inventory'); draw(); }
    catch (e) { $('inv-body').innerHTML = note(esc(clean(e.message))); }
  }
  Pages.inv = {
    init(el) {
      el.innerHTML = '<h2 style="margin-top:4px">Инвентарь</h2><div id="inv-body"></div>';
      el.onclick = async e => {
        const b = e.target.closest('button'); if (!b || b.disabled) return;
        if (b.dataset.cat) { cat = b.dataset.cat; sel = null; draw(); }
        else if (b.dataset.id) { sel = b.dataset.id; hap(); draw(); el.scrollTo({ top: 0, behavior: 'smooth' }); }
        else if (b.dataset.hero || b.dataset.equip) {
          b.disabled = true;
          try {
            if (b.dataset.hero) await api('/api/cards/active', { id: b.dataset.hero });
            else await api('/api/equip', { iid: b.dataset.equip, on: !!b.dataset.on });
            hap('ok'); await load();
          } catch (er) { toast(clean(er.message), 'err'); b.disabled = false; }
        }
      };
    },
    show: load
  };
})();
