import api from "./api";

const dashboardService = {
  getStatistics: async () => {
    const response = await api.get(
      "/admin/dashboard",
    );

    return response.data;
  },
};

export default dashboardService;

