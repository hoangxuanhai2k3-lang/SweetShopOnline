import { useEffect, useMemo, useState } from "react";

import ProductCard from "../../components/ProductCard";
import categoryService from "../../services/categoryService";
import productService from "../../services/productService";

export default function ProductList() {
  const PRODUCTS_PER_PAGE = 8;

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [keyword, setKeyword] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] =
    useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const sortNewestProducts = (productList) => {
    return [...(productList || [])].sort((a, b) => {
      const dateA = new Date(
        a.createdAt ||
          a.createdDate ||
          a.created_at ||
          0,
      ).getTime();

      const dateB = new Date(
        b.createdAt ||
          b.createdDate ||
          b.created_at ||
          0,
      ).getTime();

      if (dateA !== dateB) {
        return dateB - dateA;
      }

      return Number(b.id) - Number(a.id);
    });
  };

  const loadActiveProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data =
        await productService.getAllActiveProducts();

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
    const loadInitialData = async () => {
      try {
        setLoading(true);
        setError("");

        const [productData, categoryData] =
          await Promise.all([
            productService.getAllActiveProducts(),
            categoryService.getAllCategories(),
          ]);

        setProducts(sortNewestProducts(productData));

        setCategories(
          (categoryData || []).filter(
            (category) => category.active === true,
          ),
        );
      } catch (err) {
        console.error("Lỗi tải dữ liệu:", err);
        setError(
          "Không thể tải sản phẩm hoặc danh mục.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, []);

  const handleSearch = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");
      setSelectedCategoryId("");

      const trimmedKeyword = keyword.trim();

      if (!trimmedKeyword) {
        await loadActiveProducts();
        return;
      }

      const data =
        await productService.searchProducts(
          trimmedKeyword,
        );

      setProducts(sortNewestProducts(data));
      setCurrentPage(1);
    } catch (err) {
      console.error("Lỗi tìm kiếm:", err);
      setError("Không thể tìm kiếm sản phẩm.");
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryFilter = async (categoryId) => {
    try {
      setLoading(true);
      setError("");
      setKeyword("");
      setSelectedCategoryId(categoryId);
      setCurrentPage(1);

      if (!categoryId) {
        const data =
          await productService.getAllActiveProducts();

        setProducts(sortNewestProducts(data));
        return;
      }

      const data =
        await productService.getProductsByCategory(
          categoryId,
        );

      setProducts(sortNewestProducts(data));
    } catch (err) {
      console.error("Lỗi lọc danh mục:", err);
      setError("Không thể lọc sản phẩm.");
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(
    products.length / PRODUCTS_PER_PAGE,
  );

  const paginatedProducts = useMemo(() => {
    const startIndex =
      (currentPage - 1) * PRODUCTS_PER_PAGE;

    const endIndex = startIndex + PRODUCTS_PER_PAGE;

    return products.slice(startIndex, endIndex);
  }, [products, currentPage]);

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

  return (
    <main className="container product-page">
      <div className="product-page-header">
        <div>
          <h2>Danh sách sản phẩm</h2>
          <p>
            Khám phá các món bánh ngọt đang được bán
            tại SweetShop.
          </p>
        </div>
      </div>

      <section className="product-filter-section">
        <form
          className="product-search-form"
          onSubmit={handleSearch}
        >
          <input
            type="text"
            value={keyword}
            placeholder="Nhập tên sản phẩm..."
            onChange={(event) =>
              setKeyword(event.target.value)
            }
          />

          <button type="submit">
            Tìm kiếm
          </button>
        </form>

        <div className="category-filter-list">
          <button
            type="button"
            className={
              selectedCategoryId === ""
                ? "category-filter-button active"
                : "category-filter-button"
            }
            onClick={() =>
              handleCategoryFilter("")
            }
          >
            Tất cả
          </button>

          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={
                Number(selectedCategoryId) ===
                category.id
                  ? "category-filter-button active"
                  : "category-filter-button"
              }
              onClick={() =>
                handleCategoryFilter(category.id)
              }
            >
              {category.name}
            </button>
          ))}
        </div>
      </section>

      {loading && (
        <p className="message">
          Đang tải danh sách sản phẩm...
        </p>
      )}

      {!loading && error && (
        <p className="message error-message">
          {error}
        </p>
      )}

      {!loading &&
        !error &&
        products.length === 0 && (
          <p className="message">
            Không tìm thấy sản phẩm phù hợp.
          </p>
        )}

      {!loading &&
        !error &&
        products.length > 0 && (
          <>
            <div className="grid">
              {paginatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="product-pagination">
                <button
                  type="button"
                  className="pagination-button"
                  disabled={currentPage === 1}
                  onClick={() =>
                    handlePageChange(currentPage - 1)
                  }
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
                    onClick={() =>
                      handlePageChange(page)
                    }
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  className="pagination-button"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    handlePageChange(currentPage + 1)
                  }
                >
                  Sau ›
                </button>
              </div>
            )}
          </>
        )}
    </main>
  );
}