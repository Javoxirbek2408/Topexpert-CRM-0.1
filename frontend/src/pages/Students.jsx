import { useState, useEffect, useMemo, useRef } from "react";
import {
  Download,
    Plus,
    MessageSquare,
    Trash2,
    X,
    RotateCcw,
    ChevronDown,
    Check,
} from "lucide-react";
import "./Students.css";
import StudentDetails from "./StudentDetails";
import { initialDirections } from "../data/initialDirections";
import { useTheme } from "../context/useTheme";

const STORAGE_KEY = "topex_students";

const initialStudents = [
  { id: 1, name: "Yusupov Shaxzod", emis: "—", phone: "+998 93 578-65-30", passport: "—", lcUp: "—", group: "101-guruh", direction: "Aniq fanlar", teacher: "Aziza Qodirova", balance: -700000, tag: "Faol", status: "Faol" },
  { id: 2, name: "Abdullayev Umid", emis: "—", phone: "+998 94 737-32-62", passport: "—", lcUp: "—", group: "102-guruh", direction: "Aniq fanlar", teacher: "Nodir Ro‘ziyev", balance: 0, tag: "Faol", status: "Faol" },
  { id: 3, name: "Yusupov Vali", emis: "—", phone: "+998 91 170-99-29", passport: "—", lcUp: "—", group: "103-guruh", direction: "Tabiiy fanlar", teacher: "Gulnora Sobirova", balance: 0, tag: "Faol", status: "Faol" },
  { id: 4, name: "Nazarov Rustam", emis: "—", phone: "+998 88 785-34-10", passport: "—", lcUp: "—", group: "104-guruh", direction: "Tabiiy fanlar", teacher: "Jasur Tursunov", balance: 0, tag: "Faol", status: "Faol" },
  { id: 5, name: "Rahimov Umid", emis: "—", phone: "+998 33 311-43-90", passport: "—", lcUp: "—", group: "105-guruh", direction: "Filologiya", teacher: "Feruza Ismoilova", balance: 0, tag: "Faol", status: "Faol" },
  { id: 6, name: "Aliyeva Lola", emis: "—", phone: "+998 88 608-71-33", passport: "—", lcUp: "—", group: "106-guruh", direction: "Filologiya", teacher: "Bobur Hamidov", balance: 0, tag: "Faol", status: "Faol" },
  { id: 7, name: "Karimova Malika", emis: "—", phone: "+998 90 927-21-71", passport: "—", lcUp: "—", group: "107-guruh", direction: "IT va dasturlash", teacher: "Shahlo Yunusova", balance: -400000, tag: "Faol", status: "Faol" },
  { id: 8, name: "Rahimov Otabek", emis: "—", phone: "+998 99 893-45-31", passport: "—", lcUp: "—", group: "108-guruh", direction: "IT va dasturlash", teacher: "Otabek Nurmatov", balance: 0, tag: "Faol", status: "Faol" },
  { id: 9, name: "Yusupova Sevara", emis: "—", phone: "+998 91 280-80-20", passport: "—", lcUp: "—", group: "101-guruh", direction: "Aniq fanlar", teacher: "Aziza Qodirova", balance: 0, tag: "Yangi", status: "Faol" },
  { id: 10, name: "Toshmatov Aziz", emis: "—", phone: "+998 97 111-22-33", passport: "—", lcUp: "—", group: "102-guruh", direction: "Aniq fanlar", teacher: "Nodir Ro‘ziyev", balance: -250000, tag: "Faol", status: "Faol" },
];

const money = (value) =>
  new Intl.NumberFormat("uz-UZ").format(value);

const uniqueValues = (students, key) =>
  [...new Set(students.map((student) => student[key]).filter(Boolean))];

function FilterSelect({ value, onChange, placeholder, options }) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);

  const selectedIndex = options.findIndex((option) => option.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;
  const isPlaceholder = selectedIndex < 0;

  useEffect(() => {
    if (!open) return undefined;

    const handleOutsideClick = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [open]);

  const openMenu = () => {
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };

  const closeMenu = () => setOpen(false);

  const selectOption = (option) => {
    onChange(option.value);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const handleButtonKeyDown = (event) => {
    if (!open) {
      if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openMenu();
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(options.length - 1, index + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(0, index - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const option = options[activeIndex];
      if (option) selectOption(option);
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeMenu();
    } else if (event.key === "Tab") {
      closeMenu();
    }
  };

  return (
    <div ref={containerRef} className={`filter-select ${open ? "is-open" : ""}`}>
      <button
        ref={buttonRef}
        type="button"
        className="filter-select-button"
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={handleButtonKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className={isPlaceholder ? "filter-select-placeholder" : "filter-select-label"}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown size={14} className="filter-select-chevron" />
      </button>

      {open && (
        <div className="filter-select-menu" role="listbox">
          {options.map((option, index) => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={`filter-select-option ${isSelected ? "is-selected" : ""} ${
                  index === activeIndex ? "is-active" : ""
                }`}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => selectOption(option)}
              >
                <span>{option.label}</span>
                {isSelected && <Check size={14} className="filter-select-check" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function Students() {
  const { dark } = useTheme();

  const [students, setStudents] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialStudents;
    } catch {
      return initialStudents;
    }
  });

  const directions = (() => {
      try {
        const saved = localStorage.getItem("topex-directions");
        const parsed = saved ? JSON.parse(saved) : initialDirections;
        return Array.isArray(parsed) ? parsed : initialDirections;
      } catch {
        return initialDirections;
      }
    })();

  const [nameSearch, setNameSearch] = useState("");
  const [phoneSearch, setPhoneSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("");
  const [directionFilter, setDirectionFilter] = useState("");
    const [tagFilter, setTagFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [debtorsOnly, setDebtorsOnly] = useState(false);

  const [modal, setModal] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    group: "",
    direction: "",
    teacher: "",
    passport: "",
    emis: "",
    balance: "0",
    tag: "Faol",
      });

      const directionOptions = [
        { value: "", label: "Yo‘nalish belgilanmagan" },
        ...directions.map((direction) => ({
          value: direction.name,
          label: direction.name,
        })),
        ...(form.direction &&
        !directions.some((direction) => direction.name === form.direction)
          ? [{ value: form.direction, label: form.direction }]
          : []),
      ];

      const groupOptions = [
        { value: "", label: "Guruh belgilanmagan" },
        ...[
          ...new Set(
            directions.flatMap((direction) => direction.groups || [])
          ),
        ].map((group) => ({ value: group, label: group })),
        ...(form.group &&
        !directions.some((direction) =>
          (direction.groups || []).includes(form.group)
        )
          ? [{ value: form.group, label: form.group }]
          : []),
      ];

      useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    } catch (error) {
      console.error("Talabalarni saqlashda xatolik:", error);
    }
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const nameMatch = student.name
        .toLowerCase()
        .includes(nameSearch.toLowerCase());

      const phoneMatch = student.phone
        .toLowerCase()
        .includes(phoneSearch.toLowerCase());

      return (
        nameMatch &&
        phoneMatch &&
        (!groupFilter || student.group === groupFilter) &&
        (!directionFilter || student.direction === directionFilter) &&
        (!tagFilter || student.tag === tagFilter) &&
        (!statusFilter || student.status === statusFilter) &&
        (!debtorsOnly || student.balance < 0)
      );
    });
  }, [
    students,
    nameSearch,
    phoneSearch,
    groupFilter,
        directionFilter,
        tagFilter,
    statusFilter,
    debtorsOnly,
  ]);

  const resetFilters = () => {
    setNameSearch("");
    setPhoneSearch("");
    setGroupFilter("");
    setDirectionFilter("");
        setTagFilter("");
    setStatusFilter("");
    setDebtorsOnly(false);
  };

  const addStudent = (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.phone.trim()) {
      alert("Talabaning ismi va telefon raqamini kiriting.");
      return;
    }

    const newStudent = {
      id: Date.now(),
      name: form.name.trim(),
      emis: form.emis.trim() || "—",
      phone: form.phone.trim(),
      passport: form.passport.trim() || "—",
      lcUp: "—",
      group: form.group || "Guruh belgilanmagan",
      direction: form.direction || "Belgilanmagan",
      teacher: form.teacher || "Belgilanmagan",
      balance: Number(form.balance) || 0,
      tag: form.tag,
      status: "Faol",
    };

    setStudents((current) => [newStudent, ...current]);
    setForm({
      name: "",
      phone: "",
      group: "",
      direction: "",
      teacher: "",
      passport: "",
      emis: "",
      balance: "0",
      tag: "Faol",
    });
    setModal("");
  };

  const deleteStudent = (student) => {
    const confirmed = window.confirm(
      `${student.name} ro‘yxatdan o‘chirilsinmi?`
    );

    if (confirmed) {
      setStudents((current) =>
        current.filter((item) => item.id !== student.id)
      );
    }
  };

  const exportCSV = () => {
    const headers = [
      "T/R",
      "FISH",
      "EMIS ID",
      "TELEFON RAQAM",
      "JSHSHIR / PASSPORT",
      "LC-UP GURUH",
      "GURUHLAR",
      "BALANS",
      "O‘QITUVCHILAR",
    ];

    const rows = filteredStudents.map((student, index) => [
      index + 1,
      student.name,
      student.emis,
      student.phone,
      student.passport,
      student.lcUp,
      `${student.group} | ${student.direction}`,
      student.balance,
      student.teacher,
    ]);

    const csvCell = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [headers, ...rows]
      .map((row) => row.map(csvCell).join(";"))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "topex-talabalar.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const openAddModal = () => {
    setModal("add");
  };

  const openStudent = (student) => {
      setSelectedStudent(student);
      setModal("");
    };

    const handleUpdateStudent = (updatedStudent) => {
      setStudents((current) =>
        current.map((student) =>
          student.id === updatedStudent.id ? updatedStudent : student
        )
      );

      setSelectedStudent((current) =>
        current && current.id === updatedStudent.id ? updatedStudent : current
      );
    };

    if (selectedStudent) {
      return (
        <StudentDetails
          student={selectedStudent}
          onBack={() => setSelectedStudent(null)}
          onUpdate={handleUpdateStudent}
        />
      );
    }

    return (
    <div className={`students-page ${dark ? "dark" : ""}`}>
      <div className="students-topbar">
        <h1>Talabalar ro‘yxati</h1>

        <div className="students-actions">
          <button
            className="student-action-btn"
            onClick={() => setModal("sms")}
          >
            <MessageSquare size={16} />
            SMS ({filteredStudents.length})
          </button>

          <button className="student-action-btn" onClick={exportCSV}>
            <Download size={16} />
            Eksport
          </button>

          <button
            className="student-add-btn"
            onClick={openAddModal}
          >
            <Plus size={17} />
            Yangi talaba qo‘shish
          </button>
        </div>
      </div>

      <section className="students-panel">
        <div className="students-filters">
          <input
            type="text"
            placeholder="Ism bo‘yicha"
            value={nameSearch}
            onChange={(e) => setNameSearch(e.target.value)}
          />

          <input
            type="text"
            placeholder="Telefon raqam bo‘yicha"
            value={phoneSearch}
            onChange={(e) => setPhoneSearch(e.target.value)}
          />

          <FilterSelect
                      value={groupFilter}
                      onChange={setGroupFilter}
                      placeholder="Guruh tanlang"
                      options={uniqueValues(students, "group").map((value) => ({
                        value,
                        label: value,
                      }))}
                    />

                    <FilterSelect
                      value={directionFilter}
                      onChange={setDirectionFilter}
                      placeholder="Yo‘nalish bo‘yicha"
                      options={uniqueValues(students, "direction").map((value) => ({
                        value,
                        label: value,
                      }))}
                    />

                    <FilterSelect
                                          value={tagFilter}
                      onChange={setTagFilter}
                      placeholder="Tag bo‘yicha"
                      options={uniqueValues(students, "tag").map((value) => ({
                        value,
                        label: value,
                      }))}
                    />

                    <FilterSelect
                      value={statusFilter}
                      onChange={setStatusFilter}
                      placeholder="Barcha talabalar"
                      options={[
                        { value: "Faol", label: "Faol talabalar" },
                        { value: "Nofaol", label: "Nofaol talabalar" },
                      ]}
                    />
        </div>

        <div className="students-filter-bottom">
          <label className="debtors-checkbox">
            <input
              type="checkbox"
              checked={debtorsOnly}
              onChange={(e) => setDebtorsOnly(e.target.checked)}
            />
            <span>Qarzdorlar</span>
          </label>

          <button className="students-reset-btn" onClick={resetFilters}>
            <RotateCcw size={14} />
            Tozalash
          </button>
        </div>

        <div className="students-total">
          Jami: {filteredStudents.length}
        </div>

        <div className="students-table-wrapper">
          <table className="students-table">
            <thead>
              <tr>
                <th>T/R</th>
                <th>FISH</th>
                <th>EMIS ID</th>
                <th>TELEFON RAQAM</th>
                <th>JSHSHIR / PASSPORT</th>
                <th>LC-UP GURUH</th>
                <th>GURUHLAR</th>
                                <th>BALANS</th>
                                <th></th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map((student, index) => (
                <tr
                  key={student.id}
                  onClick={() => openStudent(student)}
                  style={{ cursor: "pointer" }}
                >
                  <td>{index + 1}</td>

                  <td>
                    <button
                                          className="student-name-link"
                                          onClick={(event) => {
                                            event.stopPropagation();
                                            openStudent(student);
                                          }}
                                        >
                                          {student.name}
                                        </button>
                  </td>

                  <td>{student.emis}</td>
                  <td>{student.phone}</td>
                  <td>{student.passport}</td>
                  <td>{student.lcUp}</td>

                  <td>
                    <span className="student-group-badge">
                      {student.group} | {student.direction}
                    </span>
                  </td>

                  <td
                    className={
                      student.balance < 0
                        ? "student-balance negative"
                        : "student-balance positive"
                    }
                  >
                    {money(student.balance)}
                  </td>

                  <td>
                                      <div className="student-row-actions">
                                        <button
                                          title="O‘chirish"
                                          onClick={(event) => {
                                            event.stopPropagation();
                                            deleteStudent(student);
                                          }}
                                        >
                                          <Trash2 size={16} />
                                        </button>
                                      </div>
                                    </td>
                </tr>
              ))}

              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan="9" className="students-no-results">
                    Talabalar topilmadi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modal === "add" && (
        <div className="student-modal-overlay" onMouseDown={(e) => {
          if (e.target === e.currentTarget) setModal("");
        }}>
          <form className="student-modal" onSubmit={addStudent}>
            <div className="student-modal-header">
              <h2>Yangi talaba qo‘shish</h2>
              <button type="button" onClick={() => setModal("")}>
                <X size={20} />
              </button>
            </div>

            <div className="student-form-grid">
              <label>
                F.I.SH. *
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="Talaba ismi"
                />
              </label>

              <label>
                              Telefon raqami *
                              <input
                                type="tel"
                                inputMode="tel"
                                required
                                value={form.phone}
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    phone: e.target.value.replace(/[^\d\s()+()-]/g, ""),
                                  })
                                }
                                placeholder="+998 90 123-45-67"
                              />
                            </label>

                            <label>
                              EMIS ID
                              <input
                                inputMode="numeric"
                                value={form.emis}
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    emis: e.target.value.replace(/\D/g, ""),
                                  })
                                }
                                placeholder="EMIS ID"
                              />
                            </label>

              <label>
                JSHSHIR / Passport
                <input
                  value={form.passport}
                  onChange={(e) =>
                    setForm({ ...form, passport: e.target.value })
                  }
                  placeholder="Passport raqami"
                />
              </label>

              <label>
                              Guruh
                              <select
                                value={form.group}
                                onChange={(e) =>
                                  setForm({ ...form, group: e.target.value })
                                }
                              >
                                {groupOptions.map((option, index) => (
                                  <option
                                    key={`${option.value}-${index}`}
                                    value={option.value}
                                  >
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            </label>

                            <label>
                              Yo‘nalish
                              <select
                                value={form.direction}
                                onChange={(e) =>
                                  setForm({ ...form, direction: e.target.value })
                                }
                              >
                                {directionOptions.map((option, index) => (
                                  <option
                                    key={`${option.value}-${index}`}
                                    value={option.value}
                                  >
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                            </label>

              <label>
                O‘qituvchi
                <input
                  value={form.teacher}
                  onChange={(e) =>
                    setForm({ ...form, teacher: e.target.value })
                  }
                  placeholder="O‘qituvchi ismi"
                />
              </label>

              <label>
                              Balans
                              <input
                                type="number"
                                inputMode="numeric"
                                value={form.balance}
                                onChange={(e) =>
                                  setForm({
                                    ...form,
                                    balance: e.target.value.replace(/[^\d.-]/g, ""),
                                  })
                                }
                              />
                            </label>
            </div>

            <div className="student-modal-footer">
              <button
                type="button"
                className="student-cancel-btn"
                onClick={() => setModal("")}
              >
                Bekor qilish
              </button>

              <button type="submit" className="student-save-btn">
                Talabani saqlash
              </button>
            </div>
          </form>
        </div>
      )}

      {modal === "sms" && (
        <div className="student-modal-overlay" onMouseDown={(e) => {
          if (e.target === e.currentTarget) setModal("");
        }}>
          <div className="student-modal">
            <div className="student-modal-header">
              <h2>SMS yuborish</h2>
              <button onClick={() => setModal("")}>
                <X size={20} />
              </button>
            </div>

            <p className="student-sms-info">
              Tanlangan filtr bo‘yicha {filteredStudents.length} ta
              talaba ro‘yxati tayyor.
            </p>

            <textarea
              className="student-sms-textarea"
              placeholder="SMS matnini kiriting..."
              rows={4}
            />

            <div className="student-modal-footer">
              <button
                className="student-cancel-btn"
                onClick={() => setModal("")}
              >
                Yopish
              </button>
              <button
                className="student-save-btn"
                onClick={() =>
                  alert("SMS yuborish uchun SMS xizmatining API ulanishi kerak.")
                }
              >
                SMS yuborish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}