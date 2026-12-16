import { S, esc, ico, money, by, nameOf, table, tableEvents, modal, formHTML, readForm, confirmBox, save, archive, toast, groupStudents, groupSubjects, sum } from './core.js';
import { groupModal } from './groups.js';

const dirFields = () => [
  { key: 'name', label: "Yo'nalish nomi", required: true, placeholder: 'Masalan: Aniq fanlar' },
  { key: 'price', label: "Oylik to'lov (so'm)", type: 'number' },
  { key: 'description', label: 'Tavsif', type: 'textarea' },
];

const teacherOpts = (cur, ph) => `<option value="">${ph}</option>${S.data.teachers.map(t => `<option value="${t.id}" ${String(t.id) === String(cur) ? 'selected' : ''}>${esc(t.fullname)}</option>`).join('')}`;
const planRow = (p = {}) => `<div class="plan-row" style="display:grid;grid-template-columns:1.6fr 1.4fr 70px 70px 1.4fr 34px;gap:8px;margin-bottom:6px;align-items:center">
  <select data-p="courseId"><option value="">Fan tanlang...</option>${S.data.courses.map(c => `<option value="${c.id}" ${String(c.id) === String(p.courseId) ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
  <select data-p="teacherId">${teacherOpts(p.teacherId, "O'qituvchi (A)")}</select>
  <input data-p="hours" type="number" min="1" max="30" value="${p.hours || 2}" title="Haftasiga soat" placeholder="Soat">
  <label style="font-size:12px;display:flex;gap:4px;align-items:center" title="Sinf A va B guruhlarga bo'linadi"><input type="checkbox" data-p="split" ${p.split ? 'checked' : ''}> A/B</label>
  <select data-p="teacherIdB" style="${p.split ? '' : 'visibility:hidden'}">${teacherOpts(p.teacherIdB, "B guruh o'qituvchisi")}</select>
  <button type="button" class="btn sm" data-prm title="Olib tashlash">&times;</button></div>`;

export function directionModal(rec = {}, after) {
  const fields = dirFields();
  const plan = rec.plan && rec.plan.length ? rec.plan : [];
  modal({
    title: rec.id ? "Yo'nalishni tahrirlash" : "Yangi yo'nalish", size: 'lg',
    body: formHTML(fields, rec) + `<h4 style="margin:16px 0 4px">O'quv rejasi — fanlar</h4><p class="muted" style="margin:0 0 8px;font-size:12.5px">Shu yo'nalishda ochilgan har bir yangi guruhga bu fanlar avtomatik biriktiriladi (keyin guruhda alohida o'zgartirsa bo'ladi).</p><div id="plan">${plan.map(planRow).join('')}</div><button type="button" class="btn sm" id="addrow">${ico('plus')} Fan qo'shish</button>`,
    onMount: ov => {
      const box = ov.querySelector('#plan');
      const bind = () => { box.querySelectorAll('[data-prm]').forEach(b => b.onclick = () => b.closest('.plan-row').remove()); box.querySelectorAll('[data-p=split]').forEach(c => c.onchange = () => { c.closest('.plan-row').querySelector('[data-p=teacherIdB]').style.visibility = c.checked ? '' : 'hidden'; }); };
      ov.querySelector('#addrow').onclick = () => { box.insertAdjacentHTML('beforeend', planRow()); bind(); };
      bind();
    },
    onOk: async ov => {
      const d = readForm(ov, fields);
      const rows = [...ov.querySelectorAll('.plan-row')].map(r => ({ courseId: Number(r.querySelector('[data-p=courseId]').value) || null, teacherId: Number(r.querySelector('[data-p=teacherId]').value) || null, hours: Number(r.querySelector('[data-p=hours]').value) || 2, split: r.querySelector('[data-p=split]').checked, teacherIdB: Number(r.querySelector('[data-p=teacherIdB]').value) || null })).filter(r => r.courseId).map(r => r.split ? r : { ...r, teacherIdB: null });
      const ids = rows.map(r => r.courseId);
      if (new Set(ids).size !== ids.length) throw new Error('Bir fan rejaga ikki marta kiritilgan');
      await save('directions', { ...rec, ...d, plan: rows });
      toast('Saqlandi', 'ok'); await after?.();
    },
  });
}

export function directions(root) {
  const draw = () => {
    const rows = S.data.directions.slice();
    const cols = [
      { label: 'T/r', render: (r, i) => i },
      { label: "Yo'nalish", sort: r => r.name, render: r => `<b>${esc(r.name)}</b>${r.description ? `<br><small class="muted">${esc(r.description)}</small>` : ''}` },
      { label: "Oylik to'lov", num: true, render: r => r.price ? money(r.price) : '—' },
      { label: "O'quv rejasi (fanlar)", render: r => (r.plan || []).map(p => `<span class="tagc" title="${esc(nameOf('teachers', p.teacherId, 'fullname'))}">${esc(nameOf('courses', p.courseId))}${p.split ? ' (A/B)' : ''} · ${p.hours}s</span>`).join('') || '<span class="muted">Fan biriktirilmagan</span>' },
      { label: 'Guruhlar', render: r => S.data.groups.filter(g => g.directionId === r.id).map(g => `<a class="tagc" href="#/groups/${g.id}">${esc(g.name)}</a>`).join('') || '<span class="muted">—</span>' },
      { label: "O'quvchilar", num: true, render: r => sum(S.data.groups.filter(g => g.directionId === r.id), g => groupStudents(g.id).length) },
      { label: '', render: r => `<span style="white-space:nowrap"><button class="btn sm primary" data-newg="${r.id}">${ico('plus')} Guruh ochish</button> <button class="btn sm" data-ed="${r.id}">${ico('edit')}</button> <button class="btn sm" data-del="${r.id}">${ico('trash')}</button></span>` },
    ];
    root.innerHTML = `<div class="page-head"><h2>Yo'nalishlar</h2><div class="sp"></div><button class="btn primary" data-add>${ico('plus')} Yangi yo'nalish</button></div>
      <div class="card">${table({ id: 'dirs', cols, rows, perPage: 25, empty: "Yo'nalish yo'q. Avval Sozlamalar → Fanlar bo'limida fanlarni kiriting, so'ng yo'nalish yarating." })}</div>`;
    tableEvents(root, draw);
    root.querySelector('[data-add]').onclick = () => directionModal({}, draw);
    root.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => directionModal(by('directions', b.dataset.ed), draw));
    root.querySelectorAll('[data-newg]').forEach(b => b.onclick = () => { const d = by('directions', b.dataset.newg); groupModal({ directionId: d.id, price: d.price || '' }, draw); });
    root.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      if (S.data.groups.some(g => g.directionId === Number(b.dataset.del))) return toast("Bu yo'nalishda guruhlar bor, avval ularni arxivlang", 'err');
      confirmBox("Yo'nalish arxivga o'tkaziladi", async () => { await archive('directions', b.dataset.del); draw(); });
    });
  };
  draw();
}
