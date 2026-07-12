import { Link } from "react-router-dom";
import {
  FaBirthdayCake,
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
} from "react-icons/fa";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="sweet-footer">
      <div className="container sweet-footer-container">
        <div className="sweet-footer-grid">
          {/* Cột 1 */}
          <div className="sweet-footer-col">
            <h3 className="sweet-footer-title brand-title">
              <FaBirthdayCake className="brand-icon" />
              SweetShop
            </h3>

            <p className="sweet-footer-desc">
              Cửa hàng bánh ngọt mang đến những chiếc bánh tươi
              ngon mỗi ngày, chỉn chu trong hương vị và tinh tế
              trong từng trải nghiệm ngọt ngào dành cho bạn.
            </p>

            <div className="sweet-footer-socials">
              <a href="#">
                <FaFacebookF />
              </a>
              <a href="#">
                <FaInstagram />
              </a>
              <a href="#">
                <FaTwitter />
              </a>
            </div>
          </div>

          {/* Cột 2 */}
          <div className="sweet-footer-col">
            <h4 className="sweet-footer-heading">Liên Kết</h4>

            <ul className="sweet-footer-links">
              <li>
                <Link to="/">Trang Chủ</Link>
              </li>
              <li>
                <Link to="/products">Sản Phẩm</Link>
              </li>
              <li>
                <Link to="/contact">Liên Hệ</Link>
              </li>
              <li>
                <Link to="/stores">Hệ Thống Cửa Hàng</Link>
              </li>
            </ul>
          </div>

          {/* Cột 3 */}
          <div className="sweet-footer-col">
            <h4 className="sweet-footer-heading">Danh Mục Bánh</h4>

            <ul className="sweet-footer-links">
              <li>
                <Link to="/products">Bánh Kem Sinh Nhật</Link>
              </li>
              <li>
                <Link to="/products">Bánh Mousse</Link>
              </li>
              <li>
                <Link to="/products">Bánh Quy</Link>
              </li>
              <li>
                <Link to="/products">Bánh Ngọt Mỗi Ngày</Link>
              </li>
            </ul>
          </div>

          {/* Cột 4 */}
          <div className="sweet-footer-col">
            <h4 className="sweet-footer-heading">Liên Hệ</h4>

            <ul className="sweet-footer-contact">
              <li>
                <FaMapMarkerAlt className="contact-icon" />
                <span>
                  25 Nguyễn Trãi, Phường Bến Thành, Quận 1,
                  TP.HCM
                </span>
              </li>
              <li>
                <FaPhoneAlt className="contact-icon" />
                <span>+84 28 3822 8899</span>
              </li>
              <li>
                <FaEnvelope className="contact-icon" />
                <span>hoangxuanhai2k3@gmail.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="sweet-footer-bottom">
          <p>
            © 2026 SweetShop Online. Tất cả quyền được bảo lưu.
          </p>
        </div>
      </div>
    </footer>
  );
}