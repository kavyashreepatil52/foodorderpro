import axios from "axios";

const base = import.meta.env.VITE_API_URL || "/api";
const api = axios.create({ baseURL: base });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing = null;
api.interceptors.response.use(
  (r) => r,
  async (err) => {
    const orig = err.config;
    const refresh = localStorage.getItem("refresh");
    if (err.response?.status === 401 && refresh && orig && !orig._retry && !orig.url.includes("/auth/")) {
      orig._retry = true;
      try {
        refreshing = refreshing || axios.post(`${base}/auth/refresh/`, { refresh }).finally(() => (refreshing = null));
        const { data } = await refreshing;
        localStorage.setItem("access", data.access);
        if (data.refresh) localStorage.setItem("refresh", data.refresh);
        orig.headers.Authorization = `Bearer ${data.access}`;
        return api(orig);
      } catch (e) {
        localStorage.clear();
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

export const errorText = (e) => {
  const d = e?.response?.data;
  if (!d) return e?.message || "Something went wrong";
  if (typeof d === "string") return d;
  if (d.detail) return d.detail;
  return Object.entries(d).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(" ") : v}`).join(" | ");
};

export default api;
