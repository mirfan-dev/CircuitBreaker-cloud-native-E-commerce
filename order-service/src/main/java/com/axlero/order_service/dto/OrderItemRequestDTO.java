package com.axlero.order_service.dto;

import lombok.*;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class OrderItemRequestDTO {
    private String orderItemId;
    private String orderId;
    private String productId;
    private Integer quantity;
    private Double price;
    private Double totalPrice;
}
