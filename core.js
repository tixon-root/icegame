/* Ядро: вход, запросы, меню и загрузка разделов по требованию. */
const VER = '4';
const API_BASE = /onrender\.com$|^localhost$|^127\./.test(location.hostname) ? '' : 'https://icefarm1.onrender.com';
const tg = window.Telegram && Telegram.WebApp;
if (tg) { try { tg.ready(); tg.expand(); tg.setHeaderColor('#121212'); tg.setBackgroundColor('#121212'); } catch (e) {} }
const INIT_DATA = (tg && tg.initData) || new URLSearchParams(location.hash.slice(1)).get('tgWebAppData') || '';
let TGU = {}; try { TGU = JSON.parse(new URLSearchParams(INIT_DATA).get('user') || '{}'); } catch (e) {}
/* бот декодирует заголовок дважды перед проверкой подписи */
const AUTH = encodeURIComponent(encodeURIComponent(INIT_DATA));

const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => { const v = parseFloat(n); return isNaN(v) ? '—' : v.toLocaleString('ru', { maximumFractionDigits: 2 }); };
const short = n => n == null ? '—' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'K' : fmt(n);
const clean = s => String(s || '').replace(/<[^>]+>/g, '').replace(/💠/g, 'Jewel').replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{26AA}\u{26AB}]/gu, '').replace(/\s+/g, ' ').trim();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const dur = s => s >= 86400 ? `${s / 86400 | 0} д ${s % 86400 / 3600 | 0} ч` : s >= 3600 ? `${s / 3600 | 0} ч ${s % 3600 / 60 | 0} м` : `${s / 60 | 0} м ${s % 60} с`;
const note = t => `<div class="box mu center">${t}</div>`;
const header = title => `<div class="back"><button class="icbtn" data-go="home" aria-label="Назад">${icon('back')}</button><h2>${title}</h2></div>`;
const abs = u => !u ? '' : u.startsWith('/') ? API_BASE + u : u;
const mediaTag = m => !m ? '' : m.video ? `<video src="${esc(abs(m.url))}" autoplay muted loop playsinline></video>` : `<img src="${esc(abs(m.url))}" alt="" loading="lazy">`;
const TIER = { F: 't0', D: 't1', C: 't1', B: 't2', A: 't3', S: 't3' };
const cardImg = c => `<img src="${API_BASE}/api/card_img/${encodeURIComponent(c.kind)}/${encodeURIComponent(c.key)}/${+c.level}" alt="">`;
const card = (c, attrs = '', cls = '', extra = '') => `<div class="pc ${TIER[c.tier] || 't0'} ${cls}" ${attrs}>${cardImg(c)}<span class="cap"><span class="nm">${esc(c.name)}</span><small>атака ${c.atk}</small>${extra}</span></div>`;
/* если картинки карты нет — значок того же размера */
document.addEventListener('error', e => { const i = e.target; if (i.tagName === 'IMG' && i.closest('.pc,.slot,.pic')) i.outerHTML = `<div class="${i.closest('.pc') ? 'noimg' : ''}">${st('cards')}</div>`; }, true);

function hap(k) { const h = tg && tg.HapticFeedback; if (!h) return; try { k === 'ok' ? h.notificationOccurred('success') : k === 'err' ? h.notificationOccurred('error') : h.impactOccurred('light'); } catch (e) {} }
let toastT;
function toast(msg, type = '') { const el = $('toast'); el.textContent = msg; el.className = 'toast show ' + type; clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2500); }

async function api(path, body, timeout = 20000) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), timeout);
  try {
    const headers = { 'X-Init-Data': AUTH };
    if (body) headers['Content-Type'] = 'application/json';
    const r = await fetch(API_BASE + path, { method: body ? 'POST' : 'GET', headers, body: body && JSON.stringify(body), signal: ctl.signal });
    const d = await r.json().catch(() => null);
    if (!r.ok || !d) throw Object.assign(new Error((d && d.error) || 'HTTP ' + r.status), { status: r.status, data: d || {} });
    return d;
  } catch (e) { if (!e.status) e.message = 'Нет связи с сервером'; throw e; }
  finally { clearTimeout(t); }
}

/* ── игрок ── */
const CACHE = 'ice_user_' + (TGU.id || 0);
let S = {}, fresh = false, loading = null, rev = 0, ext = null, farmEnd = 0;
try { S = JSON.parse(localStorage.getItem(CACHE)) || {}; } catch (e) {}
const nick = () => S.nick || S.first_name || TGU.first_name || S.username || TGU.username || 'Игрок';
const letter = () => esc(([...nick()][0] || '?').toUpperCase());
const avaInner = () => TGU.photo_url ? `<img src="${esc(TGU.photo_url)}" alt="">` : letter();
function apply(patch) { rev++; Object.assign(S, patch); try { localStorage.setItem(CACHE, JSON.stringify(S)); } catch (e) {} const p = Pages[current]; if (p && p.update) p.update(); }
let netText = '', netRetry = false;
function net(text, retry) { netText = text || ''; netRetry = !!retry; const p = Pages[current]; if (p && p.update) p.update(); }
function loadUser() { return loading || (loading = doLoad().finally(() => { loading = null; })); }
async function doLoad() {
  if (!INIT_DATA) return net('Открой игру через бота: команда /app или кнопка App.');
  const start = Date.now(), slow = setTimeout(() => net(fresh ? '' : 'Сервер просыпается, это может занять до минуты…'), 3000);
  try {
    for (;;) {
      const r0 = rev;
      try {
        const d = await api('/api/user');
        if (r0 !== rev) return;
        fresh = true; farmEnd = Date.now() + (d.farm_wait_sec || 0) * 1000; apply(d); net(''); loadMe();
        return;
      } catch (e) {
        if (e.status === 404 && e.data.error === 'User not found') return net('Сначала нажми /start в боте, потом открой игру снова.', true);
        if (e.status === 401 || e.status === 403) return net(e.data.error && /заблок/i.test(e.data.error) ? e.data.error : 'Telegram не подтвердил вход. Закрой игру и открой снова.', true);
        const why = `${(API_BASE || location.origin).replace(/^https?:\/\//, '')}: ${e.status ? e.message : 'нет ответа'}`;
        if (Date.now() - start > 90000) return net('Сервер не отвечает. ' + why, true);
        if (Date.now() - start > 15000) { clearTimeout(slow); net('Нет связи, пробуем ещё. ' + why); }
        await sleep(2000);
      }
    }
  } finally { clearTimeout(slow); }
}
/* подключён ли webapi.py на сервере */
async function loadMe() {
  try { const d = await api('/api/me'); const was = ext; ext = true; apply(d); if (was !== true && current !== 'home') go(current, true); }
  catch (e) { if (e.status === 405 || (e.status === 404 && e.data.error !== 'User not found')) { ext = false; apply({ nick: '', pass: null }); } }
}
let botName = '';
async function openBot(start) {
  try {
    if (!botName) botName = (await api('/api/profile')).bot;
    const url = `https://t.me/${botName}?start=${start}`;
    if (tg && INIT_DATA) { tg.openTelegramLink(url); tg.close(); } else location.href = url;
  } catch (e) { toast(clean(e.message), 'err'); }
}

/* ── разделы: каждый в своём файле, грузится при первом открытии ── */
const Pages = {}, loaded = {};
const FILES = { home: 'home', pass: 'pass', inv: 'inventory', arena: 'arena', shop: 'shop', cases: 'shop', profile: 'profile', burn: 'burn', tasks: 'tasks', top: 'top', chat: 'chat' };
const NAV = [['home', 'Дом', 'home'], ['inv', 'Инвентарь', 'bag'], ['arena', 'Арена', 'swords'], ['shop', 'Магазин', 'shop'], ['profile', 'Профиль', 'user']];
let current = 'home';
function script(name) {
  return loaded[name] || (loaded[name] = new Promise((ok, fail) => {
    const s = document.createElement('script'); s.src = `${name}.js?v=${VER}`;
    s.onload = ok; s.onerror = () => { delete loaded[name]; s.remove(); fail(new Error('Не удалось загрузить ' + name + '.js')); };
    document.body.appendChild(s);
  }));
}
function screen(id) {
  let el = $('screen-' + id);
  if (!el) { el = document.createElement('div'); el.id = 'screen-' + id; el.className = 'screen'; $('app').appendChild(el); }
  return el;
}
async function go(id, quiet) {
  if (current !== id && Pages[current] && Pages[current].hide) Pages[current].hide();
  current = id;
  const tab = NAV.some(n => n[0] === id) ? id : 'home';
  document.querySelectorAll('.nav button').forEach(b => b.classList.toggle('on', b.dataset.nav === tab));
  const el = screen(id);
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s === el));
  if (!quiet) hap();
  try {
    await script(FILES[id]);
    const p = Pages[id];
    if (!el.dataset.ready) { el.dataset.ready = 1; p.init(el); }
    if (current === id && p.show) p.show(el);
  } catch (e) { toast(e.message, 'err'); }
}
$('nav').innerHTML = NAV.map(n => `<button data-nav="${n[0]}">${st(n[2])}<span>${n[1]}</span></button>`).join('');
document.addEventListener('click', e => {
  const n = e.target.closest('.nav button'), g = e.target.closest('[data-go]');
  if (n) go(n.dataset.nav); else if (g) go(g.dataset.go);
});
function setVh() { document.documentElement.style.setProperty('--vh', ((tg && tg.viewportStableHeight) || innerHeight) + 'px'); }
addEventListener('resize', setVh); if (tg) tg.onEvent('viewportChanged', setVh); setVh();
document.addEventListener('visibilitychange', () => { if (!document.hidden) loadUser(); });
go('home', true).then(loadUser);
