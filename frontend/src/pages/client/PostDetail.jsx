import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import postService from "../../services/postService";

export default function PostDetail() {
  const { id } = useParams();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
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

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Đang cập nhật";
    }

    return new Date(dateValue).toLocaleString("vi-VN");
  };

  useEffect(() => {
    const loadPost = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await postService.getPostById(id);

        setPost(data);
      } catch (err) {
        console.error("Lỗi tải chi tiết bài viết:", err);
        setError("Không thể tải chi tiết bài viết.");
      } finally {
        setLoading(false);
      }
    };

    loadPost();
  }, [id]);

  if (loading) {
    return (
      <main className="client-post-page">
        <section className="container">
          <p className="client-post-message">Đang tải bài viết...</p>
        </section>
      </main>
    );
  }

  if (error || !post) {
    return (
      <main className="client-post-page">
        <section className="container">
          <p className="client-post-message error">
            {error || "Không tìm thấy bài viết."}
          </p>

          <Link to="/posts" className="client-post-back">
            ← Quay lại danh sách bài viết
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="client-post-page">
      <section className="container">
        <article className="client-post-detail">
          <Link to="/posts" className="client-post-back">
            ← Quay lại bài viết
          </Link>

          <p className="client-post-detail-date">
            Ngày đăng: {formatDate(post.createdAt)}
          </p>

          <h1>{post.title}</h1>

          {post.summary && (
            <p className="client-post-detail-summary">{post.summary}</p>
          )}

          {post.thumbnail && (
            <div className="client-post-detail-image">
              <img src={getImageUrl(post.thumbnail)} alt={post.title} />
            </div>
          )}

          <div
            className="client-post-content"
            dangerouslySetInnerHTML={{
              __html: post.content || "",
            }}
          />
        </article>
      </section>
    </main>
  );
}