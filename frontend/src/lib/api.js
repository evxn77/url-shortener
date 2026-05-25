import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.detail || err.message || "Something went wrong";
    return Promise.reject(new Error(msg));
  }
);

export const urlApi = {
  create: (data) => api.post("/urls/", data).then((r) => r.data),
  list: (params) => api.get("/urls/", { params }).then((r) => r.data),
  getById: (id) => api.get(`/urls/${id}`).then((r) => r.data),
  getAnalytics: (id) => api.get(`/urls/${id}/analytics`).then((r) => r.data),
  getQR: (id) => api.get(`/urls/${id}/qr`).then((r) => r.data),
  delete: (id) => api.delete(`/urls/${id}`).then((r) => r.data),
  stats: () => api.get("/urls/stats").then((r) => r.data),
};

export default api;
