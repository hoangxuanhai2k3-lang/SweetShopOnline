package com.sweetshop.service;

import com.sweetshop.dto.AdminDashboardResponse;
import com.sweetshop.entity.Order;
import com.sweetshop.repository.OrderRepository;
import com.sweetshop.repository.ProductRepository;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class AdminDashboardService {

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;

    public AdminDashboardService(
            ProductRepository productRepository,
            OrderRepository orderRepository) {

        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
    }

    public AdminDashboardResponse getDashboardStatistics() {

        long totalProducts = productRepository.count();

        List<Order> orders = orderRepository.findAll();

        long totalOrders = orders.size();

        long pendingOrders = countOrdersByStatus(
                orders,
                "PENDING");

        long confirmedOrders = countOrdersByStatus(
                orders,
                "CONFIRMED");

        long shippingOrders = countOrdersByStatus(
                orders,
                "SHIPPING");

        long completedOrders = countOrdersByStatus(
                orders,
                "COMPLETED");

        long cancelledOrders = countOrdersByStatus(
                orders,
                "CANCELLED");

        BigDecimal completedRevenue = calculateCompletedRevenue(orders);

        return new AdminDashboardResponse(
                totalProducts,
                totalOrders,
                pendingOrders,
                confirmedOrders,
                shippingOrders,
                completedOrders,
                cancelledOrders,
                completedRevenue);
    }

    private long countOrdersByStatus(
            List<Order> orders,
            String status) {

        return orders.stream()
                .filter(order -> order.getStatus() != null
                        && order.getStatus()
                                .equalsIgnoreCase(status))
                .count();
    }

    private BigDecimal calculateCompletedRevenue(
            List<Order> orders) {

        return orders.stream()
                .filter(order -> order.getStatus() != null
                        && order.getStatus()
                                .equalsIgnoreCase(
                                        "COMPLETED"))
                .map(Order::getTotalAmount)
                .filter(amount -> amount != null)
                .reduce(
                        BigDecimal.ZERO,
                        BigDecimal::add);
    }
}