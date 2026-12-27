import axios from "axios";

// Determine base API URL:
// - If VITE_API_URL is explicitly "/api", use "/api"
// - If VITE_API_URL is already "https://ubke.org/api", use it directly (don't append /api)
// - If VITE_API_URL is "https://ubke.org", append "/api"
// - Default to "/api" for production relative routing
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

export default API;
