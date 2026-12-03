package com.axlero.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Date;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ProductRequestDto {

    private String id;

    @NotBlank(message = "Product name is required")
    private String title;

    private String description;

    @Positive(message = "Price must be positive ")
    private Double price;

    private Double discountPercentage;

    private Boolean inStock;

    private boolean live;


    @Positive(message = "Quantity must be greater than zero")
    private Integer stockQuantity;


    private String imageUrl;

    private String categoryId;





}
