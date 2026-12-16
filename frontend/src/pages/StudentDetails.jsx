import { useState } from "react";
import {
  ArrowLeft,
  Pencil,
  Mail,
  Wallet,
  Plus,
  Trash2,
  Coins,
  Gem,
  X,
} from "lucide-react";
import "./StudentDetails.css";
import { useTheme } from "../context/useTheme";

const tabs = [
  "Guruhlar",
  "To‘lovlar",
  "Eslatma",
  "Chegirma",
  "Imtihonlar",
  "Tarix",
  "SMS",
  "Qo‘ng‘iroqlar",
  "Tanga/Kristal hisoboti",
];

const initialGroups = [
  {
    id: 1,
    name: "101-guruh",
    teacher: "Aziza Qodirova",
    subjects: [
      { name: "Matematika", level: "A guruh", teacher: "Aziza Qodirova" },
      { name: "Fizika", level: "", teacher: "Nodir Ro‘ziyev" },
      { name: "Informatika", level: "", teacher: "Otabek Nurmatov" },
      { name: "Ingliz tili", level: "B guruh", teacher: "Malika Saidova" },
      { name: "Ona tili va adabiyot", level: "", teacher: "Feruza Ismoilova" },
    ],
    days: "Dushanba, Seshanba, Chorshanba, Payshanba, Juma, Shanba",
    time: "08:00 - 13:00",
    direction: "Aniq fanlar",
    status: "Aktiv",
    addedDate: "2026-09-05",
    startDate: "2026-09-01",
    price: 700000,
  },
];

const money = (value) =>
  new Intl.NumberFormat("uz-UZ").format(Number(value) || 0);

export default function StudentDetails({
  student,
  onBack,
  onUpdate,
}) {
  const { dark } = useTheme();

  const [activeTab, setActiveTab] = useState("Guruhlar");
  const [groups, setGroups] = useState(() => {
    if (!student) return initialGroups;

    const seed = initialGroups[0];
    const matchesSeed =
      student.group === seed.name &&
      student.direction === seed.direction &&
      student.teacher === seed.teacher;

    if (matchesSeed) return initialGroups;

    return [
      {
        id: 1,
        name: student.group || "Guruh belgilanmagan",
        teacher: student.teacher || "Belgilanmagan",
        subjects: [],
        days: "Belgilanmagan",
        time: "Belgilanmagan",
        direction: student.direction || "Belgilanmagan",
        status: "Aktiv",
        addedDate: new Date().toISOString().slice(0, 10),
        startDate: new Date().toISOString().slice(0, 10),
        price: 0,
      },
    ];
  });
  const [showEdit, setShowEdit] = useState(false);
  const [showGroup, setShowGroup] = useState(false);

  const [editForm, setEditForm] = useState({
    name: student?.name || "",
    phone: student?.phone || "",
    passport: student?.passport === "—" ? "" : student?.passport || "",
    emis: student?.emis === "—" ? "" : student?.emis || "",
  });

  const [newGroup, setNewGroup] = useState({
    name: "",
    direction: "",
    teacher: "",
    price: "",
  });

  if (!student) return null;

  const initials = student.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const saveStudent = (event) => {
    event.preventDefault();

    onUpdate?.({
      ...student,
      ...editForm,
      passport: editForm.passport || "—",
      emis: editForm.emis || "—",
    });

    setShowEdit(false);
  };

  const addGroup = (event) => {
    event.preventDefault();

    if (!newGroup.name.trim()) return;

    setGroups((current) => [
      ...current,
      {
        id: Date.now(),
        name: newGroup.name,
        teacher: newGroup.teacher || "Belgilanmagan",
        subjects: [],
        days: "Belgilanmagan",
        time: "Belgilanmagan",
        direction: newGroup.direction || "Belgilanmagan",
        status: "Aktiv",
        addedDate: new Date().toISOString().slice(0, 10),
        startDate: new Date().toISOString().slice(0, 10),
        price: Number(newGroup.price) || 0,
      },
    ]);

    setNewGroup({
      name: "",
      direction: "",
      teacher: "",
      price: "",
    });

    setShowGroup(false);
  };

  const removeGroup = (id) => {
    if (window.confirm("Talabani ushbu guruhdan chiqarasizmi?")) {
      setGroups((current) => current.filter((group) => group.id !== id));
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "Guruhlar":
        return (
          <div className="student-groups-content">
            <div className="student-groups-list">
              {groups.map((group) => (
                <article className="student-group-card" key={group.id}>
                  <div className="student-group-title">
                    {group.name}
                  </div>

                  <div className="student-group-info">
                    <span>Sinf rahbari:</span>
                    <span>{group.teacher}</span>
                  </div>

                  <div className="student-subject-heading">Fanlari:</div>

                  {group.subjects.map((subject, index) => (
                    <div className="student-subject-row" key={index}>
                      <span>
                        {subject.name}
                        {subject.level && (
                          <small className="student-level-badge">
                            {subject.level}
                          </small>
                        )}
                      </span>
                      <span>{subject.teacher}</span>
                    </div>
                  ))}

                  <div className="student-group-info student-days">
                    <span>Dars kunlari:</span>
                    <span>{group.days}</span>
                  </div>

                  <div className="student-group-info">
                    <span>Vaqt:</span>
                    <span>{group.time}</span>
                  </div>

                  <div className="student-group-info">
                    <span>Yo‘nalishi:</span>
                    <span>
                      <small className="student-direction-badge">
                        {group.direction}
                      </small>
                    </span>
                  </div>

                  <div className="student-group-divider" />

                  <div className="student-group-info">
                    <span>Holati:</span>
                    <span>
                      <small className="student-status-badge">
                        {group.status}
                      </small>
                    </span>
                  </div>

                  <div className="student-group-info">
                    <span>Guruhga qo‘shilgan sana:</span>
                    <span>{group.addedDate}</span>
                  </div>

                  <div className="student-group-info">
                    <span>Boshlanish sanasi:</span>
                    <span>{group.startDate}</span>
                  </div>

                  <div className="student-group-info">
                    <span>Guruh narxi:</span>
                    <strong>{money(group.price)} so‘m</strong>
                  </div>

                  <div className="student-group-actions">
                    <button
                      type="button"
                      onClick={() =>
                        alert("Davomat va baho sahifasi keyingi bosqichda ulanadi.")
                      }
                    >
                      Davomat &amp; Baho
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        alert("Guruh holatini boshqarish keyingi bosqichda ulanadi.")
                      }
                    >
                      Holat
                    </button>
                    <button
                      type="button"
                      className="student-group-delete"
                      title="Guruhdan chiqarish"
                      onClick={() => removeGroup(group.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              ))}

              {groups.length === 0 && (
                <div className="student-details-empty">
                  Talaba hozircha hech qaysi guruhga biriktirilmagan.
                </div>
              )}
            </div>

            <button
              className="student-add-group-inline"
              onClick={() => setShowGroup(true)}
            >
              <Plus size={16} /> Guruhga qo‘shish
            </button>
          </div>
        );

      case "To‘lovlar":
        return (
          <div className="student-tab-placeholder">
            <Wallet size={28} />
            <h3>To‘lovlar tarixi</h3>
            <p>Talabaning to‘lovlari va qarzdorlik ma’lumotlari shu yerda ko‘rsatiladi.</p>
            <strong>{money(student.balance)} so‘m balans</strong>
          </div>
        );

      case "Eslatma":
        return (
          <div className="student-tab-placeholder">
            <h3>Eslatmalar</h3>
            <p>Talaba haqida eslatmalar shu bo‘limda saqlanadi.</p>
          </div>
        );

      case "Chegirma":
        return (
          <div className="student-tab-placeholder">
            <h3>Chegirmalar</h3>
            <p>Talabaga berilgan chegirmalar tarixi.</p>
          </div>
        );

      case "Imtihonlar":
        return (
          <div className="student-tab-placeholder">
            <h3>Imtihonlar</h3>
            <p>Imtihon natijalari hozircha mavjud emas.</p>
          </div>
        );

      case "Tarix":
        return (
          <div className="student-tab-placeholder">
            <h3>O‘zgarishlar tarixi</h3>
            <p>Talaba profilidagi o‘zgarishlar shu yerda ko‘rsatiladi.</p>
          </div>
        );

      case "SMS":
        return (
          <div className="student-tab-placeholder">
            <Mail size={28} />
            <h3>SMS tarixi</h3>
            <p>Yuborilgan SMS xabarlari tarixi.</p>
          </div>
        );

      case "Qo‘ng‘iroqlar":
        return (
          <div className="student-tab-placeholder">
            <h3>Qo‘ng‘iroqlar tarixi</h3>
            <p>Talaba bilan bog‘liq qo‘ng‘iroqlar tarixi.</p>
          </div>
        );

      default:
        return (
          <div className="student-tab-placeholder">
            <Coins size={28} />
            <h3>Tanga va kristal hisoboti</h3>
            <p>Talabaning tanga va kristallari bo‘yicha hisoboti.</p>
          </div>
        );
    }
  };

  return (
    <div className={`student-details-page ${dark ? "dark" : ""}`}>
      <button className="student-back-button" onClick={onBack}>
        <ArrowLeft size={17} />
        Talabalar ro‘yxatiga qaytish
      </button>

      <div className="student-details-layout">
        <aside className="student-profile-card">
          <div className="student-profile-heading">
            <div className="student-avatar">{initials}</div>
            <div>
              <h2>{student.name}</h2>
              <span>ID: {student.id}</span>
            </div>
          </div>

          <div className="student-profile-badges">
            <span
              className={`profile-balance-badge ${
                student.balance < 0 ? "is-negative" : ""
              }`}
            >
              {money(student.balance)} balans (so‘m)
            </span>
            <span className="profile-coins-badge">
              38 ta tanga <Coins size={13} />
            </span>
            <span className="profile-gems-badge">
              3 ta kristal <Gem size={13} />
            </span>
          </div>

          <div className="student-personal-info">
            <div><span>EMIS ID:</span><strong>{student.emis || "—"}</strong></div>
            <div><span>LC-UP guruh:</span><strong>{student.lcUp || "—"}</strong></div>
            <div><span>JSHSHIR:</span><strong>{student.passport || "—"}</strong></div>
            <div><span>Passport:</span><strong>—</strong></div>
            <div><span>Telefon raqam:</span><strong>{student.phone}</strong></div>
            <div><span>Ota-ona telefoni:</span><strong>—</strong></div>
            <div><span>Tug‘ilgan sana:</span><strong>2012-06-25</strong></div>
            <div><span>Jinsi:</span><strong>Erkak</strong></div>
            <div><span>Manzil:</span><strong>Toshkent sh.</strong></div>
            <div><span>Otasi:</span><strong>—</strong></div>
            <div><span>Onasi:</span><strong>—</strong></div>
            <div><span>Telegram:</span><strong>—</strong></div>
            <div><span>Talaba qo‘shilgan:</span><strong>2026-09-09</strong></div>
            <div>
              <span>Teglar:</span>
              <strong><small className="student-discount-badge">Chegirmali</small></strong>
            </div>
            <div><span>Izoh:</span><strong>—</strong></div>
          </div>

          <div className="student-profile-actions">
            <button onClick={() => setShowEdit(true)}>
              <Pencil size={15} /> Tahrirlash
            </button>
            <button onClick={() => setActiveTab("SMS")}>
              <Mail size={15} /> SMS
            </button>
            <button
              className="student-payment-button"
              onClick={() => setActiveTab("To‘lovlar")}
            >
              <Wallet size={15} /> To‘lov
            </button>
            <button onClick={() => setActiveTab("Chegirma")}>
              Chegirma
            </button>
            <button onClick={() => setShowGroup(true)}>
              <Plus size={15} /> Guruhga
            </button>
          </div>
        </aside>

        <section className="student-details-main">
          <nav className="student-details-tabs">
            {tabs.map((tab) => (
              <button
                key={tab}
                className={activeTab === tab ? "active" : ""}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </nav>

          <div className="student-details-tab-content">
            {renderTabContent()}
          </div>
        </section>
      </div>

      {showEdit && (
        <div className="student-details-overlay">
          <form className="student-details-modal" onSubmit={saveStudent}>
            <div className="student-details-modal-heading">
              <h3>Talaba ma’lumotlarini tahrirlash</h3>
              <button type="button" onClick={() => setShowEdit(false)}>
                <X size={19} />
              </button>
            </div>

            <label>
              F.I.SH.
              <input
                placeholder="Talaba ismi"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              />
            </label>
            <label>
              Telefon raqam
              <input
                type="tel"
                inputMode="tel"
                placeholder="+998 90 123-45-67"
                value={editForm.phone}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    phone: e.target.value.replace(/[^\d\s()+()-]/g, ""),
                  })
                }
              />
            </label>
            <label>
              EMIS ID
              <input
                inputMode="numeric"
                placeholder="EMIS ID"
                value={editForm.emis}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    emis: e.target.value.replace(/\D/g, ""),
                  })
                }
              />
            </label>
            <label>
              JSHSHIR / Passport
              <input
                placeholder="Passport raqami"
                value={editForm.passport}
                onChange={(e) => setEditForm({ ...editForm, passport: e.target.value })}
              />
            </label>

            <button className="student-details-save" type="submit">
              Saqlash
            </button>
          </form>
        </div>
      )}

      {showGroup && (
        <div className="student-details-overlay">
          <form className="student-details-modal" onSubmit={addGroup}>
            <div className="student-details-modal-heading">
              <h3>Talabani guruhga qo‘shish</h3>
              <button type="button" onClick={() => setShowGroup(false)}>
                <X size={19} />
              </button>
            </div>

            <label>
              Guruh nomi
              <input
                required
                placeholder="Masalan: 109-guruh"
                value={newGroup.name}
                onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
              />
            </label>
            <label>
              Yo‘nalish
              <input
                placeholder="Yo‘nalish nomi"
                value={newGroup.direction}
                onChange={(e) => setNewGroup({ ...newGroup, direction: e.target.value })}
              />
            </label>
            <label>
              O‘qituvchi
              <input
                placeholder="O‘qituvchi ismi"
                value={newGroup.teacher}
                onChange={(e) => setNewGroup({ ...newGroup, teacher: e.target.value })}
              />
            </label>
            <label>
              Guruh narxi
              <input
                type="number"
                inputMode="numeric"
                placeholder="700000"
                value={newGroup.price}
                onChange={(e) =>
                  setNewGroup({
                    ...newGroup,
                    price: e.target.value.replace(/[^\d.-]/g, ""),
                  })
                }
              />
            </label>

            <button className="student-details-save" type="submit">
              Guruhga qo‘shish
            </button>
          </form>
        </div>
      )}
    </div>
  );
}