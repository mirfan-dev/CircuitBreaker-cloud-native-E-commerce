package com.axlero.order_service.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
@Data
public class OrderRequestDTO {
    @NotBlank(message = "Customer ID is required")
    private String customerId;
    @NotBlank(message = "Cart ID is required")
    private String cartId;
    private String billingName;
    private String billingPhone;
    private String paymentStatus;
}
