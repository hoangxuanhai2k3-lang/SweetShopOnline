import api from "./api";

const paymentService = {
  createVnpayPayment: async (orderId) => {
    const response = await api.post(
      `/payments/vnpay/create/${orderId}`,
    );

    return response.data;
  },
};

export default paymentService;