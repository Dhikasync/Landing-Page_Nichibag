import axios from "axios";
import { clearToken, getToken } from "../utils/auth";

/**
 * Base URL backend. Diatur lewat VITE_API_BASE_URL saat build/deploy,
 * dengan fallback ke server lokal supaya `npm run dev` tetap jalan.
 */
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000"
).replace(/\/$/, "");

/** Instance axios tunggal untuk seluruh aplikasi. */
export const api = axios.create({ baseURL: API_BASE_URL });

// Kirim token admin otomatis pada setiap request.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Token kedaluwarsa / tidak valid → hapus sesi dan kembalikan ke login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    if (
      error.response?.status === 401 &&
      !url.includes("/auth/login") &&
      !window.location.pathname.startsWith("/login")
    ) {
      clearToken();
      window.location.assign("/login");
    }
    return Promise.reject(error);
  }
);

/**
 * Mengubah path gambar dari backend (mis. "/uploads/foto.png") menjadi URL
 * absolut. URL eksternal / data URI / blob dibiarkan apa adanya.
 */
export const resolveImageUrl = (path) => {
  if (!path) return "";
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  // Aset yang dilayani frontend (Vite/public) tidak boleh diberi prefix API.
  if (/^\/(src\/|assets\/|seed\/)/.test(path)) return path;
  return `${API_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
};

export default api;
