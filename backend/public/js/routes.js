import { dashboard } from './dashboard.js';
import { lids } from './lids.js';
import { students, studentDetail } from './students.js';
import { groups, groupDetail } from './groups.js';
import { teachers, teacherDetail } from './teachers.js';
import { directions } from './directions.js';
import * as F from './finance.js';
import * as T from './settings.js';
import * as R from './reports.js';
import * as M from './misc.js';

export const NAV = [
  { key: 'dash', label: 'Dashboard', icon: 'home', href: '/' },
  { key: 'lids', label: 'Lidlar', icon: 'list', href: '/lids' },
  { key: 'students', label: 'Talabalar', icon: 'grad', href: '/students' },
  { key: 'directions', label: "Yo'nalishlar", icon: 'book', href: '/directions' },
  { key: 'groups', label: 'Guruhlar', icon: 'layers', href: '/groups' },
  { key: 'teachers', label: "O'qituvchilar", icon: 'user', href: '/teachers' },
  { key: 'finance', label: 'Moliya', icon: 'money', groups: [{ items: [['Kassa', '/finance/kassa'], ["To'lovlar", '/finance/payments'], ["Qo'shimcha daromadlar", '/finance/incomes'], ['Xarajatlar', '/finance/expenses'], ['Ish haqi', '/finance/salaries'], ['Qarzdorlar', '/finance/debtors'], ['Ustama va KPI', '/finance/kpi'], ['Bonus va jarima', '/finance/bonus']] }] },
  { key: 'settings', label: 'Sozlamalar', icon: 'gear', groups: [
    { items: [['Umumiy sozlamalar', '/settings/general']] },
    { title: 'Ofis', items: [['Lavozimlar', '/settings/roles'], ['Xodimlar', '/settings/workers'], ['Xonalar', '/settings/rooms'], ['Bayram kunlari', '/settings/holidays'], ['Chek sozlama', '/settings/print'], ["To'lov turlari", '/settings/payment-types'], ['Sabablar', '/settings/reasons'], ['Teglar', '/settings/tags'], ['Chegirma turlari', '/settings/discount-categories']] },
    { title: "O'quv bo'limi", items: [['Fanlar', '/settings/courses'], ['Daraja testi', '/settings/level-test'], ['Ballar & Tangalar', '/settings/coins'], ['Imtihon shablonlar', '/settings/exam-templates'], ['Modullar', '/settings/modules'], ["Lug'atlar", '/settings/vocab'], ['Kutubxona', '/settings/library']] },
    { title: 'SMS', items: [['Sms sotib olish', '/settings/buy-sms'], ['Shablonlar', '/settings/sms-templates'], ['Auto sms', '/settings/auto-sms'], ['Chat sozlamalari', '/settings/chat']] },
    { title: 'Formalar', items: [['Oddiy forma', '/settings/forms-simple'], ['Lid formalar', '/settings/forms-lid'], ["O'qituvchi formasi", '/settings/forms-teacher'], ['Xodim formalari', '/settings/forms-worker'], ['Referral formalar', '/settings/referral']] },
    { title: 'Boshqa', items: [['Billing', '/billing'], ['Integratsiya', '/settings/integration'], ['Yangiliklar', '/settings/news'], ['Tadbirlar', '/settings/events'], ['Student app', '/settings/student-app'], ['Bot: ota-ona', '/settings/bot'], ['Bot: hisobot xodimlar', '/settings/bot-report'], ["Bot: ko'rishlar", '/settings/bot-permission']] },
  ] },
  { key: 'reports', label: 'Hisobotlar', icon: 'chart', groups: [
    { title: 'Moliyaviy hisobotlar', items: [['Pul oqimi', '/reports/cashflow'], ['Ish haqi ulushi tahlili', '/reports/salary-share'], ['Xarajatlar tahlili', '/reports/expense-analysis'], ["Qo'shimcha daromadlar tahlili", '/reports/income-analysis'], ['Chegirmalar tahlili', '/reports/discounts'], ["Yo'nalish bo'yicha daromad", '/reports/course-income']] },
    { title: "O'quvchilar hisobotlari", items: [['Ballar hisoboti', '/reports/scores'], ['Davomat umumiy hisobot', '/reports/attendance'], ["Xavfli o'quvchilar", '/reports/risky'], ['Guruhdan chiqish sabablari', '/reports/leavers'], ['Retention', '/reports/retention'], ['Imtihon hisoboti', '/reports/exams'], ['Tanga/Kristal hisoboti', '/reports/coins']] },
    { title: 'Lid hisobotlari', items: [['Lid hisobotlari', '/reports/lids'], ["Yo'qotish sabablari", '/reports/lost-lids'], ['Oylik oqim', '/reports/seasonal'], ['Lid manbalari', '/reports/lid-forms']] },
    { title: "O'qituvchilar", items: [['Samaradorlik reytingi', '/reports/teacher-rating'], ['Ustozlar samaradorligi', '/reports/teacher-efficiency'], ['Davomat sifati', '/reports/attendance-quality'], ['Guruh dolzarbligi', '/reports/group-relevance'], ['Imtihon va baholar sifati', '/reports/exam-quality']] },
    { title: 'Kommunikatsiya', items: [['SMS va xabarlar', '/reports/sms'], ["Qo'ng'iroqlar tahlili", '/reports/calls'], ['Telegram bot aktivligi', '/reports/telegram'], ['Student app aktivligi', '/reports/student-app'], ['Takliflar', '/reports/suggestions']] },
    { title: 'Tizim', items: [['Xodimlar faollik hisoboti', '/reports/worker-activity'], ['Xodimlar davomati (hisobot)', '/reports/worker-time'], ['Vazifalar bajarish hisoboti', '/reports/tasks-completion']] },
  ] },
  { key: 'wa', label: 'Xodimlar davomati', icon: 'users', href: '/worker-attendance' },
  { key: 'archive', label: 'Arxiv', icon: 'archive', groups: [{ items: M.ARCH_ITEMS.map(([l, k]) => [l, '/archive/' + k]) }] },
  { key: 'market', label: 'Market', icon: 'cart', href: '/market' },
];

export const routes = {
  '/': dashboard, '/lids': lids,
  '/students': students, '/students/:id': studentDetail,
  '/directions': directions, '/groups': groups, '/groups/:id': groupDetail,
  '/teachers': teachers, '/teachers/:id': teacherDetail,
  '/finance/kassa': F.kassa, '/finance/payments': F.payments, '/finance/incomes': F.incomes, '/finance/expenses': F.expenses, '/finance/salaries': F.salaries, '/finance/debtors': F.debtors, '/finance/kpi': F.kpi, '/finance/bonus': F.bonusFine,
  '/settings/general': T.general, '/settings/roles': T.roles, '/settings/workers': T.workers, '/settings/rooms': T.rooms, '/settings/holidays': T.holidays, '/settings/print': T.printSettings, '/settings/payment-types': T.paymentTypes, '/settings/reasons': T.reasons, '/settings/tags': T.tags, '/settings/discount-categories': T.discountCats,
  '/settings/courses': T.courses, '/settings/level-test': T.levelTest, '/settings/coins': T.coins, '/settings/exam-templates': T.examTemplates, '/settings/modules': T.modulesPage, '/settings/vocab': T.vocab, '/settings/library': T.library,
  '/settings/buy-sms': T.buySms, '/settings/sms-templates': T.smsTemplates, '/settings/auto-sms': T.autoSms, '/settings/chat': T.chatSettings,
  '/settings/forms-simple': T.formsSimple, '/settings/forms-lid': T.formsLid, '/settings/forms-teacher': T.formsTeacher, '/settings/forms-worker': T.formsWorker, '/settings/referral': T.referral,
  '/billing': T.billing, '/settings/integration': T.integration, '/settings/news': T.news, '/settings/events': T.events, '/settings/student-app': T.studentApp, '/settings/bot': T.botSettings, '/settings/bot-report': T.botReport, '/settings/bot-permission': T.botPermission,
  '/reports/cashflow': R.cashflow, '/reports/salary-share': R.salaryShare, '/reports/expense-analysis': R.expenseAnalysis, '/reports/income-analysis': R.incomeAnalysis, '/reports/discounts': R.discountReport, '/reports/course-income': R.courseIncome,
  '/reports/scores': R.scoreReport, '/reports/attendance': R.attendanceReport, '/reports/risky': R.riskyStudents, '/reports/leavers': R.leavers, '/reports/retention': R.retention, '/reports/exams': R.examReport, '/reports/coins': R.coinsReport,
  '/reports/lids': R.lidReport, '/reports/lost-lids': R.lostLids, '/reports/seasonal': R.seasonal, '/reports/lid-forms': R.lidForms,
  '/reports/teacher-rating': R.teacherRating, '/reports/teacher-efficiency': R.teacherEfficiency, '/reports/attendance-quality': R.attendanceQuality, '/reports/group-relevance': R.groupRelevance, '/reports/exam-quality': R.examQuality,
  '/reports/sms': R.smsList, '/reports/calls': R.calls, '/reports/telegram': R.telegramActivity, '/reports/student-app': R.studentAppActivity, '/reports/suggestions': R.suggestions,
  '/reports/worker-activity': R.workerActivity, '/reports/worker-time': R.workerTime, '/reports/tasks-completion': R.tasksCompletion,
  '/worker-attendance': M.workerAttendance, '/archive/:kind': M.archivePage, '/market': M.market, '/tasks': M.tasks, '/notifications': M.notifications, '/feedback': M.feedbackPage, '/profile': M.profile, '/404': M.notFound,
};
