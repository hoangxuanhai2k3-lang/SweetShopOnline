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
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [imageError, setImageError] = useState(false);
  const [activeTab, setActiveTab] = useState("description");

  const getDescriptionHtml = (p) => {
    if (!p) return "";
    if (p.description && p.description.includes("spec-table")) {
      const parts = p.description.split("<h3>Hồ sơ công bố sản phẩm");
      return parts[0];
    }
    return p.description || "Chưa có mô tả sản phẩm.";
  };

  const getSpecsHtml = (p) => {
    if (!p) return "";
    if (p.description && p.description.includes("spec-table")) {
      const parts = p.description.split("<h3>Hồ sơ công bố sản phẩm");
      return parts.length > 1 ? "<h3>Hồ sơ công bố sản phẩm" + parts[1] : p.description;
    }
    
    const name = p.name || "";
    let ingredients = "Bột mì hảo hạng, bơ lạt tự nhiên nhập khẩu New Zealand, đường mía tinh luyện Biên Hòa, trứng gà ta hữu cơ (đạt chuẩn VietGAP), sữa tươi không đường TH True Milk, kem whipping cream Anchor.";
    if (name.toLowerCase().includes("matcha")) {
      ingredients = "Bột mì hảo hạng, bột trà xanh Matcha Nhật Bản nguyên chất, bơ lạt tự nhiên nhập khẩu New Zealand, đường mía tinh luyện Biên Hòa, sữa tươi không đường TH True Milk, kem whipping cream Anchor.";
    } else if (name.toLowerCase().includes("socola") || name.toLowerCase().includes("chocolate") || name.toLowerCase().includes("brownie")) {
      ingredients = "Bột mì hảo hạng, bột cacao nguyên chất 100% nhập khẩu từ Bỉ, bơ lạt tự nhiên nhập New Zealand, đường mía tinh luyện Biên Hòa, sữa tươi không đường TH True Milk, kem whipping cream Anchor.";
    } else if (name.toLowerCase().includes("dâu") || name.toLowerCase().includes("strawberry")) {
      ingredients = "Bột mì hảo hạng, dâu tây tươi hữu cơ Đà Lạt, bơ lạt tự nhiên, đường mía tinh luyện Biên Hòa, sữa tươi không đường TH True Milk, kem whipping cream Anchor.";
    } else if (name.toLowerCase().includes("nho")) {
      ingredients = "Bột mì hảo hạng, nho tươi hữu cơ chín mọng, bơ lạt tự nhiên, đường tinh luyện, sữa tươi không đường TH True Milk, kem whipping cream Anchor.";
    } else if (name.toLowerCase().includes("oreo")) {
      ingredients = "Bột mì hảo hạng, bánh quy Oreo nghiền vụn, bơ lạt tự nhiên, đường mía tinh luyện Biên Hòa, sữa tươi không đường TH True Milk, kem whipping cream Anchor.";
    } else if (name.toLowerCase().includes("cheese")) {
      ingredients = "Cream cheese Anchor New Zealand, whipping cream, sữa chua tự nhiên, bơ lạt, bột mì hảo hạng, trái cây tươi (chanh dây hoặc dâu tây) nhập khẩu.";
    } else if (name.toLowerCase().includes("donut")) {
      ingredients = "Bột mì hảo hạng, bơ lạt, đường cát Biên Hòa, trứng gà tươi, sữa tươi không đường TH True Milk, men nở Pháp, sốt socola trang trí.";
    }
    
    return `
      <h3>Hồ sơ công bố sản phẩm (17 Tiêu chí chất lượng & kỹ thuật)</h3>
      <table class="spec-table">
        <tbody>
          <tr><td><strong>1. Tên sản phẩm</strong></td><td>${name} SweetShop Premium</td></tr>
          <tr><td><strong>2. Nguyên liệu chính</strong></td><td>${ingredients}</td></tr>
          <tr><td><strong>3. Nhà cung cấp</strong></td><td>
            <ul>
              <li>Công ty TNHH Nguyên liệu bánh Tân Nhất Hương (cung cấp bột mì, whipping cream, phụ liệu).</li>
              <li>Công ty Cổ phần Sữa TH (cung cấp sữa tươi sạch TH True Milk).</li>
              <li>Trang trại hữu cơ đạt chuẩn VietGAP Hòa Bình (cung cấp trứng tươi sạch).</li>
            </ul>
          </td></tr>
          <tr><td><strong>4. Bảo quản & vận chuyển nguyên liệu</strong></td><td>
            <ul>
              <li><strong>Bảo quản:</strong> Nguyên liệu khô để nơi khô ráo thoáng mát (&lt; 25°C). Nguyên liệu tươi (sữa, bơ, kem) giữ lạnh (2°C - 4°C).</li>
              <li><strong>Vận chuyển:</strong> Xe thùng kín đối với nguyên liệu khô; xe lạnh bảo ôn đối với nguyên liệu tươi bảo quản lạnh.</li>
              <li><strong>Tiếp nhận:</strong> Kiểm tra nghiêm ngặt xuất xứ CO/CQ, hạn sử dụng, bao bì nguyên vẹn, nhiệt độ tiếp nhận dưới 5°C.</li>
            </ul>
          </td></tr>
          <tr><td><strong>5. Quy cách thành phẩm</strong></td><td>
            <ul>
              <li><strong>Chỉ tiêu cảm quan:</strong> Bánh có màu sắc đặc trưng, cấu trúc mềm xốp, thơm mùi bơ sữa đặc trưng và vị ngọt hài hòa.</li>
              <li><strong>Chỉ tiêu vi sinh:</strong> Đạt tiêu chuẩn an toàn vệ sinh thực phẩm quốc gia (TCVN 8275-1:2010).</li>
              <li><strong>Quản lý chất lượng:</strong> Áp dụng quy trình kiểm soát chất lượng chuẩn ISO 22000:2018 và hệ thống phân tích mối nguy HACCP.</li>
            </ul>
          </td></tr>
          <tr><td><strong>6. Thành phần khác</strong></td><td>Vani tự nhiên, muối hồng Himalaya, bột nở nhập khẩu Mỹ.</td></tr>
          <tr><td><strong>7. Quy trình công nghệ</strong></td><td>
            <ul>
              <li><strong>Quy trình sản xuất:</strong> Định lượng -> Trộn bột nhào -> Tạo hình/Rót khuôn -> Nướng bánh ở nhiệt độ thích hợp -> Làm nguội -> Trang trí -> Kiểm tra chất lượng (QC) -> Đóng gói.</li>
              <li><strong>Đặc tính kỹ thuật:</strong> Bánh có cấu trúc đồng nhất, xốp mịn, giữ đúng hương vị đặc trưng của sản phẩm.</li>
              <li><strong>Lĩnh vực áp dụng:</strong> Thức ăn tráng miệng ngọt, đồ ăn nhẹ hàng ngày, phục vụ các bữa tiệc cưới, sinh nhật, hội thảo.</li>
              <li><strong>Nhà xưởng & nhiên liệu:</strong> Nhà xưởng khép kín, sạch sẽ đạt tiêu chuẩn GMP. Nhiên liệu sử dụng chính: Điện năng công nghiệp.</li>
            </ul>
          </td></tr>
          <tr><td><strong>8. Bao bì sản phẩm</strong></td><td>Đựng trong hộp nhựa thực phẩm PET/PP đạt chuẩn FDA hoặc hộp giấy kraft thân thiện với môi trường. Có dán nhãn thông tin rõ ràng.</td></tr>
          <tr><td><strong>9. Điều kiện bảo quản bánh</strong></td><td>Bảo quản tốt nhất trong tủ mát nhiệt độ ổn định từ 2°C - 6°C để giữ được độ tươi ngon và kết cấu bánh.</td></tr>
          <tr><td><strong>10. Điều kiện phân phối & vận chuyển</strong></td><td>Vận chuyển nhẹ nhàng, dùng xe lạnh chuyên dụng hoặc túi giữ nhiệt có đá gel bảo ôn để duy trì nhiệt độ ổn định dưới 8°C.</td></tr>
          <tr><td><strong>11. Thời hạn sử dụng</strong></td><td>3 ngày kể từ ngày sản xuất khi bảo quản lạnh trong tủ mát (2°C - 6°C).</td></tr>
          <tr><td><strong>12. Thời hạn lưu thông</strong></td><td>Bán trực tiếp trong ngày và giao hàng nhanh nội thành trong vòng 2 giờ kể từ khi xuất xưởng.</td></tr>
          <tr><td><strong>13. Yêu cầu về dán nhãn</strong></td><td>Nhãn dán ghi đầy đủ: Tên sản phẩm, thương hiệu SweetShop, ngày sản xuất, hạn sử dụng, hướng dẫn sử dụng & bảo quản, cảnh báo dị ứng.</td></tr>
          <tr><td><strong>14. Điều kiện đặc biệt khác</strong></td><td>Cảnh báo dị ứng: Chứa bột mì (gluten), trứng, sữa. Không sử dụng sản phẩm khi có dấu hiệu mốc hoặc quá hạn.</td></tr>
          <tr><td><strong>15. Công dụng của sản phẩm</strong></td><td>Cung cấp năng lượng, bổ sung chất béo, protein cần thiết cho cơ thể, là món ăn nhẹ thơm ngon, giúp thư giãn và cải thiện tinh thần hiệu quả.</td></tr>
          <tr><td><strong>16. Đối tượng khách hàng</strong></td><td>Mọi lứa tuổi, những người yêu thích bánh ngọt chất lượng cao và có nhu cầu tráng miệng sạch, an toàn.</td></tr>
          <tr><td><strong>17. Cách thức sử dụng</strong></td><td>Dùng ăn trực tiếp ngay sau khi mở hộp. Có thể thưởng thức cùng trà hoặc sữa tươi để tăng thêm hương vị đậm đà.</td></tr>
        </tbody>
      </table>
    `;
  };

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

        const allProducts = await productService.getAllActiveProducts();

        const currentCategoryId = data.category?.id || data.categoryId;

        const relatedList = (allProducts || [])
          .filter((item) => {
            const itemCategoryId = item.category?.id || item.categoryId;

            return (
              Number(item.id) !== Number(data.id) &&
              Number(itemCategoryId) === Number(currentCategoryId)
            );
          })
          .slice(0, 4);

        setRelatedProducts(relatedList);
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
        <div className="product-detail-left-column">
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

          {relatedProducts.length > 0 && (
            <section className="related-products-section">
              <h3>Sản phẩm liên quan</h3>

              <div className="related-products-grid">
                {relatedProducts.map((item) => (
                  <Link
                    to={`/products/${item.id}`}
                    className="related-product-card"
                    key={item.id}
                  >
                    <div className="related-product-image">
                      {item.imageUrl ? (
                        <img src={getImageUrl(item.imageUrl)} alt={item.name} />
                      ) : (
                        <span>🍰</span>
                      )}
                    </div>

                    <div className="related-product-info">
                      <h4>{item.name}</h4>

                      <p>{Number(item.price || 0).toLocaleString("vi-VN")} đ</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="product-detail-information">
          <p className="product-detail-category">
            {product.categoryName ||
              product.category?.name ||
              "Sản phẩm SweetShop"}
          </p>

          <h1>{product.name}</h1>

          <div className="product-detail-rating-sales">
            <span className="stars">⭐⭐⭐⭐⭐</span>
            <span className="rating-score">4.9</span>
            <span className="reviews-count">(142 đánh giá)</span>
            <span className="divider">|</span>
            <span className="sold-count">Đã bán 350+</span>
          </div>

          <div className="product-detail-price">
            {formatPrice(product.price)} đ
          </div>

          <div className="product-detail-stock">
            <span>Tình trạng:</span>

            <strong className={outOfStock ? "out-of-stock" : "in-stock"}>
              {outOfStock ? "Hết hàng" : `Còn ${stockQuantity} sản phẩm`}
            </strong>
          </div>

          {/* Tabs System */}
          <div className="product-detail-tabs-container">
            <div className="product-detail-tabs-header">
              <button
                type="button"
                className={`tab-btn ${activeTab === "description" ? "active" : ""}`}
                onClick={() => setActiveTab("description")}
              >
                Mô tả sản phẩm
              </button>
              <button
                type="button"
                className={`tab-btn ${activeTab === "specifications" ? "active" : ""}`}
                onClick={() => setActiveTab("specifications")}
              >
                Hồ sơ kỹ thuật (17 Tiêu chí)
              </button>
              <button
                type="button"
                className={`tab-btn ${activeTab === "reviews" ? "active" : ""}`}
                onClick={() => setActiveTab("reviews")}
              >
                Đánh giá khách hàng
              </button>
            </div>

            <div className="product-detail-tabs-content">
              {activeTab === "description" && (
                <div className="tab-pane fade-in">
                  <div
                    className="product-description-content"
                    dangerouslySetInnerHTML={{
                      __html: getDescriptionHtml(product),
                    }}
                  />
                </div>
              )}

              {activeTab === "specifications" && (
                <div className="tab-pane fade-in spec-tab-content">
                  <div
                    className="product-specs-content"
                    dangerouslySetInnerHTML={{
                      __html: getSpecsHtml(product),
                    }}
                  />
                </div>
              )}

              {activeTab === "reviews" && (
                <div className="tab-pane fade-in reviews-tab-content">
                  <div className="reviews-summary-box">
                    <div className="summary-left">
                      <h4>4.9</h4>
                      <div className="stars">⭐⭐⭐⭐⭐</div>
                      <p>142 đánh giá thực tế</p>
                    </div>
                    <div className="summary-right">
                      <div className="rating-row">
                        <span>5 sao</span>
                        <div className="bar-container"><div className="bar" style={{ width: "92%" }}></div></div>
                        <span>92%</span>
                      </div>
                      <div className="rating-row">
                        <span>4 sao</span>
                        <div className="bar-container"><div className="bar" style={{ width: "6%" }}></div></div>
                        <span>6%</span>
                      </div>
                      <div className="rating-row">
                        <span>3 sao</span>
                        <div className="bar-container"><div className="bar" style={{ width: "2%" }}></div></div>
                        <span>2%</span>
                      </div>
                    </div>
                  </div>

                  <div className="mock-reviews-list">
                    <div className="review-item">
                      <div className="review-header">
                        <strong>Nguyễn Văn A</strong>
                        <span className="stars">⭐⭐⭐⭐⭐</span>
                        <span className="date">15/07/2026</span>
                      </div>
                      <p>Bánh ăn ngon tuyệt vời! Kem tươi rất ngậy mà không ngán, cốt bánh cupcake mềm xốp, vị socola đắng nhẹ chuẩn vị cacao Bỉ. Rất hài lòng và sẽ mua lại!</p>
                    </div>
                    <div className="review-item">
                      <div className="review-header">
                        <strong>Trần Thị B</strong>
                        <span className="stars">⭐⭐⭐⭐⭐</span>
                        <span className="date">12/07/2026</span>
                      </div>
                      <p>Đóng gói cẩn thận, hộp đựng rất đẹp có quai xách lịch sự. Bánh tươi ăn trong ngày siêu ngon, vị cacao đậm đà, kem ngọt vừa phải, bé nhà mình rất thích.</p>
                    </div>
                    <div className="review-item">
                      <div className="review-header">
                        <strong>Phan Văn C</strong>
                        <span className="stars">⭐⭐⭐⭐⭐</span>
                        <span className="date">08/07/2026</span>
                      </div>
                      <p>Giao hàng nhanh 2h đúng hẹn, bánh còn giữ lạnh tốt kem không bị chảy chút nào. Bánh quy bơ hạnh nhân thơm giòn và bánh cupcake đều ngon chuẩn vị.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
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

          {/* Premium Quality Badges */}
          <div className="product-quality-badges">
            <div className="badge-item">
              <span className="badge-icon">🌿</span>
              <div className="badge-text">
                <strong>100% Tự nhiên</strong>
                <p>Nguyên liệu tươi sạch</p>
              </div>
            </div>
            <div className="badge-item">
              <span className="badge-icon">🛡️</span>
              <div className="badge-text">
                <strong>Chuẩn HACCP & ISO</strong>
                <p>An toàn vệ sinh tuyệt đối</p>
              </div>
            </div>
            <div className="badge-item">
              <span className="badge-icon">❌</span>
              <div className="badge-text">
                <strong>Không chất bảo quản</strong>
                <p>Tươi mới làm trong ngày</p>
              </div>
            </div>
            <div className="badge-item">
              <span className="badge-icon">⚡</span>
              <div className="badge-text">
                <strong>Giao hỏa tốc 2H</strong>
                <p>Bảo ôn lạnh lúc giao</p>
              </div>
            </div>
          </div>

          <Link to="/products" className="product-detail-back">
            ← Tiếp tục xem sản phẩm
          </Link>
        </div>
      </section>
    </main>
  );
}
