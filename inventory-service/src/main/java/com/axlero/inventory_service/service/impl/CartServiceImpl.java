package com.axlero.inventory_service.service.impl;

import com.axlero.inventory_service.dto.*;
import com.axlero.inventory_service.entity.Cart;
import com.axlero.inventory_service.entity.CartItem;
import com.axlero.inventory_service.exception.BusinessException;
import com.axlero.inventory_service.repository.CartRepository;
import com.axlero.inventory_service.service.CartService;
import com.axlero.inventory_service.service.extend.CustomerClientService;
import com.axlero.inventory_service.service.extend.ProductClientService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final ProductClientService productClientService;
    private final CustomerClientService userClientService;

    @Override
    @Transactional
    public CartResponseDto addItemToCart(String userId, AddItemToCartRequest request) {
        int quantity = request.getQuantity();
        String productId = request.getProductId();

        if (quantity <= 0) {
            throw new BusinessException("Requested quantity is not valid!");
        }

        // 1. Fetch product from PRODUCT-SERVICE
        ProductResponseDto product = productClientService.getById(productId);
        if (product == null) {
            throw new BusinessException("Product not found: " + productId);
        }

        int available = product.getStockQuantity() != null ? product.getStockQuantity() : 0;
        String productTitle = product.getTitle() != null ? product.getTitle() : "Product";

        if (!Boolean.TRUE.equals(product.getInStock()) || available < quantity) {
            throw new BusinessException(
                    productTitle + " is out of stock or insufficient quantity (Available: " + available + ")"
            );
        }

        // 2. Fetch user from USER-SERVICE
        CustomerResponseDto user = userClientService.getById(userId);

        // 3. Get or create Cart
        Cart cart = cartRepository.findByCustomerId(userId).orElseGet(() -> Cart.builder()
                .cartId("cart-" + UUID.randomUUID().toString().substring(0, 8))
                .customerId(userId)
                .createdAt(new Date())
                .items(new ArrayList<>())
                .build());

        double unitPrice = resolveEffectivePrice(product);
        double totalPrice = round2(quantity * unitPrice);

        // 4. Update existing item or create new CartItem
        Optional<CartItem> existingOpt = cart.getItems().stream()
                .filter(i -> i.getProductId().equals(productId))
                .findFirst();

        if (existingOpt.isPresent()) {
            CartItem item = existingOpt.get();
            item.setQuantity(quantity);
            item.setTotalPrice(totalPrice);
        } else {
            CartItem newItem = CartItem.builder()
                    .cartItemId("citem-" + UUID.randomUUID().toString().substring(0, 8))
                    .productId(productId)
                    .quantity(quantity)
                    .totalPrice(totalPrice)
                    .cart(cart)
                    .build();
            cart.getItems().add(newItem);
        }

        Cart savedCart = cartRepository.save(cart);
        return buildCartDto(savedCart, user, Map.of(productId, product));
    }

    @Override
    @Transactional
    public void removeItemFromCart(String userId, String cartItemId) {
        Cart cart = cartRepository.findByCustomerId(userId)
                .orElseThrow(() -> new BusinessException("Cart not found for user: " + userId));

        boolean removed = cart.getItems().removeIf(item -> item.getCartItemId().equals(cartItemId));
        if (!removed) {
            throw new BusinessException("Cart item not found: " + cartItemId);
        }
        cartRepository.save(cart);
    }

    @Override
    @Transactional
    public void clearCart(String userId) {
        cartRepository.findByCustomerId(userId).ifPresent(cart -> {
            cart.getItems().clear();
            cartRepository.save(cart);
        });
    }

    @Override
    @Transactional
    public CartResponseDto getCartByUser(String userId) {
        CustomerResponseDto user = userClientService.getById(userId);
        Cart cart = cartRepository.findByCustomerId(userId).orElseGet(() -> cartRepository.save(
                Cart.builder()
                        .cartId("cart-" + UUID.randomUUID().toString().substring(0, 8))
                        .customerId(userId)
                        .createdAt(new Date())
                        .items(new ArrayList<>())
                        .build()
        ));
        return buildCartDto(cart, user, Map.of());
    }

    @Override
    @Transactional(readOnly = true)
    public CartResponseDto getCartById(String cartId) {
        Cart cart = cartRepository.findById(cartId)
                .orElseThrow(() -> new BusinessException("Cart not found: " + cartId));
        CustomerResponseDto user = userClientService.getById(cart.getCustomerId());
        return buildCartDto(cart, user, Map.of());
    }

    private CartResponseDto buildCartDto(Cart cart, CustomerResponseDto user, Map<String, ProductResponseDto> preloadedProducts) {
        List<CartItemRequestDto> itemDtos = cart.getItems().stream().map(item -> {
            ProductResponseDto product = preloadedProducts.get(item.getProductId());
            if (product == null) {
                product = productClientService.getById(item.getProductId());
            }
            return CartItemRequestDto.builder()
                    .cartItemId(item.getCartItemId())
                    .productId(item.getProductId())
                    .quantity(item.getQuantity())
                    .totalPrice(item.getTotalPrice())
                    .product(product)
                    .build();
        }).toList();

        return CartResponseDto.builder()
                .cartId(cart.getCartId())
                .createdAt(cart.getCreatedAt())
                .customerId(cart.getCustomerId())
                .items(itemDtos)
                .build();
    }

    private double resolveEffectivePrice(ProductResponseDto product) {
        double basePrice = product.getPrice() != null ? product.getPrice() : 0.0;
        if (product.getDiscountPrice() != null
                && product.getDiscountPrice() > 0
                && product.getDiscountPrice() < basePrice) {
            return product.getDiscountPrice();
        }
        if (product.getDiscountPercentage() != null
                && product.getDiscountPercentage() > 0
                && product.getDiscountPercentage() <= 100) {
            return round2(basePrice - (basePrice * product.getDiscountPercentage() / 100.0));
        }
        return basePrice;
    }

    private double round2(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
