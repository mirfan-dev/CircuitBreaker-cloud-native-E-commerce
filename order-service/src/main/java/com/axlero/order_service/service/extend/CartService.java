
package com.axlero.order_service.service.extend;

import com.axlero.order_service.dto.CartResponseDto;
import com.axlero.order_service.exception.ServiceUnAvailableException;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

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
                .uri("http://INVENTORY-SERVICE/api/inventory/{id}", cartId)
                .retrieve()
                .bodyToMono(CartResponseDto.class)
                .block();
    }

    public CartResponseDto getCartFallback(
            String cartId, Throwable throwable) {

        log.error(
                "Cart Service unavailable. Product ID: {}. Reason: {}", cartId,
                throwable.getMessage(),
                throwable
        );

        throw new ServiceUnAvailableException(
                "Cannot place order: Cart Service is currently unavailable."
        );
    }


}
