import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import dashboardService from "../../services/dashboardService";

export default function Dashboard() {
  const [statistics, setStatistics] = useState({
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    confirmedOrders: 0,
    shippingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    completedRevenue: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStatistics = async () => {
    try {
      setLoading(true);
      setError("");

      const data =
        await dashboardService.getStatistics();

      setStatistics(data);
    } catch (err) {
      console.error(
        "Lỗi tải thống kê Dashboard:",
        err,
      );

      setError(
        err.response?.data?.message ||
          "Không thể tải dữ liệu thống kê.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatistics();
  }, []);

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString(
      "vi-VN",
    );
  };

  if (loading) {
    return (
      <main className="container admin-dashboard">
        <p className="message">
          Đang tải dữ liệu thống kê...
        </p>
      </main>
    );
  }

  return (
    <main className="container admin-dashboard">
      <div className="dashboard-header">
        <div>
          <h2>Tổng quan quản trị</h2>

          <p>
            Theo dõi hoạt động của SweetShop.
          </p>
        </div>

        <button
          type="button"
          className="dashboard-refresh-button"
          onClick={loadStatistics}
        >
          Làm mới
        </button>
      </div>

      {error && (
        <p className="form-message error-message">
          {error}
        </p>
      )}

      <section className="dashboard-statistics">
        <article className="dashboard-stat-card">
          <span className="dashboard-stat-icon">
            🍰
          </span>

          <div>
            <p>Tổng sản phẩm</p>
            <strong>
              {statistics.totalProducts}
            </strong>
          </div>
        </article>

        <article className="dashboard-stat-card">
          <span className="dashboard-stat-icon">
            📦
          </span>

          <div>
            <p>Tổng đơn hàng</p>
            <strong>
              {statistics.totalOrders}
            </strong>
          </div>
        </article>

        <article className="dashboard-stat-card">
          <span className="dashboard-stat-icon">
            ⏳
          </span>

          <div>
            <p>Chờ xác nhận</p>
            <strong>
              {statistics.pendingOrders}
            </strong>
          </div>
        </article>

        <article className="dashboard-stat-card revenue">
          <span className="dashboard-stat-icon">
            💰
          </span>

          <div>
            <p>Doanh thu hoàn thành</p>

            <strong>
              {formatPrice(
                statistics.completedRevenue,
              )}{" "}
              đ
            </strong>
          </div>
        </article>
      </section>

      <section className="dashboard-order-status">
        <h3>Thống kê trạng thái đơn hàng</h3>

        <div className="dashboard-status-grid">
          <div className="dashboard-status-item pending">
            <span>Chờ xác nhận</span>
            <strong>
              {statistics.pendingOrders}
            </strong>
          </div>

          <div className="dashboard-status-item confirmed">
            <span>Đã xác nhận</span>
            <strong>
              {statistics.confirmedOrders}
            </strong>
          </div>

          <div className="dashboard-status-item shipping">
            <span>Đang giao hàng</span>
            <strong>
              {statistics.shippingOrders}
            </strong>
          </div>

          <div className="dashboard-status-item completed">
            <span>Đã hoàn thành</span>
            <strong>
              {statistics.completedOrders}
            </strong>
          </div>

          <div className="dashboard-status-item cancelled">
            <span>Đã hủy</span>
            <strong>
              {statistics.cancelledOrders}
            </strong>
          </div>
        </div>
      </section>

      <section className="dashboard-quick-actions">
        <h3>Quản lý nhanh</h3>

        <div className="dashboard-action-grid">
          <Link
            to="/admin/products"
            className="dashboard-action-card"
          >
            <span>🍰</span>

            <div>
              <h4>Quản lý sản phẩm</h4>

              <p>
                Thêm, sửa và quản lý sản phẩm.
              </p>
            </div>
          </Link>

          <Link
            to="/admin/categories"
            className="dashboard-action-card"
          >
            <span>📂</span>

            <div>
              <h4>Quản lý danh mục</h4>

              <p>
                Quản lý các loại sản phẩm.
              </p>
            </div>
          </Link>

          <Link
            to="/admin/orders"
            className="dashboard-action-card"
          >
            <span>📦</span>

            <div>
              <h4>Quản lý đơn hàng</h4>

              <p>
                Xem và cập nhật trạng thái đơn.
              </p>
            </div>
          </Link>

          <Link
            to="/admin/products/create"
            className="dashboard-action-card"
          >
            <span>➕</span>

            <div>
              <h4>Thêm sản phẩm</h4>

              <p>
                Tạo sản phẩm mới cho cửa hàng.
              </p>
            </div>
          </Link>
        </div>
      </section>
    </main>
  );
}
