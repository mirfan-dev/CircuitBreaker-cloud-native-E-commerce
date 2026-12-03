
package com.axlero.order_service.dto;

import com.axlero.order_service.enums.OrderStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class OrderItemRequestDTO {

    private String orderId;
    private String productId;
    private Integer quantity;
    private Double totalPrice;
}
