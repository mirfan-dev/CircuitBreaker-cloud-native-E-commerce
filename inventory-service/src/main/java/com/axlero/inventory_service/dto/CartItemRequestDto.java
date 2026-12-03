package com.axlero.inventory_service.dto;




import lombok.*;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class CartItemRequestDto {
    private String cartItemId;
    private String productId;
    private Integer quantity;
    private Double totalPrice;
    private ProductResponseDto product;
}
