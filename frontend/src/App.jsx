import { Navigate, Route, Routes } from "react-router-dom";

// ================= LAYOUT =================

import ClientLayout from "./layouts/ClientLayout";
import AdminLayout from "./layouts/AdminLayout";

// ================= ROUTE BẢO VỆ =================

import ProtectedRoute from "./routes/ProtectedRoute";
import AdminRoute from "./routes/AdminRoute";

// ================= TRANG KHÁCH HÀNG =================

import Home from "./pages/client/Home";
import ProductList from "./pages/client/ProductList";
import ProductDetail from "./pages/client/ProductDetail";

import Cart from "./pages/client/Cart";
import Checkout from "./pages/client/Checkout";

import OrderSuccess from "./pages/client/OrderSuccess";
import MyOrders from "./pages/client/MyOrders";
import OrderDetail from "./pages/client/OrderDetail";
import PaymentResult from "./pages/client/PaymentResult";

import Contact from "./pages/client/Contact";
import Profile from "./pages/client/Profile";
import StoreSystem from "./pages/client/StoreSystem";
import Notifications from "./pages/client/Notifications";

// ================= ĐĂNG NHẬP, ĐĂNG KÝ =================

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import AdminLogin from "./pages/auth/AdminLogin";
import ForgotPassword from "./pages/auth/ForgotPassword";

// ================= TRANG QUẢN TRỊ =================

import Dashboard from "./pages/admin/Dashboard";

import ProductManagement from "./pages/admin/ProductManagement";
import ProductCreate from "./pages/admin/ProductCreate";
import ProductEdit from "./pages/admin/ProductEdit";

import CategoryManagement from "./pages/admin/CategoryManagement";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminContacts from "./pages/admin/AdminContacts";

// ================= TRANG 404 =================

import NotFound from "./pages/NotFound";

import { useAuth } from "./context/AuthContext";

import PostManagement from "./pages/admin/PostManagement";
import PostCreate from "./pages/admin/PostCreate";
import PostEdit from "./pages/admin/PostEdit";

import PostList from "./pages/client/PostList";
import PostDetail from "./pages/client/PostDetail";

import ChatWidget from "./components/ChatWidget";
import "./styles/chatbot.css";

export default function App() {
  const { user, isAdmin, loadingAuth } = useAuth();

  const adminUser =
    Boolean(isAdmin) ||
    String(user?.role || "")
      .trim()
      .toUpperCase() === "ADMIN";

  if (loadingAuth) {
    return null;
  }


  return (
      <>
    <Routes>
      {/* =================================================
          KHU VỰC KHÁCH HÀNG
          Có Header và Footer riêng
          ================================================= */}

      <Route element={<ClientLayout />}>
        {/* ================= TRANG CÔNG KHAI ================= */}

        <Route
          path="/"
          element={
            adminUser ? <Navigate to="/admin/products" replace /> : <Home />
          }
        />

        <Route path="/products" element={<ProductList />} />

        <Route path="/products/:id" element={<ProductDetail />} />

        <Route path="/posts" element={<PostList />} />

        <Route path="/posts/:id" element={<PostDetail />} />

        <Route path="/contact" element={<Contact />} />

        <Route path="/stores" element={<StoreSystem />} />

        {/* ================= ĐĂNG NHẬP, ĐĂNG KÝ ================= */}

        <Route path="/login" element={<Login />} />

        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route path="/register" element={<Register />} />

        {/* ================= KẾT QUẢ THANH TOÁN VNPAY ================= */}

        <Route path="/payment/result" element={<PaymentResult />} />

        {/* ================= PHẢI ĐĂNG NHẬP ================= */}

        <Route path="/notifications" element={<Notifications />} />

        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <Cart />
            </ProtectedRoute>
          }
        />

        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />

        <Route
          path="/order-success/:orderId"
          element={
            <ProtectedRoute>
              <OrderSuccess />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-orders"
          element={
            <ProtectedRoute>
              <MyOrders />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-orders/:orderId"
          element={
            <ProtectedRoute>
              <OrderDetail />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* ================= 404 TRANG KHÁCH ================= */}

        <Route path="*" element={<NotFound />} />
      </Route>

      {/* =================================================
          KHU VỰC ADMIN RIÊNG
          Không dùng Header và Footer của khách
          ================================================= */}

      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        {/* /admin */}

        <Route index element={<Dashboard />} />

        {/* /admin/products */}

        <Route path="products" element={<ProductManagement />} />

        {/* /admin/products/create */}

        <Route path="products/create" element={<ProductCreate />} />

        {/* /admin/products/edit/:id */}

        <Route path="products/edit/:id" element={<ProductEdit />} />

        {/* /admin/categories */}

        <Route path="categories" element={<CategoryManagement />} />

        {/* /admin/orders */}

        <Route path="orders" element={<AdminOrders />} />

        {/* /admin/users */}

        <Route path="users" element={<AdminUsers />} />

        {/* /admin/contacts */}

        <Route path="contacts" element={<AdminContacts />} />

        <Route path="posts" element={<PostManagement />} />

        <Route path="posts/create" element={<PostCreate />} />

        <Route path="posts/edit/:id" element={<PostEdit />} />

        {/* 404 riêng trong khu vực admin */}

        <Route
          path="*"
          element={
            <div className="admin-not-found">
              <h2>Không tìm thấy trang quản trị</h2>

              <p>Đường dẫn quản trị bạn đang truy cập không tồn tại.</p>
            </div>
          }
        />
      </Route>
    </Routes>
        <ChatWidget />
  </>
  );
}
