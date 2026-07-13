import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { useCart } from "../../context/CartContext";
import productService from "../../services/productService";
import { useAuth } from "../../context/AuthContext";

export default function ProductDetail() {
  const { user } = useAuth();

  const role = String(user?.role || "")
    .trim()
    .toUpperCase();

  const isAdmin = role === "ADMIN";

  const { id } = useParams();
  const navigate = useNavigate();

  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [imageError, setImageError] = useState(false);

  const stockQuantity = Number(
    product?.stockQuantity ?? product?.quantity ?? 0,
  );

  const outOfStock = product ? stockQuantity <= 0 : true;

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await productService.getProductById(id);

        setProduct(data);
      } catch (err) {
        console.error("Lỗi tải chi tiết sản phẩm:", err);

        setError(
          err.response?.data?.message || "Không thể tải thông tin sản phẩm.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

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

  const decreaseQuantity = () => {
    setQuantity((previous) => Math.max(1, previous - 1));
  };

  const increaseQuantity = () => {
    if (!product || outOfStock) {
      return;
    }

    setQuantity((previous) => Math.min(stockQuantity, previous + 1));
  };
  const handleAddToCart = async () => {
    const token = localStorage.getItem("token");

    if (isAdmin) {
      setMessage("");
      setError("Tài khoản quản trị viên không thể mua hàng.");
      return false;
    }

    if (!token) {
      setMessage("");
      setError("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.");
      navigate("/login");
      return false;
    }

    if (!product?.id) {
      setMessage("");
      setError("Không tìm thấy sản phẩm.");
      return false;
    }

    if (outOfStock) {
      setMessage("");
      setError("Sản phẩm hiện đã hết hàng.");
      return false;
    }

    if (quantity > stockQuantity) {
      setMessage("");
      setError(`Chỉ còn ${stockQuantity} sản phẩm trong kho.`);
      return false;
    }

    try {
      setAdding(true);
      setMessage("");
      setError("");

      await addToCart(product.id, quantity);

      setMessage(`Đã thêm ${quantity} sản phẩm vào giỏ hàng.`);
      return true;
    } catch (err) {
      console.error("Lỗi thêm sản phẩm vào giỏ:", err);

      setMessage("");

      if (err.response?.status === 401) {
        setError(
          "Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.",
        );
        return false;
      }

      setError(
        err.response?.data?.message || "Không thể thêm sản phẩm vào giỏ hàng.",
      );

      return false;
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    const success = await handleAddToCart();

    if (success) {
      navigate("/cart");
    }
  };

  const handleQuantityInputChange = (event) => {
    const value = Number(event.target.value);

    if (!value || value < 1) {
      setQuantity(1);
      return;
    }

    setQuantity(Math.min(stockQuantity, value));
  };

  if (loading) {
    return (
      <main className="container product-detail-page">
        <p>Đang tải thông tin sản phẩm...</p>
      </main>
    );
  }

  if (error && !product) {
    return (
      <main className="container product-detail-page">
        <div className="form-message error-message">{error}</div>

        <Link to="/products" className="product-detail-back">
          Quay lại danh sách sản phẩm
        </Link>
      </main>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <main className="container product-detail-page">
      <div className="product-detail-breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        <Link to="/products">Sản phẩm</Link>
        <span>/</span>
        <strong>{product.name}</strong>
      </div>

      {message && <div className="form-message success-message">{message}</div>}

      {error && <div className="form-message error-message">{error}</div>}

      <section className="product-detail-layout">
        <div className="product-detail-image">
          {product.imageUrl && !imageError ? (
            <img
              src={getImageUrl(product.imageUrl)}
              alt={product.name}
              onError={() => setImageError(true)}
            />
          ) : (
            <span>🍰</span>
          )}
        </div>

        <div className="product-detail-information">
          <p className="product-detail-category">
            {product.categoryName ||
              product.category?.name ||
              "Sản phẩm SweetShop"}
          </p>

          <h1>{product.name}</h1>

          <div className="product-detail-price">
            {formatPrice(product.price)} đ
          </div>

          <div className="product-detail-stock">
            <span>Tình trạng:</span>

            <strong className={outOfStock ? "out-of-stock" : "in-stock"}>
              {outOfStock ? "Hết hàng" : `Còn ${stockQuantity} sản phẩm`}
            </strong>
          </div>

          <div className="product-detail-description">
            <h3>Mô tả sản phẩm</h3>

            <div
              className="product-description-content"
              dangerouslySetInnerHTML={{
                __html: product.description || "Chưa có mô tả sản phẩm.",
              }}
            />
          </div>

          {!outOfStock && (
            <div className="product-detail-quantity">
              <span>Số lượng</span>

              <div className="quantity-control">
                <button
                  type="button"
                  onClick={decreaseQuantity}
                  disabled={quantity <= 1 || adding}
                >
                  −
                </button>

                <input
                  type="number"
                  min="1"
                  max={stockQuantity}
                  value={quantity}
                  onChange={handleQuantityInputChange}
                  disabled={adding}
                />

                <button
                  type="button"
                  onClick={increaseQuantity}
                  disabled={quantity >= stockQuantity || adding}
                >
                  +
                </button>
              </div>
            </div>
          )}

          <div className="product-detail-actions">
            <button
              type="button"
              className="detail-cart-button"
              disabled={adding || outOfStock || isAdmin}
              onClick={handleAddToCart}
            >
              {adding ? "Đang thêm..." : "Thêm vào giỏ"}
            </button>

            <button
              type="button"
              className="detail-buy-button"
              disabled={adding || outOfStock || isAdmin}
              onClick={handleBuyNow}
            >
              {outOfStock ? "Hết hàng" : "Mua ngay"}
            </button>
          </div>

          <Link to="/products" className="product-detail-back">
            ← Tiếp tục xem sản phẩm
          </Link>
        </div>
      </section>
    </main>
  );
}
