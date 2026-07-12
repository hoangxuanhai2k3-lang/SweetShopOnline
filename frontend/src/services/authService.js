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
  forgotPassword: async (email) => {
  const response = await api.post("/auth/forgot-password", {
    email: String(email || "").trim(),
  });

  return response.data;
},

resetPassword: async (email, otp, newPassword) => {
  const response = await api.post("/auth/reset-password", {
    email: String(email || "").trim(),
    otp: String(otp || "").trim(),
    newPassword,
  });

  return response.data;
},
};

export default authService;