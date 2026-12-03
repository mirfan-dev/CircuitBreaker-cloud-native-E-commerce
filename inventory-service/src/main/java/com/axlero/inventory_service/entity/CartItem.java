package com.axlero.inventory_service.entity;


import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "cart_items")
@Getter @Setter @AllArgsConstructor @NoArgsConstructor @Builder
public class CartItem {

    @Id
    private String cartItemId;

    @Column(nullable = false)
    private String productId;

    private Integer quantity;
    private Double totalPrice;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cart_id", nullable = false)
    @JsonIgnore
    private Cart cart;
}