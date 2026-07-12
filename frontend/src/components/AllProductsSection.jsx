import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import ProductCard from "./ProductCard";
import productService from "../services/productService";

export default function AllProductsSection() {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoadingProducts(true);

        const data = await productService.getAllActiveProducts();

        const sortedProducts = [...(data || [])].sort((a, b) => {
          return Number(b.id || 0) - Number(a.id || 0);
        });

        setProducts(sortedProducts.slice(0, 8));
      } catch (error) {
        console.error("Lỗi tải tất cả sản phẩm:", error);
        setProducts([]);
      } finally {
        setLoadingProducts(false);
      }
    };

    loadProducts();
  }, []);

  return (
    <section className="container home-all-products">
      <div className="home-section-heading">
        <div>
          <span>Danh sách sản phẩm</span>

          <h2>Tất cả sản phẩm</h2>

          <p>
            Khám phá các món bánh đang được bán tại SweetShop.
          </p>
        </div>

        <Link to="/products">Xem tất cả sản phẩm →</Link>
      </div>

      {loadingProducts ? (
        <div className="home-all-products-grid">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="all-product-skeleton">
              <div></div>
              <span></span>
              <p></p>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <p className="message">
          Chưa có sản phẩm để hiển thị.
        </p>
      ) : (
        <>
          <div className="home-all-products-grid">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>

          <div className="home-all-products-action">
            <Link to="/products">
              Xem toàn bộ sản phẩm
            </Link>
          </div>
        </>
      )}
    </section>
  );
}