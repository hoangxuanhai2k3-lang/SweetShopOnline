import { useEffect, useState } from "react";
import {
  Link,
  Navigate,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import orderService from "../../services/orderService";

export default function MyOrders() {
  const { isLoggedIn } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] =
    useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const data =
        await orderService.getMyOrders();

      setOrders(data);
    } catch (err) {
      console.error(
        "Lỗi tải lịch sử đơn hàng:",
        err,
      );

      setError(
        err.response?.data?.message ||
          "Không thể tải lịch sử đơn hàng.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      loadOrders();
    }
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString(
      "vi-VN",
    );
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "";
    }

    return new Date(dateValue).toLocaleString(
      "vi-VN",
    );
  };

  const getStatusText = (status) => {
    switch (status) {
      case "PENDING":
        return "Chờ xác nhận";

      case "CONFIRMED":
        return "Đã xác nhận";

      case "SHIPPING":
        return "Đang giao hàng";

      case "COMPLETED":
        return "Đã hoàn thành";

      case "CANCELLED":
        return "Đã hủy";

      default:
        return status;
    }
  };

  const getStatusClass = (status) => {
    return `order-status ${String(
      status || "",
    ).toLowerCase()}`;
  };

  const handleCancelOrder = async (order) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn hủy đơn hàng #${order.orderId} không?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setCancellingId(order.orderId);
      setError("");
      setMessage("");

      const updatedOrder =
        await orderService.cancelMyOrder(
          order.orderId,
        );

      setOrders((previousOrders) =>
        previousOrders.map((item) =>
          item.orderId === updatedOrder.orderId
            ? updatedOrder
            : item,
        ),
      );

      setMessage(
        `Đã hủy đơn hàng #${order.orderId} thành công.`,
      );
    } catch (err) {
      console.error(
        "Lỗi hủy đơn hàng:",
        err,
      );

      setError(
        err.response?.data?.message ||
          "Không thể hủy đơn hàng.",
      );
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <main className="container my-orders-page">
      <div className="my-orders-header">
        <div>
          <h2>Đơn hàng của tôi</h2>

          <p>
            Theo dõi các đơn hàng đã đặt tại
            SweetShop.
          </p>
        </div>

        <Link
          to="/products"
          className="continue-order-link"
        >
          Tiếp tục mua sắm
        </Link>
      </div>

      {message && (
        <p className="form-message success-message">
          {message}
        </p>
      )}

      {error && (
        <p className="form-message error-message">
          {error}
        </p>
      )}

      {loading && (
        <p className="message">
          Đang tải lịch sử đơn hàng...
        </p>
      )}

      {!loading &&
        !error &&
        orders.length === 0 && (
          <section className="empty-orders">
            <div className="empty-orders-icon">
              📦
            </div>

            <h3>Bạn chưa có đơn hàng nào</h3>

            <p>
              Hãy lựa chọn những món bánh bạn yêu
              thích.
            </p>

            <Link
              to="/products"
              className="success-action-link"
            >
              Xem sản phẩm
            </Link>
          </section>
        )}

      {!loading && orders.length > 0 && (
        <div className="orders-list">
          {orders.map((order) => (
            <article
              key={order.orderId}
              className="order-card"
            >
              <div className="order-card-header">
                <div>
                  <h3>
                    Đơn hàng #{order.orderId}
                  </h3>

                  <p>
                    Ngày đặt:{" "}
                    {formatDate(order.createdAt)}
                  </p>
                </div>

                <span
                  className={getStatusClass(
                    order.status,
                  )}
                >
                  {getStatusText(order.status)}
                </span>
              </div>

              <div className="order-card-body">
                <div className="order-info-item">
                  <span>Người nhận</span>

                  <strong>
                    {order.customerName}
                  </strong>
                </div>

                <div className="order-info-item">
                  <span>Số điện thoại</span>

                  <strong>{order.phone}</strong>
                </div>

                <div className="order-info-item">
                  <span>Số sản phẩm</span>

                  <strong>
                    {order.items?.reduce(
                      (total, item) =>
                        total +
                        Number(
                          item.quantity || 0,
                        ),
                      0,
                    ) || 0}
                  </strong>
                </div>

                <div className="order-info-item total">
                  <span>Tổng tiền</span>

                  <strong>
                    {formatPrice(
                      order.totalAmount,
                    )}{" "}
                    đ
                  </strong>
                </div>
              </div>

              <div className="order-card-footer">
                {order.status === "PENDING" && (
                  <button
                    type="button"
                    className="cancel-order-button"
                    disabled={
                      cancellingId ===
                      order.orderId
                    }
                    onClick={() =>
                      handleCancelOrder(order)
                    }
                  >
                    {cancellingId ===
                    order.orderId
                      ? "Đang hủy..."
                      : "Hủy đơn"}
                  </button>
                )}

                <Link
                  to={`/my-orders/${order.orderId}`}
                  className="view-order-button"
                >
                  Xem chi tiết
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}