import { Route, Routes } from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";

// Trang khách hàng
import Home from "./pages/client/Home";
import ProductList from "./pages/client/ProductList";
import Cart from "./pages/client/Cart";
import Checkout from "./pages/client/Checkout";
import OrderSuccess from "./pages/client/OrderSuccess";
import MyOrders from "./pages/client/MyOrders";
import OrderDetail from "./pages/client/OrderDetail";

// Trang đăng nhập, đăng ký
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Trang quản trị
import Dashboard from "./pages/admin/Dashboard";
import ProductCreate from "./pages/admin/ProductCreate";
import ProductManagement from "./pages/admin/ProductManagement";
import ProductEdit from "./pages/admin/ProductEdit";
import CategoryManagement from "./pages/admin/CategoryManagement";
import AdminOrders from "./pages/admin/AdminOrders";

// Route bảo vệ Admin
import AdminRoute from "./routes/AdminRoute";

export default function App() {
  return (
    <>
      <Header />

      <Routes>
        {/* ================= TRANG KHÁCH HÀNG ================= */}

        <Route path="/" element={<Home />} />

        <Route
          path="/products"
          element={<ProductList />}
        />

        <Route
          path="/cart"
          element={<Cart />}
        />

        <Route
          path="/checkout"
          element={<Checkout />}
        />

        <Route
          path="/order-success/:orderId"
          element={<OrderSuccess />}
        />

        <Route
          path="/my-orders"
          element={<MyOrders />}
        />

        <Route
          path="/my-orders/:orderId"
          element={<OrderDetail />}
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

        {/* ================= TRANG QUẢN TRỊ ================= */}

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <Dashboard />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/products"
          element={
            <AdminRoute>
              <ProductManagement />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/products/create"
          element={
            <AdminRoute>
              <ProductCreate />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/products/edit/:id"
          element={
            <AdminRoute>
              <ProductEdit />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/categories"
          element={
            <AdminRoute>
              <CategoryManagement />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/orders"
          element={
            <AdminRoute>
              <AdminOrders />
            </AdminRoute>
          }
        />
      </Routes>

      <Footer />
    </>
  );
}