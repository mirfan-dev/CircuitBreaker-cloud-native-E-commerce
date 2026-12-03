package com.axlero.order_service.service.extend;

import com.axlero.order_service.dto.CartResponseDto;
import com.axlero.order_service.exception.ServiceUnAvailableException;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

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

        WebClient.RequestHeadersSpec<?> spec = webClientBuilder.build()
                .get()
                .uri("http://INVENTORY-SERVICE/api/cart/id/{id}", cartId);

        String authHeader = resolveAuthHeader();
        if (authHeader != null) {
            spec = spec.header(HttpHeaders.AUTHORIZATION, authHeader);
        }

        return spec.retrieve()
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
        throw new ServiceUnAvailableException("Cannot place order: Cart Service is currently unavailable.");
    }

    public void clearCart(String customerId) {
        try {
            WebClient.RequestHeadersSpec<?> spec = webClientBuilder.build()
                    .delete()
                    .uri("http://INVENTORY-SERVICE/api/cart/{userId}/clear", customerId);

            String authHeader = resolveAuthHeader();
            if (authHeader != null) {
                spec = spec.header(HttpHeaders.AUTHORIZATION, authHeader);
            }

            spec.retrieve()
                    .toBodilessEntity()
                    .block();
        } catch (Exception ex) {
            log.warn("Failed to clear cart for customer {}: {}", customerId, ex.getMessage());
        }
    }

    private String resolveAuthHeader() {
        if (RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attrs) {
            HttpServletRequest request = attrs.getRequest();
            return request.getHeader(HttpHeaders.AUTHORIZATION);
        }
        return null;
    }
}
