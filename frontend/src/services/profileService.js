
import api from "./api";

const profileService = {
  getMyProfile: async () => {
    const response = await api.get(
      "/users/profile",
    );

    return response.data;
  },

  updateMyProfile: async (profileData) => {
    const response = await api.put(
      "/users/profile",
      profileData,
    );

    return response.data;
  },

  changePassword: async (passwordData) => {
    const response = await api.put(
      "/users/profile/password",
      passwordData,
    );

    return response.data;
  },
};

export default profileService;

