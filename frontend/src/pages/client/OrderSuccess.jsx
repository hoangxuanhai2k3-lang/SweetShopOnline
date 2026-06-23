import { useEffect, useState } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useParams,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import orderService from "../../services/orderService";

export default function OrderSuccess() {
  const { orderId } = useParams();
  const location = useLocation();

  const { isLoggedIn } = useAuth();

  const [order, setOrder] = useState(
    location.state?.order || null,
  );

  const [loading, setLoading] = useState(
    !location.state?.order,
  );

  const [error, setError] = useState("");

  useEffect(() => {
    if (order) {
      return;
    }

    const loadOrder = async () => {
      try {
        setLoading(true);

        const data =
          await orderService.getMyOrderById(
            orderId,
          );

        setOrder(data);
      } catch (err) {
        console.error(
          "Lỗi tải đơn hàng:",
          err,
        );

        setError(
          err.response?.data?.message ||
            "Không thể tải thông tin đơn hàng.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [order, orderId]);

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString(
      "vi-VN",
    );
  };

  if (loading) {
    return (
      <main className="container order-success-page">
        <p>Đang tải thông tin đơn hàng...</p>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="container order-success-page">
        <div className="form-message error-message">
          {error || "Không tìm thấy đơn hàng."}
        </div>

        <Link
          to="/products"
          className="success-action-link"
        >
          Quay lại mua sắm
        </Link>
      </main>
    );
  }

  return (
    <main className="container order-success-page">
      <section className="order-success-card">
        <div className="success-icon">✓</div>

        <h2>Đặt hàng thành công</h2>

        <p>
          Cảm ơn bạn đã mua hàng tại SweetShop.
        </p>

        <div className="order-success-info">
          <div>
            <span>Mã đơn hàng</span>
            <strong>#{order.orderId}</strong>
          </div>

          <div>
            <span>Người nhận</span>
            <strong>
              {order.customerName}
            </strong>
          </div>

          <div>
            <span>Số điện thoại</span>
            <strong>{order.phone}</strong>
          </div>

          <div>
            <span>Địa chỉ</span>
            <strong>{order.address}</strong>
          </div>

          <div>
            <span>Trạng thái</span>
            <strong>
              {order.status === "PENDING"
                ? "Chờ xác nhận"
                : order.status}
            </strong>
          </div>
        </div>

        <div className="order-success-products">
          <h3>Sản phẩm đã đặt</h3>

          {order.items.map((item) => (
            <div
              key={item.orderDetailId}
              className="success-product-row"
            >
              <span>
                {item.productName} ×{" "}
                {item.quantity}
              </span>

              <strong>
                {formatPrice(item.subtotal)} đ
              </strong>
            </div>
          ))}
        </div>

        <div className="order-success-total">
          <span>Tổng thanh toán</span>

          <strong>
            {formatPrice(order.totalAmount)} đ
          </strong>
        </div>

        <div className="order-success-actions">
          <Link
            to="/products"
            className="success-action-link"
          >
            Tiếp tục mua sắm
          </Link>

          <Link
            to="/my-orders"
            className="success-action-link secondary"
          >
            Xem đơn hàng
          </Link>
        </div>
      </section>
    </main>
  );
}