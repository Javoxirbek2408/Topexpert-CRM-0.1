// Yadro: API, store, yordamchilar, modal, forma, jadval
export const S = { data: {}, arch: null, user: null };
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const money = n => (Math.round(Number(n) || 0)).toLocaleString('ru-RU').replace(/ /g, ' ');
export const som = n => money(n) + " so'm";
export const todayISO = () => new Date().toISOString().slice(0, 10);
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
export const fdate = d => d ? String(d).slice(0, 10) : '—';
export const sum = (a, f = x => x) => a.reduce((s, x) => s + (Number(f(x)) || 0), 0);
export const by = (col, id) => (S.data[col] || []).find(x => x.id === Number(id));
export const nameOf = (col, id, k = 'name') => { const r = by(col, id); return r ? (r[k] || r.fullname || r.name) : '—'; };
export const DAYS = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'];
export const DAYS_JS = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
export const MONTHS = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyun', 'Iyul', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];

export async function api(url, method = 'GET', body) {
  const r = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
  if (r.status === 401 && !url.includes('login')) { S.user = null; location.hash = '#/login'; throw new Error('401'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Xatolik');
  return j;
}
export async function load() { S.data = await api('/api/all'); }
export async function loadArchive() { S.arch = await api('/api/all?archived=1'); }
export const save = async (col, obj) => { const r = obj.id ? await api(`/api/${col}/${obj.id}`, 'PUT', obj) : await api(`/api/${col}`, 'POST', obj); await load(); return r; };
export const archive = async (col, id) => { await api(`/api/${col}/${id}`, 'DELETE'); await load(); };

export function toast(msg, type = '') {
  const t = document.createElement('div'); t.className = 'toast ' + type; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), 2800);
}

// ---- Ikonkalar (24x24 stroke)
const IC = {
  book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',
  home: 'M3 11l9-8 9 8M5 10v10h14V10', list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', grad: 'M22 10L12 5 2 10l10 5 10-5zM6 12v5c3 2 9 2 12 0v-5', layers: 'M12 2l10 5-10 5L2 7l10-5zM2 17l10 5 10-5M2 12l10 5 10-5', user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', money: 'M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  chart: 'M18 20V10M12 20V4M6 20v-6', users: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8', archive: 'M21 8v13H3V8M1 3h22v5H1zM10 12h4', cart: 'M6 6h15l-2 9H8L6 6zM6 6L5 2H2M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM18 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  plus: 'M12 5v14M5 12h14', edit: 'M11 4H4v16h16v-7M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z', trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6', bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0', check: 'M20 6L9 17l-5-5', search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3', download: 'M21 15v4H3v-4M7 10l5 5 5-5M12 15V3', mail: 'M4 4h16v16H4zM4 4l8 8 8-8', filter: 'M22 3H2l8 9.5V19l4 2v-8.5L22 3z', flag: 'M4 22V4M4 4h14l-2 4 2 4H4', phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z', task: 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11', logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9', cal: 'M3 4h18v18H3zM16 2v4M8 2v4M3 10h18', menu: 'M3 12h18M3 6h18M3 18h18', refresh: 'M23 4v6h-6M1 20v-6h6M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15', eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', back: 'M19 12H5M12 19l-7-7 7-7', box: 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8', star: 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1z', msg: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z', x: 'M18 6L6 18M6 6l12 12', print: 'M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z',
};
export const ico = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[n] || IC.list}"/></svg>`;

// ---- Modal
let modalSeq = 0;
export function modal({ title, body, size = '', footer = true, okText = 'Saqlash', cancelText = 'Bekor qilish', onOk, onMount, extra = '' }) {
  const id = 'm' + (++modalSeq);
  const ov = document.createElement('div'); ov.className = 'overlay'; ov.id = id;
  ov.innerHTML = `<div class="modal ${size}"><header><h3>${title}</h3><button class="x" data-close>&times;</button></header><div class="body">${body}</div>${footer ? `<footer>${extra}<button class="btn" data-close>${cancelText}</button><button class="btn primary" data-ok>${okText}</button></footer>` : ''}</div>`;
  const close = () => ov.remove();
  ov.addEventListener('mousedown', e => { if (e.target === ov) close(); });
  ov.querySelectorAll('[data-close]').forEach(b => b.onclick = close);
  const okb = ov.querySelector('[data-ok]');
  if (okb) okb.onclick = async () => { okb.disabled = true; try { const r = await onOk?.(ov, close); if (r !== false) close(); } catch (e) { toast(e.message, 'err'); } okb.disabled = false; };
  document.body.appendChild(ov); onMount?.(ov, close);
  ov.querySelector('input:not([type=hidden]),select,textarea')?.focus();
  return { el: ov, close };
}
export const confirmBox = (msg, onYes, okText = 'Ha') => modal({ title: 'Tasdiqlang', size: 'sm', body: `<p style="margin:0">${msg}</p>`, okText, onOk: onYes });

// ---- Forma generatori
// field: {key,label,type:text|number|date|tel|password|select|multi|textarea|checkbox|color|time|email|days, options:[...]|ref:'col', refLabel, full, required, default, placeholder}
export function optionsOf(f) {
  if (f.options) return f.options.map(o => typeof o === 'object' ? o : { value: o, label: o });
  if (f.ref) return (S.data[f.ref] || []).filter(x => !f.filter || f.filter(x)).map(x => ({ value: x.id, label: x[f.refLabel || 'name'] ?? x.fullname ?? x.name }));
  return [];
}
export function fieldHTML(f, v) {
  const id = 'f_' + f.key; const req = f.required ? ' *' : '';
  const lab = `<label for="${id}">${f.label}${req}</label>`;
  const val = v ?? f.default ?? '';
  let inp = '';
  switch (f.type) {
    case 'textarea': inp = `<textarea id="${id}" name="${f.key}" rows="3">${esc(val)}</textarea>`; break;
    case 'select': inp = `<select id="${id}" name="${f.key}"><option value="">${f.placeholder || 'Tanlang...'}</option>${optionsOf(f).map(o => `<option value="${esc(o.value)}" ${String(o.value) === String(val) ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`; break;
    case 'multi': case 'days': {
      const opts = f.type === 'days' ? DAYS.map(d => ({ value: d, label: d })) : optionsOf(f); const cur = (Array.isArray(val) ? val : []).map(String);
      inp = `<div class="chk" data-multi="${f.key}">${opts.map(o => `<label><input type="checkbox" value="${esc(o.value)}" ${cur.includes(String(o.value)) ? 'checked' : ''}>${esc(o.label)}</label>`).join('')}</div>`; break;
    }
    case 'checkbox': return `<div class="fld ${f.full ? 'full' : ''}"><label style="display:flex;gap:8px;align-items:center;margin:0"><input type="checkbox" name="${f.key}" ${val === true || val === 'true' ? 'checked' : ''}> ${f.label}</label></div>`;
    default: inp = `<input id="${id}" name="${f.key}" type="${f.type || 'text'}" value="${esc(val)}" placeholder="${esc(f.placeholder || '')}" ${f.step ? `step="${f.step}"` : ''}>`;
  }
  return `<div class="fld ${f.full || ['textarea', 'multi', 'days'].includes(f.type) ? 'full' : ''}">${lab}${inp}</div>`;
}
export const formHTML = (fields, rec = {}) => `<form class="form-grid" onsubmit="return false">${fields.map(f => fieldHTML(f, rec[f.key])).join('')}</form>`;
export function readForm(root, fields) {
  const out = {};
  for (const f of fields) {
    if (f.type === 'multi' || f.type === 'days') { out[f.key] = [...root.querySelectorAll(`[data-multi="${f.key}"] input:checked`)].map(i => f.ref || (f.options && typeof f.options[0] === 'object') ? Number(i.value) || i.value : i.value); continue; }
    const el = root.querySelector(`[name="${f.key}"]`); if (!el) continue;
    let v = el.type === 'checkbox' ? el.checked : el.value;
    if (el.type === 'number') v = v === '' ? null : Number(v);
    else if (f.type === 'select' && f.ref && v !== '') v = Number(v);
    else if (f.type === 'select' && f.numeric && v !== '') v = Number(v);
    if (f.required && (v === '' || v === null)) throw new Error(`"${f.label}" to'ldirilishi shart`);
    out[f.key] = v;
  }
  return out;
}
// Yaratish/tahrirlash modalini ochadi
export function editModal({ col, title, fields, rec = {}, size, after, transform, extraBody = '' }) {
  return modal({
    title: title || (rec.id ? 'Tahrirlash' : "Yangi qo'shish"), size, body: formHTML(fields, rec) + extraBody,
    onOk: async ov => {
      let d = readForm(ov, fields); if (transform) d = transform(d, rec) || d;
      const saved = await save(col, { ...rec, ...d }); toast('Saqlandi', 'ok'); await after?.(saved); return true;
    },
  });
}

// ---- Jadval (qidiruv, saralash, sahifalash, eksport)
const tblState = {};
export function table({ id, cols, rows, perPage = 20, empty = "Ma'lumot topilmadi", onRow, searchText, foot }) {
  const st = tblState[id] = tblState[id] || { page: 1, sort: null, dir: 1 };
  let list = rows.slice();
  if (st.sort != null) { const c = cols[st.sort]; list.sort((a, b) => { const x = c.sort(a), y = c.sort(b); return (x > y ? 1 : x < y ? -1 : 0) * st.dir; }); }
  const pages = Math.max(1, Math.ceil(list.length / perPage)); if (st.page > pages) st.page = pages;
  const view = list.slice((st.page - 1) * perPage, st.page * perPage);
  const off = (st.page - 1) * perPage;
  const head = cols.map((c, i) => `<th class="${c.sort ? 'sortable' : ''} ${c.num ? 'num' : ''}" ${c.sort ? `data-sort="${i}" data-tbl="${id}"` : ''}>${c.label}${st.sort === i ? (st.dir > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('');
  const body = view.map((r, i) => `<tr class="${onRow ? 'clickable' : ''}" ${onRow ? `data-rowid="${r.id}"` : ''}>${cols.map(c => `<td class="${c.num ? 'num' : ''}">${c.render ? c.render(r, off + i + 1) : esc(r[c.key] ?? '')}</td>`).join('')}</tr>`).join('');
  let pager = '';
  if (pages > 1) { const ps = []; for (let p = 1; p <= pages; p++) if (p === 1 || p === pages || Math.abs(p - st.page) <= 2) ps.push(p); let last = 0; pager = `<div class="pager"><span>Jami: ${list.length}</span>${ps.map(p => { const gap = p - last > 1 ? '<span>…</span>' : ''; last = p; return `${gap}<button class="${p === st.page ? 'active' : ''}" data-page="${p}" data-tbl="${id}">${p}</button>`; }).join('')}</div>`; }
  else pager = `<div class="pager"><span>Jami: ${list.length}</span></div>`;
  return `<div class="tbl-wrap" data-tblroot="${id}"><table class="tbl"><thead><tr>${head}</tr></thead><tbody>${body || `<tr><td colspan="${cols.length}" class="empty">${empty}</td></tr>`}</tbody>${foot ? `<tfoot>${foot}</tfoot>` : ''}</table></div>${pager}`;
}
export function tableEvents(root, rerender) {
  root.querySelectorAll('[data-sort]').forEach(th => th.onclick = () => { const s = tblState[th.dataset.tbl]; const i = Number(th.dataset.sort); if (s.sort === i) s.dir *= -1; else { s.sort = i; s.dir = 1; } rerender(); });
  root.querySelectorAll('[data-page]').forEach(b => b.onclick = () => { tblState[b.dataset.tbl].page = Number(b.dataset.page); rerender(); });
}
export const resetPage = id => { if (tblState[id]) tblState[id].page = 1; };

export function exportCSV(name, cols, rows) {
  const clean = v => String(v ?? '').replace(/<[^>]+>/g, '').replace(/"/g, '""');
  const csv = '﻿' + [cols.map(c => c.label).join(';'), ...rows.map((r, i) => cols.map(c => `"${clean(c.csv ? c.csv(r) : c.render ? c.render(r, i + 1) : r[c.key])}"`).join(';'))].join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = name + '.csv'; a.click();
}

// ---- Hisob-kitob yordamchilari
export const studentGroups = sid => S.data.enrollments.filter(e => e.studentId === sid).map(e => ({ ...e, group: by('groups', e.groupId) })).filter(e => e.group);
export const groupSubjects = gid => (S.data.classSubjects || []).filter(x => x.groupId === gid);
// O'qituvchi dars beradigan guruhlar: sinf rahbari yoki fan o'qituvchisi
// Guruh narxi yo'nalishdan olinadi (eski guruhlarda g.price bo'lsa — zaxira)
export const groupPrice = g => Number(by('directions', g?.directionId)?.price) || Number(g?.price) || 0;
export const teacherGroupIds = tid => { const s = new Set(S.data.groups.filter(g => g.teacherId === tid).map(g => g.id)); (S.data.classSubjects || []).forEach(x => { if (x.teacherId === tid || (x.split && x.teacherIdB === tid)) s.add(x.groupId); }); return s; };
// Guruh to'lovlaridan o'qituvchi ulushi koeffitsienti (fan soatlari nisbati)
export const teacherWeight = (tid, gid) => { const cs = groupSubjects(gid); if (!cs.length) return by('groups', gid)?.teacherId === tid ? 1 : 0; const H = x => Number(x.hours) || 1; const tot = cs.reduce((t, x) => t + H(x), 0); const mine = cs.reduce((t, x) => t + (x.split ? H(x) * ((x.teacherId === tid ? 0.5 : 0) + (x.teacherIdB === tid ? 0.5 : 0)) : (x.teacherId === tid ? H(x) : 0)), 0); return mine / tot; };
// Fan A/B guruhga bo'linadigan bo'lsa — o'quvchi qaysi kichik guruhda ekani
export const subOf = (enr, courseId) => (enr.sub || {})[courseId] || '';
// Daraja bali (0-100) va chegara: ball >= chegara -> A (kuchli), aks holda B (boshlang'ich)
export const scoreOf = (enr, courseId) => { const v = (enr.score || {})[courseId]; return v === undefined || v === null || v === '' ? null : Number(v); };
export const thresholdOf = x => Number(x?.threshold) || 60;
export const levelOf = (score, thr) => score === null ? '' : (score >= thr ? 'A' : 'B');
// A/B fanlarda kichik guruhi yo'q o'quvchilarni BALIGA qarab joylaydi; bali yo'qlar "taqsimlanmagan" qoladi
export async function balanceSubgroups(gid, { force = false } = {}) {
  const subs = groupSubjects(gid).filter(x => x.split); if (!subs.length) return;
  const ens = S.data.enrollments.filter(e => e.groupId === gid);
  const patch = new Map();
  for (const x of subs) {
    for (const e of ens) {
      if (!force && subOf(e, x.courseId)) continue;
      const L = levelOf(scoreOf(e, x.courseId), thresholdOf(x));
      if (L && L !== subOf(e, x.courseId)) patch.set(e.id, { ...(patch.get(e.id) || e.sub || {}), [x.courseId]: L });
    }
  }
  for (const [id, sub] of patch) await api(`/api/enrollments/${id}`, 'PUT', { sub });
  if (patch.size) await load();
  return patch.size;
}
export const groupStudents = gid => S.data.enrollments.filter(e => e.groupId === gid).map(e => ({ ...e, student: by('students', e.studentId) })).filter(e => e.student);
export const inRange = (d, from, to) => d && (!from || String(d).slice(0, 10) >= from) && (!to || String(d).slice(0, 10) <= to);
export function rangeFor(kind) {
  const t = todayISO();
  if (kind === 'today') return [t, t];
  if (kind === 'week') return [addDays(t, -6), t];
  const d = new Date(); return [new Date(d.getFullYear(), d.getMonth(), 2).toISOString().slice(0, 10).replace(/-\d\d$/, '-01'), t];
}
// O'quvchi statuslari (foydalanuvchi talabi, 2026-12-14): nom -> [matn rangi, fon]
export const STU_ST = { "O'qimoqda": ['#15803d', '#dcfce7'], "Akademik ta'til": ['#c2410c', '#ffedd5'], 'Boshqa': ['#475569', '#e2e8f0'], 'Sinov darsida': ['#0369a1', '#e0f2fe'], 'Chetlashgan': ['#b91c1c', '#fee2e2'], 'Akademik qarzdor': ['#7e22ce', '#f3e8ff'] };
// Akademik qarzdorlik — o'qishdagi (fan bo'yicha) qarz; moliyaviy balansga BOG'LIQ EMAS
export const isAcadDebt = s => !!(s && s.acadDebt && (s.acadDebt.courses || []).length);
export const stBadge = s => { const c = STU_ST[s] || STU_ST.Boshqa; return `<span class="badge" style="color:${c[0]};background:${c[1]};white-space:nowrap">● ${esc(s)}</span>`; };
// Guruhdagi holat (enrollment.status) nomlari
export const ENR_LABEL = { Aktiv: "O'qimoqda", Sinov: 'Sinov darsida', Muzlatilgan: "Akademik ta'til" };
// Status avtomatik aniqlanadi:
//  arxivda -> Chetlashgan; akademik ta'til buyrug'i bor -> Akademik ta'til;
//  guruhda aktiv -> O'qimoqda; faqat sinovda -> Sinov darsida; aks holda (yangi qo'shilgan) -> Boshqa
export function studentStatus(sid, rec) {
  const s = rec || by('students', sid);
  if (!s || s._archivedAt || s.archived) return 'Chetlashgan';
  if (s.leave && s.leave.orderNo) return "Akademik ta'til";
  const es = S.data.enrollments.filter(e => e.studentId === sid);
  if (es.some(e => e.status === 'Aktiv')) return "O'qimoqda";
  if (es.some(e => e.status === 'Sinov')) return 'Sinov darsida';
  if (es.some(e => e.status === 'Muzlatilgan')) return "Akademik ta'til";
  return 'Boshqa';
}
export function lessonDates(group, year, month) {
  const out = []; const days = group.days || []; const n = new Date(year, month + 1, 0).getDate();
  for (let d = 1; d <= n; d++) { const dt = new Date(Date.UTC(year, month, d)); if (days.includes(DAYS_JS[dt.getUTCDay()])) out.push(dt.toISOString().slice(0, 10)); }
  return out;
}
export function barChart(items, { max, color = 'var(--primary)', green } = {}) {
  const m = max || Math.max(1, ...items.map(i => i.value));
  return items.map((i, k) => `<div class="bar-row"><span class="muted">${k + 1}</span><span>${esc(i.label)}</span><div class="bar ${green ? 'green' : ''}"><i style="width:${Math.round(i.value / m * 100)}%"></i></div><b>${i.fmt ?? i.value}</b></div>`).join('') || '<div class="empty">Ma\'lumot yo\'q</div>';
}
export function spark(vals, color = '#10b981') {
  if (!vals.length) vals = [0, 0]; const mx = Math.max(1, ...vals), w = 100, h = 30;
  const pts = vals.map((v, i) => `${(i / Math.max(1, vals.length - 1)) * w},${h - 2 - (v / mx) * (h - 6)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><polyline fill="none" stroke="${color}" stroke-width="1.6" points="${pts}"/></svg>`;
}
