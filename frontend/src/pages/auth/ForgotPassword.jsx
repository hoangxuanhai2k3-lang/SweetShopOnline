import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import authService from "../../services/authService";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    email: "",
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [submitting, setSubmitting] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  };

  const handleSendOtp = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setMessage("");
      setError("");

      const data = await authService.forgotPassword(formData.email);

      setMessage(
        data.message ||
          "Nếu email tồn tại trong hệ thống, mã OTP đã được gửi.",
      );

      setStep(2);
    } catch (err) {
      console.error("Lỗi gửi mã OTP:", err);

      setError(
        err.response?.data?.message ||
          "Không thể gửi mã OTP. Vui lòng thử lại.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();

    if (formData.newPassword.length < 6) {
      setError("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    try {
      setSubmitting(true);
      setMessage("");
      setError("");

      const data = await authService.resetPassword(
        formData.email,
        formData.otp,
        formData.newPassword,
      );

      setMessage(data.message || "Đặt lại mật khẩu thành công.");

      setTimeout(() => {
        navigate("/login", {
          replace: true,
        });
      }, 1200);
    } catch (err) {
      console.error("Lỗi đặt lại mật khẩu:", err);

      setError(
        err.response?.data?.message ||
          "Không thể đặt lại mật khẩu. Mã OTP có thể không đúng hoặc đã hết hạn.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h2>Quên mật khẩu</h2>

        <p className="auth-subtitle">
          {step === 1
            ? "Nhập email để nhận mã OTP đặt lại mật khẩu."
            : "Nhập mã OTP đã gửi về email và mật khẩu mới."}
        </p>

        {message && <p className="form-message success-message">{message}</p>}

        {error && <p className="form-message error-message">{error}</p>}

        {step === 1 ? (
          <form className="auth-form" onSubmit={handleSendOtp}>
            <div className="form-group">
              <label htmlFor="email">Email</label>

              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Nhập email tài khoản"
                required
                disabled={submitting}
              />
            </div>

            <button
              type="submit"
              className="auth-submit-button"
              disabled={submitting}
            >
              {submitting ? "Đang gửi..." : "Gửi mã OTP"}
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleResetPassword}>
            <div className="form-group">
              <label>Email</label>

              <input
                type="email"
                value={formData.email}
                disabled
              />
            </div>

            <div className="form-group">
              <label htmlFor="otp">Mã OTP</label>

              <input
                id="otp"
                name="otp"
                type="text"
                value={formData.otp}
                onChange={handleChange}
                placeholder="Nhập mã OTP 6 số"
                maxLength="6"
                required
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="newPassword">Mật khẩu mới</label>

              <input
                id="newPassword"
                name="newPassword"
                type="password"
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="Nhập mật khẩu mới"
                required
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Xác nhận mật khẩu</label>

              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Nhập lại mật khẩu mới"
                required
                disabled={submitting}
              />
            </div>

            <button
              type="submit"
              className="auth-submit-button"
              disabled={submitting}
            >
              {submitting ? "Đang cập nhật..." : "Đặt lại mật khẩu"}
            </button>

            <button
              type="button"
              className="auth-secondary-button"
              onClick={() => setStep(1)}
              disabled={submitting}
            >
              Nhập email khác
            </button>
          </form>
        )}

        <p className="auth-footer-text">
          Đã nhớ mật khẩu? <Link to="/login">Đăng nhập</Link>
        </p>
      </section>
    </main>
  );
}