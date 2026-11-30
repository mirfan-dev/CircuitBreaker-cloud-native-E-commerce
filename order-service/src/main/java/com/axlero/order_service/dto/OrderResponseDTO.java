package com.axlero.order_service.dto;

import com.axlero.order_service.entity.OrderItem;
import com.axlero.order_service.enums.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class OrderResponseDTO {
    private String orderId;
    private String customerId;
    private LocalDateTime orderDate;
    private Double totalAmount;
    private OrderStatus status;
    private CustomerResponseDto customerResponseDto;
    private List<OrderItem> items;

}
