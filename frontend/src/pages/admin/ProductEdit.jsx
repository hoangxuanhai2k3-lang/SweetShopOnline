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
      imageUrl.startsWith("https://") ||
      imageUrl.startsWith("data:")
    ) {
      return imageUrl;
    }

    return `http://localhost:8080/uploads/${imageUrl}`;
  };

  const normalizeImageName = (value) => {
    if (!value) {
      return "";
    }

    let imageUrl = String(value).trim();

    imageUrl = imageUrl.replace(
      "http://localhost:8080/uploads/",
      "",
    );

    imageUrl = imageUrl.replace(
      "https://localhost:8080/uploads/",
      "",
    );

    imageUrl = imageUrl.replace("/uploads/", "");

    imageUrl = imageUrl.split("/").pop();
    imageUrl = imageUrl.split("\\").pop();

    return imageUrl.trim();
  };

  const getFileNameFromUploadResult = (uploadResult) => {
    if (!uploadResult) {
      return "";
    }

    if (typeof uploadResult === "string") {
      return normalizeImageName(uploadResult);
    }

    const imageUrl =
      uploadResult.fileName ||
      uploadResult.filename ||
      uploadResult.imageUrl ||
      uploadResult.url ||
      uploadResult.path ||
      "";

    return normalizeImageName(imageUrl);
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const [product, categoryList] =
          await Promise.all([
            productService.getProductById(id),
            categoryService.getAllCategories(),
          ]);

        setCategories(categoryList || []);

        const productCategoryId =
          product.category?.id ||
          product.categoryId ||
          "";

        setFormData({
          name: product.name || "",
          description: product.description || "",
          price: product.price ?? "",
          stockQuantity: product.stockQuantity ?? "",
          categoryId: productCategoryId,
          featured: product.featured === true,
          status: product.status === true,
        });

        const currentImageUrl = normalizeImageName(
          product.imageUrl || "",
        );

        setOldImageUrl(currentImageUrl);
        setPreviewImage(getImageUrl(currentImageUrl));
      } catch (err) {
        console.error("Lỗi tải sản phẩm:", err);

        setError(
          err.response?.data?.message ||
            "Không thể tải thông tin sản phẩm.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const handleChange = (event) => {
    const { name, value, type, checked } =
      event.target;

    setFormData((current) => ({
      ...current,
      [name]:
        type === "checkbox" ? checked : value,
    }));

    setError("");
    setMessage("");
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      setSelectedImage(null);
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setSelectedImage(null);
      setPreviewImage(getImageUrl(oldImageUrl));

      setError("Chỉ được chọn ảnh JPG, PNG hoặc WEBP.");

      event.target.value = "";
      return;
    }

    const maxSize = 10 * 1024 * 1024;

    if (file.size > maxSize) {
      setSelectedImage(null);
      setPreviewImage(getImageUrl(oldImageUrl));

      setError("Kích thước ảnh không được vượt quá 10MB.");

      event.target.value = "";
      return;
    }

    /*
     * Dùng FileReader để preview chắc chắn hiện ảnh.
     */
    const reader = new FileReader();

    reader.onload = () => {
      setPreviewImage(reader.result);
    };

    reader.onerror = () => {
      setError("Không thể xem trước ảnh đã chọn.");
      setPreviewImage(getImageUrl(oldImageUrl));
    };

    reader.readAsDataURL(file);

    setSelectedImage(file);
    setError("");
    setMessage("");
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      return "Vui lòng nhập tên sản phẩm.";
    }

    if (
      formData.price === "" ||
      formData.price === null
    ) {
      return "Vui lòng nhập giá bán.";
    }

    if (Number(formData.price) < 0) {
      return "Giá bán không được nhỏ hơn 0.";
    }

    if (
      formData.stockQuantity === "" ||
      formData.stockQuantity === null
    ) {
      return "Vui lòng nhập số lượng.";
    }

    if (Number(formData.stockQuantity) < 0) {
      return "Số lượng không được nhỏ hơn 0.";
    }

    if (!formData.categoryId) {
      return "Vui lòng chọn danh mục.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationMessage = validateForm();

    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    try {
      setSubmitting(true);
      setMessage("");
      setError("");

      let finalImageUrl = oldImageUrl;

      /*
       * Nếu có chọn ảnh mới thì upload trước.
       */
      if (selectedImage) {
        const uploadResult =
          await uploadService.uploadImage(selectedImage);

        const uploadedFileName =
          getFileNameFromUploadResult(uploadResult);

        if (!uploadedFileName) {
          throw new Error(
            "Upload ảnh thất bại, backend không trả về tên ảnh.",
          );
        }

        finalImageUrl = uploadedFileName;
      }

      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: Number(formData.price),
        stockQuantity: Number(formData.stockQuantity),
        imageUrl: finalImageUrl,
        featured: Boolean(formData.featured),
        status: Boolean(formData.status),

        /*
         * Gửi cả 2 kiểu để tương thích backend.
         */
        categoryId: Number(formData.categoryId),
        category: {
          id: Number(formData.categoryId),
        },
      };

      const updatedProduct =
        await productService.updateProduct(
          id,
          productData,
        );

      const updatedImageUrl = normalizeImageName(
        updatedProduct.imageUrl || finalImageUrl,
      );

      setMessage(
        `Cập nhật sản phẩm "${
          updatedProduct.name || formData.name
        }" thành công.`,
      );

      setOldImageUrl(updatedImageUrl);
      setPreviewImage(getImageUrl(updatedImageUrl));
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
          err.message ||
          "Không thể cập nhật sản phẩm.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="admin-product-page">
        <p className="message">
          Đang tải thông tin sản phẩm...
        </p>
      </main>
    );
  }

  return (
    <main className="admin-product-page">
      <div className="edit-page-header">
        <div>
          <h2>Chỉnh sửa sản phẩm</h2>

          <p>Quản lý hoạt động của SweetShop</p>
        </div>

        <button
          type="button"
          className="back-button"
          onClick={() =>
            navigate("/admin/products")
          }
          disabled={submitting}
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
          <label htmlFor="name">
            Tên sản phẩm
          </label>

          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            required
            disabled={submitting}
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">
            Mô tả
          </label>

          <textarea
            id="description"
            name="description"
            rows="4"
            value={formData.description}
            onChange={handleChange}
            disabled={submitting}
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="price">
              Giá bán
            </label>

            <input
              id="price"
              name="price"
              type="number"
              min="0"
              value={formData.price}
              onChange={handleChange}
              required
              disabled={submitting}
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
              disabled={submitting}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="categoryId">
            Danh mục
          </label>

          <select
            id="categoryId"
            name="categoryId"
            value={formData.categoryId}
            onChange={handleChange}
            required
            disabled={submitting}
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
                {!category.active &&
                category.active !== undefined
                  ? " - Đã ẩn"
                  : ""}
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
            disabled={submitting}
          />

          <small className="form-note">
            Không chọn ảnh mới thì hệ thống sẽ giữ ảnh hiện tại.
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
              disabled={submitting}
            />
            Sản phẩm nổi bật
          </label>

          <label>
            <input
              name="status"
              type="checkbox"
              checked={formData.status}
              onChange={handleChange}
              disabled={submitting}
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
            disabled={submitting}
          >
            Hủy
          </button>
        </div>
      </form>
    </main>
  );
}