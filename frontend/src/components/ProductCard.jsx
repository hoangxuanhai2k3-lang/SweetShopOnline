import { useState } from "react";
import {
  Link,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function ProductCard({ product }) {
  const navigate = useNavigate();

  const { isLoggedIn } = useAuth();
  const { addToCart } = useCart();

  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const stockQuantity = Number(
    product.stockQuantity || 0,
  );

  const outOfStock = stockQuantity <= 0;

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString(
      "vi-VN",
    );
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

  const handleAddToCart = async () => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    if (outOfStock) {
      setMessage("");
      setError("Sản phẩm hiện đã hết hàng.");
      return;
    }

    try {
      setAdding(true);
      setMessage("");
      setError("");

      await addToCart(product.id, 1);

      setMessage("Đã thêm vào giỏ hàng.");
    } catch (err) {
      console.error(
        "Lỗi thêm giỏ hàng:",
        err,
      );

      setError(
        err.response?.data?.message ||
          "Không thể thêm sản phẩm vào giỏ.",
      );
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = () => {
    navigate(`/products/${product.id}`);
  };

  return (
    <article className="card product-card">
      <div className="card-img">
        {product.imageUrl ? (
          <img
            src={getImageUrl(product.imageUrl)}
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
            product.categoryName ||
            "Chưa có danh mục"}
        </p>

        <h3>{product.name}</h3>

        <p className="product-description">
          {product.description ||
            "Sản phẩm thơm ngon tại SweetShop."}
        </p>

        <p className="product-stock">
          {outOfStock
            ? "Sản phẩm đã hết hàng"
            : `Còn lại: ${stockQuantity} sản phẩm`}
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
            disabled={adding || outOfStock}
          >
            {adding
              ? "Đang thêm..."
              : outOfStock
                ? "Hết hàng"
                : "Thêm vào giỏ"}
          </button>
        </div>

        <div className="product-card-actions">
          <Link
            to={`/products/${product.id}`}
            className="product-detail-button"
          >
            Xem chi tiết
          </Link>

          <button
            type="button"
            className="product-buy-button"
            disabled={outOfStock}
            onClick={handleBuyNow}
          >
            {outOfStock
              ? "Hết hàng"
              : "Mua ngay"}
          </button>
        </div>
      </div>
    </article>
  );
}

