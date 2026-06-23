import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function ProductCard({ product }) {
  const navigate = useNavigate();

  const { isLoggedIn } = useAuth();
  const { addToCart } = useCart();

  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString(
      "vi-VN",
    );
  };

  const handleAddToCart = async () => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    try {
      setAdding(true);
      setMessage("");
      setError("");

      await addToCart(product.id, 1);

      setMessage("Đã thêm vào giỏ hàng.");
    } catch (err) {
      console.error("Lỗi thêm giỏ hàng:", err);

      setError(
        err.response?.data?.message ||
          "Không thể thêm sản phẩm vào giỏ.",
      );
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="card product-card">
      <div className="card-img">
        {product.imageUrl ? (
          <img
            src={`http://localhost:8080/uploads/${product.imageUrl}`}
            alt={product.name}
            onError={(event) => {
              event.currentTarget.style.display =
                "none";
            }}
          />
        ) : (
          <span className="product-placeholder">
            🍰
          </span>
        )}
      </div>

      <div className="product-card-body">
        <p className="product-category">
          {product.category?.name ||
            "Chưa có danh mục"}
        </p>

        <h3>{product.name}</h3>

        <p className="product-description">
          {product.description ||
            "Sản phẩm thơm ngon tại SweetShop."}
        </p>

        <p className="product-stock">
          Còn lại: {product.stockQuantity ?? 0} sản
          phẩm
        </p>

        {message && (
          <p className="product-cart-message success">
            {message}
          </p>
        )}

        {error && (
          <p className="product-cart-message error">
            {error}
          </p>
        )}

        <div className="product-card-footer">
          <p className="price">
            {formatPrice(product.price)} đ
          </p>

          <button
            type="button"
            className="btn"
            onClick={handleAddToCart}
            disabled={
              adding ||
              !product.stockQuantity ||
              product.stockQuantity <= 0
            }
          >
            {adding
              ? "Đang thêm..."
              : product.stockQuantity > 0
                ? "Thêm vào giỏ"
                : "Hết hàng"}
          </button>
        </div>
      </div>
    </article>
  );
}