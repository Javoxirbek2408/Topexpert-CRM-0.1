import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  DoorOpen,
  MapPin,
  Layers,
  Users,
} from "lucide-react";
import { useTheme } from "../context/useTheme";
import "./Rooms.css";

const initialRooms = [
  {
    id: 1,
    name: "101-xona",
    building: "A binosi",
    floor: "1-qavat",
    type: "Guruh xonasi",
    capacity: "30",
    status: "Aktiv",
  },
  {
    id: 2,
    name: "102-xona",
    building: "A binosi",
    floor: "1-qavat",
    type: "Laboratoriya",
    capacity: "20",
    status: "Aktiv",
  },
  {
    id: 3,
    name: "201-xona",
    building: "B binosi",
    floor: "2-qavat",
    type: "Seminar xonasi",
    capacity: "25",
    status: "Band",
  },
  {
    id: 4,
    name: "301-xona",
    building: "B binosi",
    floor: "3-qavat",
    type: "Kafedriya",
    capacity: "8",
    status: "Ta'til",
  },
];

const emptyForm = {
  name: "",
  building: "",
  floor: "",
  type: "Guruh xonasi",
  capacity: "",
  status: "Aktiv",
};

const roomStatusClass = (status) => {
  if (status === "Aktiv") return "room-status-active";
  if (status === "Band") return "room-status-busy";
  return "room-status-off";
};

export default function Rooms() {
  const { dark } = useTheme();

  const [rooms, setRooms] = useState(() => {
    try {
      const saved = localStorage.getItem("topex-rooms");
      return saved ? JSON.parse(saved) : initialRooms;
    } catch {
      return initialRooms;
    }
  });

  const [modal, setModal] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    localStorage.setItem("topex-rooms", JSON.stringify(rooms));
  }, [rooms]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModal("room");
  };

  const openEditModal = (room) => {
    setEditingId(room.id);
    setForm({
      name: room.name,
      building: room.building,
      floor: room.floor,
      type: room.type,
      capacity: String(room.capacity),
      status: room.status,
    });
    setModal("room");
  };

  const saveRoom = (event) => {
    event.preventDefault();

    const roomData = {
      id: editingId ?? Date.now(),
      name: form.name.trim(),
      building: form.building.trim() || "Belgilanmagan",
      floor: form.floor.trim() || "Belgilanmagan",
      type: form.type,
      capacity: Number(form.capacity) || 0,
      status: form.status,
    };

    if (editingId) {
      setRooms((current) =>
        current.map((item) =>
          item.id === editingId ? roomData : item
        )
      );
    } else {
      setRooms((current) => [...current, roomData]);
    }

    setModal(null);
  };

  const deleteRoom = (id) => {
    const confirmed = window.confirm(
      "Ushbu xonani o‘chirishni xohlaysizmi?"
    );

    if (!confirmed) return;

    setRooms((current) => current.filter((item) => item.id !== id));
  };

  return (
    <main className={`rooms-page ${dark ? "dark" : ""}`}>
      <header className="rooms-header">
        <div>
          <h1>
            <DoorOpen size={24} />
            Xonalar
          </h1>
          <p>O‘quv xonalari, binosi, qavati va sig‘ih</p>
        </div>

        <button className="rooms-primary-btn" onClick={openAddModal}>
          <Plus size={17} />
          Yangi xona
        </button>
      </header>

      <section className="rooms-panel">
        <div className="rooms-table-scroll">
          <table className="rooms-table">
            <thead>
              <tr>
                <th>T/R</th>
                <th>XONA</th>
                <th>BINOSI / QAVAT</th>
                <th>TURI</th>
                <th>SIG‘IH</th>
                <th>HOLATI</th>
                <th className="rooms-actions-col"></th>
              </tr>
            </thead>

            <tbody>
              {rooms.map((room, index) => (
                <tr key={room.id}>
                  <td className="rooms-number-col">{index + 1}</td>

                  <td className="room-name-cell">
                    <strong>{room.name}</strong>
                    <span>
                      {room.type} · {room.capacity} kish
                    </span>
                  </td>

                  <td className="room-location-cell">
                    <MapPin size={13} />
                    {room.building} · {room.floor}
                  </td>

                  <td className="room-type-cell">
                    <Layers size={13} />
                    {room.type}
                  </td>

                  <td className="room-capacity-cell">
                    <Users size={13} />
                    {room.capacity} kish
                  </td>

                  <td className="room-status-cell">
                    <span
                      className={`room-status ${roomStatusClass(room.status)}`}
                    >
                      {room.status}
                    </span>
                  </td>

                  <td className="rooms-actions-cell">
                    <div className="room-row-actions">
                      <button
                        type="button"
                        className="room-icon-btn"
                        onClick={() => openEditModal(room)}
                        title="Tahrirlash"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        className="room-icon-btn room-delete-btn"
                        onClick={() => deleteRoom(room.id)}
                        title="O‘chirish"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {rooms.length === 0 && (
                <tr>
                  <td colSpan="7" className="rooms-empty">
                    <DoorOpen size={30} />
                    <span>Hozircha xonalar mavjud emas.</span>
                    <button onClick={openAddModal}>
                      <Plus size={15} /> Xona qo‘shish
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="rooms-footer">
          Jami: {rooms.length} xona
        </footer>
      </section>

      {modal === "room" && (
        <div className="rooms-modal-overlay">
          <form className="rooms-modal" onSubmit={saveRoom}>
            <div className="rooms-modal-header">
              <h2>{editingId ? "Xonani tahrirlash" : "Yangi xona"}</h2>
              <button type="button" onClick={() => setModal(null)}>
                <X size={19} />
              </button>
            </div>

            <label>
              Xona nomi
              <input
                required
                autoFocus
                placeholder="Masalan: 103-xona"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
              />
            </label>

            <div className="rooms-form-grid">
              <label>
                Bino
                <input
                  placeholder="Masalan: A binosi"
                  value={form.building}
                  onChange={(e) =>
                    setForm({ ...form, building: e.target.value })
                  }
                />
              </label>

              <label>
                Qavat
                <input
                  placeholder="Masalan: 1-qavat"
                  value={form.floor}
                  onChange={(e) =>
                    setForm({ ...form, floor: e.target.value })
                  }
                />
              </label>
            </div>

            <div className="rooms-form-grid">
              <label>
                Xona turi
                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({ ...form, type: e.target.value })
                  }
                >
                  <option>Guruh xonasi</option>
                  <option>Laboratoriya</option>
                  <option>Seminar xonasi</option>
                  <option>Kafedriya</option>
                  <option>Ocherka xonasi</option>
                </select>
              </label>

              <label>
                Sig‘ih (kish)
                <input
                  type="number"
                  min="0"
                  placeholder="30"
                  value={form.capacity}
                  onChange={(e) =>
                    setForm({ ...form, capacity: e.target.value })
                  }
                />
              </label>
            </div>

            <label>
              Holati
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value })
                }
              >
                <option>Aktiv</option>
                <option>Band</option>
                <option>Ta'til</option>
              </select>
            </label>

            <div className="rooms-modal-actions">
              <button
                type="button"
                className="rooms-cancel-btn"
                onClick={() => setModal(null)}
              >
                Bekor qilish
              </button>
              <button className="rooms-save-btn" type="submit">
                Saqlash
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}