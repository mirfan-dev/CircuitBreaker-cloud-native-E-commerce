package com.axlero.inventory_service.dto;


import lombok.*;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class CartResponseDto {
    private String cartId;
    private Date createdAt;
    private String customerId;
    @Builder.Default
    private List<CartItemRequestDto> items = new ArrayList<>();
}