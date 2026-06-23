package com.sweetshop.repository;

import com.sweetshop.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByStatusTrue();

    List<Product> findByCategoryIdAndStatusTrue(Long categoryId);

    List<Product> findByNameContainingIgnoreCaseAndStatusTrue(String keyword);
}