import { groupPrice, S, esc, ico, money, som, fdate, by, nameOf, table, tableEvents, resetPage, editModal, modal, formHTML, readForm, confirmBox, save, archive, toast, exportCSV, sum, todayISO, addDays, inRange, optionsOf, barChart, MONTHS } from './core.js';
import { payModal, revertPayment, balHTML } from './actions.js';
import { crudPage } from './crud.js';
import { smsModal } from './lids.js';
import { salaryModal, teacherShare } from './teachers.js';

const isIn = t => /qo'y|kirim|in/i.test(t.type || '');
export function kassaBalances() {
  const D = S.data; const res = {};
  D.paymentTypes.forEach(m => res[m.id] = { m, in: 0, out: 0 });
  const add = (id, k, v) => { const r = res[id] || res[D.paymentTypes[0]?.id]; if (r) r[k] += Number(v) || 0; };
  D.payments.forEach(p => add(p.methodId, 'in', p.amount)); D.incomes.forEach(p => add(p.methodId, 'in', p.amount));
  D.expenses.forEach(p => add(p.methodId, 'out', p.amount)); D.salaries.forEach(p => add(p.methodId, 'out', p.amount));
  D.transfers.forEach(t => add(t.methodId, isIn(t) ? 'in' : 'out', t.amount));
  return Object.values(res);
}

export function kassa(root) {
  const draw = () => {
    const bal = kassaBalances(); const total = sum(bal, b => b.in - b.out);
    const rows = S.data.transfers.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    root.innerHTML = `<div class="page-head"><h2>Kassa</h2><div class="sp"></div><a class="btn" href="#/finance/payments">TO'LOVLAR</a><a class="btn" href="#/finance/expenses">XARAJATLAR</a><button class="btn" data-move>${ico('refresh')} Hisobga o'tkazish</button><button class="btn primary" data-cash>${ico('plus')} Pul olish yoki qo'yish</button></div>
      <div class="kpi-grid" style="margin-bottom:16px"><div class="card kpi" style="border-left:4px solid var(--primary)"><div class="top">Jami kassa</div><div class="val ${total < 0 ? 'neg' : ''}">${money(total)}</div></div>
      ${bal.map(b => `<div class="card kpi"><div class="top">${esc(b.m.name)}</div><div class="val sm" style="font-size:19px">${money(b.in - b.out)}</div><small class="muted">Kirim ${money(b.in)} · Chiqim ${money(b.out)}</small></div>`).join('')}</div>
      <div class="card"><h3 style="margin-bottom:10px;font-size:15px">O'tkazmalar ro'yhati</h3>${table({ id: 'kassa', cols: [{ label: 'T/r', render: (r, i) => i }, { label: 'Sana', sort: r => r.date, render: r => fdate(r.date) }, { label: 'Narx', num: true, sort: r => r.amount, render: r => `<b class="${isIn(r) ? 'pos' : 'neg'}">${isIn(r) ? '+' : '−'}${money(r.amount)}</b>`, csv: r => r.amount }, { label: 'Hodim', render: r => esc(nameOf('workers', r.workerId, 'fullname')) }, { label: 'Turi', render: r => `<span class="badge ${isIn(r) ? 'ok' : 'bad'}">${esc(r.type || '')}</span>`, csv: r => r.type }, { label: 'Usul', render: r => esc(nameOf('paymentTypes', r.methodId) === '—' ? S.data.paymentTypes[0]?.name : nameOf('paymentTypes', r.methodId)) }, { label: 'Sabab', render: r => esc(r.reason || '') }, { label: '', render: r => `<button class="btn sm" data-del="${r.id}">${ico('trash')}</button>`, csv: () => '' }], rows })}</div>`;
    tableEvents(root, draw);
    root.querySelectorAll('[data-del]').forEach(b => b.onclick = () => confirmBox("O'tkazma arxivga o'tkaziladi", async () => { await archive('transfers', b.dataset.del); draw(); }));
    root.querySelector('[data-cash]').onclick = () => {
      const f = [{ key: 'type', label: 'Amal', type: 'select', options: ["Kassaga qo'yildi", 'Kassadan olindi'], required: true }, { key: 'methodId', label: 'Kassa', type: 'select', ref: 'paymentTypes', required: true }, { key: 'amount', label: 'Narx', type: 'number', required: true }, { key: 'reason', label: 'Sabab', type: 'textarea' }];
      modal({ title: "Pul olish yoki qo'yish", body: formHTML(f, { methodId: S.data.paymentTypes[0]?.id }), onOk: async ov => { const d = readForm(ov, f); await save('transfers', { ...d, date: todayISO(), workerId: S.user.id }); draw(); } });
    };
    root.querySelector('[data-move]').onclick = () => {
      const f = [{ key: 'from', label: 'Qaysidan', type: 'select', ref: 'paymentTypes', required: true }, { key: 'to', label: 'Qayerga', type: 'select', ref: 'paymentTypes', required: true }, { key: 'amount', label: 'Narx', type: 'number', required: true }, { key: 'reason', label: 'Sabab', type: 'textarea' }];
      modal({ title: "Kassadagi pulni hisobga o'tkazish", body: formHTML(f), onOk: async ov => { const d = readForm(ov, f); if (d.from === d.to) throw new Error('Kassalar har xil bo\'lishi kerak'); const base = { amount: d.amount, reason: d.reason || "Hisobga o'tkazish", date: todayISO(), workerId: S.user.id }; await save('transfers', { ...base, type: 'Kassadan olindi', methodId: d.from }); await save('transfers', { ...base, type: "Kassaga qo'yildi", methodId: d.to }); draw(); } });
    };
  };
  draw();
}

export function payments(root) {
  const st = { from: addDays(todayISO(), -30), to: todayISO(), q: '', method: '', teacher: '', group: '' };
  const draw = () => {
    let rows = S.data.payments.filter(p => inRange(p.date, st.from, st.to));
    if (st.q) rows = rows.filter(p => nameOf('students', p.studentId, 'fullname').toLowerCase().includes(st.q.toLowerCase()));
    if (st.method) rows = rows.filter(p => String(p.methodId) === st.method);
    if (st.group) rows = rows.filter(p => String(p.groupId) === st.group);
    if (st.teacher) rows = rows.filter(p => String(by('groups', p.groupId)?.teacherId) === st.teacher);
    rows.sort((a, b) => String(b.date).localeCompare(String(a.date)) || b.id - a.id);
    const cols = [
      { label: 'T/r', render: (r, i) => i }, { label: 'Sana', sort: r => r.date, render: r => fdate(r.date) },
      { label: 'FISH', sort: r => nameOf('students', r.studentId, 'fullname'), render: r => `<a href="#/students/${r.studentId}">${esc(nameOf('students', r.studentId, 'fullname'))}</a>`, csv: r => nameOf('students', r.studentId, 'fullname') },
      { label: 'Narx', num: true, sort: r => r.amount, render: r => `<b>${money(r.amount)}</b>`, csv: r => r.amount },
      { label: "To'lov usuli", render: r => esc(nameOf('paymentTypes', r.methodId)) }, { label: "To'lov holati", render: r => `<span class="badge ok">${esc(r.status || "To'langan")}</span>`, csv: r => r.status },
      { label: "O'qituvchilar", render: r => esc(nameOf('teachers', by('groups', r.groupId)?.teacherId, 'fullname')) }, { label: 'Guruh', render: r => esc(nameOf('groups', r.groupId)) },
      { label: 'Hodim', render: r => esc(nameOf('workers', r.workerId, 'fullname')) }, { label: 'Izoh', render: r => esc(r.comment || '') }, { label: 'Yaratilgan vaqt', render: r => String(r._createdAt || '').slice(0, 16) },
      { label: '', render: r => `<button class="btn sm" data-chek="${r.id}" title="Chek">${ico('print')}</button> <button class="btn sm" data-del="${r.id}">${ico('trash')}</button>`, csv: () => '' },
    ];
    const sel = (k, l, opts) => `<select data-f="${k}"><option value="">${l}</option>${opts.map(o => `<option value="${esc(o.value)}" ${String(st[k]) === String(o.value) ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`;
    root.innerHTML = `<div class="page-head"><h2>To'lovlar ro'yhati</h2><div class="sp"></div><button class="btn" data-exp>${ico('download')} Eksport</button><button class="btn primary" data-add>${ico('plus')} To'lov qilish</button></div>
      <div class="card"><div class="filters"><input type="date" data-f="from" value="${st.from}"><input type="date" data-f="to" value="${st.to}"><input data-f="q" placeholder="Talaba ismi" value="${esc(st.q)}">${sel('method', "To'lov usuli", S.data.paymentTypes.map(m => ({ value: m.id, label: m.name })))}${sel('teacher', "O'qituvchi", S.data.teachers.map(m => ({ value: m.id, label: m.fullname })))}${sel('group', 'Guruh', S.data.groups.map(m => ({ value: m.id, label: m.name })))}</div>
      <div style="margin:4px 0 10px"><span class="badge pri" style="font-size:13px">Jami: ${som(sum(rows, r => r.amount))}</span> <span class="badge">${rows.length} ta to'lov</span></div>${table({ id: 'pays', cols, rows, perPage: 25 })}</div>`;
    tableEvents(root, draw);
    root.querySelectorAll('[data-f]').forEach(i => { i[i.tagName === 'SELECT' || i.type === 'date' ? 'onchange' : 'oninput'] = e => { st[i.dataset.f] = e.target.value; resetPage('pays'); const p = e.target.selectionStart; draw(); if (i.type === 'text') { const n = root.querySelector(`[data-f="${i.dataset.f}"]`); n.focus(); n.setSelectionRange(p, p); } }; });
    root.querySelectorAll('[data-chek]').forEach(b => b.onclick = () => { const p = by('payments', b.dataset.chek); const set = S.data.settings[0] || {}; const w = window.open('', '_blank', 'width=360,height=520'); w.document.write(`<pre style="font:13px monospace;padding:12px">${esc(set.printHeader || set.center || '')}\n----------------------\nChek #${p.id}\nSana: ${fdate(p.date)}\nTalaba: ${esc(nameOf('students', p.studentId, 'fullname'))}\nGuruh: ${esc(nameOf('groups', p.groupId))}\nSumma: ${money(p.amount)} so'm\nUsul: ${esc(nameOf('paymentTypes', p.methodId))}\n----------------------\n${esc(set.printFooter || '')}</pre>`); w.document.close(); w.print(); });
    root.querySelector('[data-exp]').onclick = () => exportCSV('tolovlar', cols.filter(c => c.label), rows);
    root.querySelector('[data-add]').onclick = () => payModal({ after: draw });
    root.querySelectorAll('[data-del]').forEach(b => b.onclick = () => confirmBox("To'lov bekor qilinadi va talaba balansidan ayriladi", async () => { await revertPayment(by('payments', b.dataset.del)); draw(); }));
  };
  draw();
}

export const incomes = crudPage({
  id: 'incomes', col: 'incomes', title: "Qo'shimcha daromadlar", addLabel: "Yangi daromad qo'shish", search: r => (r.product || '') + (r.buyer || ''),
  tabs: [
    { key: 'inc', label: 'Daromadlar', col: 'incomes', title: "Qo'shimcha daromadlar", addLabel: "Yangi daromad qo'shish",
      fields: [{ key: 'product', label: 'Mahsulot / xizmat', required: true }, { key: 'amount', label: 'Narx', type: 'number', required: true }, { key: 'methodId', label: "To'lov usuli", type: 'select', ref: 'paymentTypes' }, { key: 'date', label: 'Sana', type: 'date', default: todayISO() }, { key: 'buyer', label: 'Xaridor FISH' }, { key: 'note', label: 'Izoh', type: 'textarea' }],
      cols: [{ label: 'T/r', render: (r, i) => i }, { label: 'Mahsulot', key: 'product', sort: r => r.product }, { label: 'Narx', num: true, sort: r => r.amount, render: r => money(r.amount) }, { label: 'Sana', sort: r => r.date, render: r => fdate(r.date) }, { label: "To'lov usuli", render: r => esc(nameOf('paymentTypes', r.methodId)) }, { label: 'Xaridor', key: 'buyer' }, { label: 'Izoh', key: 'note' }] },
    { key: 'prod', label: 'Mahsulotlar', col: 'products', title: 'Mahsulotlar', addLabel: "Yangi mahsulot qo'shish",
      fields: [{ key: 'name', label: 'Nomi', required: true }, { key: 'price', label: 'Narx', type: 'number', required: true }, { key: 'coins', label: 'Tanga narxi', type: 'number' }],
      cols: [{ label: 'T/r', render: (r, i) => i }, { label: 'Nomi', key: 'name' }, { label: 'Narx', num: true, render: r => money(r.price) }, { label: 'Tanga', key: 'coins' }] },
  ],
  defaults: { date: todayISO() },
});

export const expenses = crudPage({
  id: 'expenses', title: 'Xarajatlar', search: r => (r.reason || ''),
  tabs: [
    { key: 'exp', label: 'Xarajatlar ro\'yhati', col: 'expenses', addLabel: "Yangi xarajat qo'shish",
      fields: [{ key: 'reason', label: 'Sabab', required: true }, { key: 'categoryId', label: "Bo'lim", type: 'select', ref: 'expenseCategories', required: true }, { key: 'amount', label: 'Narx', type: 'number', required: true }, { key: 'methodId', label: "To'lov usuli", type: 'select', ref: 'paymentTypes', required: true }, { key: 'source', label: 'Qayerdan olinganligi', type: 'select', options: ['kassa', 'hisob'] }, { key: 'date', label: 'Sana', type: 'date', default: todayISO() }, { key: 'workerId', label: 'Xodim', type: 'select', ref: 'workers', refLabel: 'fullname' }],
      cols: [{ label: 'T/r', render: (r, i) => i }, { label: 'Sabab', key: 'reason', sort: r => r.reason }, { label: 'Xarajat turlari', render: r => esc(nameOf('expenseCategories', r.categoryId)) }, { label: 'Sana', sort: r => r.date, render: r => fdate(r.date) }, { label: 'Narx', num: true, sort: r => r.amount, render: r => `<b class="neg">${money(r.amount)}</b>` }, { label: 'Hodim', render: r => esc(nameOf('workers', r.workerId, 'fullname')) }, { label: "To'lov usuli", render: r => esc(nameOf('paymentTypes', r.methodId)) }, { label: 'Qayerdan', key: 'source' }] },
    { key: 'cat', label: 'Xarajat turlari', col: 'expenseCategories', addLabel: "Tur qo'shish", fields: [{ key: 'name', label: 'Nomi', required: true }], cols: [{ label: 'T/r', render: (r, i) => i }, { label: 'Nomi', key: 'name' }] },
  ],
  defaults: { date: todayISO(), source: 'kassa' },
});

export function salaries(root) {
  let tab = 'sal';
  const draw = () => {
    const owner = s => s.ownerType === 'worker' ? nameOf('workers', s.ownerId, 'fullname') : nameOf('teachers', s.ownerId, 'fullname');
    const rows = S.data.salaries.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
    let panel = '';
    if (tab === 'sal') panel = table({ id: 'sal', cols: [{ label: 'T/r', render: (r, i) => i }, { label: 'Hodim', sort: r => owner(r), render: r => `${esc(owner(r))} <span class="badge">${r.ownerType === 'worker' ? 'xodim' : "o'qituvchi"}</span>`, csv: owner }, { label: 'Sana', sort: r => r.date, render: r => fdate(r.date) }, { label: 'Narx', num: true, sort: r => r.amount, render: r => `<b>${money(r.amount)}</b>`, csv: r => r.amount }, { label: "To'lov usuli", render: r => esc(nameOf('paymentTypes', r.methodId)) }, { label: 'Izoh', render: r => esc(r.note || '') }, { label: '', render: r => `<button class="btn sm" data-del="${r.id}">${ico('trash')}</button>`, csv: () => '' }], rows });
    if (tab === 'bon') panel = table({ id: 'bon', cols: [{ label: 'T/r', render: (r, i) => i }, { label: 'Sana', render: r => fdate(r.date) }, { label: 'Narx', num: true, render: r => `<b class="${r.amount < 0 ? 'neg' : 'pos'}">${money(r.amount)}</b>` }, { label: 'Hodim', render: r => esc(nameOf('workers', r.workerId, 'fullname')) }, { label: 'Izoh', render: r => esc(r.note || '') }], rows: S.data.bonuses });
    if (tab === 'rep') {
      const trs = S.data.teachers.map(t => ({ t, ...teacherShare(t) }));
      panel = table({ id: 'rep', cols: [{ label: 'T/r', render: (r, i) => i }, { label: "O'qituvchi bo'yicha", render: r => `<a href="#/teachers/${r.t.id}">${esc(r.t.fullname)}</a>` , csv: r => r.t.fullname }, { label: "To'lov miqdori", num: true, render: r => money(r.total) }, { label: "O'qituvchi uchun ulush", num: true, render: r => money(r.share) }, { label: 'Oylik (to\'langan)', num: true, render: r => money(r.paid) }, { label: 'Qoldiq', num: true, render: r => `<b class="${r.rest > 0 ? 'neg' : 'pos'}">${money(r.rest)}</b>` }, { label: '', render: r => `<button class="btn sm primary" data-pay="${r.t.id}" data-rest="${Math.max(0, r.rest)}">To'lash</button>`, csv: () => '' }], rows: trs });
    }
    root.innerHTML = `<div class="page-head"><h2>Ish haqi</h2><div class="sp"></div><button class="btn" data-addbonus>Yangi bonus qo'shish</button><button class="btn primary" data-pay-new>${ico('plus')} Ish haqi qo'shish</button></div>
      <div class="card"><div class="tabs">${[['sal', "Ish haqi ro'yhati"], ['bon', "Bonuslar ro'yhati"], ['rep', 'Ish haqi hisoboti']].map(([k, l]) => `<div class="tab ${k === tab ? 'active' : ''}" data-tab="${k}">${l}</div>`).join('')}</div>${panel}</div>`;
    tableEvents(root, draw);
    root.querySelectorAll('[data-tab]').forEach(t => t.onclick = () => { tab = t.dataset.tab; draw(); });
    root.querySelector('[data-pay-new]').onclick = () => salaryModal({}, draw);
    root.querySelectorAll('[data-pay]').forEach(b => b.onclick = () => salaryModal({ ownerType: 'teacher', ownerId: Number(b.dataset.pay), amount: Number(b.dataset.rest) }, draw));
    root.querySelectorAll('[data-del]').forEach(b => b.onclick = () => confirmBox('Arxivga o\'tkaziladi', async () => { await archive('salaries', b.dataset.del); draw(); }));
    root.querySelector('[data-addbonus]').onclick = () => bonusModal(draw);
  };
  draw();
}
export function bonusModal(after) {
  const f = [{ key: 'kind', label: 'Turi', type: 'select', options: ['bonus', 'jarima'], required: true }, { key: 'workerId', label: 'Xodim', type: 'select', ref: 'workers', refLabel: 'fullname', required: true }, { key: 'amount', label: 'Summa', type: 'number', required: true }, { key: 'date', label: 'Sana', type: 'date', default: todayISO() }, { key: 'note', label: 'Izoh', type: 'textarea' }];
  modal({ title: "Yangi qo'shish", body: formHTML(f, { date: todayISO() }), onOk: async ov => { const d = readForm(ov, f); await save('bonuses', { ...d, amount: d.kind === 'jarima' ? -Math.abs(d.amount) : Math.abs(d.amount) }); await after?.(); } });
}

export function debtors(root) {
  const draw = () => {
    const rows = S.data.students.filter(s => s.balance < 0).map(s => ({ ...s, _g: S.data.enrollments.filter(e => e.studentId === s.id).map(e => by('groups', e.groupId)).filter(Boolean) })).sort((a, b) => a.balance - b.balance);
    const cols = [{ label: 'T/r', render: (r, i) => i }, { label: 'FISH', sort: r => r.fullname, render: r => `<a href="#/students/${r.id}">${esc(r.fullname)}</a>`, csv: r => r.fullname }, { label: 'Telefon raqam', render: r => esc(r.phone || '') }, { label: 'Guruh', render: r => r._g.map(g => `<span class="tagc">${esc(g.name)}</span>`).join(''), csv: r => r._g.map(g => g.name).join(', ') }, { label: 'Balans', num: true, sort: r => r.balance, render: r => `<b class="neg">${money(r.balance)}</b>`, csv: r => r.balance }, { label: 'Izoh', render: r => esc(r.debtNote || '') }, { label: '', render: r => `<button class="btn sm primary" data-pay="${r.id}">To'lov</button>`, csv: () => '' }];
    root.innerHTML = `<div class="page-head"><h2>Qarzdorlik</h2><div class="sp"></div><button class="btn" data-sms>${ico('mail')} SMS (${rows.length})</button><button class="btn" data-bill>${ico('refresh')} Oylik to'lovni yechish</button><button class="btn" data-exp>${ico('download')} Excelga eksport qilish</button></div>
      <div class="card"><div style="margin-bottom:10px"><span class="badge bad" style="font-size:13px">Umumiy qarz: ${som(-sum(rows, r => r.balance))}</span> <span class="badge">${rows.length} ta qarzdor</span></div>${table({ id: 'debt', cols, rows, perPage: 25 })}</div>`;
    tableEvents(root, draw);
    root.querySelector('[data-exp]').onclick = () => exportCSV('qarzdorlar', cols.filter(c => c.label), rows);
    root.querySelector('[data-sms]').onclick = () => smsModal(rows);
    root.querySelector('[data-bill]').onclick = () => { const mon = todayISO().slice(0, 7); const todo = S.data.enrollments.filter(e => e.status === 'Aktiv' && e.chargedMonth !== mon && by('groups', e.groupId) && by('students', e.studentId)); confirmBox(`${mon} oyi uchun ${todo.length} ta faol yozilish bo'yicha guruh narxi talabalar balansidan yechiladi. Davom etasizmi?`, async () => { for (const e of todo) { const st = by('students', e.studentId); await save('students', { ...st, balance: (Number(st.balance) || 0) - groupPrice(by('groups', e.groupId)) }); await save('enrollments', { ...e, chargedMonth: mon }); } toast(`${todo.length} ta hisob-kitob bajarildi`, 'ok'); draw(); }, 'Yechish'); };
    root.querySelectorAll('[data-pay]').forEach(b => b.onclick = () => payModal({ studentId: Number(b.dataset.pay), after: draw }));
  };
  draw();
}

export const kpi = crudPage({
  id: 'kpi', col: 'kpi', title: 'Ustama va KPI', addLabel: "KPI qo'shish", search: r => r.name,
  fields: [{ key: 'name', label: 'Nomi', required: true }, { key: 'roleId', label: 'Lavozim', type: 'select', ref: 'roles' }, { key: 'kind', label: 'Turi', type: 'select', options: ['Foiz (ustama)', 'Summa (KPI)'] }, { key: 'value', label: 'Qiymati', type: 'number' }, { key: 'condition', label: 'Shart', type: 'textarea' }],
  cols: [{ label: 'T/r', render: (r, i) => i }, { label: 'Nomi', key: 'name' }, { label: 'Lavozim', render: r => esc(nameOf('roles', r.roleId)) }, { label: 'Turi', key: 'kind' }, { label: 'Qiymat', key: 'value' }, { label: 'Shart', key: 'condition' }],
});

export const bonusFine = crudPage({
  id: 'bonusfine', title: 'Bonus va jarimalar', search: r => r.note || r.name || '',
  tabs: [
    { key: 'b', label: 'Bonus va jarimalar', col: 'bonuses', addLabel: "Yangi qo'shish", noEdit: false,
      fields: [{ key: 'kind', label: 'Turi', type: 'select', options: ['bonus', 'jarima'], required: true }, { key: 'workerId', label: 'Xodim', type: 'select', ref: 'workers', refLabel: 'fullname', required: true }, { key: 'amount', label: 'Summa', type: 'number', required: true }, { key: 'date', label: 'Sana', type: 'date', default: todayISO() }, { key: 'note', label: 'Izoh', type: 'textarea' }],
      cols: [{ label: 'T/r', render: (r, i) => i }, { label: 'Sana', render: r => fdate(r.date) }, { label: 'Turi', render: r => `<span class="badge ${r.kind === 'jarima' ? 'bad' : 'ok'}">${esc(r.kind || '')}</span>` }, { label: 'Xodim', render: r => esc(nameOf('workers', r.workerId, 'fullname')) }, { label: 'Summa', num: true, render: r => money(r.amount) }, { label: 'Izoh', key: 'note' }] },
    { key: 't', label: 'Turlar', col: 'bonusTypes', addLabel: "Tur qo'shish", fields: [{ key: 'name', label: 'Nomi', required: true }, { key: 'valueType', label: 'Qiymat turi', type: 'select', options: ['Summa', 'Foiz'] }, { key: 'value', label: "Summa (so'm)", type: 'number' }], cols: [{ label: 'T/r', render: (r, i) => i }, { label: 'Nomi', key: 'name' }, { label: 'Qiymat turi', key: 'valueType' }, { label: 'Qiymat', render: r => money(r.value) }] },
  ],
  defaults: { date: todayISO() },
});

// ---------- 1. MOLIYA DASHBOARD: moliyadagi hamma ishlar bir joyda
const monthStart = () => todayISO().slice(0, 8) + '01';
const kpiCard = (title, val, sub = '', color = 'var(--primary)', href = '') => `<${href ? `a href="#${href}"` : 'div'} class="card kpi" style="border-left:4px solid ${color};text-decoration:none;color:inherit"><div class="top">${title}</div><div class="val" style="font-size:20px">${val}</div>${sub ? `<small class="muted">${sub}</small>` : ''}</${href ? 'a' : 'div'}>`;
export const ONLINE = /payme|click/i;
export function financeDash(root) {
  const st = { from: monthStart(), to: todayISO() };
  const draw = () => {
    const D = S.data; const R = a => a.filter(x => inRange(x.date, st.from, st.to));
    const pay = R(D.payments), exp = R(D.expenses), sal = R(D.salaries), inc = R(D.incomes || []);
    const bon = R(D.bonuses || []);
    const kirim = sum(pay, p => p.amount) + sum(inc, p => p.amount);
    const chiqim = sum(exp, p => p.amount) + sum(sal, p => p.amount);
    const debt = D.students.filter(s => Number(s.balance) < 0);
    const online = pay.filter(p => ONLINE.test(nameOf('paymentTypes', p.methodId)));
    const bal = kassaBalances();
    // oxirgi 6 oy: kirim / chiqim
    const now = new Date(); const months = [...Array(6)].map((_, i) => { const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1); return d.toISOString().slice(0, 7); });
    const mIn = m => sum(D.payments.filter(p => String(p.date).startsWith(m)), p => p.amount) + sum((D.incomes || []).filter(p => String(p.date).startsWith(m)), p => p.amount);
    const mOut = m => sum(D.expenses.filter(p => String(p.date).startsWith(m)), p => p.amount) + sum(D.salaries.filter(p => String(p.date).startsWith(m)), p => p.amount);
    const mx = Math.max(1, ...months.map(m => Math.max(mIn(m), mOut(m))));
    const chart = `<div style="display:flex;gap:14px;align-items:flex-end;height:170px;padding:10px 4px 0">${months.map(m => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px"><div style="display:flex;gap:3px;align-items:flex-end;height:140px;width:100%;justify-content:center"><i title="Kirim ${money(mIn(m))}" style="width:40%;background:#10b981;border-radius:4px 4px 0 0;height:${Math.round(mIn(m) / mx * 100)}%"></i><i title="Chiqim ${money(mOut(m))}" style="width:40%;background:#ef4444;border-radius:4px 4px 0 0;height:${Math.round(mOut(m) / mx * 100)}%"></i></div><small class="muted">${MONTHS[Number(m.slice(5)) - 1]}</small></div>`).join('')}</div><div style="display:flex;gap:14px;font-size:12px;margin-top:6px"><span><i style="display:inline-block;width:10px;height:10px;background:#10b981;border-radius:2px"></i> Kirim</span><span><i style="display:inline-block;width:10px;height:10px;background:#ef4444;border-radius:2px"></i> Chiqim (xarajat + ish haqi)</span></div>`;
    const byCat = {}; exp.forEach(e => { const k = nameOf('expenseCategories', e.categoryId); byCat[k] = (byCat[k] || 0) + Number(e.amount || 0); });
    const catItems = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([label, value]) => ({ label, value, fmt: money(value) }));
    const lastPays = D.payments.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)) || b.id - a.id).slice(0, 8);
    const topDebt = debt.slice().sort((a, b) => a.balance - b.balance).slice(0, 8);
    root.innerHTML = `<div class="page-head"><h2>Moliya — Dashboard</h2><div class="sp"></div><div class="filters" style="margin:0"><input type="date" data-f="from" value="${st.from}"><input type="date" data-f="to" value="${st.to}"></div></div>
      <div class="kpi-grid" style="margin-bottom:14px">
        ${kpiCard("To'lovlar (kirim)", som(sum(pay, p => p.amount)), `${pay.length} ta to'lov`, '#10b981', '/finance/payments')}
        ${kpiCard('Xarajatlar', som(sum(exp, p => p.amount)), `${exp.length} ta xarajat`, '#ef4444', '/finance/expenses')}
        ${kpiCard('Ish haqi', som(sum(sal, p => p.amount)), `${sal.length} ta to'lov`, '#f59e0b', '/finance/salaries')}
        ${kpiCard('Sof foyda', `<span class="${kirim - chiqim < 0 ? 'neg' : 'pos'}">${som(kirim - chiqim)}</span>`, 'kirim − (xarajat + ish haqi)', '#5272be')}
        ${kpiCard('Qarzdorlik', `<span class="neg">${som(-sum(debt, s => s.balance))}</span>`, `${debt.length} ta qarzdor`, '#dc2626', '/finance/debtors')}
        ${kpiCard('Payme / Click', som(sum(online, p => p.amount)), `${online.length} ta onlayn to'lov`, '#0ea5e9', '/finance/online')}
        ${kpiCard('Bonus / jarima', som(sum(bon, b => b.amount)), `${bon.filter(b => b.amount > 0).length} bonus · ${bon.filter(b => b.amount < 0).length} jarima`, '#8b5cf6', '/finance/bonus')}
        ${kpiCard('Kassa qoldig\'i', som(sum(bal, b => b.in - b.out)), bal.map(b => `${esc(b.m.name)}: ${money(b.in - b.out)}`).join(' · '), '#64748b', '/finance/kassa')}
      </div>
      <div style="display:grid;grid-template-columns:3fr 2fr;gap:14px;margin-bottom:14px">
        <div class="card"><h4 style="margin:0">Oxirgi 6 oy: kirim va chiqim</h4>${chart}</div>
        <div class="card"><h4 style="margin:0 0 8px">Xarajatlar turlari bo'yicha</h4>${barChart(catItems)}</div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
        <div class="card"><div style="display:flex;justify-content:space-between"><h4 style="margin:0 0 8px">Oxirgi to'lovlar</h4><a class="btn sm" href="#/finance/payments">Barchasi</a></div>${lastPays.map(p => `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid var(--line);font-size:13px"><span>${fdate(p.date)} · <a href="#/students/${p.studentId}">${esc(nameOf('students', p.studentId, 'fullname'))}</a> <span class="badge">${esc(nameOf('paymentTypes', p.methodId))}</span></span><b class="pos">${money(p.amount)}</b></div>`).join('') || '<div class="empty">To\'lov yo\'q</div>'}</div>
        <div class="card"><div style="display:flex;justify-content:space-between"><h4 style="margin:0 0 8px">Eng katta qarzdorlar</h4><a class="btn sm" href="#/finance/debtors">Barchasi</a></div>${topDebt.map(s => `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid var(--line);font-size:13px"><a href="#/students/${s.id}">${esc(s.fullname)}</a><b class="neg">${money(s.balance)}</b></div>`).join('') || '<div class="empty">Qarzdor yo\'q</div>'}</div>
      </div>`;
    root.querySelectorAll('[data-f]').forEach(i => i.onchange = e => { st[i.dataset.f] = e.target.value; draw(); });
  };
  draw();
}

// ---------- 8. PAYME / CLICK TO'LOVLAR
export function onlinePayments(root) {
  const st = { from: addDays(todayISO(), -30), to: todayISO(), prov: '' };
  const draw = () => {
    const types = S.data.paymentTypes.filter(m => ONLINE.test(m.name));
    let rows = S.data.payments.filter(p => types.some(t => t.id === p.methodId) && inRange(p.date, st.from, st.to));
    if (st.prov) rows = rows.filter(p => String(p.methodId) === st.prov);
    rows.sort((a, b) => String(b.date).localeCompare(String(a.date)) || b.id - a.id);
    const integ = (S.data.settings[0] || {}).integrations || {};
    const card = t => { const r = rows.filter(p => p.methodId === t.id); const on = !!(integ[t.name.toLowerCase()] || {}).merchantId; return `<div class="card kpi" style="border-left:4px solid ${/payme/i.test(t.name) ? '#00baff' : '#0057ff'}"><div class="top">${esc(t.name)} <span class="badge ${on ? 'ok' : 'warn'}" style="margin-left:auto">${on ? 'Ulangan' : 'Ulanmagan'}</span></div><div class="val" style="font-size:20px">${som(sum(r, p => p.amount))}</div><small class="muted">${r.length} ta to'lov</small></div>`; };
    const cols = [{ label: 'T/r', render: (r, i) => i }, { label: 'Sana', sort: r => r.date, render: r => fdate(r.date) },
      { label: 'Talaba', render: r => `<a href="#/students/${r.studentId}">${esc(nameOf('students', r.studentId, 'fullname'))}</a>`, csv: r => nameOf('students', r.studentId, 'fullname') },
      { label: 'Guruh', render: r => esc(nameOf('groups', r.groupId)) }, { label: 'Tizim', render: r => `<span class="badge pri">${esc(nameOf('paymentTypes', r.methodId))}</span>`, csv: r => nameOf('paymentTypes', r.methodId) },
      { label: 'Summa', num: true, sort: r => r.amount, render: r => `<b>${money(r.amount)}</b>`, csv: r => r.amount },
      { label: 'Tranzaksiya ID', render: r => esc(r.transactionId || '—'), csv: r => r.transactionId || '' }, { label: 'Holat', render: r => `<span class="badge ok">${esc(r.status || "To'langan")}</span>`, csv: r => r.status || "To'langan" }];
    root.innerHTML = `<div class="page-head"><h2>Payme / Click to'lovlar</h2><div class="sp"></div><button class="btn" data-exp>${ico('download')} Eksport</button></div>
      <div class="kpi-grid" style="margin-bottom:14px">${types.map(card).join('')}${kpiCard('Jami onlayn', som(sum(rows, p => p.amount)), `${rows.length} ta to'lov`, '#10b981')}</div>
      <div class="card" style="margin-bottom:14px;font-size:13px;background:#fffbeb;border-color:#fde68a">ℹ️ Hozir bu yerda Payme/Click usuli tanlab <b>qo'lda kiritilgan</b> to'lovlar ko'rinadi. Avtomatik tushishi uchun Payme va Click'dan merchant ID va maxfiy kalit olinib, server ulanishi kerak (TZ, 3-bosqich).</div>
      <div class="card"><div class="filters"><input type="date" data-f="from" value="${st.from}"><input type="date" data-f="to" value="${st.to}"><select data-f="prov"><option value="">Barcha tizimlar</option>${types.map(t => `<option value="${t.id}" ${String(t.id) === st.prov ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></div>${table({ id: 'onl', cols, rows, perPage: 25, empty: "Bu davrda Payme/Click to'lovi yo'q" })}</div>`;
    tableEvents(root, draw);
    root.querySelectorAll('[data-f]').forEach(i => i.onchange = e => { st[i.dataset.f] = e.target.value; resetPage('onl'); draw(); });
    root.querySelector('[data-exp]').onclick = () => exportCSV('payme_click', cols.filter(c => c.label), rows);
  };
  draw();
}
