package com.sweetshop.dto;

import java.math.BigDecimal;

public class BestSellingProductResponse {

    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private String imageUrl;
    private Integer stockQuantity;
    private String categoryName;
    private Long soldQuantity;

    public BestSellingProductResponse(
            Long id,
            String name,
            String description,
            BigDecimal price,
            String imageUrl,
            Integer stockQuantity,
            String categoryName,
            Long soldQuantity) {

        this.id = id;
        this.name = name;
        this.description = description;
        this.price = price;
        this.imageUrl = imageUrl;
        this.stockQuantity = stockQuantity;
        this.categoryName = categoryName;
        this.soldQuantity = soldQuantity;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public Integer getStockQuantity() {
        return stockQuantity;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public Long getSoldQuantity() {
        return soldQuantity;
    }
}