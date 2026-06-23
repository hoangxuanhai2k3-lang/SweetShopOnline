package com.sweetshop.service;

import com.sweetshop.dto.CreateOrderRequest;
import com.sweetshop.dto.OrderItemResponse;
import com.sweetshop.dto.OrderResponse;
import com.sweetshop.entity.Cart;
import com.sweetshop.entity.CartItem;
import com.sweetshop.entity.Order;
import com.sweetshop.entity.OrderDetail;
import com.sweetshop.entity.Product;
import com.sweetshop.entity.User;
import com.sweetshop.repository.CartItemRepository;
import com.sweetshop.repository.CartRepository;
import com.sweetshop.repository.OrderDetailRepository;
import com.sweetshop.repository.OrderRepository;
import com.sweetshop.repository.ProductRepository;
import com.sweetshop.repository.UserRepository;

import com.sweetshop.dto.UpdateOrderStatusRequest;

import jakarta.transaction.Transactional;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderDetailRepository orderDetailRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public OrderService(
            OrderRepository orderRepository,
            OrderDetailRepository orderDetailRepository,
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            UserRepository userRepository,
            ProductRepository productRepository) {

        this.orderRepository = orderRepository;
        this.orderDetailRepository = orderDetailRepository;
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    @Transactional
    public OrderResponse createOrder(
            String email,
            CreateOrderRequest request) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(
                        "Không tìm thấy tài khoản"));

        Cart cart = cartRepository.findByUserEmail(email)
                .orElseThrow(() -> new RuntimeException(
                        "Không tìm thấy giỏ hàng"));

        List<CartItem> cartItems = cartItemRepository.findByCartId(
                cart.getId());

        if (cartItems.isEmpty()) {
            throw new RuntimeException(
                    "Giỏ hàng đang trống");
        }

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (CartItem cartItem : cartItems) {
            Product product = cartItem.getProduct();

            if (!Boolean.TRUE.equals(product.getStatus())) {
                throw new RuntimeException(
                        "Sản phẩm "
                                + product.getName()
                                + " hiện không còn hoạt động");
            }

            if (cartItem.getQuantity() > product.getStockQuantity()) {

                throw new RuntimeException(
                        "Sản phẩm "
                                + product.getName()
                                + " không đủ số lượng trong kho");
            }

            BigDecimal subtotal = product.getPrice().multiply(
                    BigDecimal.valueOf(
                            cartItem.getQuantity()));

            totalAmount = totalAmount.add(subtotal);
        }

        Order order = new Order();
        order.setUser(user);
        order.setCustomerName(
                request.getCustomerName().trim());
        order.setPhone(request.getPhone().trim());
        order.setAddress(request.getAddress().trim());
        order.setTotalAmount(totalAmount);
        order.setStatus("PENDING");

        Order savedOrder = orderRepository.save(order);

        for (CartItem cartItem : cartItems) {
            Product product = cartItem.getProduct();

            OrderDetail detail = new OrderDetail();
            detail.setOrder(savedOrder);
            detail.setProduct(product);
            detail.setQuantity(
                    cartItem.getQuantity());
            detail.setPrice(product.getPrice());

            orderDetailRepository.save(detail);

            product.setStockQuantity(
                    product.getStockQuantity()
                            - cartItem.getQuantity());

            productRepository.save(product);
        }

        cartItemRepository.deleteByCartId(
                cart.getId());

        return getOrderResponse(savedOrder);
    }

    public List<OrderResponse> getMyOrders(
            String email) {

        return orderRepository
                .findByUserEmailOrderByCreatedAtDesc(
                        email)
                .stream()
                .map(this::getOrderResponse)
                .toList();
    }

    public OrderResponse getMyOrderById(
            String email,
            Long orderId) {

        Order order = orderRepository
                .findById(orderId)
                .orElseThrow(() -> new RuntimeException(
                        "Không tìm thấy đơn hàng"));

        if (!order.getUser()
                .getEmail()
                .equalsIgnoreCase(email)) {

            throw new RuntimeException(
                    "Bạn không có quyền xem đơn hàng này");
        }

        return getOrderResponse(order);
    }

    public List<OrderResponse> getAllOrders() {

        return orderRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::getOrderResponse)
                .toList();
    }

    public OrderResponse getOrderByIdForAdmin(
            Long orderId) {

        Order order = orderRepository
                .findById(orderId)
                .orElseThrow(() -> new RuntimeException(
                        "Không tìm thấy đơn hàng"));

        return getOrderResponse(order);
    }

    @Transactional
    public OrderResponse updateOrderStatus(
            Long orderId,
            UpdateOrderStatusRequest request) {

        Order order = orderRepository
                .findById(orderId)
                .orElseThrow(() -> new RuntimeException(
                        "Không tìm thấy đơn hàng"));

        String currentStatus = order.getStatus().toUpperCase();

        String newStatus = request.getStatus()
                .trim()
                .toUpperCase();

        validateOrderStatus(newStatus);

        if (currentStatus.equals(newStatus)) {
            return getOrderResponse(order);
        }

        validateStatusTransition(
                currentStatus,
                newStatus);

        order.setStatus(newStatus);

        Order savedOrder = orderRepository.save(order);

        return getOrderResponse(savedOrder);
    }

    private void validateOrderStatus(
            String status) {

        boolean valid = status.equals("PENDING")
                || status.equals("CONFIRMED")
                || status.equals("SHIPPING")
                || status.equals("COMPLETED")
                || status.equals("CANCELLED");

        if (!valid) {
            throw new RuntimeException(
                    "Trạng thái đơn hàng không hợp lệ");
        }
    }

    private void validateStatusTransition(
            String currentStatus,
            String newStatus) {

        boolean validTransition = false;

        if (currentStatus.equals("PENDING")) {
            validTransition = newStatus.equals("CONFIRMED")
                    || newStatus.equals("CANCELLED");
        }

        if (currentStatus.equals("CONFIRMED")) {
            validTransition = newStatus.equals("SHIPPING")
                    || newStatus.equals("CANCELLED");
        }

        if (currentStatus.equals("SHIPPING")) {
            validTransition = newStatus.equals("COMPLETED");
        }

        if (currentStatus.equals("COMPLETED")
                || currentStatus.equals("CANCELLED")) {

            validTransition = false;
        }

        if (!validTransition) {
            throw new RuntimeException(
                    "Không thể chuyển trạng thái từ "
                            + currentStatus
                            + " sang "
                            + newStatus);
        }
    }

    private OrderResponse getOrderResponse(
            Order order) {

        List<OrderItemResponse> items = orderDetailRepository
                .findByOrderId(order.getId())
                .stream()
                .map(detail -> {

                    BigDecimal subtotal = detail.getPrice()
                            .multiply(
                                    BigDecimal.valueOf(
                                            detail.getQuantity()));

                    return new OrderItemResponse(
                            detail.getId(),
                            detail.getProduct()
                                    .getId(),
                            detail.getProduct()
                                    .getName(),
                            detail.getProduct()
                                    .getImageUrl(),
                            detail.getQuantity(),
                            detail.getPrice(),
                            subtotal);
                })
                .toList();

        return new OrderResponse(
                order.getId(),
                order.getCustomerName(),
                order.getPhone(),
                order.getAddress(),
                order.getTotalAmount(),
                order.getStatus(),
                order.getCreatedAt(),
                items);
    }
}