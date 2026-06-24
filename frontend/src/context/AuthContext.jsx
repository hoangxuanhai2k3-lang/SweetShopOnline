
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import authService from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /*
   * Khôi phục thông tin đăng nhập khi tải lại trang.
   */
  useEffect(() => {
    const loadCurrentUser = () => {
      try {
        const currentUser =
          authService.getCurrentUser();

        setUser(currentUser || null);
      } catch (error) {
        console.error(
          "Lỗi khôi phục thông tin đăng nhập:",
          error,
        );

        authService.logout();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadCurrentUser();
  }, []);

  /*
   * Đăng nhập.
   */
  const login = async (email, password) => {
    const loginData = await authService.login({
      email,
      password,
    });

    authService.saveLogin(loginData);

    const currentUser = {
      userId: loginData.userId,
      fullName: loginData.fullName,
      email: loginData.email,
      role: loginData.role,
    };

    setUser(currentUser);

    return loginData;
  };

  /*
   * Cập nhật thông tin người dùng đang đăng nhập.
   * Dùng sau khi chỉnh sửa trang cá nhân.
   */
  const updateCurrentUser = (updatedData) => {
    setUser((previousUser) => {
      if (!previousUser) {
        return null;
      }

      const updatedUser = {
        ...previousUser,
        ...updatedData,
      };

      /*
       * Cập nhật lại dữ liệu trong localStorage
       * để tải lại trang vẫn giữ tên mới.
       */
      authService.updateCurrentUser?.(
        updatedUser,
      );

      return updatedUser;
    });
  };

  /*
   * Đăng xuất.
   */
  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const isLoggedIn = Boolean(user);
  const isAdmin = user?.role === "ADMIN";

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        updateCurrentUser,
        isLoggedIn,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth phải được sử dụng bên trong AuthProvider",
    );
  }

  return context;
}

