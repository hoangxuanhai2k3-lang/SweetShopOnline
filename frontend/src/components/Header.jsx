
import {
  Link,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M10.8 3a7.8 7.8 0 1 0 4.92 13.85l4.22 4.22 1.42-1.42-4.22-4.22A7.8 7.8 0 0 0 10.8 3Zm0 2a5.8 5.8 0 1 1 0 11.6a5.8 5.8 0 0 1 0-11.6Z"
      />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M6.62 10.79a15.5 15.5 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.03-.24c1.12.37 2.32.57 3.56.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.24.2 2.44.57 3.56a1 1 0 0 1-.25 1.03l-2.2 2.2Z"
      />
    </svg>
  );
}

function AccountIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M12 12a5 5 0 1 0 0-10a5 5 0 0 0 0 10Zm0 2c-4.42 0-8 2.24-8 5v2h16v-2c0-2.76-3.58-5-8-5Z"
      />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M7 18a2 2 0 1 0 0 4a2 2 0 0 0 0-4Zm10 0a2 2 0 1 0 0 4a2 2 0 0 0 0-4ZM5.2 4l.42 2H21l-2 8H7.3L5.1 4H2V2h4.7l.42 2H5.2Zm1.25 4l.85 4h10.14l1-4H6.45Z"
      />
    </svg>
  );
}

function StoreIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M4 3h16l2 5v2a3 3 0 0 1-2 2.83V21h-6v-6h-4v6H4v-8.17A3 3 0 0 1 2 10V8l2-5Zm1.35 2L4 8h16l-1.35-3H5.35ZM4 10a1 1 0 0 0 2 0H4Zm4 0a1 1 0 0 0 2 0H8Zm4 0a1 1 0 0 0 2 0h-2Zm4 0a1 1 0 0 0 2 0h-2Zm4 0a1 1 0 0 0 2 0h-2Z"
      />
    </svg>
  );
}

export default function Header() {
  const navigate = useNavigate();

  const {
    user,
    isLoggedIn,
    isAdmin,
    logout,
  } = useAuth();

  const { cart } = useCart();

  const cartQuantity =
    Number(cart?.totalQuantity || 0);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleSearch = (event) => {
    event.preventDefault();

    const keyword =
      event.currentTarget.keyword.value.trim();

    if (keyword) {
      navigate(
        `/products?keyword=${encodeURIComponent(
          keyword,
        )}`,
      );
    } else {
      navigate("/products");
    }
  };

  return (
    <header className="sweet-header">
      <div className="sweet-promo-bar">
        Nhiều ưu đãi hấp dẫn dành cho bạn
      </div>

      <div className="sweet-header-main">
        <div className="container sweet-header-inner">
          <Link
            to="/"
            className="sweet-brand"
          >
            <span className="sweet-brand-script">
              The
            </span>

            <strong>SweetShop</strong>

            <span className="sweet-brand-subtitle">
              Fresh bakery
            </span>
          </Link>

          <form
            className="sweet-search"
            onSubmit={handleSearch}
          >
            <input
              name="keyword"
              type="text"
              placeholder="Nhập tên sản phẩm..."
              aria-label="Nhập tên sản phẩm"
            />

            <button
              type="submit"
              aria-label="Tìm kiếm sản phẩm"
            >
              <SearchIcon />
            </button>
          </form>

          <div className="sweet-header-actions">
            <a
              href="tel:18008287"
              className="sweet-hotline"
            >
              <span className="sweet-hotline-icon">
                <PhoneIcon />
              </span>

              <span className="sweet-hotline-text">
                <small>Hotline</small>
                <strong>1800 8287</strong>
              </span>
            </a>

            <Link
              to={
                isLoggedIn
                  ? "/profile"
                  : "/login"
              }
              className="sweet-action-button"
              aria-label="Tài khoản"
              title={
                isLoggedIn
                  ? `Tài khoản: ${user?.fullName}`
                  : "Đăng nhập"
              }
            >
              <AccountIcon />

              <span className="sweet-action-tooltip">
                {isLoggedIn
                  ? user?.fullName
                  : "Đăng nhập"}
              </span>
            </Link>

            <Link
              to="/cart"
              className="sweet-action-button"
              aria-label="Giỏ hàng"
              title="Giỏ hàng"
            >
              <CartIcon />

              {cartQuantity > 0 && (
                <span className="sweet-cart-count">
                  {cartQuantity > 99
                    ? "99+"
                    : cartQuantity}
                </span>
              )}

              <span className="sweet-action-tooltip">
                Giỏ hàng
              </span>
            </Link>

            <Link
              to="/stores"
              className="sweet-store-button"
            >
              <StoreIcon />

              <span>
                Hệ thống cửa hàng
              </span>
            </Link>
          </div>
        </div>
      </div>

      <nav className="sweet-main-nav">
        <div className="container sweet-nav-inner">
          <div className="sweet-nav-links">
            <Link to="/">
              Trang chủ
            </Link>

            <Link to="/products">
              Sản phẩm
            </Link>

            <Link to="/contact">
              Liên hệ
            </Link>

            {isLoggedIn && (
              <Link to="/my-orders">
                Đơn hàng của tôi
              </Link>
            )}

            {isAdmin && (
              <>
                <Link to="/admin">
                  Quản trị
                </Link>

                <Link to="/admin/products">
                  Sản phẩm
                </Link>

                <Link to="/admin/categories">
                  Danh mục
                </Link>

                <Link to="/admin/orders">
                  Đơn hàng
                </Link>

                <Link to="/admin/users">
                  Người dùng
                </Link>

                <Link to="/admin/contacts">
                  Liên hệ khách hàng
                </Link>
              </>
            )}
          </div>

          <div className="sweet-nav-account">
            {isLoggedIn ? (
              <>
                <span>
                  Xin chào,{" "}
                  <strong>
                    {user?.fullName}
                  </strong>
                </span>

                <button
                  type="button"
                  onClick={handleLogout}
                >
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <Link to="/login">
                  Đăng nhập
                </Link>

                <span>/</span>

                <Link to="/register">
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}

