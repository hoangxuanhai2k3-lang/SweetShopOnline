
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="container not-found-page">
      <div className="not-found-content">
        <div className="not-found-code">
          404
        </div>

        <h1>Không tìm thấy trang</h1>

        <p>
          Đường dẫn bạn đang truy cập không tồn tại
          hoặc đã được thay đổi.
        </p>

        <div className="not-found-actions">
          <Link
            to="/"
            className="not-found-home-button"
          >
            Về trang chủ
          </Link>

          <Link
            to="/products"
            className="not-found-products-button"
          >
            Xem sản phẩm
          </Link>
        </div>
      </div>
    </main>
  );
}

