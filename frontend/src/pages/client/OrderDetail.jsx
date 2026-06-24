import { useEffect, useState } from "react";
import {
  Link,
  Navigate,
  useParams,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import orderService from "../../services/orderService";

export default function OrderDetail() {
  const { orderId } = useParams();
  const { isLoggedIn } = useAuth();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] =
    useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadOrder = async () => {
      try {
        setLoading(true);
        setError("");

        const data =
          await orderService.getMyOrderById(
            orderId,
          );

        setOrder(data);
      } catch (err) {
        console.error(
          "Lỗi tải chi tiết đơn hàng:",
          err,
        );

        setError(
          err.response?.data?.message ||
            "Không thể tải chi tiết đơn hàng.",
        );
      } finally {
        setLoading(false);
      }
    };

    if (isLoggedIn) {
      loadOrder();
    }
  }, [isLoggedIn, orderId]);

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

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) {
      return "";
    }

    if (
      imageUrl.startsWith("http://") ||
      imageUrl.startsWith("https://")
    ) {
      return imageUrl;
    }

    return `http://localhost:8080/uploads/${imageUrl}`;
  };

  const handleCancelOrder = async () => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn hủy đơn hàng #${order.orderId} không?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setCancelling(true);
      setError("");
      setMessage("");

      const updatedOrder =
        await orderService.cancelMyOrder(
          order.orderId,
        );

      setOrder(updatedOrder);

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
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <main className="container order-detail-page">
        <p className="message">
          Đang tải chi tiết đơn hàng...
        </p>
      </main>
    );
  }

  if (error && !order) {
    return (
      <main className="container order-detail-page">
        <p className="form-message error-message">
          {error}
        </p>

        <Link
          to="/my-orders"
          className="success-action-link"
        >
          Quay lại danh sách đơn hàng
        </Link>
      </main>
    );
  }

  if (!order) {
    return null;
  }

  return (
    <main className="container order-detail-page">
      <div className="order-detail-header">
        <div>
          <h2>
            Chi tiết đơn hàng #{order.orderId}
          </h2>

          <p>
            Ngày đặt:{" "}
            {formatDate(order.createdAt)}
          </p>
        </div>

        <Link
          to="/my-orders"
          className="back-orders-link"
        >
          Quay lại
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

      <div className="order-detail-layout">
        <section className="order-detail-products">
          <h3>Sản phẩm đã đặt</h3>

          {order.items.map((item) => (
            <article
              key={item.orderDetailId}
              className="order-detail-item"
            >
              <div className="order-detail-image">
                {item.imageUrl ? (
                  <img
                    src={getImageUrl(
                      item.imageUrl,
                    )}
                    alt={item.productName}
                  />
                ) : (
                  <span>🍰</span>
                )}
              </div>

              <div className="order-detail-product-info">
                <h4>{item.productName}</h4>

                <p>
                  Đơn giá:{" "}
                  {formatPrice(item.price)} đ
                </p>

                <p>
                  Số lượng: {item.quantity}
                </p>
              </div>

              <strong className="order-detail-subtotal">
                {formatPrice(item.subtotal)} đ
              </strong>
            </article>
          ))}
        </section>

        <aside className="order-detail-summary">
          <h3>Thông tin đơn hàng</h3>

          <div className="order-summary-line">
            <span>Người nhận</span>

            <strong>
              {order.customerName}
            </strong>
          </div>

          <div className="order-summary-line">
            <span>Số điện thoại</span>

            <strong>{order.phone}</strong>
          </div>

          <div className="order-summary-line address">
            <span>Địa chỉ</span>

            <strong>{order.address}</strong>
          </div>

          <div className="order-summary-line">
            <span>Trạng thái</span>

            <strong>
              {getStatusText(order.status)}
            </strong>
          </div>

          <div className="order-summary-line total">
            <span>Tổng thanh toán</span>

            <strong>
              {formatPrice(order.totalAmount)} đ
            </strong>
          </div>

          {order.status === "PENDING" && (
            <button
              type="button"
              className="cancel-order-detail-button"
              disabled={cancelling}
              onClick={handleCancelOrder}
            >
              {cancelling
                ? "Đang hủy..."
                : "Hủy đơn hàng"}
            </button>
          )}
        </aside>
      </div>
    </main>
  );
}