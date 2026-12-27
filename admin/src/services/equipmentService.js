import API from "./api";

const multipart = { headers: { "Content-Type": "multipart/form-data" } };

export const getEquipments = async () => {
  const { data } = await API.get("/equipments");
  return data.equipments;
};

export const getEquipment = async (id) => {
  const { data } = await API.get(`/equipments/${id}`);
  return data.equipment;
};

export const createEquipment = async (formData) => {
  const { data } = await API.post("/equipments", formData, multipart);
  return data;
};

export const updateEquipment = async (id, formData) => {
  const { data } = await API.put(`/equipments/${id}`, formData, multipart);
  return data;
};

export const deleteEquipment = async (id) => {
  const { data } = await API.delete(`/equipments/${id}`);
  return data;
};

export const reorderEquipments = async (ids) => {
  const { data } = await API.put("/equipments/reorder", { ids });
  return data;
};
