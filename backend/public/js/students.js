import { S, esc, ico, money, som, fdate, by, nameOf, table, tableEvents, resetPage, editModal, modal, formHTML, readForm, confirmBox, save, archive, toast, exportCSV, studentGroups, groupSubjects, subOf, studentStatus, sum, todayISO, MONTHS } from './core.js';
import { payModal, discountModal, addToGroupModal, removeFromGroup, coinsModal, statusBadge, balHTML, revertPayment } from './actions.js';
import { smsModal } from './lids.js';

export const studentFields = () => [
  { key: 'emisId', label: 'EMIS ID', placeholder: 'EMIS tizimidagi ID' },
  { key: 'fullname', label: 'F.I.O', required: true },
  { key: 'lcupGroup', label: 'LC-UP guruh', placeholder: 'LC-UP dagi guruh nomi' },
  { key: 'pinfl', label: 'JSHSHIR', placeholder: '14 ta raqam' },
  { key: 'passport', label: 'Passport seriya va raqami', placeholder: 'AA1234567' },
  { key: 'birth', label: "Tug'ilgan sana", type: 'date' },
  { key: 'phone', label: 'Telefon', type: 'tel', required: true },
  { key: 'parentPhone', label: 'Ota-ona telefoni', type: 'tel' },
  { key: 'gender', label: 'Jinsi', type: 'select', options: ['Erkak', 'Ayol'] },
  { key: 'tags', label: 'Teglar', type: 'multi', ref: 'tags', filter: t => t.type === 'Talaba' },
  { key: 'address', label: 'Manzili' }, { key: 'father', label: 'Otasi' }, { key: 'mother', label: 'Onasi' },
  { key: 'telegram', label: 'Telegram' }, { key: 'email', label: 'Email', type: 'email' },
  { key: 'note', label: 'Izoh', type: 'textarea' },
];
// JSHSHIR, passport va EMIS ID ni tekshirish va tozalash
export const studentTransform = d => {
  const pinfl = String(d.pinfl || '').replace(/\D/g, '');
  if (pinfl && pinfl.length !== 14) throw new Error("JSHSHIR 14 ta raqamdan iborat bo'lishi kerak");
  const passport = String(d.passport || '').replace(/\s/g, '').toUpperCase();
  if (passport && !/^[A-Z]{2}\d{7}$/.test(passport)) throw new Error('Passport formati: 2 ta harf + 7 ta raqam (masalan AA1234567)');
  const emisId = String(d.emisId || '').trim();
  if (pinfl && S.data.students.some(s => s.pinfl === pinfl && s.id !== d.id)) throw new Error('Bu JSHSHIR bilan talaba allaqachon bor');
  return { ...d, pinfl, passport, emisId };
};

export function students(root) {
  const st = { q: '', phone: '', group: '', course: '', teacher: '', tag: '', status: '', debt: false };
  const draw = () => {
    let rows = S.data.students.map(s => ({ ...s, _g: studentGroups(s.id) }));
    if (st.q) rows = rows.filter(s => s.fullname.toLowerCase().includes(st.q.toLowerCase()));
    if (st.phone) rows = rows.filter(s => (s.phone || '').replace(/\D/g, '').includes(st.phone.replace(/\D/g, '')));
    if (st.group) rows = rows.filter(s => s._g.some(e => String(e.groupId) === st.group));
    if (st.course) rows = rows.filter(s => s._g.some(e => String(e.group.directionId) === st.course));
    if (st.teacher) rows = rows.filter(s => s._g.some(e => String(e.group.teacherId) === st.teacher));
    if (st.tag) rows = rows.filter(s => (s.tags || []).map(String).includes(st.tag));
    if (st.status) rows = rows.filter(s => studentStatus(s.id) === st.status);
    if (st.debt) rows = rows.filter(s => s.balance < 0);
    const cols = [
      { label: 'T/r', render: (r, i) => i },
      { label: 'FISH', sort: r => r.fullname, render: r => `<a href="#/students/${r.id}" style="color:var(--primary)">${esc(r.fullname)}</a>` },
      { label: 'EMIS ID', render: r => esc(r.emisId || '—'), csv: r => r.emisId || '' },
      { label: 'Telefon raqam', render: r => esc(r.phone || '') + (r.parentPhone ? `<br><small class="muted">Ota-ona: ${esc(r.parentPhone)}</small>` : ''), csv: r => r.phone || '' },
      { label: 'JSHSHIR / Passport', render: r => `${esc(r.pinfl || '—')}<br><small class="muted">${esc(r.passport || '')}</small>`, csv: r => `${r.pinfl || ''} ${r.passport || ''}`.trim() },
      { label: 'LC-UP guruh', render: r => esc(r.lcupGroup || '—'), csv: r => r.lcupGroup || '' },
      { label: 'Guruhlar', render: r => r._g.map(e => `<span class="tagc" title="${esc(e.status)}">${esc(e.group.name.split('|')[0].trim())} | ${esc(nameOf('directions', e.group.directionId))}${e.status === 'Sinov' ? ' (sinov)' : ''}</span>`).join('') || '<span class="muted">—</span>' },
      { label: 'Balans', num: true, sort: r => r.balance, render: r => balHTML(r.balance), csv: r => r.balance },
      { label: "O'qituvchilar", render: r => [...new Set(r._g.map(e => e.group.teacherId))].map(t => `<div>${esc(nameOf('teachers', t, 'fullname'))}</div>`).join(''), csv: r => [...new Set(r._g.map(e => nameOf('teachers', e.group.teacherId, 'fullname')))].join(', ') },
      { label: '', render: r => `<button class="btn sm" data-pay="${r.id}" title="To'lov">${ico('money')}</button> <button class="btn sm" data-del="${r.id}" title="Arxivga">${ico('trash')}</button>`, csv: () => '' },
    ];
    const sel = (key, label, opts) => `<select data-f="${key}"><option value="">${label}</option>${opts.map(o => `<option value="${esc(o.value)}" ${String(st[key]) === String(o.value) ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`;
    root.innerHTML = `<div class="page-head"><h2>Talabalar ro'yxati</h2><div class="sp"></div>
      <button class="btn" data-sms>${ico('mail')} SMS (${rows.length})</button><button class="btn" data-exp>${ico('download')} Eksport</button>
      <button class="btn primary" data-add>${ico('plus')} Yangi talaba qo'shish</button></div>
      <div class="card"><div class="filters"><input data-f="q" placeholder="Ism bo'yicha" value="${esc(st.q)}"><input data-f="phone" placeholder="Telefon raqam bo'yicha" value="${esc(st.phone)}">
        ${sel('group', 'Guruh tanlang', S.data.groups.map(g => ({ value: g.id, label: g.name })))}${sel('course', "Yo'nalish bo'yicha", S.data.directions.map(g => ({ value: g.id, label: g.name })))}
        ${sel('teacher', "O'qituvchi bo'yicha", S.data.teachers.map(g => ({ value: g.id, label: g.fullname })))}${sel('tag', "Tag bo'yicha", S.data.tags.filter(t => t.type === 'Talaba').map(g => ({ value: g.id, label: g.name })))}
        ${sel('status', 'Barcha talabalar', ['Aktiv', 'Sinov', 'Muzlatilgan', 'Guruhsiz'].map(x => ({ value: x, label: x })))}
        <label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-debt ${st.debt ? 'checked' : ''}> Qarzdorlar</label><button class="btn" data-clr>Tozalash</button></div>
        <div style="margin-bottom:8px"><span class="badge pri">Jami: ${rows.length}</span></div>
        ${table({ id: 'students', cols, rows, perPage: 25, onRow: true })}</div>`;
    tableEvents(root, draw);
    root.querySelectorAll('[data-f]').forEach(i => { const ev = i.tagName === 'SELECT' ? 'onchange' : 'oninput'; i[ev] = e => { st[i.dataset.f] = e.target.value; resetPage('students'); const p = e.target.selectionStart; draw(); if (i.tagName !== 'SELECT') { const n = root.querySelector(`[data-f="${i.dataset.f}"]`); n.focus(); n.setSelectionRange(p, p); } }; });
    root.querySelector('[data-debt]').onchange = e => { st.debt = e.target.checked; draw(); };
    root.querySelector('[data-clr]').onclick = () => { Object.assign(st, { q: '', phone: '', group: '', course: '', teacher: '', tag: '', status: '', debt: false }); draw(); };
    root.querySelector('[data-exp]').onclick = () => exportCSV('talabalar', cols.filter(c => c.label), rows);
    root.querySelector('[data-sms]').onclick = () => smsModal(rows);
    root.querySelector('[data-add]').onclick = () => editModal({ col: 'students', title: "Yangi talaba qo'shish", fields: studentFields(), transform: studentTransform, size: 'lg', rec: { balance: 0, coins: 0, crystals: 0 }, after: s => { location.hash = '#/students/' + s.id; } });
    root.querySelectorAll('[data-pay]').forEach(b => b.onclick = e => { e.stopPropagation(); payModal({ studentId: Number(b.dataset.pay), after: draw }); });
    root.querySelectorAll('[data-del]').forEach(b => b.onclick = e => { e.stopPropagation(); confirmBox("Talaba arxivga o'tkaziladi", async () => { await archive('students', b.dataset.del); for (const en of S.data.enrollments.filter(x => x.studentId === Number(b.dataset.del))) await archive('enrollments', en.id); draw(); }); });
    root.querySelectorAll('[data-rowid]').forEach(tr => tr.onclick = e => { if (e.target.closest('button,a')) return; location.hash = '#/students/' + tr.dataset.rowid; });
  };
  draw();
}

export function studentDetail(root, { id }) {
  let tab = 'groups';
  const draw = () => {
    const s = by('students', id); if (!s) return (root.innerHTML = '<div class="card empty">Talaba topilmadi</div>');
    const gs = studentGroups(s.id);
    const pays = S.data.payments.filter(p => p.studentId === s.id).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    const tabs = [['groups', 'Guruhlar'], ['pays', "To'lovlar"], ['notes', 'Eslatma'], ['disc', 'Chegirma'], ['exams', 'Imtihonlar'], ['hist', 'Tarix'], ['sms', 'SMS'], ['calls', "Qo'ng'iroqlar"], ['coins', 'Tanga/Kristal hisoboti']];
    let panel = '';
    if (tab === 'groups') panel = gs.length ? `<div class="gcards">${gs.map(e => `<div class="gcard"><h5>${esc(e.group.name)}</h5>
      <div class="r"><span>Sinf rahbari:</span><a href="#/teachers/${e.group.teacherId}">${esc(nameOf('teachers', e.group.teacherId, 'fullname'))}</a></div>
      <div style="margin:6px 0"><b style="font-size:12px">Fanlari:</b>${groupSubjects(e.groupId).map(x => { const sb = x.split ? subOf(e, x.courseId) : ''; const tid = x.split && sb === 'B' ? x.teacherIdB : x.teacherId; return `<div class="r"><span>${esc(nameOf('courses', x.courseId))}${sb ? ` <span class="badge pri">${sb} guruh</span>` : ''}</span><span>${esc(nameOf('teachers', tid, 'fullname'))}</span></div>`; }).join('') || '<div class="muted">Fan biriktirilmagan</div>'}</div>
      <div class="r"><span>Dars kunlari:</span><span>${(e.group.days || []).join(', ')}</span></div><div class="r"><span>Vaqt:</span><span>${e.group.timeFrom} - ${e.group.timeTo}</span></div>
      <div class="r"><span>Yo'nalishi:</span>${statusBadge(nameOf('directions', e.group.directionId))}</div><hr style="border:0;border-top:1px solid var(--line)">
      <div class="r"><span>Holati:</span>${statusBadge(e.status)}</div><div class="r"><span>Guruhga qo'shilgan sana:</span><span>${fdate(e.joinedAt)}</span></div>
      <div class="r"><span>Boshlanish sanasi:</span><span>${fdate(e.startDate)}</span></div><div class="r"><span>Guruh narxi:</span><b>${som(e.group.price)}</b></div>
      <div style="display:flex;gap:6px;margin-top:8px"><a class="btn sm" style="flex:1;justify-content:center" href="#/groups/${e.groupId}">Davomat & Baho</a><button class="btn sm" data-st="${e.id}">Holat</button><button class="btn sm" data-rm="${e.id}">${ico('trash')}</button></div></div>`).join('')}</div>` : '<div class="empty">Talaba hech qaysi guruhda emas</div>';
    if (tab === 'pays') panel = table({ id: 'sp', cols: [{ label: 'Sana', render: p => fdate(p.date) }, { label: 'Guruh', render: p => esc(nameOf('groups', p.groupId)) }, { label: 'Summa', num: true, render: p => `<b>${money(p.amount)}</b>` }, { label: 'Usul', render: p => esc(nameOf('paymentTypes', p.methodId)) }, { label: 'Hodim', render: p => esc(nameOf('workers', p.workerId, 'fullname')) }, { label: 'Izoh', render: p => esc(p.comment || '') }, { label: '', render: p => `<button class="btn sm" data-rp="${p.id}">${ico('trash')}</button>` }], rows: pays });
    if (tab === 'notes') panel = `<div class="fld"><label>Eslatma</label><textarea id="nt" rows="6">${esc(s.noteLong || '')}</textarea></div><button class="btn primary" id="ntb" style="margin-top:8px">Saqlash</button>`;
    if (tab === 'disc') panel = table({ id: 'sd', cols: [{ label: 'Guruh', render: d => esc(nameOf('groups', d.groupId)) }, { label: 'Tur', render: d => esc(nameOf('discountCategories', d.categoryId)) }, { label: 'Miqdor', num: true, render: d => money(d.amount) }, { label: 'Boshlanish', render: d => fdate(d.from) }, { label: 'Tugash', render: d => fdate(d.to) }, { label: 'Izoh', render: d => esc(d.note || '') }], rows: S.data.discounts.filter(d => d.studentId === s.id) });
    if (tab === 'exams') panel = table({ id: 'se', cols: [{ label: 'Imtihon', render: x => esc(nameOf('examTemplates', x.templateId)) }, { label: 'Guruh', render: x => esc(nameOf('groups', x.groupId)) }, { label: 'Ball', render: x => x.score }, { label: 'Sana', render: x => fdate(x.date) }], rows: S.data.exams.filter(x => x.studentId === s.id), empty: 'Imtihonlar topilmadi' });
    if (tab === 'hist') panel = table({ id: 'sh', cols: [{ label: 'Sana', render: a => fdate(a.date) }, { label: 'Guruh', render: a => esc(nameOf('groups', a.groupId)) }, { label: 'Fan', render: a => a.subjectId ? esc(nameOf('courses', a.subjectId)) + (a.sub ? ' (' + a.sub + ')' : '') : '—' }, { label: 'Davomat', render: a => `<span class="badge ${a.status === 'Keldi' ? 'ok' : a.status === 'Kelmadi' ? 'bad' : 'warn'}">${a.status}</span>` }, { label: 'Baho', render: a => ((S.data.grades || []).find(x => x.studentId === a.studentId && x.date === a.date && x.subjectId === a.subjectId) || {}).grade || '—' }], rows: S.data.attendance.filter(a => a.studentId === s.id).sort((a, b) => b.date.localeCompare(a.date)), perPage: 15 });
    if (tab === 'sms') panel = table({ id: 'ss', cols: [{ label: 'Sana', render: x => fdate(x.date) }, { label: 'Matn', render: x => esc(x.text) }, { label: 'Holat', render: x => x.status }], rows: S.data.smsLog.filter(x => x.phone === s.phone), empty: "SMS yuborilmagan" });
    if (tab === 'calls') panel = table({ id: 'sc', cols: [{ label: 'Sana', render: x => fdate(x.date) }, { label: 'Vaqt', render: x => x.time }, { label: 'Hodim', render: x => esc(nameOf('workers', x.workerId, 'fullname')) }], rows: S.data.calls.filter(x => x.phone === s.phone), empty: "Qo'ng'iroqlar yo'q" });
    if (tab === 'coins') panel = `<div style="margin-bottom:10px"><button class="btn primary" id="cb">${ico('plus')} Tanga/Kristal berish</button></div>` + table({ id: 'sco', cols: [{ label: 'Sana', render: x => fdate(x.date) }, { label: 'Sabab', render: x => esc(x.reason || x.note || '') }, { label: 'Tanga', render: x => x.coins }, { label: 'Kristall', render: x => x.crystals }, { label: 'Kim tomonidan', render: x => esc(x.by) }], rows: S.data.coinLogs.filter(x => x.studentId === s.id).reverse(), empty: 'Yozuvlar yo\'q' });
    root.innerHTML = `<div class="split"><div class="stack"><div class="card"><div style="display:flex;gap:12px;align-items:center"><div class="avatar" style="width:46px;height:46px;font-size:16px">${esc(s.fullname.split(' ').map(w => w[0]).slice(0, 2).join(''))}</div><div><h3 style="font-size:16px">${esc(s.fullname)}</h3><small class="muted">ID: ${s.id}</small></div></div>
        <div style="margin:12px 0;display:flex;gap:6px;flex-wrap:wrap"><span class="badge ${s.balance < 0 ? 'bad' : 'ok'}" style="font-size:12.5px">${money(s.balance)} balans (so'm)</span><span class="badge warn" style="font-size:12.5px">${s.coins || 0} ta tanga <a href="#" data-coin>✎</a></span><span class="badge ok" style="font-size:12.5px">${s.crystals || 0} ta kristal</span></div>
        <dl class="kv"><dt>EMIS ID:</dt><dd>${esc(s.emisId || '—')}</dd><dt>LC-UP guruh:</dt><dd>${esc(s.lcupGroup || '—')}</dd><dt>JSHSHIR:</dt><dd>${esc(s.pinfl || '—')}</dd><dt>Passport:</dt><dd>${esc(s.passport || '—')}</dd><dt>Telefon raqam:</dt><dd>${esc(s.phone || '—')}</dd><dt>Ota-ona telefoni:</dt><dd>${esc(s.parentPhone || '—')}</dd><dt>Tug'ilgan sana:</dt><dd>${fdate(s.birth)}</dd><dt>Jinsi:</dt><dd>${esc(s.gender || '—')}</dd><dt>Manzil:</dt><dd>${esc(s.address || '—')}</dd><dt>Otasi:</dt><dd>${esc(s.father || '—')}</dd><dt>Onasi:</dt><dd>${esc(s.mother || '—')}</dd><dt>Telegram:</dt><dd>${esc(s.telegram || '—')}</dd><dt>Talaba qo'shilgan:</dt><dd>${fdate(s.createdAt)}</dd><dt>Teglar:</dt><dd>${(s.tags || []).map(t => `<span class="tagc">${esc(nameOf('tags', t))}</span>`).join('') || '—'}</dd><dt>Izoh:</dt><dd>${esc(s.note || '—')}</dd></dl>
        <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap"><button class="btn sm" data-edit>${ico('edit')} Tahrirlash</button><button class="btn sm" data-sms>${ico('mail')} SMS</button><button class="btn sm primary" data-pay>${ico('money')} To'lov</button><button class="btn sm" data-disc>Chegirma</button><button class="btn sm" data-add>${ico('plus')} Guruhga</button></div></div></div>
      <div class="card"><div class="tabs">${tabs.map(([k, l]) => `<div class="tab ${k === tab ? 'active' : ''}" data-tab="${k}">${l}</div>`).join('')}</div>${panel}</div></div>`;
    tableEvents(root, draw);
    root.querySelectorAll('[data-tab]').forEach(t => t.onclick = () => { tab = t.dataset.tab; draw(); });
    root.querySelector('[data-edit]').onclick = () => editModal({ col: 'students', fields: studentFields(), transform: (d, rec) => studentTransform({ ...d, id: rec.id }), rec: s, size: 'lg', after: draw });
    root.querySelector('[data-sms]').onclick = () => smsModal([s]);
    root.querySelector('[data-pay]').onclick = () => payModal({ studentId: s.id, after: draw });
    root.querySelector('[data-disc]').onclick = () => discountModal({ studentId: s.id, after: draw });
    root.querySelector('[data-add]').onclick = () => addToGroupModal({ studentId: s.id, after: draw });
    root.querySelector('[data-coin]').onclick = e => { e.preventDefault(); coinsModal(s.id, draw); };
    root.querySelector('#cb')?.addEventListener('click', () => coinsModal(s.id, draw));
    root.querySelector('#ntb')?.addEventListener('click', async () => { await save('students', { ...s, noteLong: root.querySelector('#nt').value }); toast('Saqlandi', 'ok'); });
    root.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => removeFromGroup(by('enrollments', b.dataset.rm), draw));
    root.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { const en = by('enrollments', b.dataset.st); modal({ title: 'Holatni o\'zgartirish', size: 'sm', body: formHTML([{ key: 'status', label: 'Holati', type: 'select', options: ['Aktiv', 'Sinov', 'Muzlatilgan'] }], en), onOk: async ov => { await save('enrollments', { ...en, ...readForm(ov, [{ key: 'status', type: 'select' }]) }); draw(); } }); });
    root.querySelectorAll('[data-rp]').forEach(b => b.onclick = () => confirmBox("To'lov bekor qilinadi va balansdan ayriladi", async () => { await revertPayment(by('payments', b.dataset.rp)); draw(); }));
  };
  draw();
}
