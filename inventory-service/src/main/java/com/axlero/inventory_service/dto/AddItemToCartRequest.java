package com.axlero.inventory_service.dto;



import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class AddItemToCartRequest {
    @NotBlank(message = "Product ID is required")
    private String productId;

    @Positive(message = "Quantity must be greater than 0")
    private int quantity;
}