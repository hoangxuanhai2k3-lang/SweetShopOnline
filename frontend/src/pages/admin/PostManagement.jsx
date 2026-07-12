import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import postService from "../../services/postService";

export default function PostManagement() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 5;

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadPosts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await postService.getAllPostsForAdmin();

      setPosts(data || []);
      setCurrentPage(1);
    } catch (err) {
      console.error("Lỗi tải bài viết:", err);

      setError(
        err.response?.data?.message ||
          "Không thể tải danh sách bài viết.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const totalPages = Math.ceil(posts.length / postsPerPage);

  const paginatedPosts = useMemo(() => {
    const startIndex = (currentPage - 1) * postsPerPage;
    const endIndex = startIndex + postsPerPage;

    return posts.slice(startIndex, endIndex);
  }, [posts, currentPage]);

  const handleChangePage = (page) => {
    if (page < 1 || page > totalPages) {
      return;
    }

    setCurrentPage(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Bạn có chắc muốn xóa bài viết này không?",
    );

    if (!confirmDelete) {
      return;
    }

    try {
      setMessage("");
      setError("");

      await postService.deletePost(id);

      setMessage("Xóa bài viết thành công.");

      await loadPosts();
    } catch (err) {
      console.error("Lỗi xóa bài viết:", err);

      setError(
        err.response?.data?.message ||
          "Không thể xóa bài viết.",
      );
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Đang cập nhật";
    }

    return new Date(dateValue).toLocaleString("vi-VN");
  };

  const truncateText = (text, maxLength = 80) => {
    if (!text) {
      return "Không có tóm tắt";
    }

    const cleanText = String(text).trim();

    if (cleanText.length <= maxLength) {
      return cleanText;
    }

    return cleanText.substring(0, maxLength) + "...";
  };

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) {
      return "";
    }

    const value = String(imageUrl).trim();

    if (
      value.startsWith("http://") ||
      value.startsWith("https://") ||
      value.startsWith("data:")
    ) {
      return value;
    }

    const cleanImageUrl = value
      .replace("http://localhost:8080/uploads/", "")
      .replace("/uploads/", "")
      .split("/")
      .pop()
      .split("\\")
      .pop();

    return `http://localhost:8080/uploads/${cleanImageUrl}`;
  };

  return (
    <main className="admin-page post-admin-page">
      <div className="post-admin-header">
        <div>
          <h2>Quản lý bài viết</h2>
          <p>Thêm, chỉnh sửa và quản lý bài viết hiển thị cho khách hàng.</p>
        </div>

        <Link to="/admin/posts/create" className="post-admin-add-button">
          + Thêm bài viết
        </Link>
      </div>

      {message && <p className="form-message success-message">{message}</p>}

      {error && <p className="form-message error-message">{error}</p>}

      {loading ? (
        <div className="post-admin-empty">
          Đang tải danh sách bài viết...
        </div>
      ) : posts.length === 0 ? (
        <div className="post-admin-empty">
          Chưa có bài viết nào.
        </div>
      ) : (
        <>
          <div className="post-table-card">
            <table className="post-admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Ảnh</th>
                  <th>Tiêu đề</th>
                  <th>Tóm tắt</th>
                  <th>Trạng thái</th>
                  <th>Ngày tạo</th>
                  <th>Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {paginatedPosts.map((post) => (
                  <tr key={post.id}>
                    <td className="post-id">#{post.id}</td>

                    <td>
                      <div className="post-thumb">
                        {post.thumbnail ? (
                          <img
                            src={getImageUrl(post.thumbnail)}
                            alt={post.title}
                          />
                        ) : (
                          <span>📰</span>
                        )}
                      </div>
                    </td>

                    <td>
                      <strong className="post-title-cell">
                        {post.title}
                      </strong>
                    </td>

                    <td>
                      <p className="post-summary-cell">
                        {truncateText(post.summary, 80)}
                      </p>
                    </td>

                    <td>
                      <span
                        className={
                          post.active
                            ? "post-status-badge active"
                            : "post-status-badge inactive"
                        }
                      >
                        {post.active ? "Đang hiển thị" : "Đã ẩn"}
                      </span>
                    </td>

                    <td>{formatDate(post.createdAt)}</td>

                    <td>
                      <div className="post-action-buttons">
                        <Link
                          to={`/admin/posts/edit/${post.id}`}
                          className="post-edit-button"
                        >
                          Sửa
                        </Link>

                        <button
                          type="button"
                          className="post-delete-button"
                          onClick={() => handleDelete(post.id)}
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="post-pagination">
              <button
                type="button"
                onClick={() => handleChangePage(currentPage - 1)}
                disabled={currentPage === 1}
              >
                Trước
              </button>

              {Array.from({ length: totalPages }, (_, index) => {
                const page = index + 1;

                return (
                  <button
                    type="button"
                    key={page}
                    className={currentPage === page ? "active" : ""}
                    onClick={() => handleChangePage(page)}
                  >
                    {page}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => handleChangePage(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Sau
              </button>
            </div>
          )}

          <p className="post-pagination-info">
            Đang hiển thị {paginatedPosts.length} / {posts.length} bài viết
          </p>
        </>
      )}
    </main>
  );
}