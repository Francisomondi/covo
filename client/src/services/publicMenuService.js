
import axiosInstance from "../api/axiosInstance";

export const getPublicMenus = async () => {
  const response = await axiosInstance.get("/public/menus");
  return response.data;
};

export const getPublicMenuPreview = async (menuId) => {
  const response = await axiosInstance.get(
    `/public/menus/${menuId}/preview`
  );

  return response.data;
};
