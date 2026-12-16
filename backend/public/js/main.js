import { S, api, load, ico, esc, toast, by, modal, save } from './core.js';
import { routes, NAV } from './routes.js';

const root = document.getElementById('root');

function match(path) {
  for (const [pat, fn] of Object.entries(routes)) {
    const names = []; const re = new RegExp('^' + pat.replace(/:([a-z]+)/g, (_, n) => (names.push(n), '([^/]+)')) + '$');
    const m = path.match(re); if (m) return { fn, params: Object.fromEntries(names.map((n, i) => [n, decodeURIComponent(m[i + 1])])) };
  }
  return null;
}

function loginView() {
  // Telefon + parol (Vercel'da parol majburiy; lokal serverda bo'sh qoldirilsa ham kiradi)
  root.innerHTML = `<div class="login"><div class="card"><h2>Tashkent Topexpert Technikum</h2><p>O'quv markaz boshqaruv tizimi</p>
    <div class="fld"><label>Telefon raqam</label><input id="lp" name="phone" autocomplete="username" placeholder="+998 90 123-45-67" value="+998 90 123-45-67" style="width:100%"></div>
    <div class="fld"><label>Parol</label><div style="position:relative"><input id="lw" name="password" type="password" autocomplete="current-password" placeholder="Parol" value="admin123" style="width:100%;padding-right:64px"><button type="button" id="lws" class="btn sm" style="position:absolute;right:4px;top:50%;transform:translateY(-50%)">Ko'rsat</button></div></div>
    <button class="btn primary" id="lb" style="width:100%;justify-content:center;padding:10px">Kirish</button>
    <p class="muted" style="margin-top:12px;font-size:12px;text-align:center">Admin login oldindan yozilgan — «Kirish» ni bosing</p></div></div>`;
  const go = async () => {
    try { S.user = await api('/api/login', 'POST', { phone: root.querySelector('#lp').value, password: root.querySelector('#lw').value }); await load(); location.hash = '#/'; boot(); }
    catch (e) { toast(e.message, 'err'); }
  };
  root.querySelector('#lws').onclick = e => { const i = root.querySelector('#lw'); const h = i.type === 'password'; i.type = h ? 'text' : 'password'; e.target.textContent = h ? 'Yashir' : "Ko'rsat"; i.focus(); };
  root.querySelector('#lb').onclick = go; root.querySelector('#lw').onkeydown = e => e.key === 'Enter' && go();
}

const openSecs = new Set(JSON.parse(localStorage.getItem('openSecs') || '[]'));
// Bir vaqtda faqat bitta bo'lim (va bo'lim ichida bitta guruh) ochiq turadi
function openOnly(el, attr) {
  const k = el.dataset[attr], box = attr === 'sec' ? el.parentElement : el.parentElement;
  box.querySelectorAll(`:scope > [data-${attr}]`).forEach(o => { if (o !== el) { openSecs.delete(o.dataset[attr]); o.classList.remove('open'); } });
  openSecs.add(k); el.classList.add('open'); localStorage.setItem('openSecs', JSON.stringify([...openSecs]));
}
const closeOne = (el, attr) => { openSecs.delete(el.dataset[attr]); el.classList.remove('open'); localStorage.setItem('openSecs', JSON.stringify([...openSecs])); };
const chev = '<svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>';
// ---- Menyu tartibi: sichqoncha bilan sudrab o'zgartiriladi, sozlamalarda (serverda) saqlanadi, «Qulflash» bilan muzlatiladi
const menuSet = () => (S.data.settings || [])[0] || {};
const byOrder = (arr, order, keyOf) => { if (!order || !order.length) return arr; const pos = k => { const i = order.indexOf(k); return i < 0 ? 1e6 : i; }; return arr.map((x, i) => [x, i]).sort((a, b) => pos(keyOf(a[0])) - pos(keyOf(b[0])) || a[1] - b[1]).map(a => a[0]); };
function orderedNav() {
  const o = menuSet().menuOrder || {};
  return byOrder(NAV, o.sections, n => n.key).map(n => n.groups ? { ...n, groups: byOrder(n.groups, (o.groups || {})[n.key], g => g.title || '').map(g => ({ ...g, items: byOrder(g.items, (o.items || {})[`${n.key}:${g.title || ''}`], it => it[1]) })) } : n);
}
function sideHTML(n) {
  if (n.href) return `<a class="side-item side-head" href="#${n.href}" data-top="${n.key}" data-dk="${n.key}">${ico(n.icon)}<span>${n.label}</span></a>`;
  const many = n.groups.length > 1;
  return `<div class="side-sec ${openSecs.has(n.key) ? 'open' : ''}" data-sec="${n.key}" data-dk="${n.key}"><div class="side-head">${ico(n.icon)}<span>${n.label}</span>${chev}</div><div class="side-sub" data-gbox="${n.key}">${n.groups.map(g => { const t = g.title || ''; const links = `<div class="side-items" data-ibox="${esc(n.key + ':' + t)}">${g.items.map(([l, h]) => `<a href="#${h}" data-dk="${h}"><i>—</i>${esc(l)}</a>`).join('')}</div>`; if (!(many && g.title)) return links; const k = `${n.key}:${t}`; return `<div class="side-g ${openSecs.has(k) ? 'open' : ''}" data-g="${esc(k)}" data-dk="${esc(t)}"><div class="side-grp">${g.title}${chev}</div><div class="side-gl">${links}</div></div>`; }).join('')}</div></div>`;
}
// Sudrab tashlash: faqat bir xil ota konteyner ichida (bo'limlar, guruhlar, sahifalar)
function enableMenuDrag(sb) {
  const locked = !!menuSet().menuLocked;
  sb.classList.toggle('editable', !locked);
  if (locked) return;
  let drag = null;
  sb.querySelectorAll('[data-dk]').forEach(el => {
    el.draggable = true;
    el.addEventListener('dragstart', e => { e.stopPropagation(); drag = el; el.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', el.dataset.dk); });
    el.addEventListener('dragend', async e => {
      e.stopPropagation(); el.classList.remove('dragging'); if (!drag) return; drag = null;
      const kids = box => [...box.children].filter(c => c.dataset.dk).map(c => c.dataset.dk);
      const order = { sections: kids(sb.querySelector('.side-list')), groups: {}, items: {} };
      sb.querySelectorAll('[data-gbox]').forEach(b => { const g = kids(b).filter(Boolean); if (g.length) order.groups[b.dataset.gbox] = g; });
      sb.querySelectorAll('[data-ibox]').forEach(b => { order.items[b.dataset.ibox] = kids(b); });
      const set = menuSet(); await save('settings', { ...set, menuOrder: order }); toast('Menyu tartibi saqlandi', 'ok');
    });
  });
  sb.addEventListener('dragover', e => {
    if (!drag) return; const over = e.target.closest('[data-dk]'); if (!over || over === drag) return;
    let t = over; while (t && t.parentElement !== drag.parentElement) t = t.parentElement?.closest('[data-dk]');
    if (!t || t === drag) return; e.preventDefault();
    const r = t.getBoundingClientRect(); const after = e.clientY > r.top + r.height / 2;
    t.parentElement.insertBefore(drag, after ? t.nextSibling : t);
  });
  sb.addEventListener('drop', e => e.preventDefault());
}

function shell() {
  const initials = (S.user.fullname || 'A').split(' ').map(w => w[0]).slice(0, 2).join('');
  const st = (S.data.settings || [])[0] || {};
  root.innerHTML = `<div id="app">
    <aside class="sidebar" id="sb"><div class="logo"><svg width="30" height="30" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#5272be"/><path d="M9 10h14v3h-5.5v10h-3V13H9z" fill="#fff"/></svg><b>${esc(st.center || 'Tashkent Topexpert Technikum')}</b></div>
      <div class="side-list">${orderedNav().map(sideHTML).join('')}</div>
      <div class="side-lock" id="slock">${menuSet().menuLocked ? `🔒 Menyu tartibi qulflangan <button class="btn sm" data-unlock>Ochish</button>` : `↕️ Bo'lim va sahifalarni sichqoncha bilan sudrab joyini o'zgartiring <button class="btn sm primary" data-lock>Qulflash</button>`}</div></aside><div class="sb-back" id="sbb"></div>
    <div class="main">
      <div class="topbar"><button class="icon-btn mnu" id="mnu" title="Menyu">${ico('menu')}</button><div class="search"><input id="gs" placeholder="Qidirish (talaba, guruh, o'qituvchi, lid, telefon)  —  Ctrl+K"><div class="sresults hidden" id="gsr"></div></div>
        <span class="chip">${esc(st.center || 'Tashkent Topexpert Technikum')}</span>
        <a class="icon-btn" href="#/archive/student" title="Arxiv">${ico('archive')}</a>
        <a class="icon-btn" href="#/notifications" title="Xabarlar">${ico('bell')}${(S.data.notifications || []).some(n => !n.read) ? '<i class="dot"></i>' : ''}</a>
        <a class="icon-btn" href="#/tasks" title="Vazifalar">${ico('task')}</a>
        <div class="avatar" id="av">${esc(initials)}</div></div>
      <div class="content" id="view"></div>
      <div class="footer"><span>${ico('user').replace('<svg', '<svg width="14" height="14"')} Texnik yordam</span><b style="color:var(--primary)">Topex CRM</b></div>
    </div></div>`;
  // Akkordeon menyu: bo'lim sarlavhasi bosilsa ichi ochiladi / yopiladi
  const sb = root.querySelector('#sb'), sbb = root.querySelector('#sbb');
  const closeMob = () => { sb.classList.remove('open'); sbb.classList.remove('open'); };
  root.querySelector('#mnu').onclick = () => { sb.classList.toggle('open'); sbb.classList.toggle('open'); };
  sbb.onclick = closeMob;
  root.querySelectorAll('[data-sec]').forEach(el => el.querySelector('.side-head').onclick = () => {
    el.classList.contains('open') ? closeOne(el, 'sec') : openOnly(el, 'sec');
  });
  enableMenuDrag(sb);
  const relock = async v => { await save('settings', { ...menuSet(), menuLocked: v }); toast(v ? 'Menyu tartibi qulflandi' : "Menyu tartibini o'zgartirish yoqildi", 'ok'); shell(); route(); };
  root.querySelector('[data-lock]')?.addEventListener('click', () => relock(true));
  root.querySelector('[data-unlock]')?.addEventListener('click', () => relock(false));
  // ichki guruhlar ham ochilib-yopiladi
  root.querySelectorAll('[data-g]').forEach(el => el.querySelector('.side-grp').onclick = () => {
    el.classList.contains('open') ? closeOne(el, 'g') : openOnly(el, 'g');
  });
  root.querySelectorAll('.sidebar a').forEach(a => a.addEventListener('click', () => setTimeout(closeMob, 50)));
  const av = root.querySelector('#av');
  av.onclick = e => { e.stopPropagation(); const old = root.querySelector('.menu'); if (old) return old.remove(); const m = document.createElement('div'); m.className = 'menu'; m.innerHTML = `<div style="padding:8px 12px;border-bottom:1px solid var(--line);margin-bottom:4px"><b>${esc(S.user.fullname)}</b><br><small class="muted">${esc(S.user.phone || '')}</small></div><a href="#/profile">Profil va hisob</a><a href="#/billing">Tarif va to'lov</a><a href="#/feedback">Takliflar</a><button id="lo">Chiqish</button>`; root.querySelector('.main').appendChild(m); m.querySelectorAll('a').forEach(a => a.onclick = () => m.remove()); m.querySelector('#lo').onclick = async () => { await api('/api/logout', 'POST'); S.user = null; location.hash = '#/login'; }; };
  document.addEventListener('click', () => root.querySelector('.menu')?.remove());
  globalSearch();
}

function globalSearch() {
  const gs = root.querySelector('#gs'), box = root.querySelector('#gsr');
  gs.oninput = () => {
    const q = gs.value.trim().toLowerCase(); if (q.length < 2) return box.classList.add('hidden');
    const out = [];
    const add = (col, label, route, f) => (S.data[col] || []).forEach(r => { if (f(r).toLowerCase().includes(q)) out.push(`<a href="#${route(r)}">${esc(r.fullname || r.name)}<small>${label}${r.phone ? ' · ' + esc(r.phone) : ''}</small></a>`); });
    add('students', 'Talaba', r => '/students/' + r.id, r => (r.fullname || '') + (r.phone || ''));
    add('groups', 'Guruh', r => '/groups/' + r.id, r => r.name || '');
    add('teachers', "O'qituvchi", r => '/teachers/' + r.id, r => (r.fullname || '') + (r.phone || ''));
    add('lids', 'Lid', () => '/lids', r => (r.name || '') + (r.phone || ''));
    add('workers', 'Xodim', () => '/settings/workers', r => (r.fullname || '') + (r.phone || ''));
    box.innerHTML = out.slice(0, 12).join('') || '<a>Hech narsa topilmadi</a>'; box.classList.remove('hidden');
    box.querySelectorAll('a').forEach(a => a.onclick = () => { box.classList.add('hidden'); gs.value = ''; });
  };
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); gs.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.search')) box.classList.add('hidden'); });
}

function markActive() {
  const h = location.hash.slice(1) || '/';
  const links = [...root.querySelectorAll('.side-sub a')];
  // eng uzun mos keladigan havola faol bo'ladi (masalan /groups/42 -> Guruhlar)
  let best = null, bl = -1;
  links.forEach(a => { const p = a.getAttribute('href').slice(1); if ((h === p || h.startsWith(p + '/')) && p.length > bl) { best = a; bl = p.length; } });
  links.forEach(a => a.classList.toggle('active', a === best));
  root.querySelectorAll('[data-top]').forEach(a => a.classList.toggle('active', h === '/' && a.dataset.top === 'dash'));
  root.querySelectorAll('[data-sec]').forEach(sec => {
    const on = !!best && sec.contains(best);
    sec.classList.toggle('has-active', on);
    if (on && !sec.classList.contains('open')) openOnly(sec, 'sec');
  });
  root.querySelectorAll('[data-g]').forEach(g => {
    const on = !!best && g.contains(best); g.classList.toggle('has-active', on);
    if (on && !g.classList.contains('open')) openOnly(g, 'g');
  });
}

let rendering = 0;
async function route() {
  const h = location.hash.slice(1) || '/';
  if (h === '/login') return loginView();
  if (!S.user) { try { S.user = await api('/api/me'); } catch { try { S.user = await api('/api/login', 'POST', {}); } catch { return (location.hash = '#/login'); } } }
  if (!S.data.students) await load();
  if (!root.querySelector('#view')) shell();
  const view = root.querySelector('#view'); const my = ++rendering;
  const m = match(h) || match('/404');
  markActive();
  try { await m.fn(view, m.params); } catch (e) { if (my === rendering) view.innerHTML = `<div class="card"><h3>Xatolik</h3><p class="neg">${esc(e.message)}</p></div>`; console.error(e); }
  window.scrollTo(0, 0);
}
function boot() { route(); }
window.addEventListener('hashchange', () => { if ((location.hash.slice(1) || '/') !== '/login' && !root.querySelector('#view') && S.user) shell(); route(); });
route();
