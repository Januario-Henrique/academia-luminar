import axios from "axios";

const BASE_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export const isApiEnabled = () => Boolean(BASE_URL);

export const http = axios.create({
  baseURL: BASE_URL || undefined,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

http.interceptors.response.use(
  (response) => (response.status === 204 ? null : response.data),
  (error) => {
    const serverMsg = error.response?.data?.error || error.response?.data?.message;
    const status = error.response?.status;
    const message = serverMsg || (status ? `HTTP ${status}` : error.message || "Network error");
    return Promise.reject(new Error(message));
  }
);

export const api = {
  // Auth & Users
  login: (email, password) => http.post("/auth/login", { email, password }),
  register: (payload) => http.post("/auth/register", payload),
  forgotPassword: (email) => http.post("/auth/forgot-password", { email }),
  resetPassword: (payload) => http.post("/auth/reset-password", payload),
  listUsers: () => http.get("/auth/users"),

  // Tutors
  listTutors: () => http.get("/tutors"),
  createTutor: (payload) => http.post("/tutors", payload),
  toggleTutor: (userId) => http.patch(`/tutors/${userId}/toggle`),

  // Children (Full CRUD)
  listChildren: (parentId) =>
    http.get("/children", { params: parentId ? { parentId } : undefined }),
  createChild: (payload) => http.post("/children", payload),
  updateChild: (id, payload) => http.put(`/children/${id}`, payload),
  deleteChild: (id) => http.delete(`/children/${id}`),

  // Enrollment Requests (Full CRUD + Approve)
  listRequests: () => http.get("/requests"),
  createRequest: (payload) => http.post("/requests", payload),
  updateRequest: (id, payload) => http.put(`/requests/${id}`, payload),
  approveRequest: (id, tutorId) => http.patch(`/requests/${id}/approve`, { tutorId }),
  deleteRequest: (id) => http.delete(`/requests/${id}`),

  // Payments (Full CRUD + Approve/Reject)
  listPayments: (parentId) =>
    http.get("/payments", { params: parentId ? { parentId } : undefined }),
  createPayment: (payload) => http.post("/payments", payload),
  updatePayment: (id, payload) => http.put(`/payments/${id}`, payload),
  approvePayment: (id) => http.patch(`/payments/${id}/approve`),
  rejectPayment: (id, reason) => http.patch(`/payments/${id}/reject`, { reason }),
  deletePayment: (id) => http.delete(`/payments/${id}`),

  // Sessions
  listSessions: () => http.get("/sessions"),
  createSession: (payload) => http.post("/sessions", payload),
  deleteSession: (id) => http.delete(`/sessions/${id}`),

  // Cancellations
  listCancellations: () => http.get("/cancellations"),
  createCancellation: (payload) => http.post("/cancellations", payload),
  restoreCancellation: (requestId, date) =>
    http.delete("/cancellations", { params: { requestId, date } }),
};
