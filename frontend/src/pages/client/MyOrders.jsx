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
  const [error, setError] = useState("");

  useEffect(() => {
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
    switch (status) {
      case "PENDING":
        return "order-status pending";

      case "CONFIRMED":
        return "order-status confirmed";

      case "SHIPPING":
        return "order-status shipping";

      case "COMPLETED":
        return "order-status completed";

      case "CANCELLED":
        return "order-status cancelled";

      default:
        return "order-status";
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

      {loading && (
        <p className="message">
          Đang tải lịch sử đơn hàng...
        </p>
      )}

      {!loading && error && (
        <p className="form-message error-message">
          {error}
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

      {!loading &&
        !error &&
        orders.length > 0 && (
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
                          total + item.quantity,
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