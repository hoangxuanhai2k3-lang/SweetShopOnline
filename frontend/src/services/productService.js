
import api from "./api";

const productService = {
  /*
   * Lấy toàn bộ sản phẩm đang được hiển thị
   * cho trang khách hàng.
   */
  getAllActiveProducts: async (params = {}) => {
    const response = await api.get(
      "/products",
      {
        params,
      },
    );

    return response.data;
  },

  /*
   * Giữ thêm hàm này để các trang khác vẫn dùng được.
   */
  getAllProducts: async (params = {}) => {
    const response = await api.get(
      "/products",
      {
        params,
      },
    );

    return response.data;
  },

  /*
   * Lấy chi tiết sản phẩm theo ID.
   */
  getProductById: async (productId) => {
    const response = await api.get(
      `/products/${productId}`,
    );

    return response.data;
  },

  /*
   * Admin thêm sản phẩm.
   */
  createProduct: async (productData) => {
    const response = await api.post(
      "/products",
      productData,
    );

    return response.data;
  },

  /*
   * Admin cập nhật sản phẩm.
   */
  updateProduct: async (
    productId,
    productData,
  ) => {
    const response = await api.put(
      `/products/${productId}`,
      productData,
    );

    return response.data;
  },

  /*
   * Admin xóa hoặc ẩn sản phẩm.
   */
  deleteProduct: async (productId) => {
    const response = await api.delete(
      `/products/${productId}`,
    );

    return response.data;
  },
  getProductsByCategory: async (categoryId) => {
  const response = await api.get("/products");

  const products = Array.isArray(response.data)
    ? response.data
    : response.data?.content || [];

  return products.filter((product) => {
    const productCategoryId =
      product.category?.id ??
      product.categoryId;

    return Number(productCategoryId) ===
      Number(categoryId);
  });
},
};

export default productService;

