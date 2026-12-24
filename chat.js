(() => {
  let ts = 0, polling = false, timer = 0, el;
  const bubble = m => `<div class="msg ${m.uid === S.uid ? 'me' : ''}"><small>${esc(m.name)} · LVL ${esc(m.level)}</small>${esc(m.text)}</div>`;
  async function poll() {
    if (ext === false || polling || document.hidden) return; polling = true;
    try {
      const first = !ts, d = await api('/api/chat' + (ts ? '?after=' + ts : ''));
      if (d.messages.length) {
        ts = d.messages[d.messages.length - 1].ts;
        const l = $('chat-list'), near = first || l.scrollHeight - l.scrollTop - l.clientHeight < 80;
        l.insertAdjacentHTML('beforeend', d.messages.map(bubble).join('')); if (near) l.scrollTop = l.scrollHeight;
      }
    } catch (e) {}
    polling = false;
  }
  async function send() {
    const t = $('chat-text').value.trim(); if (!t) return; $('chat-text').value = '';
    try { await api('/api/chat', { text: t }); await poll(); } catch (e) { toast(clean(e.message), 'err'); $('chat-text').value = t; }
  }
  Pages.chat = {
    init(root) {
      el = root; el.classList.add('chat');
      el.innerHTML = header('Общий чат') + `<div class="chat-list" id="chat-list"></div><div class="row"><input class="inp" id="chat-text" maxlength="300" placeholder="Сообщение…"><button class="round" id="chat-send" aria-label="Отправить">${icon('send')}</button></div>`;
      $('chat-send').onclick = send; $('chat-text').onkeydown = e => { if (e.key === 'Enter') send(); };
    },
    show() { poll(); clearInterval(timer); timer = setInterval(poll, 3000); },
    hide() { clearInterval(timer); }
  };
})();
