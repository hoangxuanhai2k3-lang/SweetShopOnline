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
      config.headers.Authorization = `Bearer ${token}`;
    }

    console.log("API REQUEST:", {
      url: config.url,
      method: config.method,
      hasToken: !!token,
      hasAuthorization: !!config.headers.Authorization,
    });

    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || "";
    const status = error.response?.status;

    console.error("API ERROR:", {
      url: requestUrl,
      status,
      message: error.response?.data?.message,
    });

    return Promise.reject(error);
  },
);

export default api;