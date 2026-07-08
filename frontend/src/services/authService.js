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
    /*
     * Backend của mình đang trả token.
     * Mình vẫn hỗ trợ thêm accessToken/jwt
     * để tránh lỗi nếu response đổi tên.
     */
    const token =
      loginData.token ||
      loginData.accessToken ||
      loginData.jwt ||
      "";

    if (!token) {
      throw new Error(
        "Backend không trả về token đăng nhập.",
      );
    }

    localStorage.setItem("token", token);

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
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    /*
     * Có user mà không có token thì xem như chưa đăng nhập.
     */
    if (!token || !user) {
      return null;
    }

    try {
      return JSON.parse(user);
    } catch {
      authService.logout();
      return null;
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
};

export default authService;