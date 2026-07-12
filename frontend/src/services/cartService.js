import api from "./api";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Bạn chưa đăng nhập hoặc token không tồn tại.");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
};

const cartService = {
  getCart: async () => {
    const response = await api.get("/cart", {
      headers: getAuthHeaders(),
    });

    return response.data;
  },

  addItem: async (productId, quantity = 1) => {
    const response = await api.post(
      "/cart/items",
      {
        productId: Number(productId),
        quantity: Number(quantity),
      },
      {
        headers: getAuthHeaders(),
      },
    );

    return response.data;
  },

  updateItem: async (cartItemId, quantity) => {
    const response = await api.put(
      `/cart/items/${cartItemId}`,
      {
        quantity: Number(quantity),
      },
      {
        headers: getAuthHeaders(),
      },
    );

    return response.data;
  },

  removeItem: async (cartItemId) => {
    const response = await api.delete(
      `/cart/items/${cartItemId}`,
      {
        headers: getAuthHeaders(),
      },
    );

    return response.data;
  },

  clearCart: async () => {
    const response = await api.delete("/cart", {
      headers: getAuthHeaders(),
    });

    return response.data;
  },
};

export default cartService;