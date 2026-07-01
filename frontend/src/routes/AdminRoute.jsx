import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
export default function AdminRoute({ children }) {
  const { loading, isLoggedIn, isAdmin } = useAuth();
  if (loading) {
    return (
      <main className="route-loading">
        {" "}
        <p>Đang kiểm tra quyền quản trị...</p>{" "}
      </main>
    );
  }
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }
  return children;
}
