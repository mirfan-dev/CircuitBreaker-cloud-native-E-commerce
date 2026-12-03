package com.axlero.order_service.entity;

import com.axlero.order_service.enums.OrderStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Orders {
    @Id
    private String orderId;
    @Column(nullable = false)
    private String customerId;
    private String billingName;
    private String billingPhone;
    private String paymentStatus;
    private LocalDateTime orderDate;
    private LocalDateTime deliveredDate;
    private Double totalAmount;
    @Builder.Default
    @Enumerated(EnumType.STRING)
    private OrderStatus status = OrderStatus.PENDING;
    @Builder.Default
    @OneToMany(mappedBy = "order", fetch = FetchType.EAGER, cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> orderItems = new ArrayList<>();
}
