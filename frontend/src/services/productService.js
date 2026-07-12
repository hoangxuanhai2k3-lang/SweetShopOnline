import api from "./api";

const normalizeText = (value) => {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
};

const normalizeUploadResponse = (data) => {
  if (typeof data === "string") {
    if (data.startsWith("/uploads/")) {
      return data;
    }

    return `/uploads/${data}`;
  }

  const value =
    data?.imageUrl ||
    data?.url ||
    data?.path ||
    data?.fileName ||
    data?.filename ||
    "";

  if (!value) {
    return "";
  }

  if (value.startsWith("/uploads/")) {
    return value;
  }

  if (value.startsWith("http")) {
    return value;
  }

  return `/uploads/${value}`;
};

const productService = {
  getActiveProducts: async () => {
    const response = await api.get("/products/active");
    return response.data;
  },

  getAllActiveProducts: async () => {
    const response = await api.get("/products/active");
    return response.data;
  },

  getProducts: async () => {
    const response = await api.get("/products");
    return response.data;
  },

  getAllProducts: async () => {
    const response = await api.get("/products");
    return response.data;
  },

  getBestSellingProducts: async () => {
    const response = await api.get("/products/best-selling");
    return response.data;
  },
  getLatestProducts: async () => {
    const response = await api.get("/products/latest");
    return response.data;
  },

  getProductsByPrice: async (minPrice, maxPrice) => {
    const params = {};

    if (minPrice !== "" && minPrice !== null && minPrice !== undefined) {
      params.minPrice = Number(minPrice);
    }

    if (maxPrice !== "" && maxPrice !== null && maxPrice !== undefined) {
      params.maxPrice = Number(maxPrice);
    }

    const response = await api.get("/products/filter-price", {
      params,
    });

    return response.data;
  },

  getProductById: async (productId) => {
    const response = await api.get(`/products/${productId}`);

    return response.data;
  },

  getProductDetail: async (productId) => {
    const response = await api.get(`/products/${productId}`);

    return response.data;
  },

  searchProducts: async (keyword) => {
    const products = await productService.getActiveProducts();

    const searchValue = normalizeText(keyword);

    if (!searchValue) {
      return products;
    }

    return products.filter((product) => {
      const productName = normalizeText(product.name);
      const productDescription = normalizeText(product.description);
      const categoryName = normalizeText(
        product.category?.name || product.categoryName,
      );

      return (
        productName.includes(searchValue) ||
        productDescription.includes(searchValue) ||
        categoryName.includes(searchValue)
      );
    });
  },

  getProductsByCategory: async (categoryValue) => {
    const products = await productService.getActiveProducts();

    if (
      !categoryValue ||
      categoryValue === "all" ||
      categoryValue === "Tất cả"
    ) {
      return products;
    }

    const selectedId = Number(categoryValue);
    const selectedName = normalizeText(categoryValue);

    return products.filter((product) => {
      const productCategoryId = Number(
        product.category?.id || product.categoryId,
      );

      const productCategoryName = normalizeText(
        product.category?.name || product.categoryName,
      );

      if (!Number.isNaN(selectedId)) {
        return productCategoryId === selectedId;
      }

      return productCategoryName === selectedName;
    });
  },

  createProduct: async (productData) => {
    const response = await api.post("/products", productData);

    return response.data;
  },

  updateProduct: async (productId, productData) => {
    const response = await api.put(`/products/${productId}`, productData);

    return response.data;
  },

  deleteProduct: async (productId) => {
    const response = await api.delete(`/products/${productId}`);

    return response.data;
  },

  uploadProductImage: async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post("/uploads", formData);

    return normalizeUploadResponse(response.data);
  },
};

export default productService;
