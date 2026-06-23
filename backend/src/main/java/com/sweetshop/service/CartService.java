package com.sweetshop.service;

import com.sweetshop.dto.AddCartItemRequest;
import com.sweetshop.dto.CartItemResponse;
import com.sweetshop.dto.CartResponse;
import com.sweetshop.dto.UpdateCartItemRequest;
import com.sweetshop.entity.Cart;
import com.sweetshop.entity.CartItem;
import com.sweetshop.entity.Product;
import com.sweetshop.entity.User;
import com.sweetshop.repository.CartItemRepository;
import com.sweetshop.repository.CartRepository;
import com.sweetshop.repository.ProductRepository;
import com.sweetshop.repository.UserRepository;

import jakarta.transaction.Transactional;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartService(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {

        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    public CartResponse getCart(String email) {
        Cart cart = getOrCreateCart(email);

        List<CartItem> cartItems = cartItemRepository.findByCartId(cart.getId());

        return convertToResponse(cart, cartItems);
    }

    @Transactional
    public CartResponse addItem(
            String email,
            AddCartItemRequest request) {

        Cart cart = getOrCreateCart(email);

        Product product = productRepository
                .findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException(
                        "Không tìm thấy sản phẩm"));

        if (!Boolean.TRUE.equals(product.getStatus())) {
            throw new RuntimeException(
                    "Sản phẩm hiện không còn hoạt động");
        }

        int requestedQuantity = request.getQuantity();

        if (requestedQuantity > product.getStockQuantity()) {
            throw new RuntimeException(
                    "Số lượng sản phẩm trong kho không đủ");
        }

        CartItem cartItem = cartItemRepository
                .findByCartIdAndProductId(
                        cart.getId(),
                        product.getId())
                .orElse(null);

        if (cartItem == null) {
            cartItem = new CartItem();
            cartItem.setCart(cart);
            cartItem.setProduct(product);
            cartItem.setQuantity(requestedQuantity);
        } else {
            int newQuantity = cartItem.getQuantity() + requestedQuantity;

            if (newQuantity > product.getStockQuantity()) {
                throw new RuntimeException(
                        "Tổng số lượng vượt quá hàng tồn kho");
            }

            cartItem.setQuantity(newQuantity);
        }

        cartItemRepository.save(cartItem);

        return getCart(email);
    }

    @Transactional
    public CartResponse updateItem(
            String email,
            Long cartItemId,
            UpdateCartItemRequest request) {

        Cart cart = getOrCreateCart(email);

        CartItem cartItem = cartItemRepository
                .findById(cartItemId)
                .orElseThrow(() -> new RuntimeException(
                        "Không tìm thấy sản phẩm trong giỏ hàng"));

        if (!cartItem.getCart().getId().equals(cart.getId())) {
            throw new RuntimeException(
                    "Bạn không có quyền sửa sản phẩm này");
        }

        Product product = cartItem.getProduct();

        if (request.getQuantity() > product.getStockQuantity()) {
            throw new RuntimeException(
                    "Số lượng sản phẩm trong kho không đủ");
        }

        cartItem.setQuantity(request.getQuantity());
        cartItemRepository.save(cartItem);

        return getCart(email);
    }

    @Transactional
    public CartResponse removeItem(
            String email,
            Long cartItemId) {

        Cart cart = getOrCreateCart(email);

        CartItem cartItem = cartItemRepository
                .findById(cartItemId)
                .orElseThrow(() -> new RuntimeException(
                        "Không tìm thấy sản phẩm trong giỏ hàng"));

        if (!cartItem.getCart().getId().equals(cart.getId())) {
            throw new RuntimeException(
                    "Bạn không có quyền xóa sản phẩm này");
        }

        cartItemRepository.delete(cartItem);

        return getCart(email);
    }

    @Transactional
    public CartResponse clearCart(String email) {
        Cart cart = getOrCreateCart(email);

        cartItemRepository.deleteByCartId(cart.getId());

        return getCart(email);
    }

    private Cart getOrCreateCart(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException(
                        "Không tìm thấy tài khoản"));

        return cartRepository.findByUserEmail(email)
                .orElseGet(() -> {
                    Cart cart = new Cart();
                    cart.setUser(user);

                    return cartRepository.save(cart);
                });
    }

    private CartResponse convertToResponse(
            Cart cart,
            List<CartItem> cartItems) {

        List<CartItemResponse> itemResponses = cartItems.stream()
                .map(this::convertItem)
                .toList();

        int totalQuantity = itemResponses.stream()
                .mapToInt(CartItemResponse::getQuantity)
                .sum();

        BigDecimal totalAmount = itemResponses.stream()
                .map(CartItemResponse::getSubtotal)
                .reduce(
                        BigDecimal.ZERO,
                        BigDecimal::add);

        return new CartResponse(
                cart.getId(),
                itemResponses,
                totalQuantity,
                totalAmount);
    }

    private CartItemResponse convertItem(
            CartItem cartItem) {

        Product product = cartItem.getProduct();

        BigDecimal subtotal = product.getPrice()
                .multiply(
                        BigDecimal.valueOf(
                                cartItem.getQuantity()));

        return new CartItemResponse(
                cartItem.getId(),
                product.getId(),
                product.getName(),
                product.getImageUrl(),
                product.getPrice(),
                cartItem.getQuantity(),
                subtotal,
                product.getStockQuantity());
    }
}