package com.sweetshop.service;

import com.sweetshop.dto.BestSellingProductResponse;
import com.sweetshop.entity.Category;
import com.sweetshop.entity.Product;
import com.sweetshop.repository.CategoryRepository;
import com.sweetshop.repository.OrderDetailRepository;
import com.sweetshop.repository.ProductRepository;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;

import java.math.BigDecimal;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final OrderDetailRepository orderDetailRepository;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            OrderDetailRepository orderDetailRepository) {

        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.orderDetailRepository = orderDetailRepository;
    }

    // Lấy tất cả sản phẩm
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    // Lấy sản phẩm theo id
    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy sản phẩm có id: " + id));
    }

    // Thêm sản phẩm
    public Product createProduct(Product product) {
        Category category = getCategoryFromRequest(product);

        product.setId(null);
        product.setCategory(category);

        return productRepository.save(product);
    }

    // Cập nhật sản phẩm
    public Product updateProduct(Long id, Product product) {
        Product oldProduct = getProductById(id);
        Category category = getCategoryFromRequest(product);

        oldProduct.setName(product.getName());
        oldProduct.setDescription(product.getDescription());
        oldProduct.setPrice(product.getPrice());
        oldProduct.setStockQuantity(product.getStockQuantity());
        oldProduct.setImageUrl(product.getImageUrl());
        oldProduct.setCategory(category);

        if (product.getFeatured() != null) {
            oldProduct.setFeatured(product.getFeatured());
        }

        if (product.getStatus() != null) {
            oldProduct.setStatus(product.getStatus());
        }

        return productRepository.save(oldProduct);
    }

    // Ẩn sản phẩm thay vì xóa khỏi database
    public void deleteProduct(Long id) {
        Product product = getProductById(id);
        product.setStatus(false);
        productRepository.save(product);
    }

    // Kiểm tra category gửi lên
    private Category getCategoryFromRequest(Product product) {
        if (product.getCategory() == null
                || product.getCategory().getId() == null) {

            throw new RuntimeException("Vui lòng chọn danh mục sản phẩm");
        }

        Long categoryId = product.getCategory().getId();

        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException(
                        "Không tìm thấy danh mục có id: " + categoryId));
    }

    // Lấy các sản phẩm đang hoạt động
    public List<Product> getActiveProducts() {
        return productRepository.findByStatusTrue();
    }

    // Lấy sản phẩm theo danh mục
    public List<Product> getProductsByCategory(Long categoryId) {
        return productRepository.findByCategoryIdAndStatusTrue(categoryId);
    }

    // Tìm kiếm sản phẩm theo tên
    public List<Product> searchProducts(String keyword) {
        return productRepository
                .findByNameContainingIgnoreCaseAndStatusTrue(keyword);
    }

    // Lấy 3 sản phẩm bán chạy nhất
    public List<BestSellingProductResponse> getBestSellingProducts() {
        return orderDetailRepository.findTopBestSellingProducts(
                PageRequest.of(0, 3));
    }

    // Lấy 3 sản phẩm mới nhất
    public List<Product> getLatestProducts() {
        return productRepository.findTop3ByStatusTrueOrderByIdDesc();
    }

    // Lọc sản phẩm đang hoạt động theo khoảng giá
    public List<Product> filterProductsByPrice(BigDecimal minPrice, BigDecimal maxPrice) {

        if (minPrice == null && maxPrice == null) {
            return getActiveProducts();
        }

        if (minPrice != null && maxPrice != null) {
            if (minPrice.compareTo(maxPrice) > 0) {
                throw new RuntimeException("Giá thấp nhất không được lớn hơn giá cao nhất");
            }

            return productRepository.findByStatusTrueAndPriceBetween(minPrice, maxPrice);
        }

        if (minPrice != null) {
            return productRepository.findByStatusTrueAndPriceGreaterThanEqual(minPrice);
        }

        return productRepository.findByStatusTrueAndPriceLessThanEqual(maxPrice);
    }
}