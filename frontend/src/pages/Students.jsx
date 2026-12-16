import { useEffect, useMemo, useState } from "react";
import "./Students.css";
import { useTheme } from "../context/useTheme";

const STORAGE_KEY = "topex_students_with_status";

const STATUSES = [
  "O'qimoqda",
  "Akademik ta'til",
  "Boshqa",
  "Sinov darsida",
  "Akademik qarzdor",
];

const STATUS_CLASS = {
  "O'qimoqda": "studying",
  "Akademik ta'til": "holiday",
  "Boshqa": "other",
  "Sinov darsida": "trial",
  "Akademik qarzdor": "debtor",
};

const TAGS = [
  "9-sinf",
  "10-sinf",
  "Abituriyent",
  "Chegirmali",
  "VIP",
];

// Namuna ma'lumotlar.
// Haqiqiy talabalar ro'yxatingizni API yoki mavjud state orqali ulang.
const SAMPLE_STUDENTS = [
  {
    id: 1,
    name: "Nazarov Umid",
    status: "O'qimoqda",
    phone: "+998 99 116-21-60",
    emisId: "—",
    passport: "—",
    lcUpGroup: "—",
    group: "101-guruh",
  },
  {
    id: 2,
    name: "Ergasheva Nargiza",
    status: "O'qimoqda",
    phone: "+998 33 274-62-43",
    emisId: "—",
    passport: "—",
    lcUpGroup: "—",
    group: "101-guruh",
  },
  {
    id: 3,
    name: "Tursonova Nargiza",
    status: "O'qimoqda",
    phone: "+998 33 612-98-16",
    emisId: "—",
    passport: "—",
    lcUpGroup: "—",
    group: "102-guruh",
  },
  {
    id: 4,
    name: "Rahimov Javlon",
    status: "O'qimoqda",
    phone: "+998 93 893-65-93",
    emisId: "—",
    passport: "—",
    lcUpGroup: "—",
    group: "103-guruh",
  },
  {
    id: 5,
    name: "Yusupova Sevara",
    status: "O'qimoqda",
    phone: "+998 90 519-49-97",
    emisId: "—",
    passport: "—",
    lcUpGroup: "—",
    group: "104-guruh",
  },
  {
    id: 6,
    name: "Nazarov Sardor",
    status: "Akademik ta'til",
    phone: "+998 91 916-46-63",
    emisId: "—",
    passport: "—",
    lcUpGroup: "—",
    group: "105-guruh",
  },
  {
    id: 7,
    name: "Rahimov Sardor",
    status: "O'qimoqda",
    phone: "+998 33 338-62-47",
    emisId: "—",
    passport: "—",
    lcUpGroup: "—",
    group: "106-guruh",
  },
  {
    id: 8,
    name: "Qodirov Javlon",
    status: "O'qimoqda",
    phone: "+998 95 549-41-38",
    emisId: "—",
    passport: "—",
    lcUpGroup: "—",
    group: "107-guruh",
  },
];

const EMPTY_FORM = {
  name: "",
  jshshir: "",
  phone: "",
  passport: "",
  birthDate: "",
  gender: "",
  fatherName: "",
  fatherPhone: "",
  motherName: "",
  motherPhone: "",
  telegram: "",
  note: "",
  tags: [],
};

function readSavedStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : SAMPLE_STUDENTS;
  } catch {
    return SAMPLE_STUDENTS;
  }
}

function normalizeStudent(student, index) {
  return {
    ...student,
    id: student.id ?? student._id ?? index + 1,
    name:
      student.name ??
      student.fullName ??
      student.fish ??
      student.fio ??
      "Ismi kiritilmagan",
    status: STATUSES.includes(student.status)
      ? student.status
      : "O'qimoqda",
    phone: student.phone ?? "—",
    emisId: student.emisId ?? "—",
    passport: student.passport ?? student.jshshir ?? "—",
    lcUpGroup: student.lcUpGroup ?? "—",
    group: student.group ?? "—",
  };
}

export default function Students({
  students: externalStudents,
  onStudentsChange,
  onOpenStudent,
}) {
  const { dark } = useTheme();

  const [localStudents, setLocalStudents] = useState(readSavedStudents);
  const [activeStatus, setActiveStatus] = useState("Hammasi");
  const [search, setSearch] = useState("");
  const [editingStudent, setEditingStudent] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const isControlled = Array.isArray(externalStudents);

  const students = useMemo(() => {
    const source = isControlled ? externalStudents : localStudents;
    return source.map(normalizeStudent);
  }, [externalStudents, localStudents, isControlled]);

  useEffect(() => {
    if (!isControlled) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(localStudents));
    }
  }, [localStudents, isControlled]);

  const updateStudents = (updatedStudents) => {
    if (isControlled) {
      onStudentsChange?.(updatedStudents);
    } else {
      setLocalStudents(updatedStudents);
    }
  };

  const statusCounts = useMemo(() => {
    const counts = {
      Hammasi: students.length,
      "O'qimoqda": 0,
      "Akademik ta'til": 0,
      Boshqa: 0,
      "Sinov darsida": 0,
      "Akademik qarzdor": 0,
    };

    students.forEach((student) => {
      counts[student.status] = (counts[student.status] || 0) + 1;
    });

    return counts;
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesStatus =
        activeStatus === "Hammasi" || student.status === activeStatus;

      const q = search.trim().toLowerCase();

      const matchesSearch =
        !q ||
        student.name.toLowerCase().includes(q) ||
        String(student.phone).toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [students, activeStatus, search]);

  const changeStatus = (studentId, newStatus) => {
    const updated = students.map((student) =>
      String(student.id) === String(studentId)
        ? { ...student, status: newStatus }
        : student
    );
    updateStudents(updated);
  };

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setFormError("");
  };

  const toggleTag = (tag) => {
    setForm((current) => ({
      ...current,
      tags: current.tags.includes(tag)
        ? current.tags.filter((item) => item !== tag)
        : [...current.tags, tag],
    }));
  };

  const closeAddModal = () => {
    setAddModalOpen(false);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const saveNewStudent = (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setFormError("Talabaning F.I.O. sini kiriting.");
      return;
    }

    if (!/^\d{14}$/.test(form.jshshir)) {
      setFormError("JSHSHIR 14 ta raqamdan iborat bo'lishi kerak.");
      return;
    }

    if (!form.phone.trim()) {
      setFormError("O'quvchining telefon raqamini kiriting.");
      return;
    }

    if (!form.passport.trim()) {
      setFormError("Pasport yoki metrika ma'lumotini kiriting.");
      return;
    }

    if (!form.birthDate) {
      setFormError("Tug'ilgan sanani kiriting.");
      return;
    }

    if (!form.gender) {
      setFormError("Jinsni tanlang.");
      return;
    }

    if (!form.fatherPhone.trim() || !form.motherPhone.trim()) {
      setFormError("Ota va ona telefon raqamlarini kiriting.");
      return;
    }

    const newStudent = {
      id: `student-${Date.now()}`,
      name: form.name.trim(),
      status: "O'qimoqda",
      emisId: "—",
      phone: form.phone.trim(),
      passport: form.passport.trim(),
      jshshir: form.jshshir,
      lcUpGroup: "—",
      group: "—",
      birthDate: form.birthDate,
      gender: form.gender,
      fatherName: form.fatherName.trim(),
      fatherPhone: form.fatherPhone.trim(),
      motherName: form.motherName.trim(),
      motherPhone: form.motherPhone.trim(),
      telegram: form.telegram.trim(),
      note: form.note.trim(),
      tags: form.tags,
    };

    updateStudents([newStudent, ...students]);
    closeAddModal();
  };

  const openStudent = (student) => {
    if (onOpenStudent) {
      onOpenStudent(student);
      return;
    }
    setSelectedStudent(student);
  };

  const detail = (label, value) => (
    <div className="student-detail">
      <span>{label}</span>
      <strong>{value || "—"}</strong>
    </div>
  );

  return (
    <main className={`students-status-page ${dark ? "dark" : ""}`}>
      <header className="students-status-header">
        <div>
          <h1>Talabalar ro'yxati</h1>
          <p>Talabalar ma'lumotlari va holatini boshqarish</p>
        </div>

        <div className="students-header-actions">
          <input
            type="search"
            className="students-search-input"
            placeholder="Talabani qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button
            type="button"
            className="students-add-button"
            onClick={() => setAddModalOpen(true)}
          >
            <span>＋</span> Yangi talaba qo'shish
          </button>
        </div>
      </header>

      <section className="students-status-card">
        <div className="students-status-filters">
          <span className="students-status-title">Status:</span>

          <button
            type="button"
            className={`status-pill status-pill-all ${
              activeStatus === "Hammasi" ? "active" : ""
            }`}
            onClick={() => setActiveStatus("Hammasi")}
          >
            Hammasi <strong>{statusCounts.Hammasi}</strong>
          </button>

          {STATUSES.map((status) => (
            <button
              type="button"
              key={status}
              className={`status-pill status-pill-${STATUS_CLASS[status]} ${
                activeStatus === status ? "active" : ""
              }`}
              onClick={() => setActiveStatus(status)}
            >
              <span className="status-pill-dot" />
              {status}
              <strong>{statusCounts[status]}</strong>
            </button>
          ))}
        </div>

        <div className="students-status-total">Jami: {filteredStudents.length}</div>

        <div className="students-status-table-wrap">
          <table className="students-status-table">
            <thead>
              <tr>
                <th>T/R</th>
                <th>FISH</th>
                <th>STATUS</th>
                <th>EMIS ID</th>
                <th>TELEFON RAQAM</th>
                <th>JSHSHIR / PASSPORT</th>
                <th>LC-UP GURUH</th>
                <th>GURUHLAR</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map((student, index) => (
                <tr key={student.id}>
                  <td>{index + 1}</td>
                  <td>
                    <button
                      type="button"
                      className="student-name-link"
                      onClick={() => openStudent(student)}
                    >
                      {student.name}
                    </button>
                  </td>
                  <td>
                    <select
                      className={`student-status-select status-badge-${STATUS_CLASS[student.status]}`}
                      value={student.status}
                      onChange={(e) => changeStatus(student.id, e.target.value)}
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>{student.emisId}</td>
                  <td>{student.phone}</td>
                  <td>{student.passport}</td>
                  <td>{student.lcUpGroup}</td>
                  <td>{student.group}</td>
                </tr>
              ))}

              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan="8" className="students-status-empty">
                    Talabalar topilmadi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {addModalOpen && (
        <div
          className="student-add-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeAddModal();
          }}
        >
          <form className="student-add-modal" onSubmit={saveNewStudent}>
            <div className="student-add-modal-header">
              <h2>Yangi talaba qo'shish</h2>
              <button type="button" onClick={closeAddModal} aria-label="Yopish">
                ×
              </button>
            </div>

            <div className="student-add-modal-body">
              <div className="student-add-grid">
                <label>
                  F.I.O. *
                  <input
                    autoFocus
                    value={form.name}
                    onChange={(e) => updateForm("name", e.target.value)}
                    placeholder="Talabaning familiyasi, ismi, sharifi"
                  />
                </label>

                <label>
                  PNFL (JSHSHIR) *
                  <input
                    inputMode="numeric"
                    maxLength={14}
                    value={form.jshshir}
                    onChange={(e) =>
                      updateForm("jshshir", e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="14 ta raqam"
                  />
                </label>

                <label>
                  Telefon raqam (o'quvchinikini) *
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => updateForm("phone", e.target.value)}
                    placeholder="+998 __ ___-__-__"
                  />
                </label>

                <label>
                  Passport / Metrika seriya va raqami *
                  <input
                    value={form.passport}
                    onChange={(e) => updateForm("passport", e.target.value)}
                    placeholder="AA1234567 yoki I-TN1234567"
                  />
                </label>

                <label>
                  Tug'ilgan sana *
                  <input
                    type="date"
                    value={form.birthDate}
                    onChange={(e) => updateForm("birthDate", e.target.value)}
                  />
                </label>

                <label>
                  Jinsi
                  <select
                    value={form.gender}
                    onChange={(e) => updateForm("gender", e.target.value)}
                  >
                    <option value="">Tanlang...</option>
                    <option value="Erkak">Erkak</option>
                    <option value="Ayol">Ayol</option>
                  </select>
                </label>

                <label>
                  Ota F.I.O
                  <input
                    value={form.fatherName}
                    onChange={(e) => updateForm("fatherName", e.target.value)}
                  />
                </label>

                <label>
                  Ota telefon raqami *
                  <input
                    type="tel"
                    value={form.fatherPhone}
                    onChange={(e) => updateForm("fatherPhone", e.target.value)}
                  />
                </label>

                <label>
                  Ona F.I.O
                  <input
                    value={form.motherName}
                    onChange={(e) => updateForm("motherName", e.target.value)}
                  />
                </label>

                <label>
                  Ona telefon raqami *
                  <input
                    type="tel"
                    value={form.motherPhone}
                    onChange={(e) => updateForm("motherPhone", e.target.value)}
                  />
                </label>

                <label>
                  O'quvchining Telegrami
                  <input
                    value={form.telegram}
                    onChange={(e) => updateForm("telegram", e.target.value)}
                    placeholder="@username"
                  />
                </label>

                <label className="student-add-full">
                  Izoh
                  <textarea
                    rows="3"
                    value={form.note}
                    onChange={(e) => updateForm("note", e.target.value)}
                  />
                </label>

                <div className="student-add-full student-add-tags">
                  <span>Tag (Texnik bo'lim → Teglar)</span>
                  <div>
                    {TAGS.map((tag) => (
                      <label key={tag} className="student-add-tag-option">
                        <input
                          type="checkbox"
                          checked={form.tags.includes(tag)}
                          onChange={() => toggleTag(tag)}
                        />
                        {tag}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {formError && <p className="student-add-error">{formError}</p>}
            </div>

            <div className="student-add-modal-footer">
              <button
                type="button"
                className="student-add-cancel"
                onClick={closeAddModal}
              >
                Bekor qilish
              </button>
              <button type="submit" className="student-add-save">
                Saqlash
              </button>
            </div>
          </form>
        </div>
      )}

      {editingStudent && (
        <div
          className="students-status-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setEditingStudent(null);
          }}
        >
          <div className="students-status-modal">
            <h2>Talaba statusi</h2>
            <p>{editingStudent.name}</p>
            <select
              value={editingStudent.status}
              onChange={(e) =>
                setEditingStudent({ ...editingStudent, status: e.target.value })
              }
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <div className="students-status-modal-actions">
              <button
                className="students-status-cancel"
                onClick={() => setEditingStudent(null)}
              >
                Bekor qilish
              </button>
              <button
                className="students-status-save"
                onClick={() => {
                  changeStatus(editingStudent.id, editingStudent.status);
                  setEditingStudent(null);
                }}
              >
                Saqlash
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedStudent && (
        <div
          className="students-status-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedStudent(null);
          }}
        >
          <div
            className="students-status-modal student-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-details-title"
          >
            <div className="students-status-modal-header">
              <div>
                <h2 id="student-details-title">Talaba ma'lumotlari</h2>
                <p>{selectedStudent.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                aria-label="Yopish"
              >
                ×
              </button>
            </div>

            <div className="student-details-grid">
              {detail("Status", selectedStudent.status)}
              {detail("Telefon", selectedStudent.phone)}
              {detail("EMIS ID", selectedStudent.emisId)}
              {detail("Passport / JSHshir", selectedStudent.passport)}
              {detail("JSHshir", selectedStudent.jshshir)}
              {detail("LC-UP GURUH", selectedStudent.lcUpGroup)}
              {detail("Guruh", selectedStudent.group)}
              {detail("Tug'ilgan sana", selectedStudent.birthDate)}
              {detail("Jins", selectedStudent.gender)}
              {detail("Ota F.I.O.", selectedStudent.fatherName)}
              {detail("Ota telefon", selectedStudent.fatherPhone)}
              {detail("Ona F.I.O.", selectedStudent.motherName)}
              {detail("Ona telefon", selectedStudent.motherPhone)}
              {detail("Telegram", selectedStudent.telegram)}
              {detail("Yo'nalish", selectedStudent.direction)}
              {detail("O'qituvchi", selectedStudent.teacher)}
              {detail("Balans", selectedStudent.balance)}
            </div>

            {selectedStudent.note && (
              <div className="student-detail student-detail-full">
                <span>Izoh</span>
                <strong>{selectedStudent.note}</strong>
              </div>
            )}

            {selectedStudent.tags?.length > 0 && (
              <div className="student-details-tags">
                <span>Teglar</span>
                <div>
                  {selectedStudent.tags.map((tag) => (
                    <span key={tag} className="student-detail-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="students-status-modal-actions">
              <button
                type="button"
                className="students-status-cancel"
                onClick={() => setSelectedStudent(null)}
              >
                Yopish
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}