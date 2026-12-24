(() => {
  async function load() {
    if (ext === false) { $('task-body').innerHTML = note('Задания пока недоступны.'); return; }
    try {
      const d = await api('/api/daily');
      $('task-body').innerHTML = d.tasks.map(t => `<div class="line">${st('scroll')}<div class="grow">${esc(t.title)}<div class="mu">${fmt(t.progress)} / ${t.need} · награда ${t.reward} ICE</div></div>` +
        (t.claimed ? `<span class="win">${icon('check')}</span>` : `<button class="chip" data-id="${esc(t.id)}" ${t.done ? '' : 'disabled style="opacity:.4"'}>Забрать</button>`) + '</div>').join('');
    } catch (e) { $('task-body').innerHTML = note(esc(clean(e.message))); }
  }
  Pages.tasks = {
    init(el) {
      el.innerHTML = header('Задания') + `<div id="task-body">${note('Загрузка…')}</div>`;
      el.onclick = async e => {
        const b = e.target.closest('button[data-id]'); if (!b || b.disabled) return; b.disabled = true;
        try { const r = await api('/api/daily/claim', { id: b.dataset.id }); apply({ balance: r.new_balance }); toast(`+${r.reward} ICE`, 'ok'); hap('ok'); }
        catch (er) { toast(clean(er.message), 'err'); }
        load();
      };
    },
    show: load
  };
})();
