package com.axlero.order_service.dto;




import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class CartResponseDto {
    private String cartId;
    private Date createdAt;
    private String customerId;
    private List<CartItemRequestDto> items = new ArrayList<>();
}


