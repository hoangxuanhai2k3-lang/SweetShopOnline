import api from "./api";

const userService = {
  getAllUsers: async () => {
    const response = await api.get("/admin/users");

    return response.data;
  },

  getUserById: async (userId) => {
    const response = await api.get(`/admin/users/${userId}`);

    return response.data;
  },

  updateUserStatus: async (userId, enabled) => {
    const response = await api.put(`/admin/users/${userId}/status`, {
      enabled,
    });

    return response.data;
  },

  deleteUser: async (userId) => {
    const response = await api.delete(`/admin/users/${userId}`);

    return response.data;
  },
};

export default userService;