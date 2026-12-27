import API from "./api";

export const getEquipments = async () => {
  const { data } = await API.get("/equipments");
  return data;
};
