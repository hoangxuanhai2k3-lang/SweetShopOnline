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
import java.util.ArrayList;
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
        private final EmailService emailService;

        public OrderService(
                        OrderRepository orderRepository,
                        OrderDetailRepository orderDetailRepository,
                        CartRepository cartRepository,
                        CartItemRepository cartItemRepository,
                        UserRepository userRepository,
                        ProductRepository productRepository,
                        PaymentRepository paymentRepository,
                        EmailService emailService) {

                this.orderRepository = orderRepository;
                this.orderDetailRepository = orderDetailRepository;
                this.cartRepository = cartRepository;
                this.cartItemRepository = cartItemRepository;
                this.userRepository = userRepository;
                this.productRepository = productRepository;
                this.paymentRepository = paymentRepository;
                this.emailService = emailService;
        }

        /*
         * Tạo đơn hàng từ giỏ hàng của người đang đăng nhập.
         */
        @Transactional
        public OrderResponse createOrder(
                        String email,
                        CreateOrderRequest request) {

                User user = userRepository
                                .findByEmail(email)
                                .orElseThrow(
                                                () -> new RuntimeException(
                                                                "Không tìm thấy tài khoản"));

                Cart cart = cartRepository
                                .findByUserEmail(email)
                                .orElseThrow(
                                                () -> new RuntimeException(
                                                                "Không tìm thấy giỏ hàng"));

                List<CartItem> cartItems = cartItemRepository.findByCartId(
                                cart.getId());

                if (cartItems.isEmpty()) {
                        throw new RuntimeException("Giỏ hàng đang trống");
                }

                List<Long> selectedCartItemIds = request.getSelectedCartItemIds();

                if (selectedCartItemIds == null || selectedCartItemIds.isEmpty()) {
                        throw new RuntimeException("Vui lòng chọn sản phẩm muốn đặt hàng");
                }

                cartItems = cartItems
                                .stream()
                                .filter(cartItem -> selectedCartItemIds.contains(cartItem.getId()))
                                .toList();

                if (cartItems.isEmpty()) {
                        throw new RuntimeException("Không tìm thấy sản phẩm đã chọn trong giỏ hàng");
                }
                /*
                 * Lấy phương thức thanh toán.
                 * Nếu frontend cũ chưa gửi thì mặc định COD.
                 */
                String paymentMethod = request.getPaymentMethod() == null
                                || request.getPaymentMethod()
                                                .isBlank()
                                                                ? "COD"
                                                                : request.getPaymentMethod()
                                                                                .trim()
                                                                                .toUpperCase();

                if (!paymentMethod.equals("COD")
                                && !paymentMethod.equals("VNPAY")) {

                        throw new RuntimeException(
                                        "Phương thức thanh toán không hợp lệ");
                }

                BigDecimal totalAmount = BigDecimal.ZERO;

                /*
                 * Kiểm tra sản phẩm và tính tổng tiền.
                 */
                for (CartItem cartItem : cartItems) {

                        Product product = cartItem.getProduct();

                        if (!Boolean.TRUE.equals(
                                        product.getStatus())) {

                                throw new RuntimeException(
                                                "Sản phẩm "
                                                                + product.getName()
                                                                + " hiện không còn hoạt động");
                        }

                        int stockQuantity = product.getStockQuantity() == null
                                        ? 0
                                        : product.getStockQuantity();

                        if (cartItem.getQuantity() > stockQuantity) {

                                throw new RuntimeException(
                                                "Sản phẩm "
                                                                + product.getName()
                                                                + " không đủ số lượng trong kho");
                        }

                        BigDecimal subtotal = product.getPrice()
                                        .multiply(
                                                        BigDecimal.valueOf(
                                                                        cartItem.getQuantity()));

                        totalAmount = totalAmount.add(subtotal);
                }

                /*
                 * Tạo đơn hàng.
                 */
                Order order = new Order();

                order.setUser(user);
                order.setCustomerName(
                                request.getCustomerName()
                                                .trim());
                order.setPhone(
                                request.getPhone()
                                                .trim());
                order.setAddress(
                                request.getAddress()
                                                .trim());
                order.setTotalAmount(totalAmount);
                order.setStatus("PENDING");

                Order savedOrder = orderRepository.save(order);

                /*
                 * Tạo bản ghi thanh toán.
                 */
                Payment payment = new Payment();

                payment.setOrder(savedOrder);
                payment.setMethod(paymentMethod);
                payment.setAmount(totalAmount);
                payment.setStatus("UNPAID");
                payment.setPaidAt(null);

                paymentRepository.save(payment);

                /*
                 * Tạo chi tiết đơn hàng và trừ kho.
                 */
                List<OrderDetail> orderDetails = new ArrayList<>();

                for (CartItem cartItem : cartItems) {

                        Product product = cartItem.getProduct();

                        OrderDetail detail = new OrderDetail();

                        detail.setOrder(savedOrder);
                        detail.setProduct(product);
                        detail.setQuantity(
                                        cartItem.getQuantity());
                        detail.setPrice(
                                        product.getPrice());

                        OrderDetail savedDetail = orderDetailRepository.save(detail);
                        orderDetails.add(savedDetail);

                        int currentStock = product.getStockQuantity() == null
                                        ? 0
                                        : product.getStockQuantity();

                        int newStock = currentStock - cartItem.getQuantity();

                        if (newStock <= 0) {
                                product.setStockQuantity(0);
                                product.setStatus(false);
                        } else {
                                product.setStockQuantity(newStock);
                        }

                        productRepository.save(product);
                }

                /*
                 * Gửi email xác nhận đơn hàng cho khách.
                 * Nếu gửi email lỗi thì đơn hàng vẫn tạo thành công.
                 */
                try {
                        emailService.sendOrderConfirmationEmail(
                                        user.getEmail(),
                                        savedOrder,
                                        orderDetails);
                } catch (Exception emailException) {
                        System.out.println("Không thể gửi email xác nhận đơn hàng: "
                                        + emailException.getMessage());
                }

                /*
                 * Xóa giỏ hàng sau khi tạo đơn thành công.
                 */
                cartItemRepository.deleteAll(cartItems);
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
                                .orElseThrow(
                                                () -> new RuntimeException(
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
                                .orElseThrow(
                                                () -> new RuntimeException(
                                                                "Không tìm thấy đơn hàng"));

                if (!order.getUser()
                                .getEmail()
                                .equalsIgnoreCase(email)) {

                        throw new RuntimeException(
                                        "Bạn không có quyền hủy đơn hàng này");
                }

                String currentStatus = order.getStatus()
                                .trim()
                                .toUpperCase();

                if (!currentStatus.equals("PENDING")) {
                        throw new RuntimeException(
                                        "Chỉ có thể hủy đơn hàng đang chờ xác nhận");
                }

                Payment payment = paymentRepository
                                .findByOrderId(
                                                order.getId())
                                .orElse(null);

                /*
                 * Không cho khách tự hủy đơn VNPAY đã thanh toán.
                 * Trường hợp này cần quy trình hoàn tiền riêng.
                 */
                if (payment != null
                                && "VNPAY".equalsIgnoreCase(
                                                payment.getMethod())
                                && "PAID".equalsIgnoreCase(
                                                payment.getStatus())) {

                        throw new RuntimeException(
                                        "Đơn hàng VNPAY đã thanh toán không thể tự hủy");
                }

                restoreProductStock(order);

                updatePaymentStatus(
                                order,
                                "CANCELLED");

                order.setStatus("CANCELLED");

                Order savedOrder = orderRepository.save(order);

                try {
                        List<OrderDetail> orderDetails = orderDetailRepository
                                        .findByOrderId(savedOrder.getId());

                        emailService.sendOrderCancelledEmail(
                                        savedOrder.getUser().getEmail(),
                                        savedOrder,
                                        orderDetails,
                                        "Khách hàng đã hủy đơn hàng",
                                        LocalDateTime.now());
                } catch (Exception emailException) {
                        System.out.println("Không thể gửi email hủy đơn hàng: "
                                        + emailException.getMessage());
                }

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
                                .orElseThrow(
                                                () -> new RuntimeException(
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
                                .orElseThrow(
                                                () -> new RuntimeException(
                                                                "Không tìm thấy đơn hàng"));

                String currentStatus = order.getStatus()
                                .trim()
                                .toUpperCase();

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

                /*
                 * Nếu Admin hủy đơn VNPAY đã thanh toán,
                 * chưa tự động hoàn kho vì cần xử lý hoàn tiền.
                 */
                Payment payment = paymentRepository
                                .findByOrderId(
                                                order.getId())
                                .orElse(null);

                if (newStatus.equals("CANCELLED")
                                && payment != null
                                && "VNPAY".equalsIgnoreCase(
                                                payment.getMethod())
                                && "PAID".equalsIgnoreCase(
                                                payment.getStatus())) {

                        throw new RuntimeException(
                                        "Đơn VNPAY đã thanh toán cần xử lý hoàn tiền trước khi hủy");
                }

                if (newStatus.equals("CANCELLED")) {
                        restoreProductStock(order);
                }

                updatePaymentStatus(
                                order,
                                newStatus);

                order.setStatus(newStatus);

                Order savedOrder = orderRepository.save(order);

                if (newStatus.equals("CANCELLED")) {
                        try {
                                List<OrderDetail> orderDetails = orderDetailRepository
                                                .findByOrderId(savedOrder.getId());

                                emailService.sendOrderCancelledEmail(
                                                savedOrder.getUser().getEmail(),
                                                savedOrder,
                                                orderDetails,
                                                "Quản trị viên đã hủy đơn hàng",
                                                LocalDateTime.now());
                        } catch (Exception emailException) {
                                System.out.println("Không thể gửi email hủy đơn hàng: "
                                                + emailException.getMessage());
                        }
                }

                return getOrderResponse(savedOrder);
        }

        /*
         * Kiểm tra trạng thái hợp lệ.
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
                                        || newStatus.equals(
                                                        "CANCELLED");
                }

                if (currentStatus.equals("CONFIRMED")) {
                        validTransition = newStatus.equals("SHIPPING")
                                        || newStatus.equals(
                                                        "CANCELLED");
                }

                if (currentStatus.equals("SHIPPING")) {
                        validTransition = newStatus.equals("COMPLETED");
                }

                if (currentStatus.equals("COMPLETED")
                                || currentStatus.equals(
                                                "CANCELLED")) {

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
        /*
         * Hoàn lại tồn kho khi đơn bị hủy.
         */
        private void restoreProductStock(Order order) {

                List<OrderDetail> orderDetails = orderDetailRepository
                                .findByOrderId(order.getId());

                for (OrderDetail detail : orderDetails) {

                        Product product = detail.getProduct();

                        int currentStock = product.getStockQuantity() == null
                                        ? 0
                                        : product.getStockQuantity();

                        int newStock = currentStock + detail.getQuantity();

                        product.setStockQuantity(newStock);

                        /*
                         * Nếu hoàn kho lại thì sản phẩm có hàng trở lại,
                         * cho phép hoạt động lại.
                         */
                        if (newStock > 0) {
                                product.setStatus(true);
                        }

                        productRepository.save(product);
                }
        }

        /*
         * Cập nhật Payment theo trạng thái Order.
         */
        private void updatePaymentStatus(
                        Order order,
                        String newOrderStatus) {

                Payment payment = paymentRepository
                                .findByOrderId(
                                                order.getId())
                                .orElse(null);

                if (payment == null) {
                        return;
                }

                /*
                 * COD chỉ được xem là đã thanh toán
                 * khi giao hàng hoàn thành.
                 *
                 * VNPAY đã được cập nhật PAID từ callback,
                 * nên không ghi đè paidAt ở đây.
                 */
                if (newOrderStatus.equals("COMPLETED")) {

                        if ("COD".equalsIgnoreCase(
                                        payment.getMethod())
                                        && !"PAID".equalsIgnoreCase(
                                                        payment.getStatus())) {

                                payment.setStatus("PAID");
                                payment.setPaidAt(
                                                LocalDateTime.now());
                        }
                }

                /*
                 * Chỉ hủy thanh toán khi chưa PAID.
                 */
                if (newOrderStatus.equals("CANCELLED")) {

                        if (!"PAID".equalsIgnoreCase(
                                        payment.getStatus())) {

                                payment.setStatus("CANCELLED");
                                payment.setPaidAt(null);
                        }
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