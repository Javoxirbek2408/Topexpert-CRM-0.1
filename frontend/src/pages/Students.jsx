import { useEffect, useMemo, useState } from "react";
import "./Students.css";
import { useTheme } from "../context/useTheme";
import StudentDetails from "./StudentDetails";
import {
  loadGroups,
  saveGroups,
  saveStudents,
  syncStudentStatuses,
  SCHOOL_DATA_EVENT,
} from "../data/schoolData";
import { initialStudents } from "../data/initialStudents";

const STORAGE_KEY = "topex_students_with_status";
const PAGE_SIZE = 25;

const formatMoney = (value) =>
  new Intl.NumberFormat("uz-UZ").format(Number(value) || 0);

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
    const parsed = saved ? JSON.parse(saved) : null;
    const base =
      Array.isArray(parsed) && parsed.length >= initialStudents.length
        ? parsed
        : initialStudents;

    return base.map((student) => {
      const sample = initialStudents.find(
        (item) => String(item.id) === String(student.id)
      );

      return { ...sample, ...student };
    });
  } catch {
    return initialStudents;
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
    const [groups, setGroups] = useState(loadGroups);
    const [activeStatus, setActiveStatus] = useState("Hammasi");
    const [search, setSearch] = useState("");
    const [editingStudent, setEditingStudent] = useState(null);
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [formError, setFormError] = useState("");
      const [selectedStudent, setSelectedStudent] = useState(null);
      const [groupFilter, setGroupFilter] = useState("");
      const [directionFilter, setDirectionFilter] = useState("");
      const [teacherFilter, setTeacherFilter] = useState("");
      const [tagFilter, setTagFilter] = useState("");
      const [onlyDebtors, setOnlyDebtors] = useState(false);
      const [page, setPage] = useState(1);

    const isControlled = Array.isArray(externalStudents);

    const students = useMemo(() => {
      const source = isControlled ? externalStudents : localStudents;
      return source.map(normalizeStudent);
    }, [externalStudents, localStudents, isControlled]);

    useEffect(() => {
      if (isControlled) return;

      const sync = () => {
            const nextGroups = loadGroups();
            if (!localStorage.getItem("topex_groups")) {
              saveGroups(nextGroups);
            }
            const nextStudents = syncStudentStatuses(readSavedStudents(), nextGroups);
            setLocalStudents(nextStudents);
            setGroups(nextGroups);
          };

      sync();
      window.addEventListener(SCHOOL_DATA_EVENT, sync);
      return () => window.removeEventListener(SCHOOL_DATA_EVENT, sync);
    }, [isControlled]);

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

    const deleteStudent = (student) => {
      const confirmed = window.confirm(
        `"${student.name}" talabasi arxivga qo‘shilsinmi?`
      );

      if (!confirmed) return;

      updateStudents(
        students.filter((item) => String(item.id) !== String(student.id))
      );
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

  const allTags = useMemo(() => {
      return Array.from(
        new Set(
          students.flatMap((student) => (student.tags || []).map((tag) => tag))
        )
      );
    }, [students]);

    const groupOptions = useMemo(
      () => Array.from(new Set(students.map((student) => student.group).filter(Boolean))),
      [students]
    );

    const directionOptions = useMemo(
      () =>
        Array.from(
          new Set(students.map((student) => student.direction).filter(Boolean))
        ),
      [students]
    );

    const teacherOptions = useMemo(
      () =>
        Array.from(
          new Set(students.map((student) => student.teacher).filter(Boolean))
        ),
      [students]
    );

    const debtorCount = useMemo(
      () => students.filter((student) => Number(student.balance) < 0).length,
      [students]
    );

    const filteredStudents = useMemo(() => {
      return students.filter((student) => {
        const matchesStatus =
          activeStatus === "Hammasi" || student.status === activeStatus;

        const matchesGroup =
          !groupFilter || student.group === groupFilter;

        const matchesDirection =
          !directionFilter || student.direction === directionFilter;

        const matchesTeacher =
          !teacherFilter || student.teacher === teacherFilter;

        const matchesTag =
          !tagFilter || (student.tags || []).includes(tagFilter);

        const matchesDebtors =
          !onlyDebtors || Number(student.balance) < 0;

        const q = search.trim().toLowerCase();

        const matchesSearch =
          !q ||
          student.name.toLowerCase().includes(q) ||
          String(student.phone).toLowerCase().includes(q) ||
          String(student.group || "").toLowerCase().includes(q) ||
          String(student.direction || "").toLowerCase().includes(q) ||
          String(student.teacher || "").toLowerCase().includes(q);

        return (
          matchesStatus &&
          matchesGroup &&
          matchesDirection &&
          matchesTeacher &&
          matchesTag &&
          matchesDebtors &&
          matchesSearch
        );
      });
    }, [
      students,
      activeStatus,
      search,
      groupFilter,
      directionFilter,
      teacherFilter,
      tagFilter,
      onlyDebtors,
    ]);

    const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
      const currentPage = Math.min(page, totalPages);
      const pageStudents = filteredStudents.slice(
        (currentPage - 1) * PAGE_SIZE,
        currentPage * PAGE_SIZE
      );

      const resetFilters = () => {
    setGroupFilter("");
    setDirectionFilter("");
    setTeacherFilter("");
    setTagFilter("");
    setOnlyDebtors(false);
    setActiveStatus("Hammasi");
    setSearch("");
    setPage(1);
  };

  const exportCSV = () => {
    const headers = [
      "T/R",
      "FISH",
      "STATUS",
      "EMIS ID",
      "TELEFON",
      "JSHSHIR / PASSPORT",
      "LC-UP GURUH",
      "GURUH",
      "YO'NALISH",
      "BALANS",
    ];

    const rows = filteredStudents.map((student, index) => [
      index + 1,
      student.name,
      student.status,
      student.emisId,
      student.phone,
      student.passport,
      student.lcUpGroup,
      student.group,
      student.direction || "",
      student.balance,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(";")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "talabalar-royxati.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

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

    const detailStudent = selectedStudent
      ? {
          ...selectedStudent,
          emis: selectedStudent.emisId ?? selectedStudent.emis ?? "—",
          lcUp: selectedStudent.lcUpGroup ?? selectedStudent.lcUp ?? "—",
          balance: Number(selectedStudent.balance) || 0,
        }
      : null;

    const handleUpdateStudent = (updated) => {
      if (isControlled) {
        onStudentsChange?.(
          students.map((student) =>
            String(student.id) === String(updated.id) ? updated : student
          )
        );
      } else {
        const next = localStudents.map((student) =>
          String(student.id) === String(updated.id) ? updated : student
        );
        setLocalStudents(next);
        saveStudents(next);
      }
      setSelectedStudent(updated);
    };

    if (selectedStudent) {
      return (
        <StudentDetails
          student={detailStudent}
          groups={groups}
          onBack={() => setSelectedStudent(null)}
          onUpdate={handleUpdateStudent}
          onUpdateGroups={(nextGroups) => {
            setGroups(nextGroups);
            saveGroups(nextGroups);
          }}
        />
      );
    }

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
                      className="students-sms-button"
                      onClick={() =>
                        alert(`SMS yuboriladi: ${filteredStudents.length} ta talaba.`)
                      }
                    >
                      SMS ({filteredStudents.length})
                    </button>

                    <button
                      type="button"
                      className="students-export-button"
                      onClick={exportCSV}
                    >
                      Eksport
                    </button>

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

                  <div className="students-status-filters-row">
                    <label>
                      Guruh
                      <select
                        value={groupFilter}
                        onChange={(event) => setGroupFilter(event.target.value)}
                      >
                        <option value="">Barcha guruhlar</option>
                        {groupOptions.map((group) => (
                          <option key={group} value={group}>
                            {group}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      Yo'nalish
                      <select
                        value={directionFilter}
                        onChange={(event) => setDirectionFilter(event.target.value)}
                      >
                        <option value="">Barcha yo'nalishlar</option>
                        {directionOptions.map((direction) => (
                          <option key={direction} value={direction}>
                            {direction}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      O'qituvchi
                      <select
                        value={teacherFilter}
                        onChange={(event) => setTeacherFilter(event.target.value)}
                      >
                        <option value="">Barcha o'qituvchilar</option>
                        {teacherOptions.map((teacher) => (
                          <option key={teacher} value={teacher}>
                            {teacher}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      Tag
                      <select
                        value={tagFilter}
                        onChange={(event) => setTagFilter(event.target.value)}
                      >
                        <option value="">Barcha taglar</option>
                        {allTags.map((tag) => (
                          <option key={tag} value={tag}>
                            {tag}
                          </option>
                        ))}
                      </select>
                    </label>

                    <button
                      type="button"
                      className={`students-debtor-button ${onlyDebtors ? "active" : ""}`}
                      onClick={() => setOnlyDebtors((current) => !current)}
                    >
                      Qarzdorlar <strong>{debtorCount}</strong>
                    </button>

                    <button
                      type="button"
                      className="students-reset-filters"
                      onClick={resetFilters}
                    >
                      Tozalash
                    </button>
                  </div>

                  <div className="students-status-total">
                    Jami: {filteredStudents.length}
                    {totalPages > 1 && ` · Sahifa ${currentPage} / ${totalPages}`}
                  </div>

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
                                                <th>BALANS</th>
                                                <th>AMALLAR</th>
                                              </tr>
                            </thead>

                            <tbody>
                              {pageStudents.map((student, index) => (
                                <tr key={student.id}>
                                  <td>{(currentPage - 1) * PAGE_SIZE + index + 1}</td>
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
                  <td>
                    <div className="students-group-cell">
                      <strong>{student.group}</strong>
                      {student.direction && <small>{student.direction}</small>}
                    </div>
                  </td>
                  <td>
                    <div
                      className={`students-balance ${
                        Number(student.balance) < 0 ? "negative" : ""
                      }`}
                    >
                      {formatMoney(student.balance)}
                                          </div>
                                        </td>
                                        <td>
                                          <button
                                            type="button"
                                            className="students-row-delete"
                                            title="Arxivga"
                                            onClick={() => deleteStudent(student)}
                                          >
                                            🗑
                                          </button>
                                        </td>
                                      </tr>
              ))}

              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan="10" className="students-status-empty">
                                      Talabalar topilmadi.
                                    </td>
                </tr>
              )}
            </tbody>
          </table>
                  </div>

                  {totalPages > 1 && (
                    <div className="students-pagination">
                      <span>
                        Sahifa {currentPage} / {totalPages}
                      </span>
                      <div className="students-pagination-buttons">
                        <button
                          type="button"
                          disabled={currentPage === 1}
                          onClick={() => setPage((current) => Math.max(1, current - 1))}
                        >
                          ←
                        </button>
                        {Array.from({ length: totalPages }, (_, index) => (
                          <button
                            key={index + 1}
                            type="button"
                            className={currentPage === index + 1 ? "active" : ""}
                            onClick={() => setPage(index + 1)}
                          >
                            {index + 1}
                          </button>
                        ))}
                        <button
                          type="button"
                          disabled={currentPage === totalPages}
                          onClick={() =>
                            setPage((current) => Math.min(totalPages, current + 1))
                          }
                        >
                          →
                        </button>
                      </div>
                    </div>
                  )}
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