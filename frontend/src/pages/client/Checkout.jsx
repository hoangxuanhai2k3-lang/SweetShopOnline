import { useEffect, useRef, useState } from "react";
import {
  Navigate,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

import orderService from "../../services/orderService";
import paymentService from "../../services/paymentService";

export default function Checkout() {
  const navigate = useNavigate();

  const { user, isLoggedIn } = useAuth();

  const {
    cart,
    loadingCart,
    loadCart,
  } = useCart();

  /*
   * Biến này dùng để ngăn Checkout tự chuyển
   * về giỏ hàng trong lúc đang tạo đơn/VNPAY.
   */
  const orderCreatedRef = useRef(false);

  const [formData, setFormData] = useState({
    customerName: "",
    phone: "",
    address: "",
    paymentMethod: "COD",
  });

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setFormData((previous) => ({
        ...previous,
        customerName:
          user.fullName || "",
        phone:
          user.phone || "",
        address:
          user.address || "",
      }));
    }
  }, [user]);

  if (!isLoggedIn) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  /*
   * Chỉ chuyển về giỏ hàng khi người dùng
   * chưa bắt đầu tạo đơn.
   *
   * Sau khi Backend tạo đơn, giỏ hàng đã bị xóa.
   * Không được chuyển trang trong lúc đang tạo URL VNPAY.
   */
  if (
    !loadingCart &&
    !submitting &&
    !orderCreatedRef.current &&
    (!cart?.items ||
      cart.items.length === 0)
  ) {
    return (
      <Navigate
        to="/cart"
        replace
      />
    );
  }

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString(
      "vi-VN",
    );
  };

  const handleChange = (event) => {
    const {
      name,
      value,
    } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) {
      setError("");
    }
  };

  const validateForm = () => {
    if (!formData.customerName.trim()) {
      return "Vui lòng nhập tên người nhận.";
    }

    if (!formData.phone.trim()) {
      return "Vui lòng nhập số điện thoại.";
    }

    if (
      !/^0[0-9]{9}$/.test(
        formData.phone.trim(),
      )
    ) {
      return "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0.";
    }

    if (!formData.address.trim()) {
      return "Vui lòng nhập địa chỉ nhận hàng.";
    }

    if (
      formData.paymentMethod !== "COD" &&
      formData.paymentMethod !== "VNPAY"
    ) {
      return "Phương thức thanh toán không hợp lệ.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationMessage =
      validateForm();

    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      /*
       * Tạo đơn hàng.
       */
      const order =
        await orderService.createOrder({
          customerName:
            formData.customerName.trim(),

          phone:
            formData.phone.trim(),

          address:
            formData.address.trim(),

          paymentMethod:
            formData.paymentMethod,
        });

      /*
       * Đánh dấu đã tạo đơn để Checkout
       * không tự chuyển về giỏ hàng trống.
       */
      orderCreatedRef.current = true;

      /*
       * Nếu thanh toán VNPAY:
       * Phải tạo URL VNPAY trước.
       * Không gọi loadCart() trước bước này.
       */
      if (
        formData.paymentMethod === "VNPAY"
      ) {
        const paymentData =
          await paymentService
            .createVnpayPayment(
              order.orderId,
            );

        if (!paymentData?.paymentUrl) {
          throw new Error(
            "Backend không trả về đường dẫn thanh toán VNPAY.",
          );
        }

        /*
         * Lưu mã đơn để có thể kiểm tra
         * nếu người dùng quay lại website.
         */
        sessionStorage.setItem(
          "pendingVnpayOrderId",
          String(order.orderId),
        );

        /*
         * Chuyển ngay sang VNPAY Sandbox.
         */
        window.location.href =
          paymentData.paymentUrl;

        return;
      }

      /*
       * COD:
       * Cập nhật lại giỏ hàng rồi chuyển
       * đến trang đặt hàng thành công.
       */
      await loadCart();

      navigate(
        `/order-success/${order.orderId}`,
        {
          replace: true,
          state: {
            order,
          },
        },
      );
    } catch (err) {
      console.error(
        "Lỗi đặt hàng hoặc thanh toán:",
        err,
      );

      /*
       * Nếu tạo đơn đã thành công nhưng bước
       * tạo URL VNPAY lỗi thì không cho gửi lại
       * lần nữa để tránh tạo trùng đơn.
       */
      if (orderCreatedRef.current) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Đơn hàng đã được tạo nhưng chưa thể chuyển sang VNPAY. Vui lòng kiểm tra trong mục Đơn hàng của tôi.",
        );
      } else {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Không thể xử lý đơn hàng. Vui lòng thử lại.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingCart) {
    return (
      <main className="container checkout-page">
        <p className="message">
          Đang tải thông tin đơn hàng...
        </p>
      </main>
    );
  }

  return (
    <main className="container checkout-page">
      <div className="checkout-heading">
        <span className="checkout-eyebrow">
          SweetShop Checkout
        </span>

        <h2>Thông tin đặt hàng</h2>

        <p>
          Kiểm tra thông tin người nhận và lựa
          chọn phương thức thanh toán.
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
          <section className="checkout-form-section">
            <div className="checkout-section-heading">
              <span>01</span>

              <div>
                <h3>
                  Thông tin người nhận
                </h3>

                <p>
                  Nhập chính xác thông tin giao
                  hàng.
                </p>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="customerName">
                Tên người nhận
              </label>

              <input
                id="customerName"
                name="customerName"
                type="text"
                value={
                  formData.customerName
                }
                onChange={handleChange}
                placeholder="Nhập tên người nhận"
                disabled={submitting}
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
                inputMode="numeric"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Ví dụ: 0901234567"
                maxLength={10}
                disabled={submitting}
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
                disabled={submitting}
              />
            </div>
          </section>

          <section className="checkout-form-section">
            <div className="checkout-section-heading">
              <span>02</span>

              <div>
                <h3>
                  Phương thức thanh toán
                </h3>

                <p>
                  Chọn cách thanh toán phù hợp.
                </p>
              </div>
            </div>

            <div className="payment-method-options">
              <label
                className={`payment-option ${
                  formData.paymentMethod ===
                  "COD"
                    ? "selected"
                    : ""
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={
                    formData.paymentMethod ===
                    "COD"
                  }
                  onChange={handleChange}
                  disabled={submitting}
                />

                <span className="payment-option-icon cod">
                  COD
                </span>

                <span className="payment-option-content">
                  <strong>
                    Thanh toán khi nhận hàng
                  </strong>

                  <small>
                    Thanh toán bằng tiền mặt khi
                    nhận sản phẩm.
                  </small>
                </span>

                <span className="payment-option-check">
                  ✓
                </span>
              </label>

              <label
                className={`payment-option ${
                  formData.paymentMethod ===
                  "VNPAY"
                    ? "selected"
                    : ""
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="VNPAY"
                  checked={
                    formData.paymentMethod ===
                    "VNPAY"
                  }
                  onChange={handleChange}
                  disabled={submitting}
                />

                <span className="payment-option-icon vnpay">
                  VNPAY
                </span>

                <span className="payment-option-content">
                  <strong>
                    Thanh toán trực tuyến qua
                    VNPAY
                  </strong>

                  <small>
                    Thanh toán an toàn trên môi
                    trường VNPAY Sandbox.
                  </small>
                </span>

                <span className="payment-option-check">
                  ✓
                </span>
              </label>
            </div>

            {formData.paymentMethod ===
              "VNPAY" && (
              <div className="vnpay-notice">
                <strong>
                  Lưu ý khi thanh toán VNPAY
                </strong>

                <p>
                  Sau khi xác nhận, bạn sẽ được
                  chuyển sang trang VNPAY Sandbox
                  để thực hiện giao dịch thử
                  nghiệm.
                </p>
              </div>
            )}
          </section>

          <button
            type="submit"
            className="place-order-button"
            disabled={submitting}
          >
            {submitting
              ? "Đang chuyển đến VNPAY..."
              : formData.paymentMethod ===
                  "VNPAY"
                ? "Đặt hàng và thanh toán VNPAY"
                : "Xác nhận đặt hàng COD"}
          </button>
        </form>

        <aside className="checkout-summary">
          <div className="checkout-summary-heading">
            <span>Đơn hàng</span>

            <h3>Thông tin thanh toán</h3>
          </div>

          <div className="checkout-products">
            {(cart?.items || []).map(
              (item) => (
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
                      {formatPrice(
                        item.price,
                      )}{" "}
                      đ
                    </p>
                  </div>

                  <strong>
                    {formatPrice(
                      item.subtotal,
                    )}{" "}
                    đ
                  </strong>
                </div>
              ),
            )}
          </div>

          <div className="checkout-total-row">
            <span>Tổng số lượng</span>

            <strong>
              {cart?.totalQuantity || 0} sản phẩm
            </strong>
          </div>

          <div className="checkout-total-row">
            <span>Phí giao hàng</span>

            <strong>Miễn phí</strong>
          </div>

          <div className="checkout-total-row final">
            <span>Tổng thanh toán</span>

            <strong>
              {formatPrice(
                cart?.totalAmount,
              )}{" "}
              đ
            </strong>
          </div>

          <div className="checkout-payment-summary">
            <span>
              Phương thức đã chọn
            </span>

            <strong>
              {formData.paymentMethod ===
              "VNPAY"
                ? "Thanh toán VNPAY"
                : "Thanh toán COD"}
            </strong>
          </div>
        </aside>
      </div>
    </main>
  );
}