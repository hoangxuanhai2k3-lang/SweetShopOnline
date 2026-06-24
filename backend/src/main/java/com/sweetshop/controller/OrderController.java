
package com.sweetshop.controller;

import com.sweetshop.dto.CreateOrderRequest;
import com.sweetshop.dto.OrderResponse;
import com.sweetshop.service.OrderService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "http://localhost:5173")
public class OrderController {

        private final OrderService orderService;

        public OrderController(
                        OrderService orderService) {

                this.orderService = orderService;
        }

        /*
         * Khách hàng tạo đơn hàng từ giỏ hàng.
         */
        @PostMapping
        public ResponseEntity<OrderResponse> createOrder(
                        Authentication authentication,
                        @Valid @RequestBody CreateOrderRequest request) {

                OrderResponse response = orderService.createOrder(
                                authentication.getName(),
                                request);

                return ResponseEntity
                                .status(HttpStatus.CREATED)
                                .body(response);
        }

        /*
         * Khách hàng xem danh sách đơn hàng của mình.
         */
        @GetMapping("/my-orders")
        public ResponseEntity<List<OrderResponse>> getMyOrders(
                        Authentication authentication) {

                List<OrderResponse> orders = orderService.getMyOrders(
                                authentication.getName());

                return ResponseEntity.ok(orders);
        }

        /*
         * Khách hàng xem chi tiết một đơn hàng của mình.
         */
        @GetMapping("/my-orders/{orderId}")
        public ResponseEntity<OrderResponse> getMyOrderById(
                        Authentication authentication,
                        @PathVariable Long orderId) {

                OrderResponse response = orderService.getMyOrderById(
                                authentication.getName(),
                                orderId);

                return ResponseEntity.ok(response);
        }

        /*
         * Khách hàng tự hủy đơn đang chờ xác nhận.
         */
        @PutMapping("/my-orders/{orderId}/cancel")
        public ResponseEntity<OrderResponse> cancelMyOrder(
                        Authentication authentication,
                        @PathVariable Long orderId) {

                OrderResponse response = orderService.cancelMyOrder(
                                authentication.getName(),
                                orderId);

                return ResponseEntity.ok(response);
        }
}
