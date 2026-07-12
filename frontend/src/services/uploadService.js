import api from "./api";

const uploadService = {
  uploadImage: async (file) => {
    const token = localStorage.getItem("token");

    if (!token) {
      throw new Error("Không tìm thấy token đăng nhập.");
    }

    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post("/uploads", formData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  },
};

export default uploadService;