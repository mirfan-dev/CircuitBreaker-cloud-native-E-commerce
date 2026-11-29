
package com.axlero.order_service.service.impl;

import com.axlero.order_service.dto.CustomerResponseDto;
import com.axlero.order_service.dto.OrderRequest;
import com.axlero.order_service.dto.OrderResponse;
import com.axlero.order_service.dto.ProductResponseDto;
import com.axlero.order_service.entity.Order;
import com.axlero.order_service.enums.OrderStatus;
import com.axlero.order_service.event.OrderPlacedEvent;
import com.axlero.order_service.kafka.OrderEventProducer;
import com.axlero.order_service.mapper.OrderMapper;
import com.axlero.order_service.repository.OrderRepository;
import com.axlero.order_service.service.OrderService;
import com.axlero.order_service.service.extend.CustomerService;

import com.axlero.order_service.service.extend.ProductService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final OrderMapper orderMapper;
    private final OrderEventProducer orderEventProducer;
    private final CustomerService customerService;
    private final ProductService productService;

    @Override
    @Transactional
    public OrderResponse placedOrder(OrderRequest request) {


        // Validate customer through User Service
        CustomerResponseDto customerResponseDto =
                customerService.getById(request.getCustomerId());

        // 2. Fetch product details from Product Service
        ProductResponseDto productResponseDto =
                productService.getById(request.getSkuCode());

        if (productResponseDto == null || productResponseDto.getPrice() == null
                || productResponseDto.getPrice() <= 0) {
            throw new IllegalArgumentException("Invalid product price");
        }

        BigDecimal unitPrice = BigDecimal.valueOf(productResponseDto.getPrice());

        BigDecimal totalAmount = unitPrice.multiply(BigDecimal.valueOf(request.getQuantity()));

        // 4. Update product in product-service (reduce product quantity) (Resilience4j protected)
        ProductResponseDto updatedProduct =
                productService.reduceStock(request.getSkuCode(), request.getQuantity());
        if (updatedProduct != null && updatedProduct.getQuantity() != null) {
            productResponseDto = updatedProduct;
        }


        // Convert request to entity
        Order order = orderMapper.toEntity(request);

        // Set order details
        order.setId(UUID.randomUUID().toString());
        order.setOrderNumber("ORD-" + UUID.randomUUID());
        order.setOrderStatus(OrderStatus.PENDING);
        order.setTotalAmount(totalAmount);

        // Save order
        Order savedOrder = orderRepository.save(order);

        // Create Kafka event
        OrderPlacedEvent event = new OrderPlacedEvent();

        event.setEventId(UUID.randomUUID().toString());
        event.setOrderId(savedOrder.getId());
        event.setSkuCode(savedOrder.getSkuCode());
        event.setQuantity(savedOrder.getQuantity());
        event.setEventTime(LocalDateTime.now());
        orderEventProducer.sendOrderEvent(event);

        // Convert entity to response
        OrderResponse response = orderMapper.toResponse(savedOrder);

        // Attach customer details
        response.setCustomerResponseDto(customerResponseDto);


        return response;
    }
}
