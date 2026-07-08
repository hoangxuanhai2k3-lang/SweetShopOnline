import {
  Link,
  useSearchParams,
} from "react-router-dom";

export default function PaymentResult() {
  const [searchParams] = useSearchParams();

  const status =
    searchParams.get("status");

  const orderId =
    searchParams.get("orderId");

  const message =
    searchParams.get("message") ||
    "Không có thông tin kết quả thanh toán.";

  const isSuccess =
    status === "success";

  return (
    <main className="container payment-result-page">
      <section
        className={`payment-result-card ${
          isSuccess
            ? "success"
            : "failed"
        }`}
      >
        <div className="payment-result-icon">
          {isSuccess ? "✓" : "!"}
        </div>

        <span className="payment-result-label">
          Kết quả thanh toán VNPAY
        </span>

        <h1>
          {isSuccess
            ? "Thanh toán thành công"
            : "Thanh toán không thành công"}
        </h1>

        <p className="payment-result-message">
          {message}
        </p>

        {orderId && (
          <div className="payment-result-order">
            Mã đơn hàng:{" "}
            <strong>#{orderId}</strong>
          </div>
        )}

        {isSuccess && (
          <div className="payment-result-success-note">
            <strong>
              Đơn hàng đã được ghi nhận
            </strong>

            <p>
              SweetShop sẽ tiếp tục xác nhận và
              chuẩn bị đơn hàng của bạn.
            </p>
          </div>
        )}

        {!isSuccess && (
          <div className="payment-result-failed-note">
            <strong>
              Giao dịch chưa hoàn tất
            </strong>

            <p>
              Đơn hàng có thể đã được tạo nhưng
              trạng thái thanh toán chưa thành
              công.
            </p>
          </div>
        )}

        <div className="payment-result-actions">
          {isSuccess && orderId ? (
            <Link
              to={`/my-orders/${orderId}`}
              className="payment-result-primary"
            >
              Xem chi tiết đơn hàng
            </Link>
          ) : (
            <Link
              to="/products"
              className="payment-result-primary"
            >
              Tiếp tục mua sắm
            </Link>
          )}

          <Link
            to="/my-orders"
            className="payment-result-secondary"
          >
            Đơn hàng của tôi
          </Link>

          <Link
            to="/"
            className="payment-result-home"
          >
            Về trang chủ
          </Link>
        </div>
      </section>
    </main>
  );
}