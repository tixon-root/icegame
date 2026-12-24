/* линейные значки (служебные) */
const L = {
  back:'<path d="M15 5l-7 7 7 7"/>', send:'<path d="M4 12l16-8-6 16-3-6z"/>', check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  lock:'<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 017 0v3"/>',
  chat:'<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>', user:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20c1-4.5 14-4.5 15 0"/>'
};
const icon = n => `<svg class="i" viewBox="0 0 24 24">${L[n]}</svg>`;
/* цветные значки-наклейки */
const P = (d, f) => `<path d="${d}" fill="${f}"/>`, C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, R = (x, y, w, h, r, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const ST = {
  home: P('M7 22L24 8l17 14v18H7z', '#ffd9a0') + P('M4 23L24 6l20 17-4 4-16-13L8 27z', '#ff5d7a') + R(19, 28, 10, 12, 2, '#6fd3ff'),
  bag: P('M17 14v-3a7 7 0 0114 0v3', 'none') + R(9, 13, 30, 29, 9, '#ff9a4d') + R(15, 26, 18, 11, 4, '#ffd27a') + C(24, 31, 2.5, '#fff'),
  swords: P('M7 7h7l22 24-5 5L9 14z', '#bfe9ff') + P('M41 7h-7L12 31l5 5 22-22z', '#e4f6ff') + P('M8 33l7 7M40 33l-7 7', 'none') + C(10, 39, 4, '#ffb02e') + C(38, 39, 4, '#ffb02e'),
  shop: R(10, 20, 28, 21, 3, '#ffe1b8') + P('M6 18l4-10h28l4 10a6 6 0 01-12 1 6 6 0 01-12 0 6 6 0 01-12-1z', '#ff4f8b') + R(20, 28, 9, 13, 2, '#7a5cff'),
  user: C(24, 16, 10, '#ffd2a8') + P('M8 42c1-17 31-17 32 0z', '#7a5cff') + P('M14 15c0-14 21-14 20 0-7-1-9-6-9-6s-4 6-11 6z', '#5a2d82'),
  map: P('M8 12l10-4 12 5 10-4v27l-10 4-12-5-10 4z', '#ffe1b8') + P('M20 18l10 10M30 18L20 28', 'none') + C(14, 32, 2.5, '#ff4f8b'),
  flame: P('M24 5c3 9 15 14 13 26-1 8-7 12-13 12s-13-4-13-12c0-6 3-9 6-13 1 4 3 6 5 6-2-7 0-14 2-19z', '#ff5d4d') + P('M24 24c5 5 8 8 6 13-2 4-10 4-12 0-2-5 3-7 6-13z', '#ffd23f'),
  chest: P('M7 22c0-9 6-13 17-13s17 4 17 13z', '#b57bff') + R(7, 22, 34, 18, 3, '#8a4fd0') + R(20, 19, 8, 11, 2, '#ffd23f'),
  scroll: R(11, 8, 26, 32, 4, '#ffe1b8') + P('M17 17h14M17 24h14M17 31h8', 'none') + C(36, 35, 7, '#ff4f8b'),
  trophy: P('M13 9h22v9c0 8-5 13-11 13s-11-5-11-13z', '#ffd23f') + P('M13 13H7c0 8 4 10 8 10M35 13h6c0 8-4 10-8 10', 'none') + R(20, 31, 8, 6, 1, '#ffb02e') + R(14, 37, 20, 6, 2, '#ff5d7a'),
  gem: P('M13 9h22l9 12-20 22L4 21z', '#6fd3ff') + P('M13 9l5 12 6 22 6-22 5-12M4 21h40', 'none') + P('M18 21l6-12 6 12z', '#d9f6ff'),
  ice: C(24, 24, 19, '#3d9bff') + P('M24 11v26M13 17.500l22 13M35 17.500l-22 13', 'none').replace('fill="none"', 'fill="none" style="stroke:#fff;stroke-width:3.500"'),
  star: P('M24 5l6 12 13 2-9.500 9 2 13L24 35l-11.500 6 2-13L5 19l13-2z', '#ffd23f'),
  shield: P('M24 5l16 6v12c0 11-7 17-16 21-9-4-16-10-16-21V11z', '#54d98c') + P('M24 14l3 7 7 .5-5.500 4.500 2 7-6.500-4-6.500 4 2-7-5.500-4.500 7-.5z', '#fff'),
  cards: R(8, 12, 21, 29, 4, '#6fd3ff') + R(19, 7, 21, 29, 4, '#ff5d9e') + P('M29.500 15l2.500 5 5 1-4 3.500 1 5.500-4.500-3-4.500 3 1-5.500-4-3.500 5-1z', '#fff'),
  pick: P('M11 41l20-24 4 3-20 24z', '#c98a52') + P('M14 9c11-4 22 1 27 14-8-7-17-9-27-6z', '#bfe9ff'),
  tool: R(14, 7, 20, 34, 6, '#54d98c') + R(19, 3, 10, 5, 2, '#d9f6ff') + P('M26 14l-8 12h6l-2 9 8-12h-6z', '#ffd23f'),
  mask: P('M6 12c12 5 24 5 36 0 0 18-7 28-18 28S6 30 6 12z', '#ff8fc0') + P('M13 22c3-3 7-3 9 0M26 22c3-3 7-3 9 0M17 31c4 3 10 3 14 0', 'none'),
  image: R(7, 10, 34, 28, 5, '#d9f6ff') + P('M9 36l10-13 7 8 5-5 8 10z', '#54d98c') + C(31, 18, 4, '#ffd23f')
};
const st = n => `<svg class="s" viewBox="0 0 48 48">${ST[n] || ST.gem}</svg>`;
/* значки рангов: серебро → радуга, чем выше ранг, тем богаче */
const RANKS = [
  { rp: 0, name: 'Бронза', a: '#e8a56b', b: '#a9633a' }, { rp: 50, name: 'Серебро', a: '#d6dcea', b: '#8b93ad' },
  { rp: 150, name: 'Золото', a: '#ffe27a', b: '#ff9d3c' }, { rp: 300, name: 'Алмаз', a: '#5ad1ff', b: '#1c5be8' },
  { rp: 600, name: 'Мастер', a: '#d27bff', b: '#6a2ee0' }, { rp: 1000, name: 'Легенда', a: '#ffb02e', b: '#e6209a' }
];
const rankOf = rp => { let i = 0; RANKS.forEach((r, k) => { if ((rp || 0) >= r.rp) i = k; }); return i; };
function badge(i) {
  const r = RANKS[i], id = 'rk' + i;
  let scallop = ''; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; scallop += `<circle cx="${(32 + 13 * Math.cos(a)).toFixed(1)}" cy="${(29 + 13 * Math.sin(a)).toFixed(1)}" r="4.5"/>`; }
  return `<svg viewBox="0 0 64 64"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${r.a}"/><stop offset="1" stop-color="${r.b}"/></linearGradient></defs>` +
    (i >= 3 ? `<circle cx="32" cy="29" r="29" fill="${r.a}" opacity=".22"/>` : '') +
    `<circle cx="32" cy="29" r="25" fill="url(#${id})"/><circle cx="32" cy="29" r="21" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>` +
    (i >= 2 ? `<path d="M22 40h9v22l-4.5-4-4.500 4z" fill="${r.a}"/><path d="M33 40h9v22l-4.500-4-4.500 4z" fill="${r.a}"/>` : '') +
    `<g fill="#fff">${scallop}<circle cx="32" cy="29" r="13"/></g><circle cx="32" cy="29" r="11.500" fill="url(#${id})"/>` +
    `<path d="M32 21l2.3 5 5.5.6-4 3.8 1.1 5.4-4.9-2.800-4.9 2.800 1.1-5.4-4-3.8 5.500-.6z" fill="#fff"/>` +
    (i >= 4 ? '<path d="M8 8l1.500 4 4 1.500-4 1.500L8 19l-1.500-4-4-1.500 4-1.500zM56 42l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#fff"/>' : '') + '</svg>';
}
