import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import postService from "../../services/postService";

export default function PostList() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 6;

  const [error, setError] = useState("");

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

  const truncateText = (text, maxLength = 120) => {
    if (!text) {
      return "Bài viết SweetShop chia sẻ thông tin hữu ích dành cho khách hàng.";
    }

    const cleanText = String(text).trim();

    if (cleanText.length <= maxLength) {
      return cleanText;
    }

    return cleanText.substring(0, maxLength) + "...";
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Đang cập nhật";
    }

    return new Date(dateValue).toLocaleDateString("vi-VN");
  };

  useEffect(() => {
    const loadPosts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await postService.getPublicPosts();

        setPosts(data || []);
        setCurrentPage(1);
      } catch (err) {
        console.error("Lỗi tải bài viết:", err);
        setError("Không thể tải danh sách bài viết.");
      } finally {
        setLoading(false);
      }
    };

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

  return (
    <main className="client-post-page">
      <section className="container">
        <div className="client-post-heading">
          <span>Tin tức SweetShop</span>
          <h1>Bài viết</h1>
          <p>
            Cập nhật những bài viết mới nhất về bánh ngọt, mẹo chọn bánh và
            thông tin hữu ích dành cho khách hàng.
          </p>
        </div>

        {loading ? (
          <p className="client-post-message">Đang tải bài viết...</p>
        ) : error ? (
          <p className="client-post-message error">{error}</p>
        ) : posts.length === 0 ? (
          <p className="client-post-message">Chưa có bài viết nào.</p>
        ) : (
          <>
            <div className="client-post-grid">
              {paginatedPosts.map((post) => (
                <article className="client-post-card" key={post.id}>
                  <Link to={`/posts/${post.id}`} className="client-post-image">
                    {post.thumbnail ? (
                      <img src={getImageUrl(post.thumbnail)} alt={post.title} />
                    ) : (
                      <span>📰</span>
                    )}
                  </Link>

                  <div className="client-post-body">
                    <p className="client-post-date">
                      {formatDate(post.createdAt)}
                    </p>

                    <h2>
                      <Link to={`/posts/${post.id}`}>{post.title}</Link>
                    </h2>

                    <p>{truncateText(post.summary, 120)}</p>

                    <Link to={`/posts/${post.id}`} className="client-post-more">
                      Xem chi tiết →
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="client-post-pagination">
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
          </>
        )}
      </section>
    </main>
  );
}