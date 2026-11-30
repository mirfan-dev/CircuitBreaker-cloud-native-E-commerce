
package com.axlero.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "products")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Product {

    @Id
    private String id;

    @Column(nullable = false)
    private String name;

    @Column(length = 2000)
    private String description;

    @Column(nullable = false)
    private Double price;

    private Double discountPrice;

    private Integer stockQuantity;

    private Boolean inStock;

    private String brand;

    private String imageUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    @JsonIgnore
    private Category category;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        LocalDateTime now = LocalDateTime.now();

        createdAt = now;
        updatedAt = now;

        updateStockStatus();
    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();

        updateStockStatus();
    }

    @Transient
    public Double getDiscountPercentage() {

        if (price == null || price <= 0
                || discountPrice == null
                || discountPrice >= price) {
            return 0.0;
        }

        double percentage =
                ((price - discountPrice) / price) * 100.0;

        return Math.round(percentage * 100.0) / 100.0;
    }

    private void updateStockStatus() {
        this.inStock =
                this.stockQuantity != null && this.stockQuantity > 0;
    }
}
