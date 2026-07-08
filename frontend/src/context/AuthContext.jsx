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

    const currentUser =
      authService.getCurrentUser();

    setUser(currentUser);

    return loginData;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const token = authService.getToken();

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isLoggedIn: Boolean(user && token),
        isAdmin:
          Boolean(user && token) &&
          user?.role === "ADMIN",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}