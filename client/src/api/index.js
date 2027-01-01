import axios from "axios";
export const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV ? "http://localhost:5000/api" : "/api"),
  timeout: 12000,
});
api.interceptors.response.use(
  (r) => r.data,
  (e) => {
    if (
      e.response?.status === 401 &&
      e.config.headers.Authorization ===
        api.defaults.headers.common.Authorization &&
      e.config.headers.Authorization
    )
      window.dispatchEvent(new Event("expired"));
    return Promise.reject(
      new Error(
        e.response?.data?.message || "Could not connect. Please retry.",
      ),
    );
  },
);
