import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth } from "../../context/AuthContext";
import userService from "../../services/userService";

export default function AdminUsers() {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await userService.getAllUsers();

      setUsers(data);
    } catch (err) {
      console.error(
        "Lỗi tải danh sách người dùng:",
        err,
      );

      setError(
        err.response?.data?.message ||
          "Không thể tải danh sách người dùng.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const normalizedKeyword =
      keyword.trim().toLowerCase();

    return users.filter((user) => {
      const matchesKeyword =
        !normalizedKeyword ||
        user.fullName
          ?.toLowerCase()
          .includes(normalizedKeyword) ||
        user.email
          ?.toLowerCase()
          .includes(normalizedKeyword) ||
        user.phone
          ?.toLowerCase()
          .includes(normalizedKeyword);

      const matchesRole =
        roleFilter === "ALL" ||
        user.role === roleFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" &&
          user.enabled === true) ||
        (statusFilter === "LOCKED" &&
          user.enabled === false);

      return (
        matchesKeyword &&
        matchesRole &&
        matchesStatus
      );
    });
  }, [
    users,
    keyword,
    roleFilter,
    statusFilter,
  ]);

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "";
    }

    return new Date(dateValue).toLocaleString(
      "vi-VN",
    );
  };

  const handleViewUser = (user) => {
    setSelectedUser(user);
    setShowUserModal(true);
  };

  const handleToggleStatus = async (user) => {
    const nextEnabled = !user.enabled;

    const actionText = nextEnabled
      ? "mở khóa"
      : "khóa";

    const confirmed = window.confirm(
      `Bạn có chắc muốn ${actionText} tài khoản "${user.email}" không?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setUpdatingId(user.userId);
      setError("");
      setMessage("");

      const updatedUser =
        await userService.updateUserStatus(
          user.userId,
          nextEnabled,
        );

      setUsers((previousUsers) =>
        previousUsers.map((item) =>
          item.userId === updatedUser.userId
            ? updatedUser
            : item,
        ),
      );

      setMessage(
        `Đã ${actionText} tài khoản "${user.email}" thành công.`,
      );
    } catch (err) {
      console.error(
        "Lỗi cập nhật trạng thái tài khoản:",
        err,
      );

      setError(
        err.response?.data?.message ||
          "Không thể cập nhật trạng thái tài khoản.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteUser = async (user) => {
    const isCurrentAdmin =
      user.email?.toLowerCase() ===
      currentUser?.email?.toLowerCase();

    if (isCurrentAdmin) {
      alert("Bạn không thể xóa tài khoản đang đăng nhập.");
      return;
    }

    if (user.role === "ADMIN") {
      alert("Không nên xóa tài khoản quản trị viên.");
      return;
    }

    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa tài khoản "${user.email}" không?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(user.userId);
      setError("");
      setMessage("");

      await userService.deleteUser(user.userId);

      setUsers((previousUsers) =>
        previousUsers.filter(
          (item) => item.userId !== user.userId,
        ),
      );

      setMessage(
        `Đã xóa tài khoản "${user.email}" thành công.`,
      );
    } catch (err) {
      console.error("Lỗi xóa người dùng:", err);

      setError(
        err.response?.data?.message ||
          "Không thể xóa người dùng. Có thể tài khoản này đã phát sinh đơn hàng.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  const totalCustomers = users.filter(
    (user) => user.role === "CUSTOMER",
  ).length;

  const totalAdmins = users.filter(
    (user) => user.role === "ADMIN",
  ).length;

  const totalLocked = users.filter(
    (user) => user.enabled === false,
  ).length;

  return (
    <main className="admin-users-page">
      <div className="admin-page-heading">
        <div>
          <h1>Quản lý người dùng</h1>

          <p>
            Xem, tìm kiếm và quản lý trạng thái
            tài khoản.
          </p>
        </div>

        <button
          type="button"
          className="admin-refresh-button"
          onClick={loadUsers}
          disabled={loading}
        >
          Làm mới
        </button>
      </div>

      {message && (
        <div className="admin-message success">
          {message}
        </div>
      )}

      {error && (
        <div className="admin-message error">
          {error}
        </div>
      )}

      <section className="admin-user-statistics">
        <div className="admin-stat-card">
          <span>Tổng tài khoản</span>
          <strong>{users.length}</strong>
        </div>

        <div className="admin-stat-card">
          <span>Khách hàng</span>
          <strong>{totalCustomers}</strong>
        </div>

        <div className="admin-stat-card">
          <span>Quản trị viên</span>
          <strong>{totalAdmins}</strong>
        </div>

        <div className="admin-stat-card">
          <span>Đang bị khóa</span>
          <strong>{totalLocked}</strong>
        </div>
      </section>

      <section className="admin-user-toolbar">
        <input
          type="text"
          value={keyword}
          onChange={(event) =>
            setKeyword(event.target.value)
          }
          placeholder="Tìm theo tên, email hoặc số điện thoại..."
        />

        <select
          value={roleFilter}
          onChange={(event) =>
            setRoleFilter(event.target.value)
          }
        >
          <option value="ALL">
            Tất cả vai trò
          </option>

          <option value="CUSTOMER">
            Khách hàng
          </option>

          <option value="ADMIN">
            Quản trị viên
          </option>
        </select>

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
        >
          <option value="ALL">
            Tất cả trạng thái
          </option>

          <option value="ACTIVE">
            Đang hoạt động
          </option>

          <option value="LOCKED">
            Đã khóa
          </option>
        </select>
      </section>

      {loading ? (
        <p className="admin-loading">
          Đang tải danh sách người dùng...
        </p>
      ) : filteredUsers.length === 0 ? (
        <div className="admin-empty-orders">
          Không tìm thấy tài khoản phù hợp.
        </div>
      ) : (
        <div className="admin-users-table-wrapper">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Họ tên</th>
                <th>Thông tin liên hệ</th>
                <th>Vai trò</th>
                <th>Ngày tạo</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((user) => {
                const isCurrentAdmin =
                  user.email?.toLowerCase() ===
                  currentUser?.email?.toLowerCase();

                return (
                  <tr key={user.userId}>
                    <td>
                      <strong>
                        #{user.userId}
                      </strong>
                    </td>

                    <td>
                      <div className="admin-user-name">
                        <strong>
                          {user.fullName}
                        </strong>

                        {isCurrentAdmin && (
                          <span>
                            Tài khoản hiện tại
                          </span>
                        )}
                      </div>
                    </td>

                    <td>
                      <div className="admin-user-contact">
                        <strong>
                          {user.email}
                        </strong>

                        <span>
                          {user.phone ||
                            "Chưa cập nhật SĐT"}
                        </span>

                        <span>
                          {user.address ||
                            "Chưa cập nhật địa chỉ"}
                        </span>
                      </div>
                    </td>

                    <td>
                      <span
                        className={`admin-role-badge ${user.role?.toLowerCase()}`}
                      >
                        {user.role === "ADMIN"
                          ? "Quản trị viên"
                          : "Khách hàng"}
                      </span>
                    </td>

                    <td>
                      {formatDate(
                        user.createdAt,
                      )}
                    </td>

                    <td>
                      <span
                        className={`admin-user-status ${
                          user.enabled
                            ? "active"
                            : "locked"
                        }`}
                      >
                        {user.enabled
                          ? "Hoạt động"
                          : "Đã khóa"}
                      </span>
                    </td>

                    <td>
                      <div className="admin-user-action-buttons">
                        <button
                          type="button"
                          className="admin-user-view-button"
                          onClick={() =>
                            handleViewUser(user)
                          }
                        >
                          Xem
                        </button>

                        <button
                          type="button"
                          className={
                            user.enabled
                              ? "admin-user-lock-button"
                              : "admin-user-unlock-button"
                          }
                          disabled={
                            updatingId === user.userId ||
                            (isCurrentAdmin &&
                              user.enabled)
                          }
                          onClick={() =>
                            handleToggleStatus(user)
                          }
                        >
                          {updatingId === user.userId
                            ? "Đang xử lý..."
                            : user.enabled
                              ? "Khóa"
                              : "Mở khóa"}
                        </button>

                        <button
                          type="button"
                          className="admin-user-delete-button"
                          disabled={
                            deletingId === user.userId ||
                            isCurrentAdmin ||
                            user.role === "ADMIN"
                          }
                          onClick={() =>
                            handleDeleteUser(user)
                          }
                        >
                          {deletingId === user.userId
                            ? "Đang xóa..."
                            : "Xóa"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showUserModal && selectedUser && (
        <div className="admin-user-modal-overlay">
          <div className="admin-user-modal">
            <div className="admin-user-modal-header">
              <div>
                <h3>Chi tiết người dùng</h3>
                <p>
                  Thông tin tài khoản #
                  {selectedUser.userId}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowUserModal(false)
                }
              >
                ×
              </button>
            </div>

            <div className="admin-user-modal-body">
              <div className="admin-user-detail-row">
                <span>Họ tên</span>
                <strong>
                  {selectedUser.fullName ||
                    "Chưa cập nhật"}
                </strong>
              </div>

              <div className="admin-user-detail-row">
                <span>Email</span>
                <strong>
                  {selectedUser.email ||
                    "Chưa cập nhật"}
                </strong>
              </div>

              <div className="admin-user-detail-row">
                <span>Số điện thoại</span>
                <strong>
                  {selectedUser.phone ||
                    "Chưa cập nhật"}
                </strong>
              </div>

              <div className="admin-user-detail-row">
                <span>Địa chỉ</span>
                <strong>
                  {selectedUser.address ||
                    "Chưa cập nhật"}
                </strong>
              </div>

              <div className="admin-user-detail-row">
                <span>Vai trò</span>
                <strong>
                  {selectedUser.role === "ADMIN"
                    ? "Quản trị viên"
                    : "Khách hàng"}
                </strong>
              </div>

              <div className="admin-user-detail-row">
                <span>Trạng thái</span>
                <strong>
                  {selectedUser.enabled
                    ? "Hoạt động"
                    : "Đã khóa"}
                </strong>
              </div>

              <div className="admin-user-detail-row">
                <span>Ngày tạo</span>
                <strong>
                  {formatDate(selectedUser.createdAt) ||
                    "Đang cập nhật"}
                </strong>
              </div>
            </div>

            <div className="admin-user-modal-footer">
              <button
                type="button"
                onClick={() =>
                  setShowUserModal(false)
                }
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}