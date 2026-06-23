import {
  createContext,
  useContext,
  useState,
} from "react";

import authService from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(
    authService.getCurrentUser(),
  );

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

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isLoggedIn: Boolean(user),
        isAdmin: user?.role === "ADMIN",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}