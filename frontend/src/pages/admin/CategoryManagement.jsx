import { useEffect, useState } from "react";
import categoryService from "../../services/categoryService";

const initialForm = {
  name: "",
  description: "",
  active: true,
};

export default function CategoryManagement() {
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const data =
        await categoryService.getAllCategories();

      setCategories(data);
    } catch (err) {
      console.error("Lỗi tải danh mục:", err);
      setError("Không thể tải danh sách danh mục.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSubmitting(true);
    setMessage("");
    setError("");

    try {
      const categoryData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        active: formData.active,
      };

      if (editingId) {
        await categoryService.updateCategory(
          editingId,
          categoryData,
        );

        setMessage("Cập nhật danh mục thành công.");
      } else {
        await categoryService.createCategory(
          categoryData,
        );

        setMessage("Thêm danh mục thành công.");
      }

      resetForm();
      await loadCategories();
    } catch (err) {
      console.error("Lỗi lưu danh mục:", err);

      setError(
        err.response?.data?.message ||
          "Không thể lưu danh mục. Tên danh mục có thể đã tồn tại.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (category) => {
    setEditingId(category.id);

    setFormData({
      name: category.name || "",
      description: category.description || "",
      active: category.active === true,
    });

    setMessage("");
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleHide = async (category) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn ẩn danh mục "${category.name}" không?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setMessage("");
      setError("");

      await categoryService.hideCategory(category.id);

      setMessage(`Đã ẩn danh mục "${category.name}".`);

      if (editingId === category.id) {
        resetForm();
      }

      await loadCategories();
    } catch (err) {
      console.error("Lỗi ẩn danh mục:", err);
      setError("Không thể ẩn danh mục.");
    }
  };

  return (
    <main className="container category-management-page">
      <div className="category-page-header">
        <div>
          <h2>Quản lý danh mục</h2>
          <p>
            Quản lý các nhóm sản phẩm của SweetShop.
          </p>
        </div>
      </div>

      {message && (
        <p className="form-message success-message">
          {message}
        </p>
      )}

      {error && (
        <p className="form-message error-message">
          {error}
        </p>
      )}

      <div className="category-management-layout">
        <section className="category-form-section">
          <h3>
            {editingId
              ? "Sửa danh mục"
              : "Thêm danh mục"}
          </h3>

          <form
            className="category-form"
            onSubmit={handleSubmit}
          >
            <div className="form-group">
              <label htmlFor="category-name">
                Tên danh mục
              </label>

              <input
                id="category-name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="category-description">
                Mô tả
              </label>

              <textarea
                id="category-description"
                name="description"
                rows="5"
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <label className="category-active-option">
              <input
                name="active"
                type="checkbox"
                checked={formData.active}
                onChange={handleChange}
              />
              Đang hoạt động
            </label>

            <div className="category-form-actions">
              <button
                type="submit"
                className="btn"
                disabled={submitting}
              >
                {submitting
                  ? "Đang lưu..."
                  : editingId
                    ? "Cập nhật danh mục"
                    : "Thêm danh mục"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-button"
                  onClick={resetForm}
                >
                  Hủy sửa
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="category-table-section">
          <h3>Danh sách danh mục</h3>

          {loading ? (
            <p className="message">
              Đang tải danh mục...
            </p>
          ) : categories.length === 0 ? (
            <p className="message">
              Chưa có danh mục nào.
            </p>
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table category-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Tên danh mục</th>
                    <th>Mô tả</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>

                <tbody>
                  {categories.map((category) => (
                    <tr key={category.id}>
                      <td>{category.id}</td>

                      <td>
                        <strong>{category.name}</strong>
                      </td>

                      <td>
                        {category.description ||
                          "Chưa có mô tả"}
                      </td>

                      <td>
                        <span
                          className={
                            category.active
                              ? "status-badge status-active"
                              : "status-badge status-hidden"
                          }
                        >
                          {category.active
                            ? "Đang hoạt động"
                            : "Đã ẩn"}
                        </span>
                      </td>

                      <td>
                        <div className="admin-actions">
                          <button
                            type="button"
                            className="action-button edit-button"
                            onClick={() =>
                              handleEdit(category)
                            }
                          >
                            Sửa
                          </button>

                          {category.active && (
                            <button
                              type="button"
                              className="action-button hide-button"
                              onClick={() =>
                                handleHide(category)
                              }
                            >
                              Ẩn
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}