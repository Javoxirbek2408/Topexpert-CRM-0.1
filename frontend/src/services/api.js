const BASE = `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api`;

export const api = {
  async get(path) {
    try {
      const res = await fetch(`${BASE}${path}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch {
      return null;
    }
  },

  async getMaster() {
    return this.get("/all");
  },
};
