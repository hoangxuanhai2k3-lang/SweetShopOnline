import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

export default function Cart() {
  const navigate = useNavigate();
  const { user, isLoggedIn } = useAuth();

  const { cart, loadingCart, updateQuantity, removeFromCart, clearCart } =
    useCart();

  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState("");

  const [selectedItemIds, setSelectedItemIds] = useState([]);
  const [selectionTouched, setSelectionTouched] = useState(false);

  useEffect(() => {
    const cartItemIds = cart.items.map((item) => item.cartItemId);

    if (cartItemIds.length === 0) {
      setSelectedItemIds([]);
      setSelectionTouched(false);
      return;
    }

    setSelectedItemIds((currentSelectedIds) => {
      if (!selectionTouched && currentSelectedIds.length === 0) {
        return cartItemIds;
      }

      return currentSelectedIds.filter((id) => cartItemIds.includes(id));
    });
  }, [cart.items, selectionTouched]);

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  const role = String(user?.role || "")
    .trim()
    .toUpperCase();

  if (role === "ADMIN") {
    return <Navigate to="/admin" replace />;
  }
  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("vi-VN");
  };

  const selectedItems = cart.items.filter((item) =>
    selectedItemIds.includes(item.cartItemId),
  );

  const selectedTotalQuantity = selectedItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0,
  );

  const selectedTotalAmount = selectedItems.reduce((total, item) => {
    const subtotal =
      item.subtotal || Number(item.price || 0) * Number(item.quantity || 0);

    return total + Number(subtotal || 0);
  }, 0);

  const allSelected =
    cart.items.length > 0 && selectedItemIds.length === cart.items.length;

  const handleToggleSelectItem = (cartItemId) => {
    setSelectionTouched(true);

    setSelectedItemIds((currentSelectedIds) => {
      if (currentSelectedIds.includes(cartItemId)) {
        return currentSelectedIds.filter((id) => id !== cartItemId);
      }

      return [...currentSelectedIds, cartItemId];
    });
  };

  const handleToggleSelectAll = () => {
    setSelectionTouched(true);

    if (allSelected) {
      setSelectedItemIds([]);
    } else {
      setSelectedItemIds(cart.items.map((item) => item.cartItemId));
    }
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

      setSelectedItemIds((currentSelectedIds) =>
        currentSelectedIds.filter((id) => id !== item.cartItemId),
      );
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
      setSelectedItemIds([]);
      setSelectionTouched(false);
    } catch (err) {
      console.error("Lỗi xóa giỏ hàng:", err);

      setError(
        err.response?.data?.message || "Không thể xóa toàn bộ giỏ hàng.",
      );
    }
  };

  const handleCheckout = () => {
    if (selectedItemIds.length === 0) {
      setError("Vui lòng chọn ít nhất một sản phẩm để đặt hàng.");
      return;
    }

    localStorage.setItem(
      "selectedCartItemIds",
      JSON.stringify(selectedItemIds),
    );

    navigate("/checkout", {
      state: {
        selectedCartItemIds: selectedItemIds,
      },
    });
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

          <p>Tick chọn sản phẩm bạn muốn đặt hàng.</p>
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
            <div className="cart-select-all">
              <label>
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={handleToggleSelectAll}
                />
                <span>Chọn tất cả sản phẩm</span>
              </label>
            </div>

            {cart.items.map((item) => {
              const checked = selectedItemIds.includes(item.cartItemId);

              return (
                <article
                  key={item.cartItemId}
                  className={`cart-item ${checked ? "selected-cart-item" : ""}`}
                >
                  <label className="cart-item-checkbox">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggleSelectItem(item.cartItemId)}
                    />
                  </label>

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

                    <p className="cart-item-price">
                      {formatPrice(item.price)} đ
                    </p>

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
              );
            })}
          </section>

          <aside className="cart-summary">
            <h3>Tóm tắt đơn hàng</h3>

            <div className="cart-summary-row">
              <span>Đã chọn</span>
              <strong>{selectedItems.length} món</strong>
            </div>

            <div className="cart-summary-row">
              <span>Tổng số lượng</span>
              <strong>{selectedTotalQuantity} sản phẩm</strong>
            </div>

            <div className="cart-summary-row total">
              <span>Tổng tiền</span>
              <strong>{formatPrice(selectedTotalAmount)} đ</strong>
            </div>

            <button
              type="button"
              className="checkout-button"
              onClick={handleCheckout}
              disabled={selectedItemIds.length === 0}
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
