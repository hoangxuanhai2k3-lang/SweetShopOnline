import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
function DashboardIcon() {
  return (
    <svg viewBox="0 0 24 24">
      {" "}
      <path
        fill="currentColor"
        d="M3 3h8v8H3V3Zm10 0h8v5h-8V3ZM3 13h8v8H3v-8Zm10-3h8v11h-8V10Z"
      />{" "}
    </svg>
  );
}
function ProductIcon() {
  return (
    <svg viewBox="0 0 24 24">
      {" "}
      <path
        fill="currentColor"
        d="M4 4h16v3H4V4Zm1 5h14v11H5V9Zm3 3v5h8v-5H8Z"
      />{" "}
    </svg>
  );
}
function CategoryIcon() {
  return (
    <svg viewBox="0 0 24 24">
      {" "}
      <path
        fill="currentColor"
        d="M3 4h8v7H3V4Zm10 0h8v7h-8V4ZM3 13h8v7H3v-7Zm10 0h8v7h-8v-7Z"
      />{" "}
    </svg>
  );
}
function OrderIcon() {
  return (
    <svg viewBox="0 0 24 24">
      {" "}
      <path
        fill="currentColor"
        d="M5 3h14v18H5V3Zm3 4v2h8V7H8Zm0 4v2h8v-2H8Zm0 4v2h6v-2H8Z"
      />{" "}
    </svg>
  );
}
function UserIcon() {
  return (
    <svg viewBox="0 0 24 24">
      {" "}
      <path
        fill="currentColor"
        d="M12 12a5 5 0 1 0 0-10a5 5 0 0 0 0 10Zm-8 9v-2c0-3.31 3.58-5 8-5s8 1.69 8 5v2H4Z"
      />{" "}
    </svg>
  );
}
function ContactIcon() {
  return (
    <svg viewBox="0 0 24 24">
      {" "}
      <path
        fill="currentColor"
        d="M3 5h18v14H3V5Zm2 2v.51l7 4.37l7-4.37V7H5Zm14 10V9.87l-7 4.38l-7-4.38V17h14Z"
      />{" "}
    </svg>
  );
}
function WebsiteIcon() {
  return (
    <svg viewBox="0 0 24 24">
      {" "}
      <path
        fill="currentColor"
        d="M12 2a10 10 0 1 0 0 20a10 10 0 0 0 0-20Zm6.92 6h-3.07a15.7 15.7 0 0 0-1.33-3.2A8.05 8.05 0 0 1 18.92 8ZM12 4c.83 1.2 1.47 2.54 1.85 4h-3.7A13.7 13.7 0 0 1 12 4ZM9.48 4.8A15.7 15.7 0 0 0 8.15 8H5.08a8.05 8.05 0 0 1 4.4-3.2ZM4.26 10h3.53a16.8 16.8 0 0 0 0 4H4.26a8.1 8.1 0 0 1 0-4Zm.82 6h3.07a15.7 15.7 0 0 0 1.33 3.2A8.05 8.05 0 0 1 5.08 16ZM12 20a13.7 13.7 0 0 1-1.85-4h3.7A13.7 13.7 0 0 1 12 20Zm2.52-.8A15.7 15.7 0 0 0 15.85 16h3.07a8.05 8.05 0 0 1-4.4 3.2ZM16.21 14a16.8 16.8 0 0 0 0-4h3.53a8.1 8.1 0 0 1 0 4h-3.53ZM9.82 10h4.36a14.3 14.3 0 0 1 0 4H9.82a14.3 14.3 0 0 1 0-4Z"
      />{" "}
    </svg>
  );
}
function LogoutIcon() {
  return (
    <svg viewBox="0 0 24 24">
      {" "}
      <path
        fill="currentColor"
        d="M10 3H4v18h6v-2H6V5h4V3Zm5.59 4.59L17 9l2 2H9v2h10l-2 2l-1.41 1.41L20 12l-4.41-4.41Z"
      />{" "}
    </svg>
  );
}
const adminMenuItems = [
  { to: "/admin", label: "Tổng quan", end: true, icon: <DashboardIcon /> },
  { to: "/admin/products", label: "Quản lý sản phẩm", icon: <ProductIcon /> },
  {
    to: "/admin/categories",
    label: "Quản lý danh mục",
    icon: <CategoryIcon />,
  },
  { to: "/admin/orders", label: "Quản lý đơn hàng", icon: <OrderIcon /> },
  { to: "/admin/users", label: "Quản lý người dùng", icon: <UserIcon /> },
  { to: "/admin/contacts", label: "Quản lý liên hệ", icon: <ContactIcon /> },
];
export default function AdminSidebar({ open, onClose }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const handleLogout = () => {
    logout();
    navigate("/login");
  };
  return (
    <aside className={`admin-sidebar ${open ? "open" : ""}`}>
      {" "}
      <div className="admin-sidebar-brand">
        {" "}
        <div className="admin-sidebar-logo"> S </div>{" "}
        <div>
          {" "}
          <strong>SweetShop</strong> <span>Admin Panel</span>{" "}
        </div>{" "}
      </div>{" "}
      <div className="admin-sidebar-divider" />{" "}
      <nav className="admin-sidebar-menu">
        {" "}
        <p className="admin-sidebar-title"> Quản trị hệ thống </p>{" "}
        {adminMenuItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClose}
            className={({ isActive }) =>
              `admin-sidebar-link ${isActive ? "active" : ""}`
            }
          >
            {" "}
            <span className="admin-sidebar-icon"> {item.icon} </span>{" "}
            <span>{item.label}</span>{" "}
          </NavLink>
        ))}{" "}
      </nav>{" "}
      <div className="admin-sidebar-bottom">
        {" "}
        <NavLink to="/" onClick={onClose} className="admin-sidebar-link">
          {" "}
          <span className="admin-sidebar-icon">
            {" "}
            <WebsiteIcon />{" "}
          </span>{" "}
          <span>Xem trang bán hàng</span>{" "}
        </NavLink>{" "}
        <button
          type="button"
          className="admin-sidebar-link admin-sidebar-logout"
          onClick={handleLogout}
        >
          {" "}
          <span className="admin-sidebar-icon">
            {" "}
            <LogoutIcon />{" "}
          </span>{" "}
          <span>Đăng xuất</span>{" "}
        </button>{" "}
      </div>{" "}
    </aside>
  );
}
