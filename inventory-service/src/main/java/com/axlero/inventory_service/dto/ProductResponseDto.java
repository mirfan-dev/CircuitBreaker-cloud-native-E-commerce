package com.axlero.inventory_service.dto;



import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Date;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class ProductResponseDto {


    private String id;


    private String title;


    private String description;


    private Double price;

    private Double discountPrice;

    private Double discountPercentage;

    private Integer stockQuantity;

    private Boolean inStock;

    private Boolean live;

    private String brand;

    private String imageUrl;

    private String categoryId;

    private Date addedDate;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}

