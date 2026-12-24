(() => {
  let data = null;
  function draw() {
    const d = data, c = d.clan, r = rankOf(d.rp);
    $('profile-body').innerHTML = `<div class="prof"><div class="cover">${mediaTag(d.background)}<button class="chip" data-go="inv">Сменить фон</button></div><div class="pbody">
        <div class="phead"><div class="ava big">${avaInner()}</div><div class="trio"><div>${badge(r)}${RANKS[r].name}</div>
          <div>${d.vip ? st('star').replace('class="s"', 'class="s" style="width:28px;height:28px"') + 'VIP' : '<b>—</b>статус'}</div><div><b>${esc(d.level)}</b>LVL</div></div></div>
        <div class="pname">${esc(d.emoji)} ${esc(d.nick)}</div>${d.title ? `<div>${esc(d.title)}</div>` : ''}<div class="mu">${fmt(d.rp)} RP · побед ${fmt(d.wins)} · ID ${esc(S.uid || TGU.id || '')}</div></div></div>
      <h2>Клан</h2>` + (c ? `<div class="clan"><div class="cover">${mediaTag(c.banner)}</div><div class="in"><div class="head2"><span style="font-size:19px">${esc(c.name)}</span><span class="pill">LVL ${c.level}</span></div>
          ${c.title ? `<div>${esc(c.title)}</div>` : ''}<div class="mu">${esc(c.desc)}</div>
          <div class="four" style="grid-template-columns:repeat(3,1fr)"><div class="stat" style="background:var(--s2)"><b>${c.members.length}/${c.max}</b><span>участники</span></div><div class="stat" style="background:var(--s2)"><b>${short(c.ice)}</b><span>ICE в казне</span></div><div class="stat" style="background:var(--s2)"><b>${short(c.jewel)}</b><span>Jewel</span></div></div>
          <div style="margin-top:8px">${c.members.map(m => `<div class="kv"><span>${esc(m.name)}${m.role ? ` <span class="mu">${m.role}</span>` : ''}</span><span class="mu">LVL ${esc(m.level)}</span></div>`).join('')}</div>
          <div class="row"><button class="btn ghost" data-bot="clan">Управление в боте</button></div></div></div>`
        : '<div class="box"><div class="mu">Вы пока не в клане.</div><div class="row"><button class="btn" data-bot="clan">Найти или создать клан</button></div></div>') +
      `<h2>Друзья · ${d.count}</h2><div class="box"><div class="mu">За каждого друга ${fmt(d.bonus)} ICE</div><div class="row"><button class="btn" data-share>Пригласить друга</button><button class="chip" data-copy>Копировать</button></div>
        ${d.friends.map(f => `<div class="kv"><span>${esc(f.name)}</span><span class="mu">LVL ${esc(f.level)}</span></div>`).join('')}</div>`;
  }
  async function load() {
    if (ext === false) { $('profile-body').innerHTML = note('Профиль доступен в боте.'); return; }
    if (data) draw(); else $('profile-body').innerHTML = note('Загрузка…');
    try { data = await api('/api/profile'); botName = data.bot; draw(); }
    catch (e) { if (!data) $('profile-body').innerHTML = note(esc(clean(e.message))); }
  }
  Pages.profile = {
    init(el) {
      el.innerHTML = '<div id="profile-body"></div>';
      el.onclick = async e => {
        const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
        if (d.bot) openBot(d.bot);
        else if ('share' in d) { const u = `https://t.me/share/url?url=${encodeURIComponent(data.link)}`; if (tg && INIT_DATA) tg.openTelegramLink(u); else window.open(u); }
        else if ('copy' in d) { try { await navigator.clipboard.writeText(data.link); toast('Ссылка скопирована', 'ok'); } catch (er) { toast(data.link); } }
      };
    },
    show: load
  };
})();
