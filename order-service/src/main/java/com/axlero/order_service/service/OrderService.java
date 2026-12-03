package com.axlero.order_service.service;


import com.axlero.order_service.dto.OrderRequestDTO;
import com.axlero.order_service.dto.OrderResponseDTO;
import com.axlero.order_service.enums.OrderStatus;
import org.springframework.data.domain.Page;

import java.util.List;

public interface OrderService {

    //create order
    OrderResponseDTO placeOrder(OrderRequestDTO OrderResponseDto);


    public OrderResponseDTO getOrderById(String orderId);
    //get orders of user
    List<OrderResponseDTO> getOrdersByCustomerId(String userId);

    //get orders
    Page<OrderResponseDTO> getOrders(int pageNumber, int pageSize, String sortBy, String sortDir);

    void updateOrderStatus(String orderId, OrderStatus status);

}
