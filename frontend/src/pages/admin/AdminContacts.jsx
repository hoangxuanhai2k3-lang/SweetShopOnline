import { useEffect, useMemo, useState } from "react";

import contactService from "../../services/contactService";

export default function AdminContacts() {
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);

  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [replyContent, setReplyContent] = useState("");
  const [replyingId, setReplyingId] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadContacts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await contactService.getAllContacts();

      setContacts(data);
    } catch (err) {
      console.error("Lỗi tải danh sách liên hệ:", err);

      setError(
        err.response?.data?.message || "Không thể tải danh sách liên hệ.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContacts();
  }, []);

  const filteredContacts = useMemo(() => {
    const normalizedKeyword = keyword.trim().toLowerCase();

    if (!normalizedKeyword) {
      return contacts;
    }

    return contacts.filter((contact) => {
      return (
        contact.fullName?.toLowerCase().includes(normalizedKeyword) ||
        contact.email?.toLowerCase().includes(normalizedKeyword) ||
        contact.phone?.toLowerCase().includes(normalizedKeyword) ||
        contact.message?.toLowerCase().includes(normalizedKeyword)
      );
    });
  }, [contacts, keyword]);

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "";
    }

    return new Date(dateValue).toLocaleString("vi-VN");
  };

  const shortenMessage = (value) => {
    if (!value) {
      return "";
    }

    if (value.length <= 90) {
      return value;
    }

    return `${value.slice(0, 90)}...`;
  };

  const handleDeleteContact = async (contact) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa liên hệ của "${contact.fullName}" không?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(contact.contactId);
      setMessage("");
      setError("");

      await contactService.deleteContact(contact.contactId);

      setContacts((previous) =>
        previous.filter((item) => item.contactId !== contact.contactId),
      );

      if (selectedContact?.contactId === contact.contactId) {
        setSelectedContact(null);
      }

      setMessage(`Đã xóa liên hệ của "${contact.fullName}" thành công.`);
    } catch (err) {
      console.error("Lỗi xóa liên hệ:", err);

      setError(
        err.response?.data?.message || "Không thể xóa thông tin liên hệ.",
      );
    } finally {
      setDeletingId(null);
    }
  };
  const handleOpenDetail = (contact) => {
    setSelectedContact(contact);
    setReplyContent(contact.adminReply || "");
    setMessage("");
    setError("");
  };
  const handleReplyContact = async () => {
    if (!selectedContact) {
      return;
    }

    if (!replyContent.trim()) {
      setError("Vui lòng nhập nội dung phản hồi.");
      return;
    }

    try {
      setReplyingId(selectedContact.contactId);
      setMessage("");
      setError("");

      const updatedContact = await contactService.replyContact(
        selectedContact.contactId,
        replyContent.trim(),
      );

      setContacts((previous) =>
        previous.map((item) =>
          item.contactId === updatedContact.contactId ? updatedContact : item,
        ),
      );

      setSelectedContact(updatedContact);
      setReplyContent(updatedContact.adminReply || "");

      setMessage(
        `Đã gửi phản hồi cho "${updatedContact.fullName}" thành công.`,
      );
    } catch (err) {
      console.error("Lỗi gửi phản hồi:", err);

      setError(
        err.response?.data?.message || "Không thể gửi phản hồi cho khách hàng.",
      );
    } finally {
      setReplyingId(null);
    }
  };

  const handleCloseDetail = () => {
    setSelectedContact(null);
    setReplyContent("");
  };

  return (
    <main className="admin-contacts-page">
      <div className="admin-page-heading">
        <div>
          <h1>Quản lý liên hệ</h1>

          <p>Xem và xử lý thông tin liên hệ từ khách hàng.</p>
        </div>

        <button
          type="button"
          className="admin-refresh-button"
          onClick={loadContacts}
          disabled={loading}
        >
          Làm mới
        </button>
      </div>

      {message && <div className="admin-message success">{message}</div>}

      {error && <div className="admin-message error">{error}</div>}

      <section className="admin-contact-statistics">
        <div className="admin-stat-card">
          <span>Tổng liên hệ</span>
          <strong>{contacts.length}</strong>
        </div>
      </section>

      <div className="admin-contact-toolbar">
        <input
          type="text"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Tìm theo tên, email, số điện thoại hoặc nội dung..."
        />
      </div>

      {loading ? (
        <p className="admin-loading">Đang tải danh sách liên hệ...</p>
      ) : filteredContacts.length === 0 ? (
        <div className="admin-empty-orders">
          Không có thông tin liên hệ phù hợp.
        </div>
      ) : (
        <div className="admin-contacts-table-wrapper">
          <table className="admin-contacts-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Khách hàng</th>
                <th>Thông tin liên hệ</th>
                <th>Nội dung</th>
                <th>Ngày gửi</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {filteredContacts.map((contact) => (
                <tr key={contact.contactId}>
                  <td>
                    <strong>#{contact.contactId}</strong>
                  </td>

                  <td>
                    <strong>{contact.fullName}</strong>
                  </td>

                  <td>
                    <div className="admin-contact-info">
                      <strong>{contact.email}</strong>

                      <span>{contact.phone || "Không có SĐT"}</span>
                    </div>
                  </td>

                  <td className="admin-contact-message">
                    {shortenMessage(contact.message)}
                  </td>

                  <td>{formatDate(contact.createdAt)}</td>
                  <td>
                    <span
                      className={
                        contact.replyStatus === "DA_TRA_LOI"
                          ? "admin-contact-status replied"
                          : "admin-contact-status pending"
                      }
                    >
                      {contact.replyStatus === "DA_TRA_LOI"
                        ? "Đã trả lời"
                        : "Chưa trả lời"}
                    </span>
                  </td>

                  <td>
                    <div className="admin-contact-actions">
                      <button
                        type="button"
                        className="admin-view-contact-button"
                        onClick={() => handleOpenDetail(contact)}
                      >
                        Chi tiết
                      </button>

                      <button
                        type="button"
                        className="admin-delete-contact-button"
                        disabled={deletingId === contact.contactId}
                        onClick={() => handleDeleteContact(contact)}
                      >
                        {deletingId === contact.contactId
                          ? "Đang xóa..."
                          : "Xóa"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedContact && (
        <div
          className="admin-contact-modal-overlay"
          onClick={handleCloseDetail}
        >
          <section
            className="admin-contact-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-contact-modal-header">
              <div>
                <h2>Liên hệ #{selectedContact.contactId}</h2>

                <p>{formatDate(selectedContact.createdAt)}</p>
              </div>

              <button
                type="button"
                className="admin-modal-close"
                onClick={handleCloseDetail}
              >
                ×
              </button>
            </div>

            <div className="admin-contact-detail">
              <div>
                <span>Họ tên</span>
                <strong>{selectedContact.fullName}</strong>
              </div>

              <div>
                <span>Email</span>
                <strong>{selectedContact.email}</strong>
              </div>

              <div>
                <span>Số điện thoại</span>
                <strong>{selectedContact.phone || "Không có"}</strong>
              </div>

              <div className="full">
                <span>Nội dung liên hệ</span>

                <p>{selectedContact.message}</p>
              </div>
              <div className="full">
                <span>Phản hồi của quản trị viên</span>

                <textarea
                  className="admin-reply-textarea"
                  value={replyContent}
                  onChange={(event) => setReplyContent(event.target.value)}
                  placeholder="Nhập nội dung phản hồi cho khách hàng..."
                  rows={5}
                  disabled={replyingId === selectedContact.contactId}
                />

                {selectedContact.repliedAt && (
                  <small className="admin-reply-time">
                    Đã trả lời lúc: {formatDate(selectedContact.repliedAt)}
                  </small>
                )}
              </div>

              <div className="admin-reply-actions">
                <button
                  type="button"
                  className="admin-back-contact-button"
                  onClick={handleCloseDetail}
                  disabled={replyingId === selectedContact.contactId}
                >
                  Quay lại
                </button>

                <button
                  type="button"
                  className="admin-send-reply-button"
                  onClick={handleReplyContact}
                  disabled={replyingId === selectedContact.contactId}
                >
                  {replyingId === selectedContact.contactId
                    ? "Đang gửi..."
                    : "Gửi phản hồi"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
