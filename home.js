(() => {
  let farming = false, el;
  const left = () => Math.max(0, Math.ceil((farmEnd - Date.now()) / 1000)), pad = n => String(n).padStart(2, '0');
  function timer() {
    if (!el) return; const w = left(), ready = fresh && w === 0;
    $('farm-status').textContent = !fresh ? '…' : ready ? 'Фарм готов' : `${pad(w / 3600 | 0)}:${pad(w % 3600 / 60 | 0)}:${pad(w % 60)}`;
    $('farm-btn').disabled = !ready || farming; $('farm-btn').textContent = fresh && w ? 'Ждём' : 'Фармить';
  }
  async function farm() {
    if (farming || !fresh || left()) return;
    farming = true; timer();
    try {
      const r = await api('/api/farm', {});
      farmEnd = Date.now() + r.farm_cd * 1000;
      apply({ balance: r.new_balance, snow_jewels: (S.snow_jewels || 0) + (r.jewel || 0) });
      toast(`+${fmt(r.gained)} ICE` + (r.jewel > 0 ? ` · +${fmt(r.jewel)} Jewel` : ''), 'ok'); hap('ok');
      (r.found || []).forEach((l, i) => setTimeout(() => toast(clean(l), 'ok'), 2700 * (i + 1)));
    } catch (e) {
      if (e.data && e.data.wait_sec) farmEnd = Date.now() + e.data.wait_sec * 1000;
      else { toast(clean(e.message), 'err'); loadUser(); }
    }
    farming = false; timer();
  }
  function update() {
    $('ava').innerHTML = avaInner(); $('who-name').textContent = nick(); $('who-sub').textContent = RANKS[rankOf(S.rp)].name;
    $('net').hidden = !netText; $('net-text').textContent = netText; $('net-retry').hidden = !netRetry;
    $('r-lvl').textContent = S.level ?? '—'; $('r-rp').textContent = short(S.rp); $('r-jw').textContent = short(S.snow_jewels); $('r-ice').textContent = short(S.balance);
    $('farm-info').textContent = S.farm_lo != null ? `Добыча ${S.farm_lo}–${S.farm_hi} ICE` : '';
    const s = S.pass; $('pass').hidden = !s;
    if (s) {
      $('pass-name').textContent = clean(s.name); $('pass-sub').textContent = `Ранг ${s.rank}/${s.ranks} · сожжено ${fmt(s.burned)} / ${fmt(s.total)} ICE`;
      $('pass-bar').style.width = (s.total ? Math.min(100, s.burned / s.total * 100) : 0) + '%';
      if (s.banner) $('pass').style.backgroundImage = `url("${encodeURI(s.banner)}")`;
    }
    el.querySelectorAll('[data-ext]').forEach(b => b.hidden = ext === false);
    timer();
  }
  Pages.home = {
    init(root) {
      el = root;
      el.innerHTML = `<div class="top"><div class="ava" id="ava" data-go="profile"></div><div class="grow"><div class="name" id="who-name"></div><div class="mu" id="who-sub"></div></div><button class="round" data-go="chat" data-ext aria-label="Чат">${icon('chat')}</button></div>
      <div class="net" id="net"><span class="grow" id="net-text"></span><button class="chip" id="net-retry">Повторить</button></div>
      <div class="four"><div class="stat"><b id="r-lvl"></b><span>уровень</span></div><div class="stat"><b id="r-rp"></b><span>рейтинг</span></div><div class="stat"><b id="r-jw"></b><span>jewels</span></div><div class="stat"><b id="r-ice"></b><span>ICE</span></div></div>
      <div class="banner" id="pass" data-go="pass" hidden><b id="pass-name"></b><div id="pass-sub" style="font-size:12px"></div><div class="bar"><i id="pass-bar"></i></div></div>
      <div class="box"><div class="farm">${st('ice')}<div class="grow"><div class="status" id="farm-status">…</div><div class="mu" id="farm-info"></div></div></div><div class="row"><button class="btn blue" id="farm-btn" disabled>Фармить</button></div></div>
      <div class="tiles"><button data-go="pass" data-ext>${st('map')}Пасс</button><button data-go="burn">${st('flame')}Сжечь ICE</button><button data-go="cases" data-ext>${st('chest')}Кейсы</button>
        <button data-go="tasks" data-ext>${st('scroll')}Задания</button><button data-go="top">${st('trophy')}Топ</button><button data-go="profile">${st('shield')}Клан</button></div>`;
      $('farm-btn').onclick = farm; $('net-retry').onclick = () => { net('Подключаемся…'); loadUser(); };
      setInterval(timer, 1000);
    },
    show: update, update
  };
})();
