import { NavLink } from "react-router-dom";

function DashboardIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path
        fill="currentColor"
        d="M3 3h8v8H3V3Zm10 0h8v5h-8V3ZM3 13h8v8H3v-8Zm10-3h8v11h-8V10Z"
      />
    </svg>
  );
}

function ProductIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path
        fill="currentColor"
        d="M4 4h16v3H4V4Zm1 5h14v11H5V9Zm3 3v5h8v-5H8Z"
      />
    </svg>
  );
}

function CategoryIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path
        fill="currentColor"
        d="M3 4h8v7H3V4Zm10 0h8v7h-8V4ZM3 13h8v7H3v-7Zm10 0h8v7h-8v-7Z"
      />
    </svg>
  );
}

function OrderIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path
        fill="currentColor"
        d="M5 3h14v18H5V3Zm3 4v2h8V7H8Zm0 4v2h8v-2H8Zm0 4v2h6v-2H8Z"
      />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path
        fill="currentColor"
        d="M12 12a5 5 0 1 0 0-10a5 5 0 0 0 0 10Zm-8 9v-2c0-3.31 3.58-5 8-5s8 1.69 8 5v2H4Z"
      />
    </svg>
  );
}

function ContactIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path
        fill="currentColor"
        d="M3 5h18v14H3V5Zm2 2v.51l7 4.37l7-4.37V7H5Zm14 10V9.87l-7 4.38l-7-4.38V17h14Z"
      />
    </svg>
  );
}

function PostIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path
        fill="currentColor"
        d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm0 2v14h14V5H5Zm2 3h10v2H7V8Zm0 4h10v2H7v-2Zm0 4h6v2H7v-2Z"
      />
    </svg>
  );
}

const adminMenuItems = [
  {
    to: "/admin",
    label: "Tổng quan",
    end: true,
    icon: <DashboardIcon />,
  },
  {
    to: "/admin/products",
    label: "Quản lý sản phẩm",
    icon: <ProductIcon />,
  },
  {
    to: "/admin/categories",
    label: "Quản lý danh mục",
    icon: <CategoryIcon />,
  },
  {
    to: "/admin/posts",
    label: "Quản lý bài viết",
    icon: <PostIcon />,
  },
  {
    to: "/admin/orders",
    label: "Quản lý đơn hàng",
    icon: <OrderIcon />,
  },
  {
    to: "/admin/users",
    label: "Quản lý người dùng",
    icon: <UserIcon />,
  },
  {
    to: "/admin/contacts",
    label: "Quản lý liên hệ",
    icon: <ContactIcon />,
  },
];

export default function AdminSidebar({ open, onClose }) {
  return (
    <aside className={`admin-sidebar ${open ? "open" : ""}`}>
      <div className="admin-sidebar-brand">
        <div className="admin-sidebar-logo">S</div>

        <div>
          <strong>SweetShop</strong>
          <span>Admin Panel</span>
        </div>
      </div>

      <div className="admin-sidebar-divider" />

      <nav className="admin-sidebar-menu">
        <p className="admin-sidebar-title">Quản trị hệ thống</p>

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
            <span className="admin-sidebar-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}