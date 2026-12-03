package com.axlero.inventory_service.entity;



import jakarta.persistence.*;
import lombok.*;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@Entity
@Table(name = "carts")
@Getter @Setter @AllArgsConstructor @NoArgsConstructor @Builder
public class Cart {

    @Id
    private String cartId;

    @Temporal(TemporalType.TIMESTAMP)
    private Date createdAt;

    @Column(unique = true, nullable = false)
    private String customerId;

    @OneToMany(mappedBy = "cart", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @Builder.Default
    private List<CartItem> items = new ArrayList<>();
}
