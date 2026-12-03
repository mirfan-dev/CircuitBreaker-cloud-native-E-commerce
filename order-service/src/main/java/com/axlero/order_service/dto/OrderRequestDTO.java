
package com.axlero.order_service.dto;

import com.axlero.order_service.enums.OrderStatus;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;

@Data
public class OrderRequestDTO {
    private String customerId;
    @NotBlank(message = "Cart ID is required")
    private String cartId;


}
