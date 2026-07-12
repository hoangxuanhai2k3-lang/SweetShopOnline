import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import ProductCard from "./ProductCard";
import productService from "../services/productService";

export default function LatestProductsSection() {
  const [latestProducts, setLatestProducts] = useState([]);
  const [loadingLatest, setLoadingLatest] = useState(true);

  useEffect(() => {
    const loadLatestProducts = async () => {
      try {
        setLoadingLatest(true);

        const data = await productService.getLatestProducts();

        setLatestProducts(data || []);
      } catch (error) {
        console.error("Lỗi tải sản phẩm mới nhất:", error);
        setLatestProducts([]);
      } finally {
        setLoadingLatest(false);
      }
    };

    loadLatestProducts();
  }, []);

  return (
    <section className="container home-latest-products">
      <div className="home-section-heading">
        <div>
          <span>Sản phẩm mới</span>

          <h2>Sản phẩm mới nhất</h2>

          <p>Ba sản phẩm vừa được cập nhật mới nhất tại SweetShop.</p>
        </div>

        <Link to="/products">Xem tất cả sản phẩm →</Link>
      </div>

      {loadingLatest ? (
        <div className="latest-product-grid">
          {[1, 2, 3].map((item) => (
            <div key={item} className="latest-product-card skeleton-card">
              <div className="skeleton-image"></div>
              <div className="skeleton-line"></div>
              <div className="skeleton-line short"></div>
            </div>
          ))}
        </div>
      ) : latestProducts.length === 0 ? (
        <p className="message">Chưa có sản phẩm mới để hiển thị.</p>
      ) : (
        <div className="latest-product-grid">
          {latestProducts.map((product) => (
            <div key={product.id} className="home-product-card-wrap">
              <span className="home-product-new-badge">
                Mới
              </span>

              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}