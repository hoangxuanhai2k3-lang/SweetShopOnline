import { useEffect, useState } from "react";

import ProductCard from "../../components/ProductCard";
import categoryService from "../../services/categoryService";
import productService from "../../services/productService";

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [keyword, setKeyword] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] =
    useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadActiveProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data =
        await productService.getAllActiveProducts();

      setProducts(data);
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

        setProducts(productData);

        setCategories(
          categoryData.filter(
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

      setProducts(data);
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

      if (!categoryId) {
        const data =
          await productService.getAllActiveProducts();

        setProducts(data);
        return;
      }

      const data =
        await productService.getProductsByCategory(
          categoryId,
        );

      setProducts(data);
    } catch (err) {
      console.error("Lỗi lọc danh mục:", err);
      setError("Không thể lọc sản phẩm.");
    } finally {
      setLoading(false);
    }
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
          <div className="grid">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        )}
    </main>
  );
}