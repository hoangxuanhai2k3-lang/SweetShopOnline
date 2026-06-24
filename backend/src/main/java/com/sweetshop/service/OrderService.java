package com.sweetshop.service;

import com.sweetshop.dto.CreateOrderRequest;
import com.sweetshop.dto.OrderItemResponse;
import com.sweetshop.dto.OrderResponse;
import com.sweetshop.dto.UpdateOrderStatusRequest;
import com.sweetshop.entity.Cart;
import com.sweetshop.entity.CartItem;
import com.sweetshop.entity.Order;
import com.sweetshop.entity.OrderDetail;
import com.sweetshop.entity.Payment;
import com.sweetshop.entity.Product;
import com.sweetshop.entity.User;
import com.sweetshop.repository.CartItemRepository;
import com.sweetshop.repository.CartRepository;
import com.sweetshop.repository.OrderDetailRepository;
import com.sweetshop.repository.OrderRepository;
import com.sweetshop.repository.PaymentRepository;
import com.sweetshop.repository.ProductRepository;
import com.sweetshop.repository.UserRepository;

import jakarta.transaction.Transactional;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderService {

        private final OrderRepository orderRepository;
        private final OrderDetailRepository orderDetailRepository;
        private final CartRepository cartRepository;
        private final CartItemRepository cartItemRepository;
        private final UserRepository userRepository;
        private final ProductRepository productRepository;
        private final PaymentRepository paymentRepository;

        public OrderService(
                        OrderRepository orderRepository,
                        OrderDetailRepository orderDetailRepository,
                        CartRepository cartRepository,
                        CartItemRepository cartItemRepository,
                        UserRepository userRepository,
                        ProductRepository productRepository,
                        PaymentRepository paymentRepository) {

                this.orderRepository = orderRepository;
                this.orderDetailRepository = orderDetailRepository;
                this.cartRepository = cartRepository;
                this.cartItemRepository = cartItemRepository;
                this.userRepository = userRepository;
                this.productRepository = productRepository;
                this.paymentRepository = paymentRepository;
        }

        /*
         * Tạo đơn hàng từ giỏ hàng của người đang đăng nhập.
         */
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

                /*
                 * Kiểm tra sản phẩm và tính tổng tiền.
                 */
                for (CartItem cartItem : cartItems) {

                        Product product = cartItem.getProduct();

                        if (!Boolean.TRUE.equals(product.getStatus())) {
                                throw new RuntimeException(
                                                "Sản phẩm "
                                                                + product.getName()
                                                                + " hiện không còn hoạt động");
                        }

                        Integer stockQuantity = product.getStockQuantity() == null
                                        ? 0
                                        : product.getStockQuantity();

                        if (cartItem.getQuantity() > stockQuantity) {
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

                /*
                 * Tạo thông tin đơn hàng.
                 */
                Order order = new Order();

                order.setUser(user);
                order.setCustomerName(
                                request.getCustomerName().trim());
                order.setPhone(
                                request.getPhone().trim());
                order.setAddress(
                                request.getAddress().trim());
                order.setTotalAmount(totalAmount);
                order.setStatus("PENDING");

                Order savedOrder = orderRepository.save(order);

                /*
                 * Tạo thanh toán COD cho đơn hàng vừa tạo.
                 */
                Payment payment = new Payment();

                payment.setOrder(savedOrder);
                payment.setMethod("COD");
                payment.setAmount(totalAmount);
                payment.setStatus("UNPAID");
                payment.setPaidAt(null);

                paymentRepository.save(payment);

                /*
                 * Tạo chi tiết đơn hàng và trừ tồn kho.
                 */
                for (CartItem cartItem : cartItems) {

                        Product product = cartItem.getProduct();

                        OrderDetail detail = new OrderDetail();

                        detail.setOrder(savedOrder);
                        detail.setProduct(product);
                        detail.setQuantity(
                                        cartItem.getQuantity());
                        detail.setPrice(
                                        product.getPrice());

                        orderDetailRepository.save(detail);

                        product.setStockQuantity(
                                        product.getStockQuantity()
                                                        - cartItem.getQuantity());

                        productRepository.save(product);
                }

                /*
                 * Xóa sản phẩm trong giỏ sau khi đặt hàng thành công.
                 */
                cartItemRepository.deleteByCartId(
                                cart.getId());

                return getOrderResponse(savedOrder);
        }

        /*
         * Lấy lịch sử đơn hàng của khách hàng.
         */
        public List<OrderResponse> getMyOrders(
                        String email) {

                return orderRepository
                                .findByUserEmailOrderByCreatedAtDesc(
                                                email)
                                .stream()
                                .map(this::getOrderResponse)
                                .toList();
        }

        /*
         * Lấy chi tiết một đơn hàng của khách hàng.
         */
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

        /*
         * Khách hàng tự hủy đơn đang chờ xác nhận.
         */
        @Transactional
        public OrderResponse cancelMyOrder(
                        String email,
                        Long orderId) {

                Order order = orderRepository
                                .findById(orderId)
                                .orElseThrow(() -> new RuntimeException(
                                                "Không tìm thấy đơn hàng"));

                /*
                 * Kiểm tra đơn có thuộc tài khoản đang đăng nhập không.
                 */
                if (!order.getUser()
                                .getEmail()
                                .equalsIgnoreCase(email)) {

                        throw new RuntimeException(
                                        "Bạn không có quyền hủy đơn hàng này");
                }

                String currentStatus = order.getStatus()
                                .trim()
                                .toUpperCase();

                /*
                 * Khách chỉ được hủy khi đơn đang chờ xác nhận.
                 */
                if (!currentStatus.equals("PENDING")) {
                        throw new RuntimeException(
                                        "Chỉ có thể hủy đơn hàng đang chờ xác nhận");
                }

                /*
                 * Hoàn lại số lượng sản phẩm vào kho.
                 */
                restoreProductStock(order);

                /*
                 * Chuyển Payment sang CANCELLED.
                 */
                updatePaymentStatus(
                                order,
                                "CANCELLED");

                order.setStatus("CANCELLED");

                Order savedOrder = orderRepository.save(order);

                return getOrderResponse(savedOrder);
        }

        /*
         * Admin lấy toàn bộ đơn hàng.
         */
        public List<OrderResponse> getAllOrders() {

                return orderRepository
                                .findAllByOrderByCreatedAtDesc()
                                .stream()
                                .map(this::getOrderResponse)
                                .toList();
        }

        /*
         * Admin xem chi tiết một đơn hàng.
         */
        public OrderResponse getOrderByIdForAdmin(
                        Long orderId) {

                Order order = orderRepository
                                .findById(orderId)
                                .orElseThrow(() -> new RuntimeException(
                                                "Không tìm thấy đơn hàng"));

                return getOrderResponse(order);
        }

        /*
         * Admin cập nhật trạng thái đơn hàng.
         */
        @Transactional
        public OrderResponse updateOrderStatus(
                        Long orderId,
                        UpdateOrderStatusRequest request) {

                Order order = orderRepository
                                .findById(orderId)
                                .orElseThrow(() -> new RuntimeException(
                                                "Không tìm thấy đơn hàng"));

                String currentStatus = order.getStatus()
                                .trim()
                                .toUpperCase();

                String newStatus = request.getStatus()
                                .trim()
                                .toUpperCase();

                validateOrderStatus(newStatus);

                /*
                 * Nếu chọn lại trạng thái hiện tại
                 * thì không cập nhật lại.
                 */
                if (currentStatus.equals(newStatus)) {
                        return getOrderResponse(order);
                }

                validateStatusTransition(
                                currentStatus,
                                newStatus);

                /*
                 * Nếu đơn bị hủy thì hoàn lại tồn kho.
                 */
                if (newStatus.equals("CANCELLED")) {
                        restoreProductStock(order);
                }

                /*
                 * Cập nhật trạng thái thanh toán.
                 */
                updatePaymentStatus(
                                order,
                                newStatus);

                order.setStatus(newStatus);

                Order savedOrder = orderRepository.save(order);

                return getOrderResponse(savedOrder);
        }

        /*
         * Kiểm tra tên trạng thái đơn hàng.
         */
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

        /*
         * Kiểm tra luồng chuyển trạng thái.
         */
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

                /*
                 * Đơn đã hoàn thành hoặc đã hủy
                 * thì không được chuyển trạng thái nữa.
                 */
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

        /*
         * Hoàn lại tồn kho khi đơn bị hủy.
         */
        private void restoreProductStock(
                        Order order) {

                List<OrderDetail> orderDetails = orderDetailRepository.findByOrderId(
                                order.getId());

                for (OrderDetail detail : orderDetails) {

                        Product product = detail.getProduct();

                        Integer currentStock = product.getStockQuantity() == null
                                        ? 0
                                        : product.getStockQuantity();

                        product.setStockQuantity(
                                        currentStock
                                                        + detail.getQuantity());

                        productRepository.save(product);
                }
        }

        /*
         * Cập nhật trạng thái thanh toán
         * theo trạng thái đơn hàng.
         */
        private void updatePaymentStatus(
                        Order order,
                        String newOrderStatus) {

                Payment payment = paymentRepository.findByOrderId(
                                order.getId())
                                .orElse(null);

                /*
                 * Các đơn cũ có thể chưa có bản ghi Payment.
                 */
                if (payment == null) {
                        return;
                }

                /*
                 * Đơn hoàn thành:
                 * COD được xem là đã thanh toán.
                 */
                if (newOrderStatus.equals("COMPLETED")) {

                        payment.setStatus("PAID");
                        payment.setPaidAt(
                                        LocalDateTime.now());

                        /*
                         * Đơn bị hủy:
                         * thanh toán cũng chuyển sang hủy.
                         */
                } else if (newOrderStatus.equals("CANCELLED")) {

                        payment.setStatus("CANCELLED");
                        payment.setPaidAt(null);
                }

                paymentRepository.save(payment);
        }

        /*
         * Chuyển Order thành dữ liệu trả về Frontend.
         */
        private OrderResponse getOrderResponse(
                        Order order) {

                List<OrderItemResponse> items = orderDetailRepository
                                .findByOrderId(
                                                order.getId())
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
