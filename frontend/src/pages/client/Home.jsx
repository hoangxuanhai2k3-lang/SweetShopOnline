import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import productService from "../../services/productService";
import LatestProductsSection from "../../components/LatestProductsSection";
import AllProductsSection from "../../components/AllProductsSection";
import ProductCard from "../../components/ProductCard";
const heroSlides = [
  {
    id: 1,
    label: "SweetShop Signature",
    title: "Hương vị ngọt ngào",
    highlight: "cho những khoảnh khắc đáng nhớ",
    description:
      "Khám phá những mẫu bánh kem, cupcake và món tráng miệng được chuẩn bị cẩn thận từ nguyên liệu chọn lọc.",
    primaryText: "Khám phá sản phẩm",
    primaryLink: "/products",
    secondaryText: "Tìm cửa hàng",
    secondaryLink: "/stores",
    image: "/images/banner-cake-1.jpg",
    imageAlt: "Bánh kem cao cấp SweetShop",
    theme: "cream",
  },
  {
    id: 2,
    label: "Bộ sưu tập mới",
    title: "Bánh tươi mỗi ngày",
    highlight: "được làm bằng cả sự tinh tế",
    description:
      "Từng chiếc bánh được chăm chút từ hương vị đến hình thức, phù hợp cho sinh nhật, kỷ niệm và những buổi gặp gỡ.",
    primaryText: "Xem bánh mới",
    primaryLink: "/products",
    secondaryText: "Liên hệ đặt bánh",
    secondaryLink: "/contact",
    image: "/images/banner-cake-2.jpg",
    imageAlt: "Bộ sưu tập bánh ngọt SweetShop",
    theme: "rose",
  },
  {
    id: 3,
    label: "Đặt bánh tiện lợi",
    title: "Chọn bánh yêu thích",
    highlight: "giao tận nơi nhanh chóng",
    description:
      "Đặt hàng trực tuyến đơn giản, thanh toán COD tiện lợi và theo dõi đơn hàng trực tiếp trên website.",
    primaryText: "Mua sắm ngay",
    primaryLink: "/products",
    secondaryText: "Xem đơn hàng",
    secondaryLink: "/my-orders",
    image: "/images/banner-cake-3.jpg",
    imageAlt: "Dịch vụ giao bánh SweetShop",
    theme: "navy",
  },
];

const categories = [
  {
    icon: "/images/category-cake.png",
    name: "Bánh kem",
    description: "Bánh sinh nhật mềm mịn, trang trí đẹp mắt.",
  },
  {
    icon: "/images/category-cupcake.png",
    name: "Cupcake",
    description: "Nhỏ xinh, nhiều hương vị và phù hợp làm quà.",
  },
  {
    icon: "/images/category-cookie.png",
    name: "Bánh quy",
    description: "Giòn thơm, dễ thưởng thức cùng trà và cà phê.",
  },
  {
    icon: "/images/category-donut.png",
    name: "Donut",
    description: "Mềm ngon, phủ sốt hấp dẫn và nhiều màu sắc.",
  },
];

const benefits = [
  {
    icon: "🍰",
    title: "Bánh tươi mỗi ngày",
    description: "Sản phẩm được chuẩn bị mới để giữ hương vị thơm ngon.",
  },
  {
    icon: "🚚",
    title: "Giao hàng nhanh",
    description: "Đóng gói cẩn thận và giao hàng thuận tiện đến khách hàng.",
  },
  {
    icon: "✓",
    title: "Đặt hàng dễ dàng",
    description: "Chọn sản phẩm, thêm vào giỏ và đặt hàng chỉ trong vài bước.",
  },
];

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const [isPaused, setIsPaused] = useState(false);

  const [bestSellingProducts, setBestSellingProducts] = useState([]);
  const [loadingBestSelling, setLoadingBestSelling] = useState(true);

  useEffect(() => {
    const loadBestSellingProducts = async () => {
      try {
        setLoadingBestSelling(true);

        const data = await productService.getBestSellingProducts();

        setBestSellingProducts(data || []);
      } catch (error) {
        console.error("Lỗi tải sản phẩm bán chạy:", error);
        setBestSellingProducts([]);
      } finally {
        setLoadingBestSelling(false);
      }
    };

    loadBestSellingProducts();
  }, []);

  useEffect(() => {
    if (isPaused) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      setCurrentSlide((previous) =>
        previous === heroSlides.length - 1 ? 0 : previous + 1,
      );
    }, 5000);

    return () => {
      window.clearInterval(timer);
    };
  }, [isPaused]);

  const goToPreviousSlide = () => {
    setCurrentSlide((previous) =>
      previous === 0 ? heroSlides.length - 1 : previous - 1,
    );
  };

  const goToNextSlide = () => {
    setCurrentSlide((previous) =>
      previous === heroSlides.length - 1 ? 0 : previous + 1,
    );
  };

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("vi-VN");
  };

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) {
      return "";
    }

    const value = String(imageUrl).trim();

    if (value.startsWith("http://") || value.startsWith("https://")) {
      return value;
    }

    if (value.startsWith("/uploads/")) {
      return `http://localhost:8080${value}`;
    }

    return `http://localhost:8080/uploads/${value}`;
  };

  return (
    <main className="home-page">
      <section
        className="home-slider"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {heroSlides.map((slide, index) => (
          <article
            key={slide.id}
            className={`home-slide home-slide-${slide.theme} ${
              index === currentSlide ? "active" : ""
            }`}
            aria-hidden={index !== currentSlide}
          >
            <div className="container home-slide-content">
              <div className="home-slide-text">
                <span className="home-slide-label">{slide.label}</span>

                <h1>
                  {slide.title}

                  <span>{slide.highlight}</span>
                </h1>

                <p>{slide.description}</p>

                <div className="home-slide-actions">
                  <Link to={slide.primaryLink} className="home-slider-primary">
                    {slide.primaryText}
                  </Link>

                  <Link
                    to={slide.secondaryLink}
                    className="home-slider-secondary"
                  >
                    {slide.secondaryText}
                  </Link>
                </div>

                <div className="home-slide-features">
                  <div>
                    <strong>100%</strong>
                    <span>Bánh tươi</span>
                  </div>

                  <div>
                    <strong>30+</strong>
                    <span>Sản phẩm</span>
                  </div>

                  <div>
                    <strong>COD</strong>
                    <span>Thanh toán tiện lợi</span>
                  </div>
                </div>
              </div>

              <div className="home-slide-visual">
                <div className="home-slide-image-frame">
                  <img
                    src={slide.image}
                    alt={slide.imageAlt}
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />

                  <div className="home-slide-image-placeholder">
                    <span>SweetShop</span>

                    <strong>Fresh Bakery</strong>

                    <p>Ngọt ngào trong từng khoảnh khắc</p>
                  </div>
                </div>

                <div className="home-slide-floating-card top-card">
                  <span>Đánh giá khách hàng</span>
                  <strong>4.9 / 5</strong>
                  <small>★★★★★</small>
                </div>

                <div className="home-slide-floating-card bottom-card">
                  <span>Giao hàng</span>
                  <strong>Nhanh chóng</strong>
                  <small>Đóng gói cẩn thận</small>
                </div>
              </div>
            </div>
          </article>
        ))}

        <button
          type="button"
          className="home-slider-arrow previous"
          onClick={goToPreviousSlide}
          aria-label="Banner trước"
        >
          ‹
        </button>

        <button
          type="button"
          className="home-slider-arrow next"
          onClick={goToNextSlide}
          aria-label="Banner tiếp theo"
        >
          ›
        </button>

        <div className="home-slider-controls">
          {heroSlides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              className={index === currentSlide ? "active" : ""}
              onClick={() => setCurrentSlide(index)}
              aria-label={`Chuyển đến banner ${index + 1}`}
            />
          ))}
        </div>

        <div className="home-slider-progress">
          <span key={currentSlide} className={isPaused ? "paused" : ""} />
        </div>
      </section>

      <section className="container home-section">
        <div className="home-section-heading">
          <div>
            <span>Khám phá hương vị</span>
            <h2>Danh mục nổi bật</h2>
          </div>

          <Link to="/products">Xem tất cả sản phẩm →</Link>
        </div>

        <div className="home-category-grid">
          {categories.map((category) => (
            <Link
              key={category.name}
              to="/products"
              className="home-category-card"
            >
              <div className="home-category-icon">
                {category.icon.startsWith("/") ? (
                  <img src={category.icon} alt={category.name} />
                ) : (
                  category.icon
                )}
              </div>

              <h3>{category.name}</h3>

              <p>{category.description}</p>

              <span className="home-category-link">Xem sản phẩm →</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="container home-hot-products">
        <div className="home-section-heading">
          <div>
            <span>Sản phẩm nổi bật</span>

            <h2>Sản phẩm Hot / Bán chạy</h2>

            <p>
              Top 3 sản phẩm được khách hàng đặt mua nhiều nhất tại SweetShop.
            </p>
          </div>

          <Link to="/products">Xem thêm sản phẩm →</Link>
        </div>

        {loadingBestSelling ? (
          <div className="hot-product-grid">
            {[1, 2, 3].map((item) => (
              <div key={item} className="hot-product-card skeleton-card">
                <div className="skeleton-image"></div>
                <div className="skeleton-line"></div>
                <div className="skeleton-line short"></div>
              </div>
            ))}
          </div>
        ) : bestSellingProducts.length === 0 ? (
          <p className="message">
            Chưa có dữ liệu sản phẩm bán chạy. Hãy tạo đơn hàng để hiển thị.
          </p>
        ) : (
          <div className="hot-product-grid">
            {bestSellingProducts.map((product, index) => (
              <div key={product.id} className="home-product-card-wrap">
                <span className="home-product-rank-badge">TOP {index + 1}</span>

                <span className="home-product-sold-badge">
                  Đã bán {product.soldQuantity || 0}
                </span>

                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </section>
      <LatestProductsSection />

      <AllProductsSection />

      <section className="home-benefit-section">
        <div className="container">
          <div className="home-section-heading centered">
            <div>
              <span>Lý do chọn SweetShop</span>
              <h2>Trải nghiệm mua bánh tiện lợi</h2>
            </div>
          </div>

          <div className="home-benefit-grid">
            {benefits.map((benefit) => (
              <article key={benefit.title} className="home-benefit-card">
                <div className="home-benefit-icon">{benefit.icon}</div>

                <div>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container home-cta-section">
        <div className="home-cta-content">
          <div>
            <span>SweetShop Online</span>

            <h2>Sẵn sàng chọn món bánh yêu thích?</h2>

            <p>
              Ghé xem danh sách sản phẩm và đặt món ngọt phù hợp cho bạn ngay
              hôm nay.
            </p>
          </div>

          <Link to="/products" className="home-cta-button">
            Mua sắm ngay
          </Link>
        </div>
      </section>
    </main>
  );
}
