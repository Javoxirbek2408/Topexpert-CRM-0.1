
// Topex School — demo ma'lumotlar (frontend uchun)
export const directions = [
  { id: 1, name: "Aniq fanlar" },
  { id: 2, name: "Tabiiy fanlar" },
  { id: 3, name: "Filologiya" },
  { id: 4, name: "IT va dasturlash" },
];

export const stages = [
  { id: 1, name: "Ariza" },
  { id: 2, name: "Qo'ng'iroq" },
  { id: 3, name: "Xabar berildi" },
  { id: 4, name: "Sinov darsi" },
  { id: 5, name: "Uchrashuv belgilandi" },
  { id: 6, name: "Uchrashuv amalga oshirildi" },
  { id: 7, name: "Taklif qilindi" },
  { id: 8, name: "Kutilmoqda" },
  { id: 9, name: "To'lov kutilmoqda" },
  { id: 10, name: "Qisman to'lov qildi" },
  { id: 11, name: "To'liq to'lov" },
  { id: 12, name: "Rad qildi" },
];

export const teachers = [
  { id: 1, fullname: "Bobur Hamidov", subject: "Aniq fanlar", phone: "+998 90 111 11 11" },
  { id: 2, fullname: "Malika Saidova", subject: "Filologiya", phone: "+998 91 222 22 22" },
  { id: 3, fullname: "Davron Ergashev", subject: "IT va dasturlash", phone: "+998 93 333 33 33" },
  { id: 4, fullname: "Aziza Qodirova", subject: "Tabiiy fanlar", phone: "+998 94 444 44 44" },
  { id: 5, fullname: "Nodir Ro'ziyev", subject: "Aniq fanlar", phone: "+998 95 555 55 55" },
  { id: 6, fullname: "Gulnora Sobirova", subject: "Filologiya", phone: "+998 97 666 66 66" },
  { id: 7, fullname: "Jasur Tursunov", subject: "IT va dasturlash", phone: "+998 99 777 77 77" },
  { id: 8, fullname: "Feruza Ismoilova", subject: "Tabiiy fanlar", phone: "+998 90 888 88 88" },
  { id: 9, fullname: "Shahlo Yun", subject: "Filologiya", phone: "+998 91 999 99 99" },
  { id: 10, fullname: "Mirzohid Solijonov", subject: "IT va dasturlash", phone: "+998 93 000 00 00" },
];

// Ustozning o'qishda turgan guruhlari. Ust 3 ta ustoz barcha guruhlarni qo'llab-quvvatlaydi.
export const teacherGroups = {
  1: [1, 2, 3, 4, 5, 6, 7, 8],
  2: [1, 2, 3, 4, 5, 6, 7, 8],
  3: [1, 2, 3, 4, 5, 6, 7, 8],
  4: [],
  5: [],
  6: [],
  7: [],
  8: [],
  9: [],
  10: [],
};

const groupSeeds = [
  { id: 1, name: "101-guruh", directionId: 1, teacherId: 1, students: 12, price: 350000 },
  { id: 2, name: "102-guruh", directionId: 1, teacherId: 2, students: 12, price: 350000 },
  { id: 3, name: "103-guruh", directionId: 2, teacherId: 3, students: 11, price: 300000 },
  { id: 4, name: "104-guruh", directionId: 2, teacherId: 1, students: 11, price: 300000 },
  { id: 5, name: "105-guruh", directionId: 3, teacherId: 2, students: 11, price: 300000 },
  { id: 6, name: "106-guruh", directionId: 3, teacherId: 3, students: 11, price: 300000 },
  { id: 7, name: "107-guruh", directionId: 4, teacherId: 1, students: 11, price: 400000 },
  { id: 8, name: "108-guruh", directionId: 4, teacherId: 2, students: 11, price: 400000 },
];

export const groups = groupSeeds.map((g) => ({
  ...g,
  days: ["Fri", "Sat"],
  time: "16:00-17:30",
  startDate: "2026-09-01",
  archived: false,
}));

const firstNames = [
  "Abdullo", "Ahmed", "Aziz", "Bobur", "Dilshod", "Farhod", "Haris", "Ilhom",
  "Javohir", "Kamron", "Laziz", "Madiyar", "Nodir", "Odil", "Rahmat", "Sardor",
  "Tohir", "Umid", "Vali", "Yusuf", "Zakir", "Aziza", "Dilnoza", "Elnura",
  "Gulnora", "Jamila", "Malika", "Nafisa", "Oysha", "Saida",
];

const lastNames = [
  "Karimov", "Aliyev", "Yusupov", "Rahimov", "Toshmuhammedov", "Ergashev",
  "Saidova", "Xolmirzayev", "Karimova", "Rasulova", "Sattorov", "Vokhidov",
  "Jalolov", "Tojiyev", "Yangiboyev", "Memonov", "Hudoyberdiev", "Orzipov",
  "Nigmatov", "Safarov",
];

const students = [];
const enrollments = [];

groupSeeds.forEach((g) => {
  for (let n = 0; n < g.students; n += 1) {
    const i = students.length;
    const status = i < 69 ? "Aktiv" : i < 77 ? "Sinov" : "Muzlatilgan";
    const balance = i < 27 ? -500000 : i === 27 ? -1250000 : 0;
    students.push({
      id: i + 1,
      name: `${firstNames[i % firstNames.length]} ${lastNames[(i * 5) % lastNames.length]}`,
      phone: `+998 9${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9][i % 10]} ${String(1000000 + i).slice(0, 7)}`,
      groupIds: [g.id],
      status,
      gender: i % 2 === 0 ? "erkak" : "ayol",
      birthDate: `20${19 + (i % 7)}-${String(1 + (i % 12)).padStart(2, "0")}-${String(1 + (i % 27)).padStart(2, "0")}`,
      balance,
      archived: false,
    });
    enrollments.push({
      id: i + 1,
      studentId: i + 1,
      groupId: g.id,
      status,
      joinedAt: `2026-${i < 30 ? "09" : "10"}-${String(1 + (i % 27)).padStart(2, "0")}`,
    });
  }
});

export { students, enrollments };

// Davomat: faol o'quvchilar uchun 12 ish kuni. 54 ta 80%+, 15 ta past.
const attendanceDates = [];
{
  const d = new Date(2026, 8, 1);
  while (attendanceDates.length < 12) {
    if (d.getDay() !== 0) attendanceDates.push(`2026-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
    d.setDate(d.getDate() + 1);
  }
}

export const attendance = students.flatMap((s, idx) => {
  if (s.status !== "Aktiv") return [];
  const present = idx < 54 ? 10 : 7;
  return Array.from({ length: 12 }, (_, i) => ({
    id: idx * 12 + i + 1,
    studentId: s.id,
    groupId: s.groupIds[0],
    date: attendanceDates[i],
    status: i < present ? "Keldi" : "Kelmadi",
  }));
});

export const leads = Array.from({ length: 70 }, (_, i) => {
  let stageId;
  if (i < 25) stageId = 5;
  else if (i < 33) stageId = i % 2 === 0 ? 11 : 12;
  else stageId = [1, 2, 3, 4, 6, 7, 8, 9, 10][(i - 33) % 9];

  return {
    id: i + 1,
    name: `${firstNames[i % firstNames.length]} ${lastNames[(i * 3) % lastNames.length]} Lid`,
    phone: `+998 9${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9][i % 10]} ${String(2000000 + i).slice(0, 7)}`,
    stageId,
    source: ["Instagram", "Telegram", "Qo'ng'iroq", "Tanish orqali", "Sayt"][i % 5],
    createdAt: `2026-${i < 35 ? "09" : "10"}-${String(1 + (i % 27)).padStart(2, "0")}`,
    archived: false,
  };
});

export const workers = [
  { id: 1, fullname: "Admin Topex", role: "Administrator", phone: "+998 90 000 00 01" },
  { id: 2, fullname: "Dilfuza Karimova", role: "Call-operator", phone: "+998 90 000 00 02" },
  { id: 3, fullname: "Sherzod Aliyev", role: "Kassir", phone: "+998 90 000 00 03" },
  { id: 4, fullname: "Madina Rasulova", role: "O'quv bo'limi", phone: "+998 90 000 00 04" },
];

export const workerAttendance = workers.map((w) => ({
  id: 1000 + w.id,
  workerId: w.id,
  date: "2026-12-15",
  came: "08:55",
  left: "",
}));

export const payments = Array.from({ length: 75 }, (_, i) => ({
  id: i + 1,
  studentId: (i % 90) + 1,
  groupId: 1 + ((i * 3) % 8),
  amount: 250000 + (i % 3) * 50000,
  type: "Naqd",
  date: `2026-${i < 40 ? "09" : "10"}-${String(1 + (i % 27)).padStart(2, "0")}`,
  note: "",
}));

export const charges = Array.from({ length: 180 }, (_, i) => ({
  id: i + 1,
  studentId: (i % 90) + 1,
  groupId: 1 + ((i * 5) % 8),
  month: i % 2 === 0 ? "2026-09" : "2026-10",
  amount: 300000,
}));

export const expenses = Array.from({ length: 18 }, (_, i) => ({
  id: i + 1,
  categoryId: 1 + (i % 5),
  amount: 5000000 + i * 700000,
  date: `2026-${i < 10 ? "09" : "10"}-${String(1 + (i % 27)).padStart(2, "0")}`,
  note: "",
}));

export const salaries = Array.from({ length: 4 }, (_, i) => ({
  id: i + 1,
  workerId: i + 1,
  amount: 4000000 + i * 500000,
  date: `2026-${i < 2 ? "09" : "10"}-25`,
  note: "",
}));

export const incomes = [
  { id: 1, amount: 1200000, date: "2026-09-12", note: "Qo'shimcha to'lov" },
  { id: 2, amount: 800000, date: "2026-10-12", note: "Donor hissa" },
];

export const settings = [
  { id: 1, center: "Topex School", name: "Topex School", currency: "so'm", plan: "Standart" },
];

export const dashboard = {
  month: "Dekabr 2026",
  stats: [
    { label: "Faol o'quvchilar", value: "1,248", change: "+12.5%", pillTone: "green", icon: "students", tone: "green" },
    { label: "O'qituvchilar soni", value: "32", change: "94%", pillTone: "green", icon: "teachers", tone: "blue" },
    { label: "Faol guruhlar", value: "46", change: "88%", pillTone: "green", icon: "groups", tone: "purple" },
    { label: "Oylik tushum rejasi", value: "92%", change: "248.5M so'm", pillTone: "green", icon: "revenue", tone: "yellow" },
  ],
  ratings: {
    teachers: [
      { name: "Dostonbek Ergashev", detail: "Aniq fanlar · 8 guruh", value: 98, color: "bg-emerald-500" },
      { name: "Kamola Xasanova", detail: "Filologiya · 7 guruh", value: 95, color: "bg-blue-500" },
      { name: "Shoxrux Olimov", detail: "IT va dasturlash · 6 guruh", value: 92, color: "bg-purple-500" },
      { name: "Dilshod Rahimov", detail: "Tabiiy fanlar · 5 guruh", value: 89, color: "bg-amber-500" },
    ],
    students: [
      { name: "Sardorbek Alimov", detail: "101-guruh", value: 99, color: "bg-emerald-500" },
      { name: "Zarina Umarova", detail: "102-guruh", value: 96, color: "bg-blue-500" },
      { name: "Malika Qodirova", detail: "103-guruh", value: 94, color: "bg-purple-500" },
      { name: "Bekzod Tursunov", detail: "104-guruh", value: 91, color: "bg-amber-500" },
    ],
    lessons: [
      { name: "Frontend React", detail: "24 o'quvchi · 6 guruh", value: 97, color: "bg-emerald-500" },
      { name: "UI/UX Dizayn", detail: "18 o'quvchi · 5 guruh", value: 95, color: "bg-blue-500" },
      { name: "Ingliz tili (IELTS)", detail: "22 o'quvchi · 4 guruh", value: 93, color: "bg-purple-500" },
      { name: "Backend Node.js", detail: "16 o'quvchi · 3 guruh", value: 90, color: "bg-amber-500" },
    ],
  },
  chart: [
    { day: "Dush", income: 3200 },
    { day: "Sesh", income: 5800 },
    { day: "Chor", income: 5100 },
    { day: "Pay", income: 7600 },
    { day: "Juma", income: 5300 },
    { day: "Shan", income: 7400 },
    { day: "Yak", income: 9200 },
  ],
};

export const mockData = {
  dashboard,
  directions,
  stages,
  teachers,
  groups,
  students,
  enrollments,
  attendance,
  leads,
  workers,
  workerAttendance,
  payments,
  charges,
  expenses,
  salaries,
  incomes,
  settings,
};

export const directionName = (id) => directions.find((d) => d.id === id)?.name || "—";
export const stageName = (id) => stages.find((s) => s.id === id)?.name || "—";
export const teacherName = (id) => teachers.find((t) => t.id === id)?.fullname || "—";
export const studentById = (id) => students.find((s) => s.id === Number(id));
