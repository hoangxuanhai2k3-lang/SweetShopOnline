package com.sweetshop.controller;

import com.sweetshop.dto.AddCartItemRequest;
import com.sweetshop.dto.CartResponse;
import com.sweetshop.dto.UpdateCartItemRequest;
import com.sweetshop.entity.User;
import com.sweetshop.repository.UserRepository;
import com.sweetshop.security.JwtService;
import com.sweetshop.service.CartService;

import jakarta.validation.Valid;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "http://localhost:5173")
public class CartController {

        private final CartService cartService;
        private final JwtService jwtService;
        private final UserRepository userRepository;

        public CartController(
                        CartService cartService,
                        JwtService jwtService,
                        UserRepository userRepository) {

                this.cartService = cartService;
                this.jwtService = jwtService;
                this.userRepository = userRepository;
        }

        @GetMapping
        public ResponseEntity<CartResponse> getCart(
                        @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorizationHeader) {

                String email = getEmailFromToken(authorizationHeader);

                return ResponseEntity.ok(
                                cartService.getCart(email));
        }

        @PostMapping("/items")
        public ResponseEntity<CartResponse> addItem(
                        @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorizationHeader,
                        @Valid @RequestBody AddCartItemRequest request) {
                System.out.println("===== ADD CART CONTROLLER HIT =====");
                String email = getEmailFromToken(authorizationHeader);

                return ResponseEntity.ok(
                                cartService.addItem(email, request));
        }

        @PutMapping("/items/{cartItemId}")
        public ResponseEntity<CartResponse> updateItem(
                        @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorizationHeader,
                        @PathVariable Long cartItemId,
                        @Valid @RequestBody UpdateCartItemRequest request) {

                String email = getEmailFromToken(authorizationHeader);

                return ResponseEntity.ok(
                                cartService.updateItem(
                                                email,
                                                cartItemId,
                                                request));
        }

        @DeleteMapping("/items/{cartItemId}")
        public ResponseEntity<CartResponse> removeItem(
                        @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorizationHeader,
                        @PathVariable Long cartItemId) {

                String email = getEmailFromToken(authorizationHeader);

                return ResponseEntity.ok(
                                cartService.removeItem(
                                                email,
                                                cartItemId));
        }

        @DeleteMapping
        public ResponseEntity<CartResponse> clearCart(
                        @RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorizationHeader) {

                String email = getEmailFromToken(authorizationHeader);

                return ResponseEntity.ok(
                                cartService.clearCart(email));
        }

        private String getEmailFromToken(String authorizationHeader) {
                if (authorizationHeader == null ||
                                !authorizationHeader.startsWith("Bearer ")) {

                        throw new ResponseStatusException(
                                        HttpStatus.UNAUTHORIZED,
                                        "Bạn chưa đăng nhập hoặc token không hợp lệ");
                }

                String token = authorizationHeader
                                .substring(7)
                                .trim();

                try {
                        String email = jwtService.extractEmail(token);

                        User user = userRepository
                                        .findByEmail(email)
                                        .orElseThrow(() -> new ResponseStatusException(
                                                        HttpStatus.UNAUTHORIZED,
                                                        "Không tìm thấy tài khoản"));

                        boolean tokenValid = jwtService.isTokenValid(
                                        token,
                                        user.getEmail());

                        boolean userEnabled = user.getEnabled() == null ||
                                        Boolean.TRUE.equals(user.getEnabled());

                        if (!tokenValid || !userEnabled) {
                                throw new ResponseStatusException(
                                                HttpStatus.UNAUTHORIZED,
                                                "Token không hợp lệ hoặc tài khoản đã bị khóa");
                        }

                        return user.getEmail();

                } catch (ResponseStatusException exception) {
                        throw exception;
                } catch (Exception exception) {
                        throw new ResponseStatusException(
                                        HttpStatus.UNAUTHORIZED,
                                        "Token không hợp lệ");
                }
        }
}