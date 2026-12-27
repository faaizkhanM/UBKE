import API from "./api";

// =======================================
// Get Website Settings
// =======================================

export const getWebsiteSettings = async () => {
    const response = await API.get("/website-settings");
    return response.data;
};