import api from "./api";

const productService = {
  // Dành cho khách hàng: chỉ lấy sản phẩm đang hoạt động
  getAllActiveProducts: async () => {
    const response = await api.get("/products/active");
    return response.data;
  },

  // Dành cho quản trị: lấy tất cả sản phẩm
  getAllProducts: async () => {
    const response = await api.get("/products");
    return response.data;
  },

  getProductById: async (id) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  getProductsByCategory: async (categoryId) => {
    const response = await api.get(`/products/category/${categoryId}`);

    return response.data;
  },

  searchProducts: async (keyword) => {
    const response = await api.get("/products/search", {
      params: { keyword },
    });

    return response.data;
  },

  createProduct: async (product) => {
    const response = await api.post("/products", product);
    return response.data;
  },

  updateProduct: async (id, product) => {
    const response = await api.put(`/products/${id}`, product);

    return response.data;
  },

  hideProduct: async (id) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },
};

export default productService;
