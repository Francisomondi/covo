import axiosInstance from "../api/axiosInstance";

export const getAdminMenus = async () => {
  const { data } = await axiosInstance.get("/admin/menus");
  return data;
};


export const uploadMenu = async (formData) => {
  try {
    const { data } = await axiosInstance.post(
      "/admin/menus",
      formData
    );

    return data;
  } catch (error) {
    console.error("MENU UPLOAD ERROR:", {
      message: error.message,
      status: error.response?.status,
      response: error.response?.data,
      code: error.code,
    });

    throw error;
  }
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