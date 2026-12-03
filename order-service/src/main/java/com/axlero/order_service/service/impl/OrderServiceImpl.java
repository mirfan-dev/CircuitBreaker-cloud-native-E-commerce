package com.axlero.order_service.service.impl;

import com.axlero.order_service.dto.*;
import com.axlero.order_service.entity.OrderItem;
import com.axlero.order_service.entity.Orders;
import com.axlero.order_service.enums.OrderStatus;
import com.axlero.order_service.mapper.OrderMapper;
import com.axlero.order_service.repository.OrderItemRepository;
import com.axlero.order_service.repository.OrderRepository;
import com.axlero.order_service.service.OrderService;
import com.axlero.order_service.service.extend.CartService;
import com.axlero.order_service.service.extend.CustomerService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private static final int DEFAULT_DELIVERY_DAYS = 7;

    private final OrderRepository orderRepository;
    private final OrderMapper orderMapper;
    private final OrderItemRepository orderItemRepository;
    private final CustomerService customerService;
    private final CartService cartService;

    @Override
    @Transactional
    public OrderResponseDTO placeOrder(OrderRequestDTO requestDTO) {
        if (requestDTO == null) {
            throw new IllegalArgumentException("Order request must not be null");
        }

        // Validate customer through User Service
        CustomerResponseDto customerResponseDto =
                customerService.getById(requestDTO.getCustomerId());

        // Fetch and validate cart
        CartResponseDto cartResponseDto =
                cartService.getById(requestDTO.getCartId());

        List<CartItemRequestDto> cartItems =
                cartResponseDto != null ? cartResponseDto.getItems() : null;

        if (cartItems == null || cartItems.isEmpty()) {
            throw new IllegalArgumentException("Invalid number of items in cart !!");
        }

        LocalDateTime now = LocalDateTime.now();

        Orders order = Orders.builder()
                .orderId(generateOrderId())
                .customerId(requestDTO.getCustomerId())
                .orderDate(now)
                .deliveredDate(now.plusDays(DEFAULT_DELIVERY_DAYS))
                .status(OrderStatus.PENDING)
                .build();

        List<OrderItem> orderItems = cartItems.stream()
                .map(cartItem -> {
                    if (cartItem.getQuantity() <= 0) {
                        throw new IllegalArgumentException(
                                "Invalid quantity for product: " + cartItem.getProductId());
                    }

                    // NOTE: Use cartItem.getTotalPrice() directly if it already represents
                    // quantity * unitPrice; only multiply by quantity if it is a unit price.
                    double itemTotal = cartItem.getTotalPrice();

                    return OrderItem.builder()
                            .quantity(cartItem.getQuantity())
                            .productId(cartItem.getProductId())
                            .totalPrice(itemTotal)
                            .order(order)
                            .build();
                })
                .toList();

        double orderAmount = orderItems.stream()
                .mapToDouble(OrderItem::getTotalPrice)
                .sum();

        order.setOrderItems(orderItems);
        order.setTotalAmount(orderAmount);

        Orders savedOrder = orderRepository.save(order);
        log.info("Placed order {} for customer {}", savedOrder.getOrderId(), savedOrder.getCustomerId());

        return buildOrderResponse(savedOrder, savedOrder.getOrderItems(), customerResponseDto);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponseDTO getOrderById(String orderId) {
        Orders order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with ID: " + orderId));

        List<OrderItem> items = orderItemRepository.findByOrder_OrderId(orderId);
        CustomerResponseDto customerResponseDto = customerService.getById(order.getCustomerId());

        return buildOrderResponse(order, items, customerResponseDto);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponseDTO> getOrdersByCustomerId(String customerId) {
        CustomerResponseDto customerResponseDto = customerService.getById(customerId);
        List<Orders> orders = orderRepository.findByCustomerId(customerId);

        return orders.stream()
                .map(order -> buildOrderResponse(
                        order,
                        orderItemRepository.findByOrder_OrderId(order.getOrderId()),
                        customerResponseDto))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<OrderResponseDTO> getOrders(
            int pageNumber,
            int pageSize,
            String sortBy,
            String sortDir) {

        if (pageNumber < 0 || pageSize <= 0) {
            throw new IllegalArgumentException("pageNumber must be >= 0 and pageSize must be > 0");
        }

        Sort sort = "desc".equalsIgnoreCase(sortDir)
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(pageNumber, pageSize, sort);
        Page<Orders> ordersPage = orderRepository.findAll(pageable);

        // Cache customer lookups within the current page to avoid duplicate remote calls
        Map<String, CustomerResponseDto> customerCache = new HashMap<>();

        return ordersPage.map(order -> {
            List<OrderItem> items = orderItemRepository.findByOrder_OrderId(order.getOrderId());
            CustomerResponseDto customer = customerCache.computeIfAbsent(
                    order.getCustomerId(),
                    customerService::getById);
            return buildOrderResponse(order, items, customer);
        });
    }

    @Override // Remove @Override if updateOrderStatus is not declared on OrderService
    @Transactional
    public void updateOrderStatus(String orderId, OrderStatus orderStatus) {
        if (orderStatus == null) {
            throw new IllegalArgumentException("Order status must not be null");
        }

        Orders order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with ID: " + orderId));

        order.setStatus(orderStatus);
        orderRepository.save(order);
        log.info("Updated order {} status to {}", orderId, orderStatus);
    }

    private OrderResponseDTO buildOrderResponse(
            Orders order,
            List<OrderItem> items,
            CustomerResponseDto customer) {
        OrderResponseDTO response = orderMapper.toResponse(order);

        List<OrderItemRequestDTO> itemDtos = items == null
                ? List.of()
                : items.stream()
                .map(item -> OrderItemRequestDTO.builder()
                        .productId(item.getProductId())
                        .quantity(item.getQuantity())
                        .totalPrice(item.getTotalPrice())
                        .build())
                .toList();

        response.setItems(itemDtos);
        response.setCustomerResponseDto(customer);
        return response;
    }

    private String generateOrderId() {
        return "ord-" + UUID.randomUUID().toString().substring(0, 8);
    }
}