package com.axlero.order_service.service;

import com.axlero.order_service.dto.OrderRequestDTO;
import com.axlero.order_service.dto.OrderResponseDTO;
import com.axlero.order_service.enums.OrderStatus;
import org.springframework.data.domain.Page;

import java.util.List;

public interface OrderService {

    public OrderResponseDTO placeOrder(OrderRequestDTO requestDTO);

    public void updateOrderStatus(String orderId, OrderStatus orderStatus);

    public OrderResponseDTO getOrderById(String orderId);

    public List<OrderResponseDTO> getOrdersByCustomerId(String customerId);

    public Page<OrderResponseDTO> getOrders(
            int pageNumber,
            int pageSize,
            String sortBy,
            String sortDir);

}
