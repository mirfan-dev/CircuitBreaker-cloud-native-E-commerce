
package com.axlero.order_service.service.extend;

import com.axlero.order_service.dto.ProductResponseDto;
import com.axlero.order_service.exception.ServiceUnAvailableException;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProductService {

    private final WebClient.Builder webClientBuilder;

    @CircuitBreaker(
            name = "productService",
            fallbackMethod = "getProductFallback"
    )
    public ProductResponseDto getById(String productId) {

        log.info("Fetching product with ID: {}", productId);

        return webClientBuilder.build()
                .get()
                .uri("http://PRODUCT-SERVICE/api/products/{id}", productId)
                .retrieve()
                .bodyToMono(ProductResponseDto.class)
                .block();
    }

    public ProductResponseDto getProductFallback(
            String productId, Throwable throwable) {

        log.error(
                "Product Service unavailable. Product ID: {}. Reason: {}",
                productId,
                throwable.getMessage(),
                throwable
        );

        throw new ServiceUnAvailableException(
                "Cannot place order: Product Service is currently unavailable."
        );
    }

    @CircuitBreaker(
            name = "productService",
            fallbackMethod = "reduceStockFallback"
    )
    public ProductResponseDto reduceStock(
            String productId, Integer quantity) {

        log.info(
                "Reducing product stock. Product ID: {}, Quantity: {}",
                productId,
                quantity
        );

        return webClientBuilder.build()
                .put()
                .uri(
                        "http://PRODUCT-SERVICE/api/products/{id}/reduce-stock?quantity={quantity}",
                        productId,
                        quantity
                )
                .retrieve()
                .bodyToMono(ProductResponseDto.class)
                .block();
    }

    public ProductResponseDto reduceStockFallback(
            String productId,
            Integer quantity,
            Throwable throwable) {

        log.error(
                "Product Service unavailable while reducing stock. Product ID: {}, Quantity: {}. Reason: {}",
                productId,
                quantity,
                throwable.getMessage(),
                throwable
        );

        throw new ServiceUnAvailableException(
                "Cannot place order: Product stock is currently unavailable."
        );
    }
}
