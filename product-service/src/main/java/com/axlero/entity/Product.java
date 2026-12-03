
package com.axlero.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.Date;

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
    private String title;

    @Column(length = 2000)
    private String description;

    @Column(nullable = false)
    private Double price;

    private Double discountPercentage;

    private Integer stockQuantity;

    private Boolean inStock;

    private boolean live;


    private Date addedDate;

    private String imageUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category category;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    public void onCreate() {
        LocalDateTime now = LocalDateTime.now();

        createdAt = now;
        updatedAt = now;

    }

    @PreUpdate
    public void onUpdate() {
        updatedAt = LocalDateTime.now();

    }

    @Transient
    public Double getDiscountedPrice() {

        if (discountPercentage < 0 || discountPercentage > 100) {
            return price;
        }
        return price - (price * discountPercentage / 100);
    }

}
