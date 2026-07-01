import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
const pageTitles = {
  "/admin": "Tổng quan",
  "/admin/products": "Quản lý sản phẩm",
  "/admin/products/create": "Thêm sản phẩm",
  "/admin/categories": "Quản lý danh mục",
  "/admin/orders": "Quản lý đơn hàng",
  "/admin/users": "Quản lý người dùng",
  "/admin/contacts": "Quản lý liên hệ",
};
export default function AdminHeader({ onToggleSidebar }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const getPageTitle = () => {
    if (location.pathname.startsWith("/admin/products/edit/")) {
      return "Chỉnh sửa sản phẩm";
    }
    return pageTitles[location.pathname] || "Quản trị SweetShop";
  };
  const handleLogout = () => {
    logout();
    navigate("/login");
  };
  const firstLetter = user?.fullName?.trim().charAt(0).toUpperCase() || "A";
  return (
    <header className="admin-topbar">
      {" "}
      <div className="admin-topbar-left">
        {" "}
        <button
          type="button"
          className="admin-menu-toggle"
          onClick={onToggleSidebar}
          aria-label="Mở menu quản trị"
        >
          {" "}
          ☰{" "}
        </button>{" "}
        <div>
          {" "}
          <h1>{getPageTitle()}</h1>{" "}
          <p> Quản lý hoạt động của SweetShop </p>{" "}
        </div>{" "}
      </div>{" "}
      <div className="admin-topbar-actions">
        {" "}
        <Link to="/" className="admin-view-site-button">
          {" "}
          Xem website{" "}
        </Link>{" "}
        <div className="admin-account">
          {" "}
          <div className="admin-account-avatar"> {firstLetter} </div>{" "}
          <div className="admin-account-info">
            {" "}
            <strong> {user?.fullName || "Quản trị viên"} </strong>{" "}
            <span>Administrator</span>{" "}
          </div>{" "}
        </div>{" "}
        <button
          type="button"
          className="admin-topbar-logout"
          onClick={handleLogout}
        >
          {" "}
          Đăng xuất{" "}
        </button>{" "}
      </div>{" "}
    </header>
  );
}
