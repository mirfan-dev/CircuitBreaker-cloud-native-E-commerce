package com.axlero.inventory_service.service.extend;

import com.axlero.inventory_service.dto.ProductResponseDto;
import com.axlero.inventory_service.exception.ServiceUnAvailableException;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProductClientService {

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


}
