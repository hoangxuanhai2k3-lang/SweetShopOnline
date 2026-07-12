import api from "./api";

const authService = {
  login: async (email, password) => {
    const response = await api.post("/auth/login", {
      email: String(email || "").trim(),
      password: String(password || ""),
    });

    return response.data;
  },

  register: async (userData) => {
    const response = await api.post(
      "/auth/register",
      userData,
    );

    return response.data;
  },
};

export default authService;