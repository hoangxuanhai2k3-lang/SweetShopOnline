import api from "./api";

const authService = {
  login: async (loginData) => {
    const response = await api.post(
      "/auth/login",
      loginData,
    );

    return response.data;
  },

  register: async (registerData) => {
    const response = await api.post(
      "/auth/register",
      registerData,
    );

    return response.data;
  },

  saveLogin: (loginData) => {
    localStorage.setItem("token", loginData.token);

    localStorage.setItem(
      "user",
      JSON.stringify({
        userId: loginData.userId,
        fullName: loginData.fullName,
        email: loginData.email,
        role: loginData.role,
      }),
    );
  },

  getToken: () => {
    return localStorage.getItem("token");
  },

  getCurrentUser: () => {
    const user = localStorage.getItem("user");

    return user ? JSON.parse(user) : null;
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
};

export default authService;