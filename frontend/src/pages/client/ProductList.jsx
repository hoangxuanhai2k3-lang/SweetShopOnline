import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import ProductCard from "../../components/ProductCard";
import categoryService from "../../services/categoryService";
import productService from "../../services/productService";

export default function ProductList() {
  const PRODUCTS_PER_PAGE = 8;

  const [searchParams, setSearchParams] = useSearchParams();
  const keywordFromUrl = searchParams.get("keyword") || "";

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [keyword, setKeyword] = useState("");

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [priceFilterTouched, setPriceFilterTouched] = useState(false);

  const [selectedCategoryId, setSelectedCategoryId] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const normalizeText = (value) => {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d");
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

  const loadActiveProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await productService.getAllActiveProducts();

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

        const [productData, categoryData] = await Promise.all([
          productService.getAllActiveProducts(),
          categoryService.getAllCategories(),
        ]);

        setProducts(sortNewestProducts(productData));

        setCategories(
          (categoryData || []).filter((category) => category.active === true),
        );
      } catch (err) {
        console.error("Lỗi tải dữ liệu:", err);
        setError("Không thể tải sản phẩm hoặc danh mục.");
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, []);
  useEffect(() => {
    if (!priceFilterTouched) {
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");
        setSelectedCategoryId("");
        setCurrentPage(1);

        const hasMinPrice = minPrice !== "";
        const hasMaxPrice = maxPrice !== "";

        if (!hasMinPrice && !hasMaxPrice) {
          const data = await productService.getAllActiveProducts();
          setProducts(sortNewestProducts(data));
          return;
        }

        if (hasMinPrice && hasMaxPrice && Number(minPrice) > Number(maxPrice)) {
          setError("Giá thấp nhất không được lớn hơn giá cao nhất.");
          return;
        }

        const data = await productService.getProductsByPrice(
          minPrice,
          maxPrice,
        );

        setProducts(sortNewestProducts(data));
      } catch (err) {
        console.error("Lỗi lọc sản phẩm theo giá:", err);
        setError(
          err.response?.data?.message ||
            "Không thể lọc sản phẩm theo khoảng giá.",
        );
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => {
      clearTimeout(timer);
    };
  }, [minPrice, maxPrice, priceFilterTouched]);
  useEffect(() => {
    const trimmedKeyword = keywordFromUrl.trim();

    setKeyword(keywordFromUrl);
    setCurrentPage(1);

    if (trimmedKeyword) {
      setSelectedCategoryId("");
      loadActiveProducts();
    }
  }, [keywordFromUrl]);

  const handleSearch = async (event) => {
    event.preventDefault();

    const trimmedKeyword = keyword.trim();

    setSelectedCategoryId("");
    setCurrentPage(1);

    if (trimmedKeyword) {
      setSearchParams({
        keyword: trimmedKeyword,
      });
    } else {
      setSearchParams({});
    }

    await loadActiveProducts();
  };

  const handleCategoryFilter = async (categoryId) => {
    try {
      setLoading(true);
      setError("");
      setKeyword("");
      setSearchParams({});
      setSelectedCategoryId(categoryId);
      setCurrentPage(1);

      if (!categoryId) {
        const data = await productService.getAllActiveProducts();

        setProducts(sortNewestProducts(data));
        return;
      }

      const data = await productService.getProductsByCategory(categoryId);

      setProducts(sortNewestProducts(data));
    } catch (err) {
      console.error("Lỗi lọc danh mục:", err);
      setError("Không thể lọc sản phẩm.");
    } finally {
      setLoading(false);
    }
  };

  const searchKeyword = keywordFromUrl || keyword;

  const filteredProducts = useMemo(() => {
    const normalizedKeyword = normalizeText(searchKeyword.trim());

    if (!normalizedKeyword) {
      return products;
    }

    return products.filter((product) => {
      const productName = normalizeText(product.name);
      const description = normalizeText(product.description);
      const categoryName = normalizeText(
        product.categoryName || product.category?.name,
      );

      const searchContent = `${productName} ${description} ${categoryName}`;

      return searchContent.includes(normalizedKeyword);
    });
  }, [products, searchKeyword]);

  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);

  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;

    const endIndex = startIndex + PRODUCTS_PER_PAGE;

    return filteredProducts.slice(startIndex, endIndex);
  }, [filteredProducts, currentPage]);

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

  const handleClearPriceFilter = async () => {
    try {
      setMinPrice("");
      setMaxPrice("");
      setPriceFilterTouched(false);
      setError("");
      setCurrentPage(1);

      const data = await productService.getAllActiveProducts();
      setProducts(sortNewestProducts(data));
    } catch (err) {
      console.error("Lỗi xóa lọc giá:", err);
      setError("Không thể tải lại danh sách sản phẩm.");
    }
  };

  return (
    <main className="container product-page">
      <div className="product-page-header">
        <div>
          <h2>Danh sách sản phẩm</h2>

          <p>Khám phá các món bánh ngọt đang được bán tại SweetShop.</p>
        </div>
      </div>

      <section className="product-filter-section">
        <form className="product-search-form" onSubmit={handleSearch}>
          <input
            type="text"
            value={keyword}
            placeholder="Nhập tên sản phẩm..."
            onChange={(event) => setKeyword(event.target.value)}
          />

          <button type="submit">Tìm kiếm</button>
        </form>

        <div className="product-price-filter">
          <div className="price-filter-group">
            <label>Đơn giá từ</label>

            <input
              type="number"
              min="0"
              value={minPrice}
              placeholder="Ví dụ: 20000"
              onChange={(event) => {
                setPriceFilterTouched(true);
                setMinPrice(event.target.value);
              }}
            />
          </div>

          <div className="price-filter-group">
            <label>Đơn giá đến</label>

            <input
              type="number"
              min="0"
              value={maxPrice}
              placeholder="Ví dụ: 150000"
              onChange={(event) => {
                setPriceFilterTouched(true);
                setMaxPrice(event.target.value);
              }}
            />
          </div>

          {(minPrice || maxPrice) && (
            <button
              type="button"
              className="clear-price-filter-button"
              onClick={handleClearPriceFilter}
            >
              Xóa lọc giá
            </button>
          )}
        </div>

        <div className="category-filter-list">
          <button
            type="button"
            className={
              selectedCategoryId === ""
                ? "category-filter-button active"
                : "category-filter-button"
            }
            onClick={() => handleCategoryFilter("")}
          >
            Tất cả
          </button>

          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={
                Number(selectedCategoryId) === category.id
                  ? "category-filter-button active"
                  : "category-filter-button"
              }
              onClick={() => handleCategoryFilter(category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>
      </section>

      {loading && <p className="message">Đang tải danh sách sản phẩm...</p>}

      {!loading && error && <p className="message error-message">{error}</p>}

      {!loading && !error && filteredProducts.length === 0 && (
        <p className="message">Không tìm thấy sản phẩm phù hợp.</p>
      )}

      {!loading && !error && filteredProducts.length > 0 && (
        <>
          <div className="grid">
            {paginatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="product-pagination">
              <button
                type="button"
                className="pagination-button"
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                ‹ Trước
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (page) => (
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
                ),
              )}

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
    </main>
  );
}
