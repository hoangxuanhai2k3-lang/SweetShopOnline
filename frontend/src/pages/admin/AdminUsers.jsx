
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
  const [roleFilter, setRoleFilter] =
    useState("ALL");
  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] =
    useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const data =
        await userService.getAllUsers();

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
                      <button
                        type="button"
                        className={
                          user.enabled
                            ? "lock-user-button"
                            : "unlock-user-button"
                        }
                        disabled={
                          updatingId ===
                            user.userId ||
                          (isCurrentAdmin &&
                            user.enabled)
                        }
                        onClick={() =>
                          handleToggleStatus(user)
                        }
                      >
                        {updatingId ===
                        user.userId
                          ? "Đang xử lý..."
                          : user.enabled
                            ? "Khóa"
                            : "Mở khóa"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

