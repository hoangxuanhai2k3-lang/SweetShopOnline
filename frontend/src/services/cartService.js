import api from "./api";

const cartService = {
  getCart: async () => {
    const response = await api.get("/cart");
    return response.data;
  },

  addToCart: async (productId, quantity = 1) => {
    const response = await api.post("/cart/items", {
      productId,
      quantity,
    });

    return response.data;
  },

  updateQuantity: async (cartItemId, quantity) => {
    const response = await api.put(`/cart/items/${cartItemId}`, {
      quantity,
    });

    return response.data;
  },

  removeFromCart: async (cartItemId) => {
    const response = await api.delete(`/cart/items/${cartItemId}`);
    return response.data;
  },

  clearCart: async () => {
    const response = await api.delete("/cart");
    return response.data;
  },
};

export default cartService;