export const GROUPS_KEY = "topex_groups";
export const STUDENTS_KEY = "topex_students_with_status";
export const SCHOOL_DATA_EVENT = "topex-school-data";

export const STATUS_STUDYING = "O'qimoqda";
export const STATUS_LEAVE = "Akademik ta'til";

const STUDENT_STATUSES = new Set([STATUS_STUDYING, STATUS_LEAVE]);

export const initialGroups = [
  {
    id: 1,
    name: "101-guruh",
    direction: "Aniq fanlar",
    subjects: 5,
    students: 2,
    teacher: "Aziza Qodirova",
    price: 700000,
    room: "1-xona",
    startTime: "08:00",
    endTime: "13:00",
    yearStart: "2026-09-01",
    yearEnd: "2027-05-25",
    days: ["mon", "tue", "wed", "thu", "fri", "sat"],
    note: "",
    studentIds: [1, 2],
  },
  {
    id: 2,
    name: "102-guruh",
    direction: "Aniq fanlar",
    subjects: 5,
    students: 1,
    teacher: "Nodir Ro‘ziyev",
    price: 700000,
    room: "2-xona",
    startTime: "13:30",
    endTime: "18:30",
    yearStart: "2026-09-01",
    yearEnd: "2027-05-25",
    days: ["mon", "tue", "wed", "thu", "fri", "sat"],
    note: "",
    studentIds: [3],
  },
  {
    id: 3,
    name: "103-guruh",
    direction: "Tabiiy fanlar",
    subjects: 5,
    students: 1,
    teacher: "Gulnora Sobirova",
    price: 700000,
    room: "3-xona",
    startTime: "08:00",
    endTime: "13:00",
    yearStart: "2026-09-01",
    yearEnd: "2027-05-25",
    days: ["mon", "tue", "wed", "thu", "fri", "sat"],
    note: "",
    studentIds: [4],
  },
  {
    id: 4,
    name: "104-guruh",
    direction: "Tabiiy fanlar",
    subjects: 5,
    students: 1,
    teacher: "Jasur Tursunov",
    price: 700000,
    room: "4-xona",
    startTime: "13:30",
    endTime: "18:30",
    yearStart: "2026-09-01",
    yearEnd: "2027-05-25",
    days: ["mon", "tue", "wed", "thu", "fri", "sat"],
    note: "",
    studentIds: [5],
  },
  {
    id: 5,
    name: "105-guruh",
    direction: "Filologiya",
    subjects: 5,
    students: 1,
    teacher: "Feruza Ismoilova",
    price: 600000,
    room: "5-xona",
    startTime: "08:00",
    endTime: "13:00",
    yearStart: "2026-09-01",
    yearEnd: "2027-05-25",
    days: ["mon", "tue", "wed", "thu", "fri", "sat"],
    note: "",
    studentIds: [6],
  },
  {
    id: 6,
    name: "106-guruh",
    direction: "Filologiya",
    subjects: 5,
    students: 1,
    teacher: "Bobur Hamidov",
    price: 600000,
    room: "6-xona",
    startTime: "13:30",
    endTime: "18:30",
    yearStart: "2026-09-01",
    yearEnd: "2027-05-25",
    days: ["mon", "tue", "wed", "thu", "fri", "sat"],
    note: "",
    studentIds: [7],
  },
  {
    id: 7,
    name: "107-guruh",
    direction: "IT va dasturlash",
    subjects: 4,
    students: 1,
    teacher: "Shahlo Yunusova",
    price: 800000,
    room: "7-xona",
    startTime: "08:00",
    endTime: "13:00",
    yearStart: "2026-09-01",
    yearEnd: "2027-05-25",
    days: ["mon", "tue", "wed", "thu", "fri", "sat"],
    note: "",
    studentIds: [8],
  },
  {
    id: 8,
    name: "108-guruh",
    direction: "IT va dasturlash",
    subjects: 4,
    students: 0,
    teacher: "Otabek Nurmatov",
    price: 800000,
    room: "8-xona",
    startTime: "13:30",
    endTime: "18:30",
    yearStart: "2026-09-01",
    yearEnd: "2027-05-25",
    days: ["mon", "tue", "wed", "thu", "fri", "sat"],
    note: "",
    studentIds: [],
  },
];

export const initialStudents = [
  {
    id: 1,
    name: "Nazarov Umid",
    status: STATUS_STUDYING,
    phone: "+998 99 116-21-60",
    emisId: "—",
    passport: "—",
    lcUpGroup: "—",
    group: "101-guruh",
    direction: "Aniq fanlar",
    teacher: "Aziza Qodirova",
    balance: 0,
  },
  {
    id: 2,
    name: "Ergasheva Nargiza",
    status: STATUS_STUDYING,
    phone: "+998 33 274-62-43",
    emisId: "—",
    passport: "—",
    lcUpGroup: "—",
    group: "101-guruh",
    direction: "Aniq fanlar",
    teacher: "Aziza Qodirova",
    balance: 0,
  },
  {
    id: 3,
    name: "Tursonova Nargiza",
    status: STATUS_STUDYING,
    phone: "+998 33 612-98-16",
    emisId: "—",
    passport: "—",
    lcUpGroup: "—",
    group: "102-guruh",
    direction: "Aniq fanlar",
    teacher: "Nodir Ro‘ziyev",
    balance: 0,
  },
  {
    id: 4,
    name: "Rahimov Javlon",
    status: STATUS_STUDYING,
    phone: "+998 93 893-65-93",
    emisId: "—",
    passport: "—",
    lcUpGroup: "—",
    group: "103-guruh",
    direction: "Tabiiy fanlar",
    teacher: "Gulnora Sobirova",
    balance: 0,
  },
  {
    id: 5,
    name: "Yusupova Sevara",
    status: STATUS_STUDYING,
    phone: "+998 90 519-49-97",
    emisId: "—",
    passport: "—",
    lcUpGroup: "—",
    group: "104-guruh",
    direction: "Tabiiy fanlar",
    teacher: "Jasur Tursunov",
    balance: 0,
  },
  {
    id: 6,
    name: "Nazarov Sardor",
    status: STATUS_STUDYING,
    phone: "+998 91 916-46-63",
    emisId: "—",
    passport: "—",
    lcUpGroup: "—",
    group: "105-guruh",
    direction: "Filologiya",
    teacher: "Feruza Ismoilova",
    balance: 0,
  },
  {
    id: 7,
    name: "Rahimov Sardor",
    status: STATUS_STUDYING,
    phone: "+998 33 338-62-47",
    emisId: "—",
    passport: "—",
    lcUpGroup: "—",
    group: "106-guruh",
    direction: "Filologiya",
    teacher: "Bobur Hamidov",
    balance: 0,
  },
  {
    id: 8,
    name: "Qodirov Javlon",
    status: STATUS_STUDYING,
    phone: "+998 95 549-41-38",
    emisId: "—",
    passport: "—",
    lcUpGroup: "—",
    group: "107-guruh",
    direction: "IT va dasturlash",
    teacher: "Shahlo Yunusova",
    balance: 0,
  },
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function loadGroups() {
  return readJson(GROUPS_KEY, initialGroups);
}

export function saveGroups(groups) {
  localStorage.setItem(GROUPS_KEY, JSON.stringify(groups));
  window.dispatchEvent(new Event(SCHOOL_DATA_EVENT));
}

export function loadStudents() {
  return readJson(STUDENTS_KEY, initialStudents);
}

export function saveStudents(students) {
  localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
  window.dispatchEvent(new Event(SCHOOL_DATA_EVENT));
}

export function groupStatus(group) {
  if (!group) return STATUS_LEAVE;

  const start = new Date(`${group.yearStart}T00:00:00`);
  const end = new Date(`${group.yearEnd}T23:59:59`);
  const now = new Date();

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime()) ||
    now < start ||
    now > end
  ) {
    return STATUS_LEAVE;
  }

  return STATUS_STUDYING;
}

export function syncStudentStatuses(students, groups) {
  return students.map((student) => {
    const group = groups.find((item) => item.name === student.group);
    if (!group) return student;

    if (student.status !== "O'qimoqda") return student;

    const nextStatus = groupStatus(group);
    if (!STUDENT_STATUSES.has(student.status)) return student;

    return { ...student, status: nextStatus };
  });
}

export function commitGroups(groups, students = loadStudents()) {
  const nextGroups = Array.isArray(groups) ? groups : loadGroups();
  const nextStudents = syncStudentStatuses(students, nextGroups);

  saveGroups(nextGroups);
  saveStudents(nextStudents);

  return { groups: nextGroups, students: nextStudents };
}

export function assignStudentsToGroup(groupId, studentIds) {
  const groups = loadGroups();
  const students = loadStudents();
  const group = groups.find((item) => String(item.id) === String(groupId));

  if (!group) return;

  const ids = (studentIds || []).map(String);
  const updatedGroup = {
    ...group,
    studentIds: ids,
    students: ids.length,
  };

  const updatedStudents = students.map((student) => {
    if (ids.includes(String(student.id))) {
      return {
        ...student,
        group: group.name,
        status: groupStatus(group),
      };
    }

    if (student.group === group.name) {
      return {
        ...student,
        group: "—",
        status: STATUS_LEAVE,
      };
    }

    return student;
  });

  commitGroups(
    groups.map((item) =>
      String(item.id) === String(groupId) ? updatedGroup : item
    ),
    updatedStudents
  );
}

export function removeStudentFromGroup(groupId, studentId) {
  const groups = loadGroups();
  const students = loadStudents();
  const group = groups.find((item) => String(item.id) === String(groupId));

  if (!group) return;

  const ids = (group.studentIds || []).filter(
    (id) => String(id) !== String(studentId)
  );
  const updatedGroup = {
    ...group,
    studentIds: ids,
    students: ids.length,
  };

  const updatedStudents = students.map((student) => {
    if (String(student.id) !== String(studentId)) return student;
    if (student.group !== group.name) return student;

    const remaining = groups.find(
      (item) =>
        String(item.id) !== String(groupId) &&
        (item.studentIds || []).some((id) => String(id) === String(studentId))
    );

    return {
      ...student,
      group: remaining?.name || "—",
      status: remaining ? groupStatus(remaining) : STATUS_LEAVE,
    };
  });

  commitGroups(
    groups.map((item) =>
      String(item.id) === String(groupId) ? updatedGroup : item
    ),
    updatedStudents
  );
}

export function createGroup(group) {
  const groups = loadGroups();
  const newGroup = {
    ...group,
    id: Date.now(),
    students: 0,
    studentIds: [],
  };
  commitGroups([...groups, newGroup]);
  return newGroup;
}

export function updateGroup(group) {
  const groups = loadGroups();
  const updatedGroup = { ...group, students: group.studentIds?.length || 0 };
  commitGroups(
    groups.map((item) =>
      String(item.id) === String(group.id) ? updatedGroup : item
    )
  );
}