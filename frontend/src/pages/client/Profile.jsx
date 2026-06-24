
import { useEffect, useState } from "react";

import { useAuth } from "../../context/AuthContext";
import profileService from "../../services/profileService";

export default function Profile() {
  const { updateCurrentUser } = useAuth();

  const [profile, setProfile] = useState(null);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [changingPassword, setChangingPassword] =
    useState(false);

  const [successMessage, setSuccessMessage] =
    useState("");

  const [errorMessage, setErrorMessage] =
    useState("");

  const [passwordSuccess, setPasswordSuccess] =
    useState("");

  const [passwordError, setPasswordError] =
    useState("");

  const loadProfile = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const data =
        await profileService.getMyProfile();

      setProfile(data);

      setFormData({
        fullName: data.fullName || "",
        email: data.email || "",
        phone: data.phone || "",
        address: data.address || "",
      });
    } catch (error) {
      console.error(
        "Lỗi tải thông tin cá nhân:",
        error,
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Không thể tải thông tin cá nhân.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswordData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const validateProfileForm = () => {
    if (!formData.fullName.trim()) {
      return "Vui lòng nhập họ và tên.";
    }

    if (formData.fullName.trim().length > 100) {
      return "Họ tên không được vượt quá 100 ký tự.";
    }

    if (
      formData.phone.trim() &&
      !/^[0-9]{9,11}$/.test(
        formData.phone.trim(),
      )
    ) {
      return "Số điện thoại phải gồm từ 9 đến 11 chữ số.";
    }

    if (formData.address.trim().length > 500) {
      return "Địa chỉ không được vượt quá 500 ký tự.";
    }

    return "";
  };

  const validatePasswordForm = () => {
    if (!passwordData.currentPassword) {
      return "Vui lòng nhập mật khẩu hiện tại.";
    }

    if (!passwordData.newPassword) {
      return "Vui lòng nhập mật khẩu mới.";
    }

    if (passwordData.newPassword.length < 6) {
      return "Mật khẩu mới phải có ít nhất 6 ký tự.";
    }

    if (passwordData.newPassword.length > 100) {
      return "Mật khẩu mới không được vượt quá 100 ký tự.";
    }

    if (!passwordData.confirmPassword) {
      return "Vui lòng xác nhận mật khẩu mới.";
    }

    if (
      passwordData.newPassword !==
      passwordData.confirmPassword
    ) {
      return "Xác nhận mật khẩu mới không khớp.";
    }

    if (
      passwordData.currentPassword ===
      passwordData.newPassword
    ) {
      return "Mật khẩu mới phải khác mật khẩu hiện tại.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationMessage =
      validateProfileForm();

    if (validationMessage) {
      setErrorMessage(validationMessage);
      setSuccessMessage("");
      return;
    }

    try {
      setSaving(true);
      setErrorMessage("");
      setSuccessMessage("");

      const updatedProfile =
        await profileService.updateMyProfile({
          fullName: formData.fullName.trim(),
          phone: formData.phone.trim(),
          address: formData.address.trim(),
        });

      setProfile(updatedProfile);

      /*
       * Cập nhật tên trong AuthContext và localStorage.
       * Header sẽ đổi tên ngay mà không cần F5.
       */
      updateCurrentUser({
        userId: updatedProfile.userId,
        fullName: updatedProfile.fullName,
        email: updatedProfile.email,
        role: updatedProfile.role,
      });

      setFormData({
        fullName: updatedProfile.fullName || "",
        email: updatedProfile.email || "",
        phone: updatedProfile.phone || "",
        address: updatedProfile.address || "",
      });

      setSuccessMessage(
        "Cập nhật thông tin cá nhân thành công.",
      );
    } catch (error) {
      console.error(
        "Lỗi cập nhật thông tin cá nhân:",
        error,
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Không thể cập nhật thông tin cá nhân.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();

    const validationMessage =
      validatePasswordForm();

    if (validationMessage) {
      setPasswordError(validationMessage);
      setPasswordSuccess("");
      return;
    }

    try {
      setChangingPassword(true);
      setPasswordError("");
      setPasswordSuccess("");

      const response =
        await profileService.changePassword({
          currentPassword:
            passwordData.currentPassword,

          newPassword:
            passwordData.newPassword,

          confirmPassword:
            passwordData.confirmPassword,
        });

      setPasswordSuccess(
        response.message ||
          "Đổi mật khẩu thành công.",
      );

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      console.error(
        "Lỗi đổi mật khẩu:",
        error,
      );

      setPasswordError(
        error.response?.data?.message ||
          "Không thể đổi mật khẩu.",
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Không có";
    }

    return new Date(dateValue).toLocaleString(
      "vi-VN",
    );
  };

  if (loading) {
    return (
      <main className="container profile-page">
        <p>Đang tải thông tin cá nhân...</p>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="container profile-page">
        <div className="form-message error-message">
          {errorMessage ||
            "Không tìm thấy thông tin tài khoản."}
        </div>
      </main>
    );
  }

  return (
    <main className="container profile-page">
      <div className="profile-heading">
        <h1>Thông tin cá nhân</h1>

        <p>
          Xem và cập nhật thông tin tài khoản
          SweetShop của bạn.
        </p>
      </div>

      <div className="profile-layout">
        <aside className="profile-summary">
          <div className="profile-avatar">
            {profile.fullName
              ?.trim()
              .charAt(0)
              .toUpperCase() || "U"}
          </div>

          <h2>{profile.fullName}</h2>

          <p>{profile.email}</p>

          <span
            className={`profile-role ${
              profile.role === "ADMIN"
                ? "admin"
                : "customer"
            }`}
          >
            {profile.role === "ADMIN"
              ? "Quản trị viên"
              : "Khách hàng"}
          </span>

          <div className="profile-summary-info">
            <div>
              <span>Trạng thái</span>

              <strong>
                {profile.enabled
                  ? "Đang hoạt động"
                  : "Đã khóa"}
              </strong>
            </div>

            <div>
              <span>Ngày tạo</span>

              <strong>
                {formatDate(profile.createdAt)}
              </strong>
            </div>
          </div>
        </aside>

        <div className="profile-content">
          <form
            className="profile-form"
            onSubmit={handleSubmit}
          >
            <h2>Cập nhật thông tin</h2>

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
                maxLength={100}
                placeholder="Nhập họ và tên"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">
                Email đăng nhập
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                disabled
              />

              <small>
                Email đăng nhập không thể thay đổi.
              </small>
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
                maxLength={11}
                placeholder="Nhập số điện thoại"
              />
            </div>

            <div className="form-group">
              <label htmlFor="address">
                Địa chỉ
              </label>

              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows={4}
                maxLength={500}
                placeholder="Nhập địa chỉ"
              />

              <small>
                {formData.address.length}/500 ký tự
              </small>
            </div>

            <button
              type="submit"
              className="profile-save-button"
              disabled={saving}
            >
              {saving
                ? "Đang lưu..."
                : "Lưu thay đổi"}
            </button>
          </form>

          <form
            className="profile-form change-password-form"
            onSubmit={handleChangePassword}
          >
            <h2>Đổi mật khẩu</h2>

            <p className="change-password-note">
              Mật khẩu mới phải có ít nhất 6 ký
              tự và khác mật khẩu hiện tại.
            </p>

            {passwordSuccess && (
              <div className="form-message success-message">
                {passwordSuccess}
              </div>
            )}

            {passwordError && (
              <div className="form-message error-message">
                {passwordError}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="currentPassword">
                Mật khẩu hiện tại
              </label>

              <input
                id="currentPassword"
                name="currentPassword"
                type="password"
                value={
                  passwordData.currentPassword
                }
                onChange={handlePasswordChange}
                autoComplete="current-password"
                placeholder="Nhập mật khẩu hiện tại"
              />
            </div>

            <div className="form-group">
              <label htmlFor="newPassword">
                Mật khẩu mới
              </label>

              <input
                id="newPassword"
                name="newPassword"
                type="password"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                autoComplete="new-password"
                placeholder="Nhập mật khẩu mới"
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">
                Xác nhận mật khẩu mới
              </label>

              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={
                  passwordData.confirmPassword
                }
                onChange={handlePasswordChange}
                autoComplete="new-password"
                placeholder="Nhập lại mật khẩu mới"
              />
            </div>

            <button
              type="submit"
              className="profile-password-button"
              disabled={changingPassword}
            >
              {changingPassword
                ? "Đang đổi mật khẩu..."
                : "Đổi mật khẩu"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

