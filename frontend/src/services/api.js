import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    const publicUrls = [
      "/auth/login",
      "/auth/register",
      "/auth/forgot-password",
      "/auth/reset-password",
    ];

    const isPublicUrl = publicUrls.some((url) =>
      config.url?.includes(url),
    );

    if (!isPublicUrl && token) {
      config.headers.Authorization = token.startsWith("Bearer ")
        ? token
        : `Bearer ${token}`;
    }

    console.log("REQUEST:", {
      url: config.url,
      method: config.method,
      hasToken: Boolean(token),
      authorization: config.headers.Authorization ? "Có token" : "Không có token",
    });

    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API ERROR:", {
      url: error.config?.url,
      status: error.response?.status,
      message: error.response?.data?.message,
    });

    return Promise.reject(error);
  },
);

export default api;