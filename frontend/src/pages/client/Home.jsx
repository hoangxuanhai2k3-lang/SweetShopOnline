import { Link } from "react-router-dom";
export default function Home() {
  return (
    <>
      <section className="banner">
        <div>
          <h1>Đồ ngọt tươi ngon mỗi ngày</h1>
          <p>Bánh kem, cupcake, bánh quy và nhiều loại bánh hấp dẫn.</p>
          <Link to="/products">
            <button className="btn">Xem sản phẩm</button>
          </Link>
        </div>
      </section>
      <div className="container">
        <h2>Danh mục nổi bật</h2>
        <div className="grid">
          <div className="card">
            <div className="card-img">🎂</div>
            <h3>Bánh kem</h3>
          </div>
          <div className="card">
            <div className="card-img">🧁</div>
            <h3>Cupcake</h3>
          </div>
          <div className="card">
            <div className="card-img">🍪</div>
            <h3>Bánh quy</h3>
          </div>
          <div className="card">
            <div className="card-img">🍩</div>
            <h3>Donut</h3>
          </div>
        </div>
      </div>
    </>
  );
}
