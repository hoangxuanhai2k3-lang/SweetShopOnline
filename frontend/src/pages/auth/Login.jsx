import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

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

    setSubmitting(true);
    setError("");

    try {
      console.log("FORM LOGIN DATA:", {
        email: formData.email.trim(),
        password: formData.password,
      });
      
      const loginData = await login(formData.email.trim(), formData.password);

      console.log("Đăng nhập thành công:", loginData);
      console.log("Token đã lưu:", localStorage.getItem("token"));
      console.log("User đã lưu:", localStorage.getItem("user"));

      const role = String(loginData.role || "")
        .trim()
        .toUpperCase();

      if (role === "ADMIN") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err) {
      console.error("Lỗi đăng nhập:", err);

      if (err.message === "Network Error") {
        setError(
          "Không kết nối được Backend. Vui lòng kiểm tra Spring Boot đã chạy chưa.",
        );
      } else {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Email hoặc mật khẩu không đúng.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h2>Đăng nhập</h2>

        <p className="auth-subtitle">Đăng nhập để mua sắm tại SweetShop.</p>

        {error && <p className="form-message error-message">{error}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>

            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Nhập email"
              required
              disabled={submitting}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Mật khẩu</label>

            <input
              id="password"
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
            className="auth-submit-button"
            disabled={submitting}
          >
            {submitting ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>

        <p className="auth-footer-text">
          Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
        </p>
      </section>
    </main>
  );
}
