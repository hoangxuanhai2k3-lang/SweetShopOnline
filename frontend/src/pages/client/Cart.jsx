import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

export default function Cart() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const { cart, loadingCart, updateQuantity, removeFromCart, clearCart } =
    useCart();

  const [processingId, setProcessingId] = useState(null);

  const [error, setError] = useState("");

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("vi-VN");
  };

  const handleQuantityChange = async (item, newQuantity) => {
    if (newQuantity < 1) {
      return;
    }

    if (newQuantity > item.stockQuantity) {
      setError(`Sản phẩm chỉ còn ${item.stockQuantity} sản phẩm trong kho.`);
      return;
    }

    try {
      setError("");
      setProcessingId(item.cartItemId);

      await updateQuantity(item.cartItemId, newQuantity);
    } catch (err) {
      console.error("Lỗi cập nhật giỏ hàng:", err);

      setError(err.response?.data?.message || "Không thể cập nhật số lượng.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleRemove = async (item) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa "${item.productName}" khỏi giỏ hàng không?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setProcessingId(item.cartItemId);

      await removeFromCart(item.cartItemId);
    } catch (err) {
      console.error("Lỗi xóa sản phẩm:", err);

      setError(
        err.response?.data?.message || "Không thể xóa sản phẩm khỏi giỏ.",
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleClearCart = async () => {
    const confirmed = window.confirm(
      "Bạn có chắc muốn xóa toàn bộ giỏ hàng không?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      await clearCart();
    } catch (err) {
      console.error("Lỗi xóa giỏ hàng:", err);

      setError(
        err.response?.data?.message || "Không thể xóa toàn bộ giỏ hàng.",
      );
    }
  };

  if (loadingCart) {
    return (
      <main className="container cart-page">
        <p className="message">Đang tải giỏ hàng...</p>
      </main>
    );
  }

  return (
    <main className="container cart-page">
      <div className="cart-page-header">
        <div>
          <h2>Giỏ hàng của bạn</h2>

          <p>Kiểm tra sản phẩm trước khi đặt hàng.</p>
        </div>

        {cart.items.length > 0 && (
          <button
            type="button"
            className="clear-cart-button"
            onClick={handleClearCart}
          >
            Xóa toàn bộ
          </button>
        )}
      </div>

      {error && <p className="form-message error-message">{error}</p>}

      {cart.items.length === 0 ? (
        <section className="empty-cart">
          <div className="empty-cart-icon">🛒</div>

          <h3>Giỏ hàng đang trống</h3>

          <p>Hãy chọn thêm những món bánh bạn yêu thích.</p>

          <Link to="/products" className="empty-cart-link">
            Xem sản phẩm
          </Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section className="cart-items">
            {cart.items.map((item) => (
              <article key={item.cartItemId} className="cart-item">
                <div className="cart-item-image">
                  {item.imageUrl ? (
                    <img
                      src={`http://localhost:8080/uploads/${item.imageUrl}`}
                      alt={item.productName}
                    />
                  ) : (
                    <span>🍰</span>
                  )}
                </div>

                <div className="cart-item-info">
                  <h3>{item.productName}</h3>

                  <p className="cart-item-price">{formatPrice(item.price)} đ</p>

                  <p className="cart-item-stock">
                    Trong kho: {item.stockQuantity}
                  </p>
                </div>

                <div className="cart-quantity">
                  <button
                    type="button"
                    disabled={
                      processingId === item.cartItemId || item.quantity <= 1
                    }
                    onClick={() =>
                      handleQuantityChange(item, item.quantity - 1)
                    }
                  >
                    −
                  </button>

                  <span>{item.quantity}</span>

                  <button
                    type="button"
                    disabled={
                      processingId === item.cartItemId ||
                      item.quantity >= item.stockQuantity
                    }
                    onClick={() =>
                      handleQuantityChange(item, item.quantity + 1)
                    }
                  >
                    +
                  </button>
                </div>

                <p className="cart-item-subtotal">
                  {formatPrice(item.subtotal)} đ
                </p>

                <button
                  type="button"
                  className="remove-cart-item"
                  disabled={processingId === item.cartItemId}
                  onClick={() => handleRemove(item)}
                >
                  Xóa
                </button>
              </article>
            ))}
          </section>

          <aside className="cart-summary">
            <h3>Tóm tắt đơn hàng</h3>

            <div className="cart-summary-row">
              <span>Tổng số lượng</span>
              <strong>{cart.totalQuantity} sản phẩm</strong>
            </div>

            <div className="cart-summary-row total">
              <span>Tổng tiền</span>
              <strong>{formatPrice(cart.totalAmount)} đ</strong>
            </div>

            <button
              type="button"
              className="checkout-button"
              onClick={() => navigate("/checkout")}
            >
              Tiến hành đặt hàng
            </button>

            <Link to="/products" className="continue-shopping-link">
              Tiếp tục mua sắm
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
