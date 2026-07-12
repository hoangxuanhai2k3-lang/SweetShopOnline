import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminRoute({ children }) {
  const {
    user,
    isLoggedIn,
    isAdmin,
    loadingAuth,
    loading,
  } = useAuth();

  const checkingAuth = loadingAuth ?? loading ?? false;

  const adminUser =
    Boolean(isAdmin) ||
    String(user?.role || "")
      .trim()
      .toUpperCase() === "ADMIN";

  if (checkingAuth) {
    return (
      <main className="route-loading">
        <p>Đang kiểm tra quyền quản trị...</p>
      </main>
    );
  }

if (!isLoggedIn) {
  return <Navigate to="/admin/login" replace />;
}

  if (!adminUser) {
    return <Navigate to="/" replace />;
  }

  return children;
}