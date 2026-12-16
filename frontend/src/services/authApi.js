const BASE = `${import.meta.env.VITE_API_URL || ""}/api`;

async function request(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(data?.message || data?.error || `HTTP ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const authApi = {
  status: () => request("/auth/status"),
  bootstrap: (payload) => request("/auth/bootstrap", { method: "POST", body: JSON.stringify(payload) }),
  register: (payload) => request("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  createUser: (payload) => request("/admin/users", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) => request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  me: () => request("/auth/me"),
  logout: () => request("/auth/logout", { method: "POST" }),
  forgotPassword: (identifier) => request("/auth/forgot-password", { method: "POST", body: JSON.stringify({ identifier }) }),
  resetPassword: (token, password, passwordConfirmation) =>
    request("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password, passwordConfirmation }),
    }),
  adminUsers: (status) => request(`/admin/users${status ? `?status=${encodeURIComponent(status)}` : ""}`),
  approveUser: (id) => request(`/admin/users/${id}/approve`, { method: "POST" }),
  rejectUser: (id, reason) =>
    request(`/admin/users/${id}/reject`, { method: "POST", body: JSON.stringify({ reason }) }),
  blockUser: (id) => request(`/admin/users/${id}/block`, { method: "POST" }),
};

export default authApi;