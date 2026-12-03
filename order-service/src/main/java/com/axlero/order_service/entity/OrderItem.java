package com.axlero.order_service.entity;

import jakarta.persistence.*;
import lombok.*;



@Entity
@Getter@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class OrderItem {

    @Id
    private String orderItemId;
    private  Integer quantity;
    private String productId;
    private  Double totalPrice;

    @ManyToOne
    @JoinColumn(name = "order_id")
    private  Orders order;
}
