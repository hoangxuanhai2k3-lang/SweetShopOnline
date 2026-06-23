import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import productService from "../../services/productService";

export default function ProductManagement() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("vi-VN");
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await productService.getAllProducts();
      setProducts(data);
    } catch (err) {
      console.error("Lỗi tải sản phẩm:", err);
      setError("Không thể tải danh sách sản phẩm.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleHideProduct = async (product) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn ẩn sản phẩm "${product.name}" không?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setMessage("");
      setError("");

      await productService.hideProduct(product.id);

      setMessage(`Đã ẩn sản phẩm "${product.name}".`);

      await loadProducts();
    } catch (err) {
      console.error("Lỗi ẩn sản phẩm:", err);
      setError("Không thể ẩn sản phẩm.");
    }
  };

  return (
    <main className="container product-management-page">
      <div className="admin-page-header">
        <div>
          <h2>Quản lý sản phẩm</h2>
          <p>Quản lý danh sách sản phẩm của SweetShop.</p>
        </div>

        <Link
          to="/admin/products/create"
          className="btn admin-add-button"
        >
          + Thêm sản phẩm
        </Link>
      </div>

      {message && (
        <p className="form-message success-message">
          {message}
        </p>
      )}

      {error && (
        <p className="form-message error-message">{error}</p>
      )}

      {loading ? (
        <p className="message">Đang tải sản phẩm...</p>
      ) : products.length === 0 ? (
        <p className="message">Chưa có sản phẩm nào.</p>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Ảnh</th>
                <th>Tên sản phẩm</th>
                <th>Danh mục</th>
                <th>Giá</th>
                <th>Số lượng</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="admin-product-image">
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
                        <span>🍰</span>
                      )}
                    </div>
                  </td>

                  <td>
                    <strong>{product.name}</strong>

                    {product.featured && (
                      <span className="featured-label">
                        Nổi bật
                      </span>
                    )}
                  </td>

                  <td>
                    {product.category?.name ||
                      "Chưa có danh mục"}
                  </td>

                  <td>{formatPrice(product.price)} đ</td>

                  <td>{product.stockQuantity ?? 0}</td>

                  <td>
                    <span
                      className={
                        product.status
                          ? "status-badge status-active"
                          : "status-badge status-hidden"
                      }
                    >
                      {product.status
                        ? "Đang hoạt động"
                        : "Đã ẩn"}
                    </span>
                  </td>

                  <td>
                    <div className="admin-actions">
                      <Link
                        to={`/admin/products/edit/${product.id}`}
                        className="action-button edit-button"
                      >
                        Sửa
                      </Link>

                      {product.status && (
                        <button
                          type="button"
                          className="action-button hide-button"
                          onClick={() =>
                            handleHideProduct(product)
                          }
                        >
                          Ẩn
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}