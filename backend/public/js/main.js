import { S, api, load, ico, esc, toast, by, modal } from './core.js';
import { routes, NAV } from './routes.js';

const root = document.getElementById('root');
let flyKey = null;

function match(path) {
  for (const [pat, fn] of Object.entries(routes)) {
    const names = []; const re = new RegExp('^' + pat.replace(/:([a-z]+)/g, (_, n) => (names.push(n), '([^/]+)')) + '$');
    const m = path.match(re); if (m) return { fn, params: Object.fromEntries(names.map((n, i) => [n, decodeURIComponent(m[i + 1])])) };
  }
  return null;
}

function loginView() {
  // Telefon + parol (Vercel'da parol majburiy; lokal serverda bo'sh qoldirilsa ham kiradi)
  root.innerHTML = `<div class="login"><div class="card"><h2>Topex School</h2><p>O'quv markaz boshqaruv tizimi</p>
    <div class="fld"><label>Telefon raqam</label><input id="lp" name="phone" autocomplete="username" placeholder="+998 90 123-45-67" value="+998 90 123-45-67" style="width:100%"></div>
    <div class="fld"><label>Parol</label><div style="position:relative"><input id="lw" name="password" type="password" autocomplete="current-password" placeholder="Parol" value="admin123" style="width:100%;padding-right:64px"><button type="button" id="lws" class="btn sm" style="position:absolute;right:4px;top:50%;transform:translateY(-50%)">Ko'rsat</button></div></div>
    <button class="btn primary" id="lb" style="width:100%;justify-content:center;padding:10px">Kirish</button>
    <p class="muted" style="margin-top:12px;font-size:12px;text-align:center">Demo versiya: admin login oldindan yozilgan — «Kirish» ni bosing</p></div></div>`;
  const go = async () => {
    try { S.user = await api('/api/login', 'POST', { phone: root.querySelector('#lp').value, password: root.querySelector('#lw').value }); await load(); location.hash = '#/'; boot(); }
    catch (e) { toast(e.message, 'err'); }
  };
  root.querySelector('#lws').onclick = e => { const i = root.querySelector('#lw'); const h = i.type === 'password'; i.type = h ? 'text' : 'password'; e.target.textContent = h ? 'Yashir' : "Ko'rsat"; i.focus(); };
  root.querySelector('#lb').onclick = go; root.querySelector('#lw').onkeydown = e => e.key === 'Enter' && go();
}

function shell() {
  const initials = (S.user.fullname || 'A').split(' ').map(w => w[0]).slice(0, 2).join('');
  const st = (S.data.settings || [])[0] || {};
  root.innerHTML = `<div id="app">
    <aside class="sidebar"><div class="logo"><svg width="30" height="30" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#5272be"/><path d="M9 10h14v3h-5.5v10h-3V13H9z" fill="#fff"/></svg></div>
      ${NAV.map(n => `<div class="nav-item" data-nav="${n.key}" ${n.href ? `data-href="${n.href}"` : ''}>${ico(n.icon)}<span>${n.label}</span></div>`).join('')}</aside>
    <div class="flyout" id="flyout"></div>
    <div class="main">
      <div class="topbar"><div class="search"><input id="gs" placeholder="Qidirish (talaba, guruh, o'qituvchi, lid, telefon)  —  Ctrl+K"><div class="sresults hidden" id="gsr"></div></div>
        <span class="chip">${esc(st.center || 'Topex School')}</span><button class="chip neutral" style="cursor:pointer" id="ver">Demo versiya</button>
        <a class="icon-btn" href="#/archive/student" title="Arxiv">${ico('archive')}</a>
        <a class="icon-btn" href="#/notifications" title="Xabarlar">${ico('bell')}${(S.data.notifications || []).some(n => !n.read) ? '<i class="dot"></i>' : ''}</a>
        <a class="icon-btn" href="#/tasks" title="Vazifalar">${ico('task')}</a>
        <div class="avatar" id="av">${esc(initials)}</div></div>
      <div class="content" id="view"></div>
      <div class="footer"><span>${ico('user').replace('<svg', '<svg width="14" height="14"')} Texnik yordam</span><b style="color:var(--primary)">Topex CRM</b></div>
    </div></div>`;
  const fly = root.querySelector('#flyout');
  const closeFly = () => { fly.classList.remove('open'); flyKey = null; };
  root.querySelectorAll('[data-nav]').forEach(el => el.onclick = () => {
    const n = NAV.find(x => x.key === el.dataset.nav);
    if (n.href) { closeFly(); location.hash = '#' + n.href; return; }
    if (flyKey === n.key) return closeFly();
    flyKey = n.key;
    fly.innerHTML = n.groups.map(g => `${g.title ? `<div class="grp">${g.title}</div>` : ''}${g.items.map(([l, h]) => `<a href="#${h}">${l}</a>`).join('')}`).join('');
    fly.classList.add('open'); markActive();
    fly.querySelectorAll('a').forEach(a => a.onclick = () => setTimeout(closeFly, 50));
  });
  document.getElementById('view').addEventListener('click', closeFly);
  root.querySelector('#ver').onclick = () => modal({ title: 'Topex School', footer: false, body: '<p>Topex School — o\'quv markaz (maktab rejimi) boshqaruv tizimi. Barcha ma\'lumotlar mahalliy SQLite bazada saqlanadi.</p>' });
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
  root.querySelectorAll('.flyout a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + h));
  root.querySelectorAll('.nav-item').forEach(n => {
    const it = NAV.find(x => x.key === n.dataset.nav);
    const on = it.href ? (it.href === '/' ? h === '/' : h.startsWith(it.href)) : (it.groups || []).some(g => g.items.some(([, p]) => h === p || h.startsWith(p + '/')));
    n.classList.toggle('active', on);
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
