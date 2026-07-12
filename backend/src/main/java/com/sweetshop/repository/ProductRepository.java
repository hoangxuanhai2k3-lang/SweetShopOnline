package com.sweetshop.repository;

import com.sweetshop.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

import java.math.BigDecimal;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByStatusTrue();

    List<Product> findByCategoryIdAndStatusTrue(Long categoryId);

    List<Product> findByNameContainingIgnoreCaseAndStatusTrue(String keyword);

    // Lấy 3 sản phẩm mới nhất đang hoạt động
    List<Product> findTop3ByStatusTrueOrderByIdDesc();

    List<Product> findByStatusTrueAndPriceBetween(BigDecimal minPrice, BigDecimal maxPrice);

    List<Product> findByStatusTrueAndPriceGreaterThanEqual(BigDecimal minPrice);

    List<Product> findByStatusTrueAndPriceLessThanEqual(BigDecimal maxPrice);
}