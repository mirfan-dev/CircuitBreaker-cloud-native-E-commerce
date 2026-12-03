package com.axlero.inventory_service.service.extend;


import com.axlero.inventory_service.dto.CustomerResponseDto;
import com.axlero.inventory_service.exception.ServiceUnAvailableException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class CustomerClientService {

    private final WebClient.Builder webClientBuilder;

    @CircuitBreaker(
            name = "userService",
            fallbackMethod = "getCustomerFallback"
    )
    public CustomerResponseDto getById(String userId) {

        log.info("Fetching customer with ID: {}", userId);

        return webClientBuilder.build()
                .get()
                .uri("http://USER-SERVICE/api/users/{id}", userId)
                .retrieve()
                .bodyToMono(CustomerResponseDto.class)
                .block();
    }

    public CustomerResponseDto getCustomerFallback(
            String userId, Throwable throwable) {

        log.error(
                "User Service unavailable. Customer ID: {}. Reason: {}",
                userId,
                throwable.getMessage(),
                throwable
        );

        throw new ServiceUnAvailableException(
                "Cannot place order: User Service is currently unavailable."
        );
    }

    @CircuitBreaker(
            name = "userService",
            fallbackMethod = "getAllCustomersFallback"
    )
    public List<CustomerResponseDto> getAll() {

        log.info("Fetching all customers");

        return webClientBuilder.build()
                .get()
                .uri("http://USER-SERVICE/api/users")
                .retrieve()
                .bodyToFlux(CustomerResponseDto.class)
                .collectList()
                .block();
    }

    public List<CustomerResponseDto> getAllCustomersFallback(
            Throwable throwable) {

        log.error(
                "User Service unavailable while fetching customers. Reason: {}",
                throwable.getMessage(),
                throwable
        );

        throw new ServiceUnAvailableException(
                "Cannot fetch customers: User Service is currently unavailable."
        );
    }
}
