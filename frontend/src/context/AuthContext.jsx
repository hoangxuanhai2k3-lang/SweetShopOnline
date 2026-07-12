import { createContext, useContext, useEffect, useState } from "react";

import authService from "../services/authService";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (!token) {
      localStorage.removeItem("user");
      setUser(null);
      setIsLoggedIn(false);
      setLoadingAuth(false);
      return;
    }

    try {
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      } else {
        setUser(null);
      }

      setIsLoggedIn(true);
    } catch (error) {
      console.error("Lỗi đọc user từ localStorage:", error);

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      setUser(null);
      setIsLoggedIn(false);
    } finally {
      setLoadingAuth(false);
    }
  }, []);

  const login = async (email, password) => {
    const data = await authService.login(email, password);
    if (data.success === false) {
      throw new Error(data.message || "Đăng nhập thất bại.");
    }

    const token = data.token;

    if (!token) {
      throw new Error("Backend không trả về token đăng nhập.");
    }

    const loginUser = {
      id: data.userId || data.id || null,
      fullName: data.fullName || data.name || "",
      email: data.email || email,
      role: data.role || "",
    };

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(loginUser));

    setUser(loginUser);
    setIsLoggedIn(true);

    return data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    sessionStorage.clear();

    setUser(null);
    setIsLoggedIn(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        isLoggedIn,
        setIsLoggedIn,
        loadingAuth,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
