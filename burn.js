(() => {
  const RANK = [[0, 'Лёд'], [100, 'Горящий'], [500, 'Пепел'], [1000, 'Метеор'], [5000, 'Вулкан']];
  function update() {
    $('p-bal').textContent = fmt(S.balance); $('p-burned').textContent = fmt(S.total_burned);
    $('burn-rank').textContent = (RANK.filter(x => (S.total_burned || 0) >= x[0]).pop() || RANK[0])[1];
    $('burn-btn').disabled = !fresh;
  }
  function burn() {
    const a = parseFloat($('burn-amt').value);
    if (!(a >= 1)) return toast('Минимум 1 ICE', 'err');
    if (a > S.balance) return toast('Недостаточно ICE', 'err');
    const run = async () => {
      $('burn-btn').disabled = true;
      try {
        const r = await api('/api/burn', { amount: a });
        $('burn-amt').value = ''; apply({ balance: r.new_balance, total_burned: r.total_burned }); toast(`Сожжено ${fmt(r.burned)} ICE`, 'ok'); hap('ok'); loadMe();
      } catch (e) { toast(clean(e.message), 'err'); loadUser(); }
      update();
    };
    const q = `Сжечь ${fmt(a)} ICE? Это нельзя отменить.`;
    if (tg && tg.showConfirm && tg.isVersionAtLeast && tg.isVersionAtLeast('6.2')) tg.showConfirm(q, ok => { if (ok) run(); });
    else if (confirm(q)) run();
  }
  Pages.burn = {
    init(el) {
      el.innerHTML = header('Сжечь ICE') + `<div class="box center">${st('flame').replace('class="s"', 'class="s" style="width:90px;height:90px"')}</div><div class="box"><div class="kv"><span>Баланс</span><b id="p-bal"></b></div><div class="kv"><span>Ранг</span><b id="burn-rank"></b></div><div class="kv"><span>Сожжено</span><b id="p-burned"></b></div>
        <div class="row"><input class="inp" id="burn-amt" type="number" inputmode="decimal" min="1" placeholder="Сколько?"><button class="chip" id="burn-all">Всё</button></div><div class="row"><button class="btn burn" id="burn-btn">Сжечь</button></div></div>`;
      $('burn-all').onclick = () => { $('burn-amt').value = Math.floor(S.balance || 0); }; $('burn-btn').onclick = burn;
    },
    show: update, update
  };
})();
