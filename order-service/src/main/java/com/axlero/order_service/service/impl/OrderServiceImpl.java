
package com.axlero.order_service.service.impl;

import com.axlero.order_service.dto.*;
import com.axlero.order_service.entity.OrderItem;
import com.axlero.order_service.entity.Orders;
import com.axlero.order_service.enums.OrderStatus;
import com.axlero.order_service.mapper.OrderMapper;
import com.axlero.order_service.repository.OrderItemRepository;
import com.axlero.order_service.repository.OrderRepository;
import com.axlero.order_service.service.OrderService;
import com.axlero.order_service.service.extend.CustomerService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import com.axlero.order_service.service.extend.ProductService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final OrderMapper orderMapper;
    private final OrderItemRepository orderItemRepository;
    private final CustomerService customerService;
    private final ProductService productService;



    @Override
    @Transactional
    public OrderResponseDTO placeOrder(OrderRequestDTO requestDTO) {

        // Validate customer through User Service
        CustomerResponseDto customerResponseDto =
                customerService.getById(requestDTO.getCustomerId());

        // Generate OrderID
        String orderId = generateOrderId();
        double totalAmount = 0.0;

        List<OrderItem> orderItems = new ArrayList<>();
        for(OrderItemRequestDTO itemRequest : requestDTO.getItems()) {
            ProductResponseDto product = productService.getById(itemRequest.getProductId());
            if(product.getQuantity() < itemRequest.getQuantity()) {
                throw new RuntimeException("Insufficient stock for product: " + product.getName());
            }
            productService.reduceStock(itemRequest.getProductId(), -itemRequest.getQuantity());

            double itemTotal = itemRequest.getQuantity() * product.getPrice();
            totalAmount += itemTotal;

            OrderItem orderItem = new OrderItem(generateOrderItemId(), orderId,
                    itemRequest.getProductId(), itemRequest.getQuantity(), product.getPrice());
            orderItems.add(orderItem);
        }

        // Convert request to entity
        Orders order = orderMapper.toEntity(requestDTO);

        // Set order details
        order.setOrderId(orderId);
        order.setCustomerId(requestDTO.getCustomerId());
        order.setStatus(OrderStatus.PENDING);
        order.setTotalAmount(totalAmount);
        Orders savedOrder =orderRepository.save(order);
        orderItemRepository.saveAll(orderItems);

        // Convert entity to response
        OrderResponseDTO response = orderMapper.toResponse(savedOrder);

        // Attach customer details
        response.setCustomerResponseDto(customerResponseDto);


        return response;
    }



    @Override
    @Transactional
    public OrderResponseDTO getOrderById(String orderId) {

        // Fetch order
        Orders order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Order not found with ID: " + orderId));

        // Fetch order items
        List<OrderItem> items =
                orderItemRepository.findByOrderId(orderId);

        // Fetch customer details
        CustomerResponseDto customerResponseDto =
                customerService.getById(order.getCustomerId());

        // Convert entity to response DTO
        OrderResponseDTO response =
                orderMapper.toResponse(order);

        // Attach additional details
        response.setItems(items);
        response.setCustomerResponseDto(customerResponseDto);

        return response;
    }



    @Override
    @Transactional
    public List<OrderResponseDTO> getOrdersByCustomerId(String customerId) {

        // Fetch customer details
        CustomerResponseDto customerResponseDto =
                customerService.getById(customerId);

        // Fetch all customer orders
        List<Orders> orders =
                orderRepository.findByCustomerId(customerId);

        List<OrderResponseDTO> responseList = new ArrayList<>();

        for (Orders order : orders) {

            // Fetch order items
            List<OrderItem> items =
                    orderItemRepository.findByOrderId(order.getOrderId());

            // Convert entity to DTO
            OrderResponseDTO response =
                    orderMapper.toResponse(order);

            // Attach customer and order items
            response.setCustomerResponseDto(customerResponseDto);
            response.setItems(items);

            responseList.add(response);
        }

        return responseList;
    }


    @Override
    @Transactional(readOnly = true)
    public Page<OrderResponseDTO> getOrders(
            int pageNumber,
            int pageSize,
            String sortBy,
            String sortDir) {

        // Sorting
        Sort sort = sortDir.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        // Pagination
        Pageable pageable = PageRequest.of(pageNumber, pageSize, sort);

        // Fetch paginated orders
        Page<Orders> ordersPage = orderRepository.findAll(pageable);

        // Convert orders to response DTOs
        return ordersPage.map(order -> {

            List<OrderItem> items =
                    orderItemRepository.findByOrderId(order.getOrderId());

            CustomerResponseDto customer =
                    customerService.getById(order.getCustomerId());

            OrderResponseDTO response =
                    orderMapper.toResponse(order);

            response.setItems(items);
            response.setCustomerResponseDto(customer);

            return response;
        });
    }





    public void updateOrderStatus(String orderId, OrderStatus orderStatus) {
        Orders order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with ID: " + orderId));

        order.setStatus(orderStatus);
        orderRepository.save(order);
    }



    private String generateOrderId() {
        return "ord-" + UUID.randomUUID().toString().substring(0, 8);
    }

    private String generateOrderItemId() {
        return "item-" + UUID.randomUUID().toString().substring(0, 8);
    }
}
