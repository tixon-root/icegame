(() => {
  let list = [], i = 0, n = 1, busy = false;
  const take = r => { list = r.cases; apply({ balance: r.balance, snow_jewels: r.snow_jewels }); draw(); };
  function draw() {
    if ($('shop-body')) {
      $('shop-bal').textContent = fmt(S.balance) + ' ICE';
      $('shop-body').innerHTML = ext === false ? note('Покупки доступны в боте.') : list.map(c => `<div class="line">${st('chest')}<div class="grow"><b>${esc(clean(c.name))}</b><div class="mu">В запасе: ${c.owned}</div></div><button class="chip" data-buy="${esc(c.key)}">${c.price} ICE</button></div>`).join('') || note('Загрузка…');
    }
    if ($('case-body')) {
      const c = list[i];
      $('case-body').innerHTML = ext === false ? note('Кейсы доступны в боте.') : !c ? note('Загрузка…') :
        `<div class="box center"><div class="head2"><span>${esc(clean(c.name))}</span><button class="chip" data-next>Сменить</button></div><div style="margin:24px 0">${st('chest').replace('class="s"', 'class="s" style="width:120px;height:120px"')}</div>
        <div class="tabs">${[1, 5, 10].map(k => `<button class="${k === n ? 'on' : ''}" data-n="${k}">×${k}</button>`).join('')}</div>
        <div class="row"><button class="btn blue" data-open ${busy ? 'disabled' : ''}>${c.owned > 0 ? `Открыть ×${Math.min(n, c.owned)}` : `Купить · ${c.price} ICE`}</button></div><div class="mu" style="margin-top:8px">${c.owned > 0 ? 'В запасе: ' + c.owned : 'Кейсов нет — можно купить за ICE'}</div></div>`;
    }
  }
  async function load() { draw(); if (ext === false) return; try { list = (await api('/api/cases')).cases; draw(); } catch (e) { toast(clean(e.message), 'err'); } }
  async function buy(key) {
    if (busy) return; busy = true;
    try { take(await api('/api/cases/buy', { type: key })); toast('Кейс куплен', 'ok'); hap('ok'); }
    catch (e) { toast(clean(e.message), 'err'); }
    busy = false; draw();
  }
  async function openCase() {
    const c = list[i]; if (!c || busy) return;
    if (c.owned <= 0) return buy(c.key);
    busy = true; draw();
    try {
      const r = await api('/api/cases/open', { type: c.key, count: Math.min(n, c.owned) }, 60000);
      take(r); if (r.note) toast(clean(r.note), 'err'); hap('ok');
      const m = $('modal');
      m.innerHTML = `<div class="cards">${r.results.map(x => card(x, '', '', `<small>${esc(clean(x.rarity))}</small>${x.dup ? `<small class="win">повторка +${fmt(x.jewel)}</small>` : ''}`)).join('')}</div><button class="btn" data-close>Готово</button>`;
      m.onclick = e => { if (e.target.closest('[data-close]')) m.hidden = true; }; m.hidden = false;
    } catch (e) { toast(clean(e.message), 'err'); loadUser(); }
    busy = false; load();
  }
  function click(e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
    if (d.buy) buy(d.buy); else if ('open' in d) openCase();
    else if ('next' in d && !busy && list.length) { i = (i + 1) % list.length; draw(); hap(); }
    else if (d.n) { n = +d.n; draw(); }
  }
  Pages.shop = { init(el) { el.innerHTML = '<div class="top"><h2 class="grow" style="margin:0">Магазин</h2><div class="pill" id="shop-bal"></div></div><div id="shop-body"></div>'; el.onclick = click; }, show: load };
  Pages.cases = { init(el) { el.innerHTML = header('Кейсы') + '<div id="case-body"></div>'; el.onclick = click; }, show: load };
})();
