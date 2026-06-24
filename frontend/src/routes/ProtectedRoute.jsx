import {
  Navigate,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({
  children,
}) {
  const location = useLocation();

  const {
    isLoggedIn,
    loading,
  } = useAuth();

  if (loading) {
    return (
      <main className="route-loading">
        <p>Đang kiểm tra đăng nhập...</p>
      </main>
    );
  }

  if (!isLoggedIn) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
        }}
      />
    );
  }

  return children;
}