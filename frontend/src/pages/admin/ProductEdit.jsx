import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import categoryService from "../../services/categoryService";
import productService from "../../services/productService";
import uploadService from "../../services/uploadService";

export default function ProductEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);

  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState("");
  const [oldImageUrl, setOldImageUrl] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    stockQuantity: "",
    categoryId: "",
    featured: false,
    status: true,
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) {
      return "";
    }

    if (
      imageUrl.startsWith("http://") ||
      imageUrl.startsWith("https://")
    ) {
      return imageUrl;
    }

    return `http://localhost:8080/uploads/${imageUrl}`;
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const [product, categoryList] = await Promise.all([
          productService.getProductById(id),
          categoryService.getAllCategories(),
        ]);

        setCategories(categoryList);

        setFormData({
          name: product.name || "",
          description: product.description || "",
          price: product.price ?? "",
          stockQuantity: product.stockQuantity ?? "",
          categoryId: product.category?.id ?? "",
          featured: product.featured === true,
          status: product.status === true,
        });

        setOldImageUrl(product.imageUrl || "");
        setPreviewImage(getImageUrl(product.imageUrl));
      } catch (err) {
        console.error("Lỗi tải sản phẩm:", err);
        setError("Không thể tải thông tin sản phẩm.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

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
      let imageFileName = oldImageUrl;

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

      const updatedProduct =
        await productService.updateProduct(id, productData);

      setMessage(
        `Cập nhật sản phẩm "${updatedProduct.name}" thành công.`,
      );

      setOldImageUrl(updatedProduct.imageUrl || "");

      if (updatedProduct.imageUrl) {
        setPreviewImage(
          getImageUrl(updatedProduct.imageUrl),
        );
      }

      setSelectedImage(null);

      const fileInput = document.getElementById(
        "edit-product-image",
      );

      if (fileInput) {
        fileInput.value = "";
      }
    } catch (err) {
      console.error("Lỗi cập nhật sản phẩm:", err);

      setError(
        err.response?.data?.message ||
          "Không thể cập nhật sản phẩm.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="container admin-product-page">
        <p className="message">
          Đang tải thông tin sản phẩm...
        </p>
      </main>
    );
  }

  return (
    <main className="container admin-product-page">
      <div className="edit-page-header">
        <h2>Sửa sản phẩm</h2>

        <button
          type="button"
          className="back-button"
          onClick={() => navigate("/admin/products")}
        >
          Quay lại
        </button>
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
            <option value="">
              -- Chọn danh mục --
            </option>

            {categories.map((category) => (
              <option
                key={category.id}
                value={category.id}
              >
                {category.name}
                {!category.active ? " - Đã ẩn" : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="edit-product-image">
            Chọn ảnh mới
          </label>

          <input
            id="edit-product-image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
          />

          <small className="form-note">
            Không chọn ảnh mới thì hệ thống sẽ giữ ảnh
            hiện tại.
          </small>
        </div>

        {previewImage && (
          <div className="image-preview">
            <img
              src={previewImage}
              alt="Ảnh sản phẩm"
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

        <div className="form-submit-actions">
          <button
            type="submit"
            className="btn"
            disabled={submitting}
          >
            {submitting
              ? "Đang cập nhật..."
              : "Cập nhật sản phẩm"}
          </button>

          <button
            type="button"
            className="cancel-button"
            onClick={() =>
              navigate("/admin/products")
            }
          >
            Hủy
          </button>
        </div>
      </form>
    </main>
  );
}