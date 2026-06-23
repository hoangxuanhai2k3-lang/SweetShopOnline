import { useEffect, useState } from "react";
import categoryService from "../../services/categoryService";
import productService from "../../services/productService";
import uploadService from "../../services/uploadService";

export default function ProductCreate() {
  const [categories, setCategories] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    stockQuantity: "",
    categoryId: "",
    featured: false,
    status: true,
  });

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await categoryService.getAllCategories();

        setCategories(
          data.filter((category) => category.active === true),
        );
      } catch (err) {
        console.error("Lỗi tải danh mục:", err);
        setError("Không thể tải danh sách danh mục.");
      }
    };

    loadCategories();
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setSelectedImage(file);
    setPreviewImage(URL.createObjectURL(file));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSubmitting(true);
    setMessage("");
    setError("");

    try {
      let imageFileName = "";

      if (selectedImage) {
        const uploadResult =
          await uploadService.uploadImage(selectedImage);

        imageFileName = uploadResult.fileName;
      }

      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: Number(formData.price),
        stockQuantity: Number(formData.stockQuantity),
        imageUrl: imageFileName,
        featured: formData.featured,
        status: formData.status,
        category: {
          id: Number(formData.categoryId),
        },
      };

      const createdProduct =
        await productService.createProduct(productData);

      setMessage(
        `Thêm sản phẩm "${createdProduct.name}" thành công.`,
      );

      setFormData({
        name: "",
        description: "",
        price: "",
        stockQuantity: "",
        categoryId: "",
        featured: false,
        status: true,
      });

      setSelectedImage(null);
      setPreviewImage("");

      const fileInput = document.getElementById("product-image");

      if (fileInput) {
        fileInput.value = "";
      }
    } catch (err) {
      console.error("Lỗi thêm sản phẩm:", err);
      setError(
        err.response?.data?.message ||
          "Không thể thêm sản phẩm.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="container admin-product-page">
      <h2>Thêm sản phẩm mới</h2>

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

      <form
        className="product-form"
        onSubmit={handleSubmit}
      >
        <div className="form-group">
          <label htmlFor="name">Tên sản phẩm</label>
          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Mô tả</label>
          <textarea
            id="description"
            name="description"
            rows="4"
            value={formData.description}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="price">Giá bán</label>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              value={formData.price}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="stockQuantity">
              Số lượng
            </label>
            <input
              id="stockQuantity"
              name="stockQuantity"
              type="number"
              min="0"
              value={formData.stockQuantity}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="categoryId">Danh mục</label>
          <select
            id="categoryId"
            name="categoryId"
            value={formData.categoryId}
            onChange={handleChange}
            required
          >
            <option value="">-- Chọn danh mục --</option>

            {categories.map((category) => (
              <option
                key={category.id}
                value={category.id}
              >
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="product-image">
            Hình ảnh sản phẩm
          </label>

          <input
            id="product-image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
          />
        </div>

        {previewImage && (
          <div className="image-preview">
            <img
              src={previewImage}
              alt="Ảnh xem trước"
            />
          </div>
        )}

        <div className="form-options">
          <label>
            <input
              name="featured"
              type="checkbox"
              checked={formData.featured}
              onChange={handleChange}
            />
            Sản phẩm nổi bật
          </label>

          <label>
            <input
              name="status"
              type="checkbox"
              checked={formData.status}
              onChange={handleChange}
            />
            Đang hoạt động
          </label>
        </div>

        <button
          type="submit"
          className="btn"
          disabled={submitting}
        >
          {submitting
            ? "Đang thêm..."
            : "Thêm sản phẩm"}
        </button>
      </form>
    </main>
  );
}