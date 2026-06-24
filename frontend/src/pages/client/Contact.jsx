
import { useEffect, useState } from "react";

import { useAuth } from "../../context/AuthContext";
import contactService from "../../services/contactService";

export default function Contact() {
  const { user, isLoggedIn } = useAuth();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    message: "",
  });

  const [submitting, setSubmitting] =
    useState(false);

  const [successMessage, setSuccessMessage] =
    useState("");

  const [errorMessage, setErrorMessage] =
    useState("");

  useEffect(() => {
    if (isLoggedIn && user) {
      setFormData((previous) => ({
        ...previous,
        fullName: user.fullName || "",
        email: user.email || "",
        phone: user.phone || "",
      }));
    }
  }, [isLoggedIn, user]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      return "Vui lòng nhập họ tên.";
    }

    if (!formData.email.trim()) {
      return "Vui lòng nhập email.";
    }

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email.trim())) {
      return "Email không đúng định dạng.";
    }

    if (
      formData.phone.trim() &&
      !/^[0-9]{9,11}$/.test(
        formData.phone.trim(),
      )
    ) {
      return "Số điện thoại phải gồm từ 9 đến 11 chữ số.";
    }

    if (!formData.message.trim()) {
      return "Vui lòng nhập nội dung liên hệ.";
    }

    if (formData.message.trim().length < 10) {
      return "Nội dung liên hệ phải có ít nhất 10 ký tự.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationMessage = validateForm();

    if (validationMessage) {
      setErrorMessage(validationMessage);
      setSuccessMessage("");
      return;
    }

    try {
      setSubmitting(true);
      setSuccessMessage("");
      setErrorMessage("");

      await contactService.createContact({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        message: formData.message.trim(),
      });

      setSuccessMessage(
        "Gửi liên hệ thành công. SweetShop sẽ phản hồi bạn sớm nhất.",
      );

      setFormData((previous) => ({
        fullName: isLoggedIn
          ? previous.fullName
          : "",
        email: isLoggedIn
          ? previous.email
          : "",
        phone: isLoggedIn
          ? previous.phone
          : "",
        message: "",
      }));
    } catch (error) {
      console.error(
        "Lỗi gửi thông tin liên hệ:",
        error,
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Không thể gửi thông tin liên hệ.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="container contact-page">
      <div className="contact-heading">
        <h2>Liên hệ với SweetShop</h2>

        <p>
          Gửi câu hỏi hoặc yêu cầu của bạn cho
          cửa hàng.
        </p>
      </div>

      <div className="contact-layout">
        <section className="contact-information">
          <h3>Thông tin cửa hàng</h3>

          <div className="contact-info-item">
            <span>📍</span>

            <div>
              <strong>Địa chỉ</strong>
              <p>
                TP. Hồ Chí Minh, Việt Nam
              </p>
            </div>
          </div>

          <div className="contact-info-item">
            <span>☎️</span>

            <div>
              <strong>Điện thoại</strong>
              <p>0901 234 567</p>
            </div>
          </div>

          <div className="contact-info-item">
            <span>✉️</span>

            <div>
              <strong>Email</strong>
              <p>support@sweetshop.com</p>
            </div>
          </div>

          <div className="contact-info-item">
            <span>🕒</span>

            <div>
              <strong>Thời gian làm việc</strong>
              <p>08:00 - 21:00 mỗi ngày</p>
            </div>
          </div>
        </section>

        <form
          className="contact-form"
          onSubmit={handleSubmit}
        >
          <h3>Gửi thông tin liên hệ</h3>

          {successMessage && (
            <div className="form-message success-message">
              {successMessage}
            </div>
          )}

          {errorMessage && (
            <div className="form-message error-message">
              {errorMessage}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="fullName">
              Họ và tên
            </label>

            <input
              id="fullName"
              name="fullName"
              type="text"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Nhập họ và tên"
            />
          </div>

          <div className="contact-form-row">
            <div className="form-group">
              <label htmlFor="email">
                Email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Nhập email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">
                Số điện thoại
              </label>

              <input
                id="phone"
                name="phone"
                type="text"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Nhập số điện thoại"
                maxLength={11}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="message">
              Nội dung
            </label>

            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="Nhập nội dung cần liên hệ..."
              rows={7}
              maxLength={2000}
            />
          </div>

          <div className="contact-character-count">
            {formData.message.length}/2000 ký tự
          </div>

          <button
            type="submit"
            className="contact-submit-button"
            disabled={submitting}
          >
            {submitting
              ? "Đang gửi..."
              : "Gửi liên hệ"}
          </button>
        </form>
      </div>
    </main>
  );
}

