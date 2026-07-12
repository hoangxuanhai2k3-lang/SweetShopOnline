package com.sweetshop.controller;

import com.sweetshop.dto.BestSellingProductResponse;
import com.sweetshop.entity.Product;
import com.sweetshop.service.ProductService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "http://localhost:5173")
public class ProductController {

  private final ProductService productService;

  public ProductController(ProductService productService) {
    this.productService = productService;
  }

  // Lấy tất cả sản phẩm
  @GetMapping
  public List<Product> getAll() {
    return productService.getAllProducts();
  }

  // Lấy sản phẩm đang hiển thị
  @GetMapping("/active")
  public List<Product> getActiveProducts() {
    return productService.getActiveProducts();
  }

  // Lấy 3 sản phẩm bán chạy nhất
  @GetMapping("/best-selling")
  public List<BestSellingProductResponse> getBestSellingProducts() {
    return productService.getBestSellingProducts();
  }

  // Lấy 3 sản phẩm mới nhất
  @GetMapping("/latest")
  public List<Product> getLatestProducts() {
    return productService.getLatestProducts();
  }

  // Lọc sản phẩm theo khoảng giá
  @GetMapping("/filter-price")
  public List<Product> filterByPrice(
      @RequestParam(required = false) BigDecimal minPrice,
      @RequestParam(required = false) BigDecimal maxPrice) {

    return productService.filterProductsByPrice(minPrice, maxPrice);
  }

  // Lấy sản phẩm theo id
  @GetMapping("/{id}")
  public Product getById(@PathVariable Long id) {
    return productService.getProductById(id);
  }

  // Lọc sản phẩm theo danh mục
  @GetMapping("/category/{categoryId}")
  public List<Product> getByCategory(@PathVariable Long categoryId) {
    return productService.getProductsByCategory(categoryId);
  }

  // Tìm kiếm sản phẩm
  @GetMapping("/search")
  public List<Product> search(@RequestParam String keyword) {
    return productService.searchProducts(keyword);
  }

  // Thêm sản phẩm
  @PostMapping
  public Product create(@RequestBody Product product) {
    return productService.createProduct(product);
  }

  // Cập nhật sản phẩm
  @PutMapping("/{id}")
  public Product update(
      @PathVariable Long id,
      @RequestBody Product product) {

    return productService.updateProduct(id, product);
  }

  // Ẩn sản phẩm
  @DeleteMapping("/{id}")
  public ResponseEntity<String> delete(@PathVariable Long id) {
    productService.deleteProduct(id);
    return ResponseEntity.ok("Ẩn sản phẩm thành công");
  }
}