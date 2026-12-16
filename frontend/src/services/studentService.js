import { mockData } from "../data/mockData";
import { api } from "./api";

const load = async () => (await api.getMaster()) || mockData;

export const studentService = {
  async list() {
    const data = await load();
    return data.students || [];
  },

  async get(id) {
    const students = await this.list();
    return students.find((s) => s.id === Number(id)) || null;
  },

  async create(payload) {
    const base = import.meta.env.VITE_API_URL || "http://localhost:3000";
    const res = await fetch(`${base}/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Saqlanmadi");
    return res.json();
  },
};
