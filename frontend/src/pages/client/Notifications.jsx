import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import contactService from "../../services/contactService";

export default function Notifications() {
  const { isLoggedIn, user } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const role = String(user?.role || "")
    .trim()
    .toUpperCase();

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await contactService.getMyReplies();

        setNotifications(data || []);
      } catch (err) {
        console.error("Lỗi tải thông báo:", err);

        setError(
          err.response?.data?.message ||
            "Không thể tải danh sách thông báo.",
        );
      } finally {
        setLoading(false);
      }
    };

    if (isLoggedIn && role !== "ADMIN") {
      loadNotifications();
    }
  }, [isLoggedIn, role]);

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (role === "ADMIN") {
    return <Navigate to="/admin" replace />;
  }

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Đang cập nhật";
    }

    return new Date(dateValue).toLocaleString("vi-VN");
  };

  const handleMarkAsRead = async (contactId) => {
    try {
      setError("");
      setMessage("");

      const updatedContact = await contactService.markReplyAsRead(contactId);

      setNotifications((previous) =>
        previous.map((item) =>
          item.contactId === updatedContact.contactId
            ? updatedContact
            : item,
        ),
      );

      setMessage("Đã đánh dấu thông báo là đã đọc.");
    } catch (err) {
      console.error("Lỗi đánh dấu đã đọc:", err);

      setError(
        err.response?.data?.message ||
          "Không thể đánh dấu thông báo đã đọc.",
      );
    }
  };

  return (
    <main className="container notifications-page">
      <div className="notifications-header">
        <div>
          <h1>Thông báo</h1>
          <p>Xem phản hồi từ SweetShop cho các liên hệ bạn đã gửi.</p>
        </div>

        <Link to="/contact" className="notification-contact-link">
          Gửi liên hệ mới
        </Link>
      </div>

      {message && <p className="form-message success-message">{message}</p>}
      {error && <p className="form-message error-message">{error}</p>}

      {loading ? (
        <p className="client-post-message">Đang tải thông báo...</p>
      ) : notifications.length === 0 ? (
        <section className="empty-notifications">
          <h3>Chưa có thông báo nào</h3>
          <p>
            Khi quản trị viên phản hồi liên hệ của bạn, nội dung sẽ hiển thị tại
            đây.
          </p>
        </section>
      ) : (
        <section className="notification-list">
          {notifications.map((item) => (
            <article
              className={`notification-card ${
                item.customerRead ? "read" : "unread"
              }`}
              key={item.contactId}
            >
              <div className="notification-card-header">
                <div>
                  <span className="notification-label">
                    Phản hồi từ SweetShop
                  </span>

                  <h3>
                    {item.customerRead ? "Đã đọc" : "Thông báo mới"}
                  </h3>
                </div>

                <span
                  className={
                    item.customerRead
                      ? "notification-status read"
                      : "notification-status unread"
                  }
                >
                  {item.customerRead ? "Đã đọc" : "Chưa đọc"}
                </span>
              </div>

              <div className="notification-content">
                <div>
                  <strong>Nội dung bạn đã gửi:</strong>
                  <p>{item.message}</p>
                </div>

                <div>
                  <strong>SweetShop phản hồi:</strong>
                  <p>{item.adminReply}</p>
                </div>
              </div>

              <div className="notification-footer">
                <span>Thời gian phản hồi: {formatDate(item.repliedAt)}</span>

                {!item.customerRead && (
                  <button
                    type="button"
                    onClick={() => handleMarkAsRead(item.contactId)}
                  >
                    Đánh dấu đã đọc
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}