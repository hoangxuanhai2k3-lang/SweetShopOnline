import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import productService from "../../services/productService";

export default function ProductManagement() {
  const PRODUCTS_PER_PAGE = 8;

  const [products, setProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [keyword, setKeyword] = useState("");
  const [error, setError] = useState("");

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

  const sortNewestProducts = (productList) => {
    return [...(productList || [])].sort((a, b) => {
      const dateA = new Date(
        a.createdAt || a.createdDate || a.created_at || 0,
      ).getTime();

      const dateB = new Date(
        b.createdAt || b.createdDate || b.created_at || 0,
      ).getTime();

      if (dateA !== dateB) {
        return dateB - dateA;
      }

      return Number(b.id) - Number(a.id);
    });
  };

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("vi-VN");
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await productService.getAllProducts();

      setProducts(sortNewestProducts(data));
      setCurrentPage(1);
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

  const filteredProducts = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();

    if (!normalizedKeyword) {
      return products;
    }

    return products.filter((product) => {
      const productName = String(product.name || "").toLowerCase();

      return productName.includes(normalizedKeyword);
    });
  }, [products, keyword]);

  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);

  const currentProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
    const endIndex = startIndex + PRODUCTS_PER_PAGE;

    return filteredProducts.slice(startIndex, endIndex);
  }, [filteredProducts, currentPage]);

  const handleSearchChange = (event) => {
    setKeyword(event.target.value);
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) {
      return;
    }

    setCurrentPage(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDeleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa sản phẩm "${product.name}" không? Hành động này không thể hoàn tác.`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setMessage("");
      setError("");

      await productService.deleteProduct(product.id);

      setMessage(`Đã xóa sản phẩm "${product.name}".`);

      await loadProducts();
    } catch (err) {
      console.error("Lỗi xóa sản phẩm:", err);

      setError(
        err.response?.data?.message ||
          "Không thể xóa sản phẩm. Có thể sản phẩm đã phát sinh đơn hàng.",
      );
    }
  };

  return (
    <main className="container product-management-page">
      <div className="admin-page-header">
        <div>
          <h2>Quản lý sản phẩm</h2>
          <p>Quản lý danh sách sản phẩm của SweetShop.</p>
        </div>

        <Link to="/admin/products/create" className="btn admin-add-button">
          + Thêm sản phẩm
        </Link>
      </div>

      {message && <p className="form-message success-message">{message}</p>}

      {error && <p className="form-message error-message">{error}</p>}

      {loading ? (
        <p className="message">Đang tải sản phẩm...</p>
      ) : products.length === 0 ? (
        <p className="message">Chưa có sản phẩm nào.</p>
      ) : (
        <>
          <div className="admin-product-toolbar">
            <input
              type="text"
              value={keyword}
              onChange={handleSearchChange}
              placeholder="Tìm theo tên sản phẩm..."
            />
          </div>

          {filteredProducts.length === 0 ? (
            <p className="message">Không tìm thấy sản phẩm phù hợp.</p>
          ) : (
            <>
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
                    {currentProducts.map((product) => (
                      <tr key={product.id}>
                        <td>
                          <div className="admin-product-image">
                            {product.imageUrl ? (
                              <>
                                <img
                                  src={getImageUrl(product.imageUrl)}
                                  alt={product.name}
                                  onError={(event) => {
                                    event.currentTarget.style.display = "none";

                                    const fallback =
                                      event.currentTarget.nextElementSibling;

                                    if (fallback) {
                                      fallback.style.display = "inline-flex";
                                    }
                                  }}
                                />

                                <span
                                  className="image-fallback-icon"
                                  style={{ display: "none" }}
                                >
                                  🍰
                                </span>
                              </>
                            ) : (
                              <span className="image-fallback-icon">🍰</span>
                            )}
                          </div>
                        </td>

                        <td>
                          <strong>{product.name}</strong>

                          {product.featured && (
                            <span className="featured-label">Nổi bật</span>
                          )}
                        </td>

                        <td>
                          {product.category?.name ||
                            product.categoryName ||
                            "Chưa có danh mục"}
                        </td>

                        <td>{formatPrice(product.price)} đ</td>

                        <td>{product.stockQuantity ?? product.quantity ?? 0}</td>

                        <td>
                          <span
                            className={
                              product.status || product.active
                                ? "status-badge status-active"
                                : "status-badge status-hidden"
                            }
                          >
                            {product.status || product.active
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

                            <button
                              type="button"
                              className="action-button delete-button"
                              onClick={() => handleDeleteProduct(product)}
                            >
                              Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="admin-pagination">
                  <button
                    type="button"
                    className="pagination-button"
                    disabled={currentPage === 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                  >
                    ‹ Trước
                  </button>

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1,
                  ).map((page) => (
                    <button
                      key={page}
                      type="button"
                      className={
                        currentPage === page
                          ? "pagination-button active"
                          : "pagination-button"
                      }
                      onClick={() => handlePageChange(page)}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    className="pagination-button"
                    disabled={currentPage === totalPages}
                    onClick={() => handlePageChange(currentPage + 1)}
                  >
                    Sau ›
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </main>
  );
}