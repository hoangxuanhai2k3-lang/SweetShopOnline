import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import chatbotService from "../services/chatbotService";

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Xin chào! Mình là trợ lý SweetShop. Bạn cần tìm bánh, xem giá, danh mục hay sản phẩm nổi bật?",
      products: [],
      suggestions: [
        "Có danh mục bánh nào?",
        "Sản phẩm nổi bật",
        "Sản phẩm mới nhất",
      ],
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const chatBodyRef = useRef(null);

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return "";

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
      .replace("https://localhost:8080/uploads/", "")
      .replace("/uploads/", "")
      .split("/")
      .pop()
      .split("\\")
      .pop();

    return `http://localhost:8080/uploads/${cleanImageUrl}`;
  };

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("vi-VN") + " đ";
  };

  const sendMessage = async (messageValue) => {
    const message = messageValue.trim();

    if (!message || loading) return;

    const userMessage = {
      sender: "user",
      text: message,
      products: [],
      suggestions: [],
    };

    setMessages((current) => [...current, userMessage]);
    setInputMessage("");
    setLoading(true);

    try {
      const data = await chatbotService.ask(message);

      const botMessage = {
        sender: "bot",
        text: data.answer || "SweetShop chưa có câu trả lời phù hợp.",
        products: Array.isArray(data.products) ? data.products : [],
        suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
      };

      setMessages((current) => [...current, botMessage]);
    } catch (error) {
      console.error("Lỗi chatbot:", error);

      setMessages((current) => [
        ...current,
        {
          sender: "bot",
          text:
            error.response?.data?.message ||
            "Chatbot đang gặp lỗi kết nối. Bạn thử lại sau nhé.",
          products: [],
          suggestions: ["Sản phẩm nổi bật", "Sản phẩm mới nhất"],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(inputMessage);
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          className="chatbot-floating-button"
          onClick={() => setIsOpen(true)}
        >
          <span>💬</span>
          <strong>Chat</strong>
        </button>
      )}

      {isOpen && (
        <section className="chatbot-widget">
          <div className="chatbot-header">
            <div>
              <h3>SweetShop Bot</h3>
              <p>Hỗ trợ tìm bánh và xem giá</p>
            </div>

            <button
              type="button"
              className="chatbot-close-button"
              onClick={() => setIsOpen(false)}
            >
              ×
            </button>
          </div>

          <div className="chatbot-body" ref={chatBodyRef}>
            {messages.map((message, index) => (
              <div
                key={index}
                className={
                  message.sender === "user"
                    ? "chatbot-message user-message"
                    : "chatbot-message bot-message"
                }
              >
                <div className="chatbot-bubble">
                  <p>{message.text}</p>

                  {message.products.length > 0 && (
                    <div className="chatbot-products">
                      {message.products.map((product) => (
                        <Link
                          to={`/products/${product.id}`}
                          className="chatbot-product-card"
                          key={product.id}
                          onClick={() => setIsOpen(false)}
                        >
                          <div className="chatbot-product-image">
                            {product.imageUrl ? (
                              <img
                                src={getImageUrl(product.imageUrl)}
                                alt={product.name}
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                }}
                              />
                            ) : (
                              <span>🍰</span>
                            )}
                          </div>

                          <div className="chatbot-product-info">
                            <strong>{product.name}</strong>
                            <span>{formatPrice(product.price)}</span>
                            <small>
                              {product.stockQuantity > 0
                                ? `Còn ${product.stockQuantity} sản phẩm`
                                : "Tạm hết hàng"}
                            </small>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}

                  {message.suggestions.length > 0 && (
                    <div className="chatbot-suggestions">
                      {message.suggestions.map((suggestion) => (
                        <button
                          type="button"
                          key={suggestion}
                          onClick={() => sendMessage(suggestion)}
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="chatbot-message bot-message">
                <div className="chatbot-bubble">
                  <p>SweetShop Bot đang trả lời...</p>
                </div>
              </div>
            )}
          </div>

          <form className="chatbot-input-area" onSubmit={handleSubmit}>
            <input
              type="text"
              value={inputMessage}
              placeholder="Nhập câu hỏi..."
              onChange={(event) => setInputMessage(event.target.value)}
            />

            <button type="submit" disabled={loading || !inputMessage.trim()}>
              Gửi
            </button>
          </form>
        </section>
      )}
    </>
  );
}