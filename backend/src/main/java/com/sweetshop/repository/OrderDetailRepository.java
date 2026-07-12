package com.sweetshop.repository;

import com.sweetshop.dto.BestSellingProductResponse;
import com.sweetshop.entity.OrderDetail;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface OrderDetailRepository
        extends JpaRepository<OrderDetail, Long> {

    List<OrderDetail> findByOrderId(Long orderId);

    @Query("""
            SELECT new com.sweetshop.dto.BestSellingProductResponse(
                p.id,
                p.name,
                p.description,
                p.price,
                p.imageUrl,
                p.stockQuantity,
                c.name,
                SUM(od.quantity)
            )
            FROM OrderDetail od
            JOIN od.product p
            LEFT JOIN p.category c
            JOIN od.order o
            WHERE p.status = true
              AND o.status <> 'CANCELLED'
            GROUP BY p.id, p.name, p.description, p.price, p.imageUrl, p.stockQuantity, c.name
            ORDER BY SUM(od.quantity) DESC
            """)
    List<BestSellingProductResponse> findTopBestSellingProducts(Pageable pageable);
}