import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useCart } from "../context/CartContext";

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [imageError, setImageError] = useState(false);
  const [buying, setBuying] = useState(false);

  const stockQuantity = Number(
    product?.stockQuantity ?? product?.quantity ?? 0,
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

  const handleBuyNow = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    if (!product?.id) {
      alert("Không tìm thấy sản phẩm.");
      return;
    }

    if (outOfStock) {
      alert("Sản phẩm hiện đã hết hàng.");
      return;
    }

    try {
      setBuying(true);

      await addToCart(product.id, 1);

      navigate("/cart");
    } catch (error) {
      console.error("Lỗi mua ngay:", error);

      alert(
        error.response?.data?.message ||
          "Không thể thêm sản phẩm vào giỏ hàng.",
      );
    } finally {
      setBuying(false);
    }
  };
  const getPlainTextFromHtml = (html) => {
    if (!html) {
      return "";
    }

    const tempElement = document.createElement("div");
    tempElement.innerHTML = html;

    return (tempElement.textContent || tempElement.innerText || "")
      .replace(/\s+/g, " ")
      .trim();
  };

  const truncateWords = (text, maxWords = 6) => {
    if (!text) {
      return "";
    }

    const words = text.split(" ");

    if (words.length <= maxWords) {
      return text;
    }

    return words.slice(0, maxWords).join(" ") + "...";
  };

  const shortDescription = truncateWords(
    getPlainTextFromHtml(product.description),
    6,
  );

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
          <span className="product-placeholder">🍰</span>
        )}
      </div>

      <div className="product-card-body">
        <p className="product-category">
          {product.category?.name || product.categoryName || "Chưa có danh mục"}
        </p>

        <h3>{product.name}</h3>

        <p className="product-card-description">
          {shortDescription || "Sản phẩm SweetShop"}
        </p>

        <p className="product-stock">
          {outOfStock
            ? "Sản phẩm đã hết hàng"
            : `Còn lại: ${stockQuantity} sản phẩm`}
        </p>

        <div className="product-card-footer">
          <p className="price">{formatPrice(product.price)} đ</p>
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
            onClick={handleBuyNow}
            disabled={buying || outOfStock}
          >
            {buying ? "Đang thêm..." : "Mua ngay"}
          </button>
        </div>
      </div>
    </article>
  );
}
