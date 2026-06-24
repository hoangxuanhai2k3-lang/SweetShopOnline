import api from "./api";

const orderService = {
  createOrder: async (orderData) => {
    const response = await api.post(
      "/orders",
      orderData,
    );

    return response.data;
  },

  getMyOrders: async () => {
    const response = await api.get(
      "/orders/my-orders",
    );

    return response.data;
  },

  getMyOrderById: async (orderId) => {
    const response = await api.get(
      `/orders/my-orders/${orderId}`,
    );

    return response.data;
  },

  cancelMyOrder: async (orderId) => {
    const response = await api.put(
      `/orders/my-orders/${orderId}/cancel`,
    );

    return response.data;
  },

  getAllOrders: async () => {
    const response = await api.get(
      "/admin/orders",
    );

    return response.data;
  },

  getOrderByIdForAdmin: async (orderId) => {
    const response = await api.get(
      `/admin/orders/${orderId}`,
    );

    return response.data;
  },

  updateOrderStatus: async (
    orderId,
    status,
  ) => {
    const response = await api.put(
      `/admin/orders/${orderId}/status`,
      {
        status,
      },
    );

    return response.data;
  },
};

export default orderService;