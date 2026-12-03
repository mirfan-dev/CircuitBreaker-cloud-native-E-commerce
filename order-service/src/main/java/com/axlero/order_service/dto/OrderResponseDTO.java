
package com.axlero.order_service.dto;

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
    private String billingName;
    private String billingPhone;
    private String paymentStatus;
    private LocalDateTime orderDate;
    private LocalDateTime deliveredDate;
    private Double totalAmount;
    private OrderStatus status;
    private CustomerResponseDto customerResponseDto;
    private List<OrderItemRequestDTO> items;
}
