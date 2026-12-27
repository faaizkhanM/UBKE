import axios from "axios";

// Determine base API URL:
// - If VITE_API_URL is explicitly "/api", use "/api"
// - If VITE_API_URL is already "https://ubke.org/api", use it directly (don't append /api)
// - If VITE_API_URL is "https://ubke.org", append "/api"
// - Default to "/api" for production relative same-origin routing
const getBaseURL = () => {
  const envUrl = (import.meta.env.VITE_API_URL || "").trim();
  if (!envUrl || envUrl === "/" || envUrl === "/api") {
    return "/api";
  }
  if (envUrl.endsWith("/api")) {
    return envUrl;
  }
  return `${envUrl.replace(/\/+$/, "")}/api`;
};

const API = axios.create({
  baseURL: getBaseURL(),
  withCredentials: true,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

API.interceptors.response.use(
  (response) => response,

  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("admin");

      const loginUrl = `${import.meta.env.BASE_URL || "/admin/"}login`.replace(/\/+/g, "/");
      if (!window.location.pathname.endsWith("/login")) {
        window.location.href = loginUrl;
      }
    }

    return Promise.reject(error);
  }
);

export default API;