import { Link } from "react-router-dom";

export default function Dashboard() {
  return (
    <main className="container admin-dashboard">
      <h2>Trang quản trị</h2>

      <div className="admin-dashboard-grid">
        <Link to="/admin/products" className="admin-dashboard-card">
          <h3>Sản phẩm</h3>
          <p>Quản lý danh sách sản phẩm</p>
        </Link>
        <Link to="/admin/categories" className="admin-dashboard-card">
          <h3>Danh mục</h3>
          <p>Quản lý danh mục sản phẩm</p>
        </Link>

        <div className="admin-dashboard-card">
          <h3>Đơn hàng</h3>
          <p>Theo dõi đơn đặt hàng</p>
        </div>

        <div className="admin-dashboard-card">
          <h3>Khách hàng</h3>
          <p>Quản lý tài khoản khách hàng</p>
        </div>

        <div className="admin-dashboard-card">
          <h3>Doanh thu</h3>
          <p>Thống kê theo tháng</p>
        </div>
      </div>
    </main>
  );
}
