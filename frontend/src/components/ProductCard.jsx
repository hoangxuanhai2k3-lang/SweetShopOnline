import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function ProductCard({ product }) {
  const navigate = useNavigate();

  const [imageError, setImageError] = useState(false);

  const stockQuantity = Number(
    product.stockQuantity ?? product.quantity ?? 0,
  );

  const outOfStock = stockQuantity <= 0;

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("vi-VN");
  };

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) {
      return "";
    }

    const value = String(imageUrl).trim();

    if (
      value.startsWith("http://") ||
      value.startsWith("https://") ||
      value.startsWith("data:")
    ) {
      return value;
    }

    const cleanImageUrl = value
      .replace("http://localhost:8080/uploads/", "")
      .replace("https://localhost:8080/uploads/", "")
      .replace("/uploads/", "")
      .split("/")
      .pop()
      .split("\\")
      .pop();

    return `http://localhost:8080/uploads/${cleanImageUrl}`;
  };

  const handleBuyNow = () => {
    if (outOfStock) {
      return;
    }

    navigate("/cart");
  };

  return (
    <article className="card product-card">
      <div className="card-img">
        {product.imageUrl && !imageError ? (
          <img
            src={getImageUrl(product.imageUrl)}
            alt={product.name}
            onError={() => setImageError(true)}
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

        <div className="product-card-footer">
          <p className="price">
            {formatPrice(product.price)} đ
          </p>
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
            {outOfStock ? "Hết hàng" : "Mua ngay"}
          </button>
        </div>
      </div>
    </article>
  );
}