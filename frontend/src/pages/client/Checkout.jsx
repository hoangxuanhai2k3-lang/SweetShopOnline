import { useEffect, useState } from "react";
import {
  Navigate,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import orderService from "../../services/orderService";

export default function Checkout() {
  const navigate = useNavigate();

  const { user, isLoggedIn } = useAuth();

  const {
    cart,
    loadingCart,
    loadCart,
  } = useCart();

  const [formData, setFormData] = useState({
    customerName: "",
    phone: "",
    address: "",
  });

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        customerName: user.fullName || "",
        phone: user.phone || "",
        address: user.address || "",
      });
    }
  }, [user]);

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (
    !loadingCart &&
    (!cart.items || cart.items.length === 0)
  ) {
    return <Navigate to="/cart" replace />;
  }

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString(
      "vi-VN",
    );
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.customerName.trim()) {
      return "Vui lòng nhập tên người nhận.";
    }

    if (!formData.phone.trim()) {
      return "Vui lòng nhập số điện thoại.";
    }

    if (
      !/^(0[0-9]{9})$/.test(
        formData.phone.trim(),
      )
    ) {
      return "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.";
    }

    if (!formData.address.trim()) {
      return "Vui lòng nhập địa chỉ nhận hàng.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationMessage = validateForm();

    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const order = await orderService.createOrder({
        customerName:
          formData.customerName.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
      });

      await loadCart();

      navigate(
        `/order-success/${order.orderId}`,
        {
          state: {
            order,
          },
        },
      );
    } catch (err) {
      console.error("Lỗi đặt hàng:", err);

      setError(
        err.response?.data?.message ||
          "Không thể tạo đơn hàng. Vui lòng thử lại.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingCart) {
    return (
      <main className="container checkout-page">
        <p>Đang tải thông tin đơn hàng...</p>
      </main>
    );
  }

  return (
    <main className="container checkout-page">
      <div className="checkout-heading">
        <h2>Thông tin đặt hàng</h2>

        <p>
          Kiểm tra thông tin nhận hàng trước khi
          xác nhận.
        </p>
      </div>

      {error && (
        <div className="form-message error-message">
          {error}
        </div>
      )}

      <div className="checkout-layout">
        <form
          className="checkout-form"
          onSubmit={handleSubmit}
        >
          <h3>Thông tin người nhận</h3>

          <div className="form-group">
            <label htmlFor="customerName">
              Tên người nhận
            </label>

            <input
              id="customerName"
              name="customerName"
              type="text"
              value={formData.customerName}
              onChange={handleChange}
              placeholder="Nhập tên người nhận"
            />
          </div>

          <div className="form-group">
            <label htmlFor="phone">
              Số điện thoại
            </label>

            <input
              id="phone"
              name="phone"
              type="text"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Ví dụ: 0901234567"
              maxLength={10}
            />
          </div>

          <div className="form-group">
            <label htmlFor="address">
              Địa chỉ nhận hàng
            </label>

            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Nhập địa chỉ giao hàng chi tiết"
              rows={5}
            />
          </div>

          <div className="payment-method-box">
            <h3>Phương thức thanh toán</h3>

            <label className="payment-option">
              <input
                type="radio"
                name="paymentMethod"
                value="COD"
                defaultChecked
              />

              <span>
                Thanh toán khi nhận hàng
              </span>
            </label>
          </div>

          <button
            type="submit"
            className="place-order-button"
            disabled={submitting}
          >
            {submitting
              ? "Đang xử lý..."
              : "Xác nhận đặt hàng"}
          </button>
        </form>

        <aside className="checkout-summary">
          <h3>Đơn hàng của bạn</h3>

          <div className="checkout-products">
            {cart.items.map((item) => (
              <div
                key={item.cartItemId}
                className="checkout-product"
              >
                <div>
                  <strong>
                    {item.productName}
                  </strong>

                  <p>
                    {item.quantity} ×{" "}
                    {formatPrice(item.price)} đ
                  </p>
                </div>

                <strong>
                  {formatPrice(item.subtotal)} đ
                </strong>
              </div>
            ))}
          </div>

          <div className="checkout-total-row">
            <span>Tổng số lượng</span>

            <strong>
              {cart.totalQuantity} sản phẩm
            </strong>
          </div>

          <div className="checkout-total-row final">
            <span>Tổng thanh toán</span>

            <strong>
              {formatPrice(cart.totalAmount)} đ
            </strong>
          </div>
        </aside>
      </div>
    </main>
  );
}