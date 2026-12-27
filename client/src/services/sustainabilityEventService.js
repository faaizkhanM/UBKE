import API from "./api";

export const getSustainabilityEvents = async () => {
  const { data } = await API.get("/sustainability-events");
  return data;
};
