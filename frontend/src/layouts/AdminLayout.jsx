import { useState } from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/AdminSidebar";
import AdminHeader from "../components/AdminHeader";
export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const handleToggleSidebar = () => {
    setSidebarOpen((previous) => !previous);
  };
  const handleCloseSidebar = () => {
    setSidebarOpen(false);
  };
  return (
    <div className="admin-layout">
      {" "}
      <AdminSidebar open={sidebarOpen} onClose={handleCloseSidebar} />{" "}
      {sidebarOpen && (
        <button
          type="button"
          className="admin-sidebar-overlay"
          aria-label="Đóng menu quản trị"
          onClick={handleCloseSidebar}
        />
      )}{" "}
      <div className="admin-layout-main">
        {" "}
        <AdminHeader onToggleSidebar={handleToggleSidebar} />{" "}
        <div className="admin-layout-content">
          {" "}
          <Outlet />{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
