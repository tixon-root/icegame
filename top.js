(() => {
  let field = 'balance'; const cache = {};
  const val = p => field === 'balance' ? short(p.balance) + ' ICE' : field === 'level' ? 'LVL ' + p.level : field === 'wins' ? p.wins + ' побед' : p.rp + ' RP';
  function draw(list) { $('lb').innerHTML = list.map((p, i) => { const n = String(p.name || '?'); return `<div class="line ${p.uid === S.uid ? 'me' : ''}"><b style="width:22px">${i + 1}</b><div class="ava">${esc([...n][0].toUpperCase())}</div><div class="grow name">${esc(n)}</div><b>${esc(val(p))}</b></div>`; }).join(''); }
  async function load() {
    const f = field;
    if (cache[f]) draw(cache[f]); else $('lb').innerHTML = note('Загрузка…');
    try { cache[f] = (await api('/api/top?field=' + f, null, 60000)).top; if (f === field) draw(cache[f]); }
    catch (e) { if (f === field && !cache[f]) $('lb').innerHTML = note(esc(e.message)); }
  }
  Pages.top = {
    init(el) {
      el.innerHTML = header('Топ игроков') + '<div class="tabs"><button class="on" data-f="balance">Баланс</button><button data-f="level">Уровень</button><button data-f="wins">Победы</button><button data-f="rp">RP</button></div><div id="lb"></div>';
      el.onclick = e => { const b = e.target.closest('button[data-f]'); if (!b) return; el.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === b)); field = b.dataset.f; load(); };
    },
    show: load
  };
})();
