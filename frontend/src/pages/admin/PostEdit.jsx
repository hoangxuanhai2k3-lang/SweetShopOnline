import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import RichTextEditor from "../../components/RichTextEditor";
import api from "../../services/api";
import postService from "../../services/postService";

export default function PostEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    summary: "",
    content: "",
    thumbnail: "",
    active: true,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [error, setError] = useState("");

  const normalizeUploadResponse = (data) => {
    const rawImage =
      data?.imageUrl ||
      data?.url ||
      data?.fileName ||
      data?.filename ||
      data?.path ||
      data;

    if (!rawImage) {
      return "";
    }

    const value = String(rawImage).trim();

    if (
      value.startsWith("http://") ||
      value.startsWith("https://") ||
      value.startsWith("data:")
    ) {
      return value;
    }

    const cleanFileName = value
      .replace("http://localhost:8080/uploads/", "")
      .replace("/uploads/", "")
      .split("/")
      .pop()
      .split("\\")
      .pop();

    return `http://localhost:8080/uploads/${cleanFileName}`;
  };

  useEffect(() => {
    const loadPost = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await postService.getPostById(id);

        setFormData({
          title: data.title || "",
          summary: data.summary || "",
          content: data.content || "",
          thumbnail: data.thumbnail || "",
          active: Boolean(data.active),
        });
      } catch (err) {
        console.error("Lỗi tải bài viết:", err);

        setError(
          err.response?.data?.message ||
            "Không thể tải thông tin bài viết.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadPost();
  }, [id]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
  };

  const handleThumbnailUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const form = new FormData();
    form.append("file", file);

    try {
      setUploadingImage(true);
      setError("");

      const response = await api.post("/uploads", form, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const imageUrl = normalizeUploadResponse(response.data);

      if (!imageUrl) {
        setError("Upload ảnh thành công nhưng không nhận được đường dẫn ảnh.");
        return;
      }

      setFormData((current) => ({
        ...current,
        thumbnail: imageUrl,
      }));
    } catch (err) {
      console.error("Lỗi upload ảnh đại diện bài viết:", err);

      setError(
        err.response?.data?.message ||
          "Không thể upload ảnh đại diện bài viết.",
      );
    } finally {
      setUploadingImage(false);
      event.target.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.title.trim()) {
      setError("Vui lòng nhập tiêu đề bài viết.");
      return;
    }

    if (!formData.content.trim()) {
      setError("Vui lòng nhập nội dung bài viết.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await postService.updatePost(id, {
        title: formData.title.trim(),
        summary: formData.summary.trim(),
        content: formData.content,
        thumbnail: formData.thumbnail.trim(),
        active: formData.active,
      });

      navigate("/admin/posts");
    } catch (err) {
      console.error("Lỗi cập nhật bài viết:", err);

      setError(
        err.response?.data?.message ||
          "Không thể cập nhật bài viết.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="admin-page post-admin-page">
        <div className="post-admin-empty">Đang tải bài viết...</div>
      </main>
    );
  }

  return (
    <main className="admin-page post-admin-page">
      <div className="post-admin-header">
        <div>
          <span className="post-admin-label">Bài viết</span>
          <h2>Sửa bài viết</h2>
          <p>Cập nhật nội dung bài viết hiển thị cho khách hàng.</p>
        </div>

        <button
          type="button"
          className="post-back-button"
          onClick={() => navigate("/admin/posts")}
        >
          Quay lại
        </button>
      </div>

      {error && <p className="form-message error-message">{error}</p>}

      <form className="post-form-card" onSubmit={handleSubmit}>
        <div className="post-form-group">
          <label>Tiêu đề bài viết</label>

          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Nhập tiêu đề bài viết"
          />
        </div>

        <div className="post-form-group">
          <label>Tóm tắt</label>

          <textarea
            name="summary"
            value={formData.summary}
            onChange={handleChange}
            placeholder="Nhập tóm tắt ngắn"
            rows="3"
          />
        </div>

        <div className="post-form-group">
          <label>Ảnh đại diện bài viết</label>

          <div className="post-thumbnail-upload">
            <div className="post-thumbnail-preview">
              {formData.thumbnail ? (
                <img src={formData.thumbnail} alt="Ảnh đại diện bài viết" />
              ) : (
                <span>📰</span>
              )}
            </div>

            <div className="post-thumbnail-control">
              <input
                name="thumbnail"
                value={formData.thumbnail}
                onChange={handleChange}
                placeholder="Link ảnh sẽ tự hiện sau khi upload"
              />

              <label className="post-upload-button">
                {uploadingImage ? "Đang upload..." : "Chọn ảnh"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailUpload}
                  disabled={uploadingImage}
                  hidden
                />
              </label>
            </div>
          </div>
        </div>

        <div className="post-form-group">
          <label>Nội dung chi tiết</label>

          <RichTextEditor
            value={formData.content}
            onChange={(content) =>
              setFormData((current) => ({
                ...current,
                content,
              }))
            }
          />
        </div>

        <label className="post-checkbox">
          <input
            type="checkbox"
            name="active"
            checked={formData.active}
            onChange={handleChange}
          />
          Hiển thị bài viết
        </label>

        <button
          type="submit"
          className="post-save-button"
          disabled={saving || uploadingImage}
        >
          {saving ? "Đang lưu..." : "Cập nhật bài viết"}
        </button>
      </form>
    </main>
  );
}