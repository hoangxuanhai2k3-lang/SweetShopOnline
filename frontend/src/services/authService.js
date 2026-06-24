import api from "./api";

const TOKEN_KEY = "token";
const USER_KEY = "user";

const authService = {
  /*
   * Đăng nhập.
   */
  login: async (loginData) => {
    const response = await api.post(
      "/auth/login",
      loginData,
    );

    return response.data;
  },

  /*
   * Đăng ký.
   */
  register: async (registerData) => {
    const response = await api.post(
      "/auth/register",
      registerData,
    );

    return response.data;
  },

  /*
   * Lưu token và thông tin người dùng
   * sau khi đăng nhập thành công.
   */
  saveLogin: (loginData) => {
    localStorage.setItem(
      TOKEN_KEY,
      loginData.token,
    );

    const currentUser = {
      userId: loginData.userId,
      fullName: loginData.fullName,
      email: loginData.email,
      role: loginData.role,
    };

    localStorage.setItem(
      USER_KEY,
      JSON.stringify(currentUser),
    );
  },

  /*
   * Lấy JWT đang lưu.
   */
  getToken: () => {
    return localStorage.getItem(TOKEN_KEY);
  },

  /*
   * Lấy thông tin người dùng đang đăng nhập.
   */
  getCurrentUser: () => {
    const savedUser =
      localStorage.getItem(USER_KEY);

    if (!savedUser) {
      return null;
    }

    try {
      return JSON.parse(savedUser);
    } catch (error) {
      console.error(
        "Dữ liệu người dùng trong localStorage không hợp lệ:",
        error,
      );

      localStorage.removeItem(USER_KEY);

      return null;
    }
  },

  /*
   * Cập nhật lại thông tin người dùng.
   * Dùng sau khi người dùng sửa hồ sơ cá nhân.
   */
  updateCurrentUser: (updatedUser) => {
    if (!updatedUser) {
      return;
    }

    const currentUser =
      authService.getCurrentUser();

    const newUser = {
      ...currentUser,
      ...updatedUser,
    };

    localStorage.setItem(
      USER_KEY,
      JSON.stringify(newUser),
    );

    return newUser;
  },

  /*
   * Kiểm tra đã có token hay chưa.
   */
  isAuthenticated: () => {
    return Boolean(
      localStorage.getItem(TOKEN_KEY),
    );
  },

  /*
   * Xóa toàn bộ dữ liệu đăng nhập.
   */
  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

export default authService;

