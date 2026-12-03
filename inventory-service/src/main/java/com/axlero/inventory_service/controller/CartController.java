package com.axlero.inventory_service.controller;


import com.axlero.inventory_service.dto.AddItemToCartRequest;
import com.axlero.inventory_service.dto.CartResponseDto;
import com.axlero.inventory_service.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    // Add item to cart (or update quantity if product already exists in cart)
    @PostMapping({"/{userId}", "/{userId}/items"})
    public ResponseEntity<CartResponseDto> addItemToCart(
            @PathVariable String userId,
            @Valid @RequestBody AddItemToCartRequest request) {
        CartResponseDto CartResponseDto = cartService.addItemToCart(userId, request);
        return new ResponseEntity<>(CartResponseDto, HttpStatus.OK);
    }

    // Get cart by userId (for frontend Cart.jsx)
    @GetMapping("/{userId}")
    public ResponseEntity<CartResponseDto> getCart(@PathVariable String userId) {
        CartResponseDto CartResponseDto = cartService.getCartByUser(userId);
        return new ResponseEntity<>(CartResponseDto, HttpStatus.OK);
    }

    // Get cart by cartId (called by order-service during checkout)
    @GetMapping("/id/{cartId}")
    public ResponseEntity<CartResponseDto> getCartById(@PathVariable String cartId) {
        CartResponseDto CartResponseDto = cartService.getCartById(cartId);
        return new ResponseEntity<>(CartResponseDto, HttpStatus.OK);
    }

    // Remove a single item from cart
    @DeleteMapping("/{userId}/items/{itemId}")
    public ResponseEntity<Map<String, Object>> removeItemFromCart(
            @PathVariable String userId,
            @PathVariable String itemId) {
        cartService.removeItemFromCart(userId, itemId);
        return ResponseEntity.ok(Map.of(
                "message", "Item is removed from cart!",
                "success", true
        ));
    }

    // Clear all items in cart (called manually or by order-service after placing order)
    @DeleteMapping({"/{userId}", "/{userId}/clear"})
    public ResponseEntity<Map<String, Object>> clearCart(@PathVariable String userId) {
        cartService.clearCart(userId);
        return ResponseEntity.ok(Map.of(
                "message", "Cart is cleared!",
                "success", true
        ));
    }
}
