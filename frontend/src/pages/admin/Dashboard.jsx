import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import dashboardService from "../../services/dashboardService";

function ProductIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M4 4h16v3H4V4Zm1 5h14v11H5V9Zm3 3v5h8v-5H8Z"
      />
    </svg>
  );
}

function OrderIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M5 3h14v18H5V3Zm3 4v2h8V7H8Zm0 4v2h8v-2H8Zm0 4v2h6v-2H8Z"
      />
    </svg>
  );
}

function PendingIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2a10 10 0 1 0 10 10A10.01 10.01 0 0 0 12 2Zm1 11h5v-2h-4V6h-2v7Z"
      />
    </svg>
  );
}

function RevenueIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M3 5h18v14H3V5Zm2 2v10h14V7H5Zm7 1a4 4 0 1 1-4 4a4 4 0 0 1 4-4Zm0 2a2 2 0 1 0 2 2a2 2 0 0 0-2-2Z"
      />
    </svg>
  );
}

function CategoryIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M3 4h8v7H3V4Zm10 0h8v7h-8V4ZM3 13h8v7H3v-7Zm10 0h8v7h-8v-7Z"
      />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 12a5 5 0 1 0 0-10a5 5 0 0 0 0 10Zm-8 9v-2c0-3.31 3.58-5 8-5s8 1.69 8 5v2H4Z"
      />
    </svg>
  );
}

function ContactIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M3 5h18v14H3V5Zm2 2v.51l7 4.37l7-4.37V7H5Zm14 10V9.87l-7 4.38l-7-4.38V17h14Z"
      />
    </svg>
  );
}

function AddIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6V5Z" />
    </svg>
  );
}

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
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const loadStatistics = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await dashboardService.getStatistics();

      setStatistics({
        totalProducts: Number(data?.totalProducts) || 0,

        totalOrders: Number(data?.totalOrders) || 0,

        pendingOrders: Number(data?.pendingOrders) || 0,

        confirmedOrders: Number(data?.confirmedOrders) || 0,

        shippingOrders: Number(data?.shippingOrders) || 0,

        completedOrders: Number(data?.completedOrders) || 0,

        cancelledOrders: Number(data?.cancelledOrders) || 0,

        completedRevenue: Number(data?.completedRevenue) || 0,
      });
    } catch (err) {
      console.error("Lỗi tải thống kê Dashboard:", err);

      setError(
        err.response?.data?.message || "Không thể tải dữ liệu thống kê.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadStatistics();
  }, []);

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("vi-VN");
  };

  const completedRate =
    statistics.totalOrders > 0
      ? Math.round((statistics.completedOrders / statistics.totalOrders) * 100)
      : 0;

  const cancelledRate =
    statistics.totalOrders > 0
      ? Math.round((statistics.cancelledOrders / statistics.totalOrders) * 100)
      : 0;

  const statusItems = [
    {
      label: "Chờ xác nhận",
      value: statistics.pendingOrders,
      className: "pending",
    },
    {
      label: "Đã xác nhận",
      value: statistics.confirmedOrders,
      className: "confirmed",
    },
    {
      label: "Đang giao hàng",
      value: statistics.shippingOrders,
      className: "shipping",
    },
    {
      label: "Đã hoàn thành",
      value: statistics.completedOrders,
      className: "completed",
    },
    {
      label: "Đã hủy",
      value: statistics.cancelledOrders,
      className: "cancelled",
    },
  ];

  const quickActions = [
    {
      to: "/admin/products",
      title: "Quản lý sản phẩm",
      description: "Xem, cập nhật và quản lý sản phẩm.",
      icon: <ProductIcon />,
      className: "products",
    },
    {
      to: "/admin/products/create",
      title: "Thêm sản phẩm",
      description: "Tạo sản phẩm mới cho cửa hàng.",
      icon: <AddIcon />,
      className: "create",
    },
    {
      to: "/admin/categories",
      title: "Quản lý danh mục",
      description: "Quản lý các nhóm sản phẩm.",
      icon: <CategoryIcon />,
      className: "categories",
    },
    {
      to: "/admin/orders",
      title: "Quản lý đơn hàng",
      description: "Theo dõi và cập nhật trạng thái đơn.",
      icon: <OrderIcon />,
      className: "orders",
    },
    {
      to: "/admin/users",
      title: "Quản lý người dùng",
      description: "Xem, khóa và mở khóa tài khoản.",
      icon: <UserIcon />,
      className: "users",
    },
    {
      to: "/admin/contacts",
      title: "Quản lý liên hệ",
      description: "Xem các yêu cầu của khách hàng.",
      icon: <ContactIcon />,
      className: "contacts",
    },
  ];

  if (loading) {
    return (
      <main className="admin-dashboard">
        <div className="dashboard-loading-card">
          <div className="dashboard-loading-spinner" />

          <p>Đang tải dữ liệu thống kê...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-dashboard">
      <div className="dashboard-header">
        <div>
          <span className="dashboard-eyebrow">SweetShop Admin</span>

          <h2>Tổng quan hoạt động</h2>

          <p>
            Theo dõi tình hình sản phẩm, đơn hàng và doanh thu của cửa hàng.
          </p>
        </div>

        <button
          type="button"
          className="dashboard-refresh-button"
          onClick={() => loadStatistics(true)}
          disabled={refreshing}
        >
          {refreshing ? "Đang làm mới..." : "Làm mới dữ liệu"}
        </button>
      </div>

      {error && <div className="dashboard-alert error">{error}</div>}

      <section className="dashboard-statistics">
        <article className="dashboard-stat-card products">
          <div className="dashboard-stat-icon">
            <ProductIcon />
          </div>

          <div className="dashboard-stat-content">
            <p>Tổng sản phẩm</p>

            <strong>{statistics.totalProducts}</strong>

            <span>Sản phẩm trong hệ thống</span>
          </div>
        </article>

        <article className="dashboard-stat-card orders">
          <div className="dashboard-stat-icon">
            <OrderIcon />
          </div>

          <div className="dashboard-stat-content">
            <p>Tổng đơn hàng</p>

            <strong>{statistics.totalOrders}</strong>

            <span>Tất cả đơn hàng đã tạo</span>
          </div>
        </article>

        <article className="dashboard-stat-card pending">
          <div className="dashboard-stat-icon">
            <PendingIcon />
          </div>

          <div className="dashboard-stat-content">
            <p>Chờ xác nhận</p>

            <strong>{statistics.pendingOrders}</strong>

            <span>Đơn cần được xử lý</span>
          </div>
        </article>

        <article className="dashboard-stat-card revenue">
          <div className="dashboard-stat-icon">
            <RevenueIcon />
          </div>

          <div className="dashboard-stat-content">
            <p>Doanh thu hoàn thành</p>

            <strong className="dashboard-revenue-value">
              {formatPrice(statistics.completedRevenue)} đ
            </strong>

            <span>Từ các đơn đã hoàn thành</span>
          </div>
        </article>
      </section>

      <section className="dashboard-main-grid">
        <article className="dashboard-panel dashboard-order-status">
          <div className="dashboard-panel-header">
            <div>
              <span>Đơn hàng</span>

              <h3>Trạng thái đơn hàng</h3>
            </div>

            <Link to="/admin/orders" className="dashboard-panel-link">
              Xem tất cả
            </Link>
          </div>

          <div className="dashboard-status-list">
            {statusItems.map((item) => (
              <div
                key={item.label}
                className={`dashboard-status-row ${item.className}`}
              >
                <div className="dashboard-status-name">
                  <span className="dashboard-status-dot" />

                  <span>{item.label}</span>
                </div>

                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="dashboard-panel dashboard-performance">
          <div className="dashboard-panel-header">
            <div>
              <span>Hiệu suất</span>

              <h3>Tình hình xử lý đơn</h3>
            </div>
          </div>

          <div className="dashboard-performance-item">
            <div className="dashboard-performance-heading">
              <span>Tỷ lệ hoàn thành</span>

              <strong>{completedRate}%</strong>
            </div>

            <div className="dashboard-progress-track">
              <span
                className="completed"
                style={{
                  width: `${completedRate}%`,
                }}
              />
            </div>
          </div>

          <div className="dashboard-performance-item">
            <div className="dashboard-performance-heading">
              <span>Tỷ lệ đơn hủy</span>

              <strong>{cancelledRate}%</strong>
            </div>

            <div className="dashboard-progress-track">
              <span
                className="cancelled"
                style={{
                  width: `${cancelledRate}%`,
                }}
              />
            </div>
          </div>

          <div className="dashboard-performance-summary">
            <div>
              <span>Hoàn thành</span>

              <strong>{statistics.completedOrders}</strong>
            </div>

            <div>
              <span>Đang giao</span>

              <strong>{statistics.shippingOrders}</strong>
            </div>

            <div>
              <span>Đã hủy</span>

              <strong>{statistics.cancelledOrders}</strong>
            </div>
          </div>
        </article>
      </section>

      <section className="dashboard-quick-actions">
        <div className="dashboard-panel-header">
          <div>
            <span>Truy cập nhanh</span>

            <h3>Quản lý hệ thống</h3>
          </div>
        </div>

        <div className="dashboard-action-grid">
          {quickActions.map((action) => (
            <Link
              key={action.to}
              to={action.to}
              className={`dashboard-action-card ${action.className}`}
            >
              <div className="dashboard-action-icon">{action.icon}</div>

              <div>
                <h4>{action.title}</h4>

                <p>{action.description}</p>
              </div>

              <span className="dashboard-action-arrow">→</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
