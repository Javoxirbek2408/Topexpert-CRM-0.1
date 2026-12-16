import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, BookOpen, Layers, Search, Users, Wallet } from "lucide-react";
import { useTheme } from "../context/useTheme";
import { initialStudents } from "../data/initialStudents";
import "./Directions.css";

const initialDirections = [
  {
    id: 1,
    name: "Aniq fanlar",
    description: "Matematika, fizika va informatika chuqurlashtirilgan",
    startDate: "02.09.2026",
    endDate: "30.06.2027",
    price: 700000,
    students: 24,
    subjects: [
      "Matematika (A/B) · 6s",
      "Fizika · 4s",
      "Informatika · 3s",
      "Ingliz tili (A/B) · 3s",
      "Ona tili va adabiyot · 3s",
    ],
    groups: ["101-guruh", "102-guruh"],
  },
  {
    id: 2,
    name: "Tabiiy fanlar",
    description: "Biologiya va kimyo chuqurlashtirilgan (tibbiyotga tayyorgarlik)",
    startDate: "02.09.2026",
    endDate: "30.06.2027",
    price: 700000,
    students: 22,
    subjects: [
      "Biologiya · 4s",
      "Kimyo · 4s",
      "Matematika (A/B) · 3s",
      "Ingliz tili (A/B) · 3s",
      "Ona tili va adabiyot · 3s",
    ],
    groups: ["103-guruh", "104-guruh"],
  },
  {
    id: 3,
    name: "Filologiya",
    description: "Tillar va ijtimoiy fanlar",
    startDate: "02.09.2026",
    endDate: "30.06.2027",
    price: 600000,
    students: 22,
    subjects: [
      "Ona tili va adabiyot · 5s",
      "Ingliz tili (A/B) · 5s",
      "Rus tili · 3s",
      "Tarix · 3s",
      "Geografiya · 2s",
    ],
    groups: ["105-guruh", "106-guruh"],
  },
  {
    id: 4,
    name: "IT va dasturlash",
    description: "Dasturlash, matematika, ingliz tili",
    startDate: "02.09.2026",
    endDate: "30.06.2027",
    price: 800000,
    students: 22,
    subjects: [
      "Informatika · 6s",
      "Matematika (A/B) · 4s",
      "Ingliz tili (A/B) · 3s",
      "Fizika · 2s",
    ],
    groups: ["107-guruh", "108-guruh"],
  },
];

const formatMoney = (value) =>
  new Intl.NumberFormat("uz-UZ").format(Number(value) || 0);

const emptyForm = {
  name: "",
  description: "",
  startDate: "02.09.2026",
  endDate: "30.06.2027",
  price: "",
  students: "0",
  subjects: "",
};

export default function Directions() {
  const { dark } = useTheme();

  const [directions, setDirections] = useState(() => {
    try {
      const saved = localStorage.getItem("topex-directions");
      return saved ? JSON.parse(saved) : initialDirections;
    } catch {
      return initialDirections;
    }
  });

  const [modal, setModal] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [groupName, setGroupName] = useState("");
    const [activeDirection, setActiveDirection] = useState(null);
        const [search, setSearch] = useState("");
            const studentRecords = (() => {
              try {
                const saved = localStorage.getItem("topex_students");
                const parsed = saved ? JSON.parse(saved) : initialStudents;
                return Array.isArray(parsed) ? parsed : initialStudents;
              } catch {
                return initialStudents;
              }
            })();

            const studentCount = studentRecords.length;

            const studentsByDirection = studentRecords.reduce(
              (map, student) => {
                const key = student.direction || "Belgilanmagan";
                map[key] = (map[key] || 0) + 1;
                return map;
              },
              {}
            );

  useEffect(() => {
      localStorage.setItem("topex-directions", JSON.stringify(directions));
    }, [directions]);

    const filteredDirections = directions.filter((direction) => {
      const query = search.trim().toLowerCase();
      if (!query) return true;

      return [
        direction.name,
        direction.description,
        ...direction.subjects,
        ...direction.groups,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });

    const totalGroups = directions.reduce(
        (sum, direction) => sum + direction.groups.length,
        0
      );
    const averagePrice = directions.length
      ? Math.round(
          directions.reduce((sum, direction) => sum + direction.price, 0) /
            directions.length
        )
      : 0;

    const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModal("direction");
  };

  const openEditModal = (direction) => {
    setEditingId(direction.id);
    setForm({
      name: direction.name,
      description: direction.description,
      startDate: direction.startDate,
      endDate: direction.endDate,
      price: String(direction.price),
      students: String(direction.students),
      subjects: direction.subjects.join(", "),
    });
    setModal("direction");
  };

  const saveDirection = (event) => {
    event.preventDefault();

    const directionData = {
      id: editingId ?? Date.now(),
      name: form.name.trim(),
      description: form.description.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      price: Number(form.price) || 0,
      students: Number(form.students) || 0,
      subjects: form.subjects
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      groups: editingId
        ? directions.find((item) => item.id === editingId)?.groups || []
        : [],
    };

    if (editingId) {
      setDirections((current) =>
        current.map((item) =>
          item.id === editingId ? directionData : item
        )
      );
    } else {
      setDirections((current) => [...current, directionData]);
    }

    setModal(null);
  };

  const deleteDirection = (id) => {
    const confirmed = window.confirm(
      "Ushbu yo‘nalishni o‘chirishni xohlaysizmi?"
    );

    if (!confirmed) return;

    setDirections((current) =>
      current.filter((item) => item.id !== id)
    );
  };

  const openGroupModal = (direction) => {
    setActiveDirection(direction);
    setGroupName("");
    setModal("group");
  };

  const createGroup = (event) => {
    event.preventDefault();

    const name = groupName.trim();
    if (!name || !activeDirection) return;

    setDirections((current) =>
      current.map((item) =>
        item.id === activeDirection.id
          ? { ...item, groups: [...item.groups, name] }
          : item
      )
    );

    setModal(null);
    setGroupName("");
    setActiveDirection(null);
  };

  return (
    <main className={`directions-page ${dark ? "dark" : ""}`}>
      <header className="directions-header">
        <div>
          <h1>Yo‘nalishlar</h1>
          <p>Ta’lim yo‘nalishlari, kurslar va ular tavsifi</p>
        </div>

        <button className="direction-primary-btn" onClick={openAddModal}>
          <Plus size={17} />
          Yangi yo‘nalish
        </button>
      </header>

            <section className="directions-summary">
              <div className="direction-stat">
                <div className="direction-stat-icon direction-stat-icon-blue">
                  <BookOpen size={20} />
                </div>
                <div className="direction-stat-content">
                  <span>Yo‘nalish</span>
                  <strong>{directions.length}</strong>
                </div>
              </div>

              <div className="direction-stat">
                <div className="direction-stat-icon direction-stat-icon-green">
                  <Users size={20} />
                </div>
                <div className="direction-stat-content">
                            <span>Talabalar</span>
                            <strong>{studentCount}</strong>
                          </div>
              </div>

              <div className="direction-stat">
                <div className="direction-stat-icon direction-stat-icon-amber">
                  <Layers size={20} />
                </div>
                <div className="direction-stat-content">
                  <span>Guruh</span>
                  <strong>{totalGroups}</strong>
                </div>
              </div>

              <div className="direction-stat">
                <div className="direction-stat-icon direction-stat-icon-violet">
                  <Wallet size={20} />
                </div>
                <div className="direction-stat-content">
                  <span>O‘rtacha narx</span>
                  <strong>{formatMoney(averagePrice)}</strong>
                </div>
              </div>
            </section>

            <section className="directions-panel">
              <div className="directions-toolbar">
                <div className="directions-toolbar-title">
                  <h2>Yo‘nalishlar</h2>
                  <span>
                    {filteredDirections.length} / {directions.length}
                  </span>
                </div>

                <div className="directions-toolbar-actions">
                  <label className="directions-search">
                    <Search size={15} />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Ism, fan yoki guruh bo‘yicha qidirish"
                    />
                  </label>

                  {search && (
                    <button
                      type="button"
                      className="directions-clear-btn"
                      onClick={() => setSearch("")}
                    >
                      Tozalash
                    </button>
                  )}
                </div>
              </div>

              <div className="directions-table-scroll">
          <table className="directions-table">
                      <colgroup>
                        <col style={{ width: "5%" }} />
                        <col style={{ width: "18%" }} />
                        <col style={{ width: "12%" }} />
                        <col style={{ width: "12%" }} />
                        <col style={{ width: "23%" }} />
                        <col style={{ width: "15%" }} />
                        <col style={{ width: "10%" }} />
                        <col style={{ width: "18%" }} />
                      </colgroup>

                      <thead>
              <tr>
                <th className="direction-number-col">T/R</th>
                <th>YO‘NALISH</th>
                <th>O‘QISH MUDDATI</th>
                <th>TO‘LOV SUMMASI</th>
                <th>O‘QUV REJASI (FANLAR)</th>
                <th>GURUHLAR</th>
                <th>O‘QUVCHILAR SONI</th>
                <th className="direction-actions-col"></th>
              </tr>
            </thead>

            <tbody>
              {filteredDirections.map((direction, index) => (
                <tr key={direction.id}>
                  <td className="direction-number-col">
                    {index + 1}
                  </td>

                  <td className="direction-name-cell">
                    <strong>{direction.name}</strong>
                    <span>{direction.description}</span>
                  </td>

                  <td className="direction-period-cell">
                    <span>{direction.startDate} —</span>
                    <span>{direction.endDate}</span>
                  </td>

                  <td className="direction-price-cell">
                    {formatMoney(direction.price)}
                  </td>

                  <td className="direction-subjects-cell">
                    <div className="direction-subjects">
                      {direction.subjects.map((subject, subjectIndex) => (
                        <span className="direction-subject-badge" key={subjectIndex}>
                          {subject}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td className="direction-groups-cell">
                    <div className="direction-groups">
                      {direction.groups.map((group, groupIndex) => (
                        <span className="direction-group-badge" key={groupIndex}>
                          {group}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td className="direction-students-cell">
                                      {studentsByDirection[direction.name] || 0}
                                    </td>

                  <td className="direction-actions-cell">
                    <div className="direction-row-actions">
                      <button
                        type="button"
                        className="direction-open-group-btn"
                        onClick={() => openGroupModal(direction)}
                        title="Guruh ochish"
                      >
                        <Plus size={15} />
                        Guruh ochish
                      </button>

                      <button
                        type="button"
                        className="direction-icon-btn"
                        onClick={() => openEditModal(direction)}
                        title="Tahrirlash"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        className="direction-icon-btn direction-delete-btn"
                        onClick={() => deleteDirection(direction.id)}
                        title="O‘chirish"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredDirections.length === 0 && (
                              <tr>
                                <td colSpan="8" className="directions-empty">
                                  {directions.length === 0 ? (
                                    <>
                                      <BookOpen size={30} />
                                      <span>Hozircha yo‘nalishlar mavjud emas.</span>
                                      <button onClick={openAddModal}>
                                        <Plus size={15} /> Yo‘nalish qo‘shish
                                      </button>
                                    </>
                                  ) : (
                                    <>
                                      <Search size={30} />
                                      <span>Qidiruv natijasi yo‘q.</span>
                                      <button onClick={() => setSearch("")}>
                                        Tozalash
                                      </button>
                                    </>
                                  )}
                                </td>
                              </tr>
                            )}
            </tbody>
          </table>
        </div>

        <footer className="directions-footer">
                  {filteredDirections.length !== directions.length
                    ? `Ko‘rsatilgan: ${filteredDirections.length} / Jami: ${directions.length}`
                    : `Jami: ${directions.length} yo‘nalish`}
                </footer>
      </section>

      {modal === "direction" && (
        <div className="direction-modal-overlay">
          <form className="direction-modal" onSubmit={saveDirection}>
            <div className="direction-modal-header">
              <h2>
                {editingId ? "Yo‘nalishni tahrirlash" : "Yangi yo‘nalish"}
              </h2>
              <button type="button" onClick={() => setModal(null)}>
                <X size={19} />
              </button>
            </div>

            <label>
              Yo‘nalish nomi
              <input
                required
                placeholder="Masalan: Aniq fanlar"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
              />
            </label>

            <label>
              Qisqacha ma’lumot
              <input
                placeholder="Yo‘nalish haqida"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </label>

            <div className="direction-form-grid">
              <label>
                Boshlanish sanasi
                <input
                  value={form.startDate}
                  onChange={(e) =>
                    setForm({ ...form, startDate: e.target.value })
                  }
                  placeholder="02.09.2026"
                />
              </label>

              <label>
                Tugash sanasi
                <input
                  value={form.endDate}
                  onChange={(e) =>
                    setForm({ ...form, endDate: e.target.value })
                  }
                  placeholder="30.06.2027"
                />
              </label>
            </div>

            <div className="direction-form-grid">
              <label>
                To‘lov summasi (so‘m)
                <input
                  required
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={(e) =>
                    setForm({ ...form, price: e.target.value })
                  }
                  placeholder="700000"
                />
              </label>

              <label>
                O‘quvchilar soni
                <input
                  type="number"
                  min="0"
                  value={form.students}
                  onChange={(e) =>
                    setForm({ ...form, students: e.target.value })
                  }
                />
              </label>
            </div>

            <label>
              Fanlar (vergul bilan ajrating)
              <textarea
                rows="3"
                placeholder="Matematika · 6s, Fizika · 4s, Informatika · 3s"
                value={form.subjects}
                onChange={(e) =>
                  setForm({ ...form, subjects: e.target.value })
                }
              />
            </label>

            <div className="direction-modal-actions">
              <button
                type="button"
                className="direction-cancel-btn"
                onClick={() => setModal(null)}
              >
                Bekor qilish
              </button>
              <button className="direction-save-btn" type="submit">
                Saqlash
              </button>
            </div>
          </form>
        </div>
      )}

      {modal === "group" && (
        <div className="direction-modal-overlay">
          <form className="direction-modal" onSubmit={createGroup}>
            <div className="direction-modal-header">
              <h2>Guruh ochish</h2>
              <button type="button" onClick={() => setModal(null)}>
                <X size={19} />
              </button>
            </div>

            <div className="direction-selected-info">
              <BookOpen size={18} />
              <span>
                Yo‘nalish: <strong>{activeDirection?.name}</strong>
              </span>
            </div>

            <label>
              Yangi guruh nomi
              <input
                required
                autoFocus
                placeholder="Masalan: 109-guruh"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
              />
            </label>

            <div className="direction-modal-actions">
              <button
                type="button"
                className="direction-cancel-btn"
                onClick={() => setModal(null)}
              >
                Bekor qilish
              </button>
              <button className="direction-save-btn" type="submit">
                <Plus size={16} /> Guruh ochish
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}