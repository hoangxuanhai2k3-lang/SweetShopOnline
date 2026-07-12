import { Route, Routes } from "react-router-dom";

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

// ================= ĐĂNG NHẬP, ĐĂNG KÝ =================

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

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
import Footer from "./components/Footer";

export default function App() {
  return (
    <Routes>
      {/* =================================================
          KHU VỰC KHÁCH HÀNG
          Có Header và Footer riêng
          ================================================= */}

      <Route element={<ClientLayout />}>
        {/* ================= TRANG CÔNG KHAI ================= */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/products"
          element={<ProductList />}
        />

        <Route
          path="/products/:id"
          element={<ProductDetail />}
        />

        <Route
          path="/contact"
          element={<Contact />}
        />

        <Route
          path="/stores"
          element={<StoreSystem />}
        />

        {/* ================= ĐĂNG NHẬP, ĐĂNG KÝ ================= */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        {/* ================= KẾT QUẢ THANH TOÁN VNPAY ================= */}

        <Route
          path="/payment/result"
          element={<PaymentResult />}
        />

        {/* ================= PHẢI ĐĂNG NHẬP ================= */}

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

        <Route
          path="*"
          element={<NotFound />}
        />
      </Route>

      {/* =================================================
          KHU VỰC ADMIN RIÊNG
          Không dùng Header và Footer của khách
          ================================================= */}

      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        {/* /admin */}

        <Route
          index
          element={<Dashboard />}
        />

        {/* /admin/products */}

        <Route
          path="products"
          element={<ProductManagement />}
        />

        {/* /admin/products/create */}

        <Route
          path="products/create"
          element={<ProductCreate />}
        />

        {/* /admin/products/edit/:id */}

        <Route
          path="products/edit/:id"
          element={<ProductEdit />}
        />

        {/* /admin/categories */}

        <Route
          path="categories"
          element={<CategoryManagement />}
        />

        {/* /admin/orders */}

        <Route
          path="orders"
          element={<AdminOrders />}
        />

        {/* /admin/users */}

        <Route
          path="users"
          element={<AdminUsers />}
        />

        {/* /admin/contacts */}

        <Route
          path="contacts"
          element={<AdminContacts />}
        />

        {/* 404 riêng trong khu vực admin */}

        <Route
          path="*"
          element={
            <div className="admin-not-found">
              <h2>
                Không tìm thấy trang quản trị
              </h2>

              <p>
                Đường dẫn quản trị bạn đang truy
                cập không tồn tại.
              </p>
            </div>
          }
        />
      </Route>
    </Routes>
  );
}