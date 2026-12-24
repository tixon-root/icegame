(() => {
  let el;
  const ICON = { ice: 'ice', jewel: 'gem', case: 'chest', item: 'star' };
  function cell(r, got, open, vip, locked) {
    if (!r) return `<div class="cell ${vip ? 'vip' : ''}"></div>`;
    return `<div class="cell ${vip ? 'vip' : ''} ${got || open ? '' : 'off'}">${got ? '<span class="tag">Получено</span>' : locked || !open ? `<span class="lock">${icon('lock')}</span>` : ''}${st(ICON[r.type] || 'star')}<span>${esc(r.text)}</span></div>`;
  }
  async function load() {
    const box = $('pass-body');
    if (ext === false) { box.innerHTML = note('Пасс доступен в боте.'); return; }
    if (!box.innerHTML) box.innerHTML = note('Загрузка…');
    try {
      const d = await api('/api/pass'), last = d.ranks.length ? d.ranks[d.ranks.length - 1].need : 0;
      box.innerHTML = `<div class="banner" ${d.banner ? `style="background-image:url('${encodeURI(d.banner)}')"` : ''}><b>${esc(clean(d.name))}</b><div style="font-size:12px">${esc(clean(d.desc))}</div></div>
        <div class="track" id="track"><div class="col head"><div class="cell">${st('gem')}Бесплатно</div><div class="step done"><span>Ранг</span></div><div class="cell vip">${st('star')}VIP</div></div>` +
        d.ranks.map((r, i) => `<div class="col">${cell(r.free, r.got, d.burned >= r.need, false)}<div class="step ${d.burned >= r.need ? 'done' : ''}"><span>${i + 1}</span></div>${cell(r.bonus, r.got_vip, d.burned >= r.need && d.vip, true, !d.vip)}<div class="mu center" style="padding:4px 0">${short(r.need)} ICE</div></div>`).join('') +
        `</div><div class="box"><div class="kv"><span>Сожжено в сезоне</span><b>${fmt(d.burned)} / ${fmt(last)} ICE</b></div><div class="mu">Награды приходят сами, как только вы доходите до ранга.${d.vip ? '' : ' Нижний ряд открывается с VIP.'}</div>
        <div class="row"><button class="btn burn" data-go="burn">Сжечь ICE</button></div></div>`;
      $('track').scrollLeft = Math.max(0, d.rank - 1) * 94;
      loadUser();
    } catch (e) { box.innerHTML = note(esc(clean(e.message))); }
  }
  Pages.pass = { init(root) { el = root; el.innerHTML = header('Сезонный пасс') + '<div id="pass-body"></div>'; }, show: load };
})();
