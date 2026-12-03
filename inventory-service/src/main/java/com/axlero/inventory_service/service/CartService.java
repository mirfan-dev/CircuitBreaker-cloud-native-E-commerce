package com.axlero.inventory_service.service;


import com.axlero.inventory_service.dto.AddItemToCartRequest;
import com.axlero.inventory_service.dto.CartResponseDto;

public interface CartService {
    CartResponseDto addItemToCart(String userId, AddItemToCartRequest request);
    void removeItemFromCart(String userId, String cartItemId);
    void clearCart(String userId);
    CartResponseDto getCartByUser(String userId);
    CartResponseDto getCartById(String cartId);
}
