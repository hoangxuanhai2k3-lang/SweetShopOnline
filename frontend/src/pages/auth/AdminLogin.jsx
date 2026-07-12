import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login, logout } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError("");

      const loginData = await login(
        formData.email.trim(),
        formData.password,
      );

      const role = String(loginData.role || "")
        .trim()
        .toUpperCase();

      if (role !== "ADMIN") {
        logout();

        setError(
          "Tài khoản này không có quyền quản trị. Vui lòng dùng tài khoản Admin.",
        );

        return;
      }

      navigate("/admin/products", {
        replace: true,
      });
    } catch (err) {
      console.error("Lỗi đăng nhập quản trị:", err);

      if (err.message === "Network Error") {
        setError(
          "Không kết nối được Backend. Vui lòng kiểm tra Spring Boot đã chạy chưa.",
        );
      } else {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Email hoặc mật khẩu quản trị không đúng.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <div className="admin-login-top-line"></div>

        <div className="admin-login-icon">
          🛡
        </div>

        <div className="admin-login-title">
          <h1>
            Admin<span>Panel</span>
          </h1>

          <h2>Đăng Nhập Quản Trị</h2>

          <p>Dành cho quản trị viên hệ thống</p>
        </div>

        {error && (
          <div className="admin-login-error">
            {error}
          </div>
        )}

        <form className="admin-login-form" onSubmit={handleSubmit}>
          <div className="admin-form-group">
            <label htmlFor="admin-email">
              <span>✉</span>
              Email Admin
            </label>

            <input
              id="admin-email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Nhập email quản trị viên"
              required
              disabled={submitting}
            />
          </div>

          <div className="admin-form-group">
            <label htmlFor="admin-password">
              <span>🔒</span>
              Mật khẩu
            </label>

            <input
              id="admin-password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Nhập mật khẩu"
              required
              disabled={submitting}
            />
          </div>

          <button
            type="submit"
            className="admin-login-submit"
            disabled={submitting}
          >
            {submitting ? "Đang đăng nhập..." : "Đăng Nhập Admin"}
          </button>
        </form>

        <div className="admin-login-divider"></div>

        <div className="admin-login-footer">
          <Link to="/">
            ← Về trang chủ
          </Link>
        </div>
      </section>
    </main>
  );
}