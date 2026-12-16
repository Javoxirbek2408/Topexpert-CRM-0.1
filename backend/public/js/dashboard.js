import { S, esc, money, som, ico, sum, by, todayISO, addDays, inRange, studentStatus } from './core.js';
import { teacherStudents } from './teachers.js';

export function balanceOf(s) { return Number(s.balance) || 0; }

const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
const moneySoum = n => `${money(n)} so'm`;

export function dashboard(root) {
  const st = (window.__dash = window.__dash || { kind: 'month', from: '', to: '' });
  const monthStart = () => { const t = todayISO(); return t.slice(0, 8) + '01'; };
  const range = () => {
    const t = todayISO();
    if (st.kind === 'today') return [t, t];
    if (st.kind === 'week') return [addDays(t, -6), t];
    if (st.kind === 'custom' && st.from && st.to) return [st.from, st.to];
    return [monthStart(), t];
  };

  const head = (title, sub, icon, right = '') => `
    <div class="card-head">
      <div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>
      <div class="card-head-side">${right}${icon ? `<span class="icon-badge">${ico(icon)}</span>` : ''}</div>
    </div>`;

  const mini = (label, value) => `<div class="mini"><div class="lab">${label}</div><div class="val">${value}</div></div>`;

  const draw = () => {
    const [from, to] = range();
    const D = S.data;
    const pays = (D.payments || []).filter(p => inRange(p.date, from, to));
    const inc = (D.incomes || []).filter(p => inRange(p.date, from, to));
    const exp = (D.expenses || []).filter(p => inRange(p.date, from, to));
    const sal = (D.salaries || []).filter(p => inRange(p.date, from, to));

    const stat = {};
    (D.students || []).forEach(s => { const x = studentStatus(s.id); stat[x] = (stat[x] || 0) + 1; });
    const total = D.students.length || 1;
    const active = stat.Aktiv || 0;
    const exam = stat.Sinov || 0;
    const grad = stat.Muzlatilgan || 0;
    const activity = pct(active, total);
    const activated = (D.enrollments || []).filter(e => e.status === 'Aktiv' && inRange(e.joinedAt, from, to)).length;
    const groupsCount = (D.groups || []).length;

    const leads = D.lids || [];
    const converted = leads.filter(l => (by('stages', l.stageId)?.name || '').toLowerCase().includes("to'lov"));
    const conv = leads.length ? Math.round((converted.length / leads.length) * 100) : 0;
    const counts = (D.stages || []).map(s => ({ s, n: leads.filter(l => l.stageId === s.id).length }));
    const worst = counts
      .filter(c => !['Неразобранное', "To'liq to'lov", 'Rad qildi'].includes(c.s.name))
      .sort((a, b) => b.n - a.n)[0];
    const registered = leads.filter(l => inRange(l.createdAt, from, to)).length;
    const firstPaymentLeads = converted.length;
    const firstPaymentStudents = new Set(pays.map(p => p.studentId)).size;

    const debtors = (D.students || []).filter(s => balanceOf(s) < 0);
    const debtSum = sum(debtors, balanceOf);
    const paySum = sum(pays, p => p.amount);
    const incSum = sum(inc, p => p.amount);
    const expSum = sum(exp, p => p.amount);
    const salSum = sum(sal, p => p.amount);
    const kirim = paySum + incSum;
    const chiqim = expSum + salSum;

    const directions = D.directions || [];
    const courseG = directions.map(c => ({
      label: c.name,
      value: (D.groups || []).filter(g => g.directionId === c.id).length,
    })).filter(x => x.value);
    const courseS = directions.map(d => ({
      label: d.name,
      value: new Set((D.enrollments || []).filter(e => by('groups', e.groupId)?.directionId === d.id).map(e => e.studentId)).size,
    })).filter(x => x.value);
    const teachTop = (D.teachers || []).map(t => ({ t, n: teacherStudents(t.id).size })).sort((a, b) => b.n - a.n).slice(0, 3);

    const center = (D.settings || [])[0]?.center || 'Topex School';

    // Davomat: faol o'quvchilarning individual foizi bo'yicha
    const activeIds = new Set((D.enrollments || []).filter(e => e.status === 'Aktiv').map(e => e.studentId));
    const perStudent = {};
    (D.attendance || []).forEach(a => {
      if (!activeIds.has(a.studentId)) return;
      const x = perStudent[a.studentId] || (perStudent[a.studentId] = { k: 0, n: 0 });
      if (a.status === 'Keldi') x.k++;
      else if (a.status === 'Kelmadi') x.n++;
    });
    const rates = Object.values(perStudent).map(x => (x.k + x.n ? x.k / (x.k + x.n) : 0));
    const came = rates.filter(r => r >= 0.8).length;
    const not = rates.filter(r => r < 0.8).length;
    const retention = pct(came, active);

    // Hodimlar davomati
    const workers = D.workers || [];
    const wa = D.workerAttendance || [];
    const onTime = wa.filter(w => w.came && String(w.came).slice(0, 5) <= '09:00').length;
    const late = wa.filter(w => w.came && String(w.came).slice(0, 5) > '09:00').length;
    const absent = Math.max(0, workers.length - wa.length);
    const staffTotal = workers.length;
    const staffRate = pct(onTime, staffTotal);

    const planRows = [
      ['Sentabr', '104.8%', '262.0 / 250 mln', '+12.0 mln', 'Rejadan oldinda', 'pos'],
      ['Oktabr', '95.2%', '238.0 / 250 mln', '-12.0 mln', 'Rejadan orqada', 'neg'],
      ['Noyabr', '100%', '250.0 / 250 mln', '—', 'Reja bajarildi', 'flat'],
      ['Dekabr', '107.4%', '268.5 / 250 mln', '+18.5 mln', 'Rejadan oldinda', 'pos'],
      ['Yanvar', '0%', '0 / 250 mln', '—', 'Kutilmoqda', 'flat'],
      ['Fevral', '0%', '0 / 250 mln', '—', 'Kutilmoqda', 'flat'],
      ['Mart', '0%', '0 / 250 mln', '—', 'Kutilmoqda', 'flat'],
      ['Aprel', '0%', '0 / 250 mln', '—', 'Kutilmoqda', 'flat'],
      ['May', '0%', '0 / 250 mln', '—', 'Kutilmoqda', 'flat'],
      ['Iyun', '0%', '0 / 250 mln', '—', 'Kutilmoqda', 'flat'],
    ];

    root.innerHTML = `
      <div class="dash">
        <div class="dash-toolbar">
          <div class="seg">
            <button data-k="today" class="${st.kind === 'today' ? 'active' : ''}">Bugun</button>
            <button data-k="week" class="${st.kind === 'week' ? 'active' : ''}">Haftalik</button>
            <button data-k="month" class="${st.kind === 'month' ? 'active' : ''}">Oy</button>
            <button data-k="custom" class="${st.kind === 'custom' ? 'active' : ''}">${ico('cal').replace('<svg', '<svg width="14" height="14"')} Dan - gacha</button>
          </div>
          ${st.kind === 'custom' ? `<input type="date" id="df" value="${st.from || ''}"> <input type="date" id="dt" value="${st.to || ''}">` : ''}
          <span class="dash-range">${from} — ${to}</span>
        </div>

        <div class="dash-grid dash-grid-main">
          <section class="card dash-card span-7">
            ${head('O\'quvchilar va guruhlar holati', 'Joriy davr bo\'yicha faol, sinovdagi va muzlatilgan o\'quvchilar kesimi', 'school')}
            <div class="pulse-hero">
              <div class="pulse-big">${activity}%<span>faollik</span></div>
              <div class="pulse-main"><b>${active}</b>Faol o'quvchilar</div>
              <div class="pulse-contingent">Jami kontingent: ${total} nafar</div>
              <div class="pulse-breakdown">Faol (${active}) · Sinovdagi (${exam}) · Muzlatilgan (${grad})</div>
            </div>
            <div class="stack-bar" aria-label="O'quvchilar taqrimoti">
              <i class="a" style="width:${(active / total) * 100}%"></i>
              <i class="b" style="width:${(exam / total) * 100}%"></i>
              <i class="c" style="width:${(grad / total) * 100}%"></i>
            </div>
            <div class="mini-grid">
              ${mini('Sinovdagi o\'quvchilar', exam)}
              ${mini('Muzlatilgan o\'quvchilar', grad)}
              ${mini('Faollashtirilgan o\'quvchilar', activated)}
              ${mini('Guruhlar soni', groupsCount)}
            </div>
          </section>

          <section class="card dash-card span-5">
            ${head('Sotuv voronkasi va lidlar', 'Konversiya va yo\'qotish nuqtalari', 'trending_up')}
            <div class="conv-box">
              <div class="conv-row"><span>Umumiy sotuv konversiyasi</span><b>${conv}%</b></div>
              <div class="progress"><i style="width:${Math.min(100, conv)}%"></i></div>
            </div>
            <div class="dropoff">
              <span class="icon-badge bad-ico">${ico('filter_alt_off')}</span>
              <div class="dropoff-text">
                <div class="lab">Eng katta yo'qotish bosqichi</div>
                <b>${worst ? esc(worst.s.name) : '—'}</b>
              </div>
            </div>
            <div class="mini-grid three">
              ${mini('Birinchi to\'lov qilgan lidlar', firstPaymentLeads)}
              ${mini('Birinchi to\'lovni qilganlar', firstPaymentStudents)}
              ${mini("Ro'yxatdan o'tgan lidlar", registered)}
            </div>
          </section>
        </div>

        <section class="card dash-card finance-card">
          ${head('Moliya va qarzdorlik holati', 'Kirim, chiqim va o\'quvchilar qarzdorligi bo\'yicha tezkor hisobot', 'payments')}
          <div class="finance-stats">
            <div class="fin-stat"><div class="lab">Qarzdorlar soni</div><div class="val">${debtors.length}</div></div>
            <div class="fin-stat"><div class="lab">Qarzdorlik summasi</div><div class="val neg">${moneySoum(debtSum)}</div></div>
            <div class="fin-stat"><div class="lab">To'lovlar</div><div class="val">${moneySoum(paySum)}</div></div>
            <div class="fin-stat"><div class="lab">Daromadlar</div><div class="val">${moneySoum(incSum)}</div></div>
          </div>
          <div class="fin-grid">
            <div class="fin-item"><div class="lab">Kirim</div><div class="val">${moneySoum(kirim)}</div></div>
            <div class="fin-item"><div class="lab">Xarajatlar</div><div class="val">${moneySoum(expSum)}</div></div>
            <div class="fin-item"><div class="lab">Ish haqi</div><div class="val">${moneySoum(salSum)}</div></div>
            <div class="fin-item"><div class="lab">Chiqim</div><div class="val">${moneySoum(chiqim)}</div></div>
          </div>
        </section>

        <section class="card dash-card plan-card">
          ${head('Yillik va oylik moliyaviy reja', '100 nafar o\'quvchi × 2 500 000 so\'m/oy hisobidan 10 oylik o\'quv yili rejasi va bajarilishi', 'account_balance_wallet')}
          <div class="plan-tabs">
            <button class="active" data-plan-tab="yillik">Yillik plan (10 oy)</button>
            <button data-plan-tab="oylik">Oylik plan</button>
          </div>
          <div class="plan-panels">
            <div class="plan-hero" id="plan-yillik">
              <div class="plan-top">
                <div class="plan-total">2 500 000 000 so'm <small>(2.5 mlrd)</small></div>
                <span class="mini-badge">40.7% bajarildi</span>
              </div>
              <div class="plan-row"><span>Reja bajarilishi</span><div class="progress"><i style="width:40.7%"></i></div><b>40.7%</b></div>
              <div class="plan-actual">Amalda tushum: 1 018 500 000 so'm</div>
              <div class="plan-delta pos">+18 500 000 so'm rejadan oldinda</div>
            </div>
            <div class="plan-hero" id="plan-oylik">
              <div class="plan-top">
                <div class="plan-total">250 000 000 so'm <small>/ oy</small></div>
                <span class="mini-badge">107.4% (Dekabr)</span>
              </div>
              <div class="plan-row"><span>Dekabr bajarilishi</span><div class="progress"><i style="width:107.4%"></i></div><b>107.4%</b></div>
              <div class="plan-actual">Dekabr amalda: 268 500 000 so'm</div>
              <div class="plan-delta pos">+18 500 000 so'm oldinda</div>
            </div>
          </div>
          <div class="plan-table-wrap">
            <div class="plan-table-title">10 oylik kesim: reja va farq (oldinda / orqada)</div>
            <div class="tbl-wrap">
              <table class="plan-table">
                <thead><tr><th>Oy</th><th class="num">Bajarilish</th><th class="num">Amalda / Reja</th><th class="num">Farq</th><th>Holat</th></tr></thead>
                <tbody>${planRows.map(([m, p, a, d, s, cls]) => `<tr><td>${m}</td><td class="num">${p}</td><td class="num">${a}</td><td class="num ${cls}">${d}</td><td>${s}</td></tr>`).join('')}</tbody>
              </table>
            </div>
          </div>
        </section>

        <div class="dash-grid dash-grid-2">
          <section class="card dash-card">
            ${head('O\'quvchilar davomati', `Jami ${active} nafar faol o'quvchi bo'yicha`, 'how_to_reg')}
            <div class="ret-hero"><b>${retention}%</b><span>keldi</span></div>
            <div class="ret-stats">
              <div class="ret-item"><b>${came}</b><span class="lab">Keldi</span><span class="sub">${pct(came, active)}%</span></div>
              <div class="ret-item"><b>${not}</b><span class="lab">Kelmadi</span><span class="sub">${pct(not, active)}%</span></div>
            </div>
            <div class="progress gray"><i style="width:${Math.min(100, retention)}%"></i></div>
          </section>

          <section class="card dash-card">
            ${head('Hodimlar davomati', `Jami ${staffTotal} nafar hodim bo'yicha`, 'badge')}
            <div class="ret-hero"><b>${staffRate}%</b><span>vaqtida</span></div>
            <div class="ret-stats">
              <div class="ret-item"><b>${onTime}</b><span class="lab">Vaqtida keldi</span></div>
              <div class="ret-item"><b>${late}</b><span class="lab">Kechikdi</span></div>
              <div class="ret-item"><b>${absent}</b><span class="lab">Kelmadi</span></div>
            </div>
            <div class="progress gray"><i style="width:${Math.min(100, staffRate)}%"></i></div>
          </section>
        </div>

        <div class="dash-grid dash-grid-4">
          <section class="card dash-card">
            ${head('Yo\'nalishlar bo\'yicha guruhlar soni', '', 'layers', '<a class="btn sm" href="#/groups">Batafsil</a>')}
            <div class="direction-list">
              ${courseG.map((r, i) => `<div class="direction-row"><span class="dn">${i + 1}</span><span class="dl">${esc(r.label)}</span><div class="bar"><i style="width:${Math.max(4, (r.value / Math.max(1, ...courseG.map(x => x.value))) * 100)}%"></i></div><b>${r.value}</b></div>`).join('')}
            </div>
          </section>

          <section class="card dash-card">
            ${head('Yo\'nalishlar bo\'yicha o\'quvchilar soni', '', 'groups', '<a class="btn sm" href="#/students">Batafsil</a>')}
            <div class="direction-list">
              ${courseS.map((r, i) => `<div class="direction-row"><span class="dn">${i + 1}</span><span class="dl">${esc(r.label)}</span><div class="bar"><i style="width:${Math.max(4, (r.value / Math.max(1, ...courseS.map(x => x.value))) * 100)}%"></i></div><b>${r.value}</b></div>`).join('')}
            </div>
          </section>

          <section class="card dash-card">
            ${head('O\'quvchi soni bo\'yicha ustozlar (Top 3)', '', 'workspace_premium', '<a class="btn sm" href="#/reports/teacher-rating">Batafsil</a>')}
            <table class="teachers-table">
              <thead><tr><th>#</th><th>Ustoz</th><th class="num">Natija</th></tr></thead>
              <tbody>${teachTop.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.t.fullname)}</td><td class="num">${x.n} <small class="muted">nafar</small></td></tr>`).join('')}</tbody>
            </table>
          </section>

          <section class="card dash-card">
            ${head('Filiallar bo\'yicha faol o\'quvchilar', '', 'apartment')}
            <div class="branch-box">
              <div class="branch-count">1 filial</div>
              <div class="branch-name">${esc(center)}</div>
              <div class="branch-big">${active}</div>
              <div class="lab">Asosiy o'quv markazi · 100% ulush</div>
            </div>
          </section>
        </div>
      </div>`;

    root.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      st.kind = b.dataset.k;
      if (st.kind === 'custom') {
        if (!st.from) st.from = monthStart();
        if (!st.to) st.to = todayISO();
      }
      draw();
    });
    root.querySelector('#df')?.addEventListener('change', e => { st.from = e.target.value; draw(); });
    root.querySelector('#dt')?.addEventListener('change', e => { st.to = e.target.value; draw(); });

    const planTabs = root.querySelectorAll('[data-plan-tab]');
    const heroes = root.querySelectorAll('.plan-hero');
    planTabs.forEach(b => b.onclick = () => {
      planTabs.forEach(x => x.classList.toggle('active', x === b));
      heroes.forEach(h => h.classList.toggle('focus', h.id === 'plan-' + b.dataset.planTab));
    });
  };

  draw();
}