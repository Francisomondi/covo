import axiosInstance from "../api/axiosInstance";

export const getAdminMenus = async () => {
  const { data } = await axiosInstance.get("/admin/menus");
  return data;
};

export const uploadMenu = async (formData) => {
  const { data } = await axiosInstance.post(
    "/admin/menus",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return data;
};

export const previewMenu = async (menuId) => {
  const { data } = await axiosInstance.get(
    `/admin/menus/${menuId}/preview`
  );

  return data;
};

export const updateMenuStatus = async (menuId, status) => {
  const { data } = await axiosInstance.patch(
    `/admin/menus/${menuId}/status`,
    { status }
  );

  return data;
};

export const deleteMenu = async (menuId) => {
  const { data } = await axiosInstance.delete(
    `/admin/menus/${menuId}`
  );

  return data;
};