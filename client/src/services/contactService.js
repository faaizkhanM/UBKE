import API from "./api";

// ==========================
// Submit Contact Form
// ==========================

export const submitContact = async (formData) => {
  const { data } = await API.post("/contact", formData);
  return data;
};