import axiosInstance from "../api/axiosInstance";

export const loginAdmin = async (credentials) => {
  const { data } = await axiosInstance.post(
    "/auth/login",
    credentials
  );

  return data;
};

export const getCurrentAdmin = async () => {
  const { data } = await axiosInstance.get("/auth/me");

  return data;
};

export const logoutAdmin = async () => {
  const { data } = await axiosInstance.post("/auth/logout");

  return data;
};