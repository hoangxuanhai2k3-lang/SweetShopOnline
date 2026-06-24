
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Header() {
  const navigate = useNavigate();

  const {
    user,
    isLoggedIn,
    isAdmin,
    logout,
  } = useAuth();

  const { cart } = useCart();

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
    <header>
      <div className="top-bar">
        Chào mừng bạn đến với SweetShop Online!
      </div>

      <div className="header-main container">
        <Link to="/" className="logo">
          SweetShop
        </Link>

        <form
          className="header-search"
          onSubmit={handleSearch}
        >
          <input
            name="keyword"
            type="text"
            placeholder="Nhập tên sản phẩm..."
          />

          <button type="submit">
            Tìm
          </button>
        </form>

        <div className="header-account">
          {isLoggedIn ? (
            <>
              <span className="header-user-name">
                Xin chào, {user?.fullName}
              </span>

              <button
                type="button"
                className="header-logout-button"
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

      <nav className="main-nav">
        <div className="container nav-inner">
          <Link to="/">
            Trang chủ
          </Link>

          <Link to="/products">
            Sản phẩm
          </Link>

          <Link
            to="/cart"
            className="cart-nav-link"
          >
            Giỏ hàng

            {cart?.totalQuantity > 0 && (
              <span className="cart-count">
                {cart.totalQuantity}
              </span>
            )}
          </Link>

          {isLoggedIn && (
            <>
              <Link to="/my-orders">
                Đơn hàng
              </Link>

              <Link to="/profile">
                Tài khoản
              </Link>
            </>
          )}

          <Link to="/contact">
            Liên hệ
          </Link>

          {isAdmin && (
            <>
              <Link to="/admin">
                Quản trị
              </Link>

              <Link to="/admin/products">
                Quản lý sản phẩm
              </Link>

              <Link to="/admin/categories">
                Quản lý danh mục
              </Link>

              <Link to="/admin/orders">
                Quản lý đơn hàng
              </Link>

              <Link to="/admin/users">
                Quản lý người dùng
              </Link>

              <Link to="/admin/contacts">
                Quản lý liên hệ
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

