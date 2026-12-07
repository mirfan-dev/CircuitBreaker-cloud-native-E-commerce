
package com.axlero.order_service.service.extend;

import com.axlero.order_service.dto.CartResponseDto;
import com.axlero.order_service.exception.ServiceUnAvailableException;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.core.publisher.Mono;

@Slf4j
@Service
@RequiredArgsConstructor
public class CartService {

    private final WebClient.Builder webClientBuilder;

    @CircuitBreaker(
            name = "cartService",
            fallbackMethod = "getCartFallback"
    )
    public CartResponseDto getById(String cartId) {

        log.info("Fetching cart with ID: {}", cartId);

        return webClientBuilder.build()
                .get()
                .uri("http://INVENTORY-SERVICE/api/cart/id/{id}", cartId)
                .retrieve()
                .bodyToMono(CartResponseDto.class)
                .block();
    }

    public CartResponseDto getCartFallback(String cartId, Throwable throwable) {

        if (throwable instanceof WebClientResponseException.BadRequest
                || throwable instanceof WebClientResponseException.NotFound) {

            throw new IllegalArgumentException("Cart not found: " + cartId);
        }

        log.error("Cart Service unavailable. Cart ID: {}. Reason: {}",
                cartId, throwable.getMessage(), throwable);

        throw new ServiceUnAvailableException(
                "Cannot place order: Cart Service is currently unavailable."
        );
    }

    public void clearCart(String customerId) {

        log.info("Clearing cart for customer: {}", customerId);

        webClientBuilder.build()
                .delete()
                .uri("http://INVENTORY-SERVICE/api/cart/{userId}/clear", customerId)
                .retrieve()
                .bodyToMono(Void.class)
                .block();
    }
}
