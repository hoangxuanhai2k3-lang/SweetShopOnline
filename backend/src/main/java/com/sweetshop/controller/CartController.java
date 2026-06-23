package com.sweetshop.controller;

import com.sweetshop.dto.AddCartItemRequest;
import com.sweetshop.dto.CartResponse;
import com.sweetshop.dto.UpdateCartItemRequest;
import com.sweetshop.service.CartService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "http://localhost:5173")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public ResponseEntity<CartResponse> getCart(
            Authentication authentication) {

        return ResponseEntity.ok(
                cartService.getCart(
                        authentication.getName()));
    }

    @PostMapping("/items")
    public ResponseEntity<CartResponse> addItem(
            Authentication authentication,
            @Valid @RequestBody AddCartItemRequest request) {

        return ResponseEntity.ok(
                cartService.addItem(
                        authentication.getName(),
                        request));
    }

    @PutMapping("/items/{cartItemId}")
    public ResponseEntity<CartResponse> updateItem(
            Authentication authentication,
            @PathVariable Long cartItemId,
            @Valid @RequestBody UpdateCartItemRequest request) {

        return ResponseEntity.ok(
                cartService.updateItem(
                        authentication.getName(),
                        cartItemId,
                        request));
    }

    @DeleteMapping("/items/{cartItemId}")
    public ResponseEntity<CartResponse> removeItem(
            Authentication authentication,
            @PathVariable Long cartItemId) {

        return ResponseEntity.ok(
                cartService.removeItem(
                        authentication.getName(),
                        cartItemId));
    }

    @DeleteMapping
    public ResponseEntity<CartResponse> clearCart(
            Authentication authentication) {

        return ResponseEntity.ok(
                cartService.clearCart(
                        authentication.getName()));
    }
}