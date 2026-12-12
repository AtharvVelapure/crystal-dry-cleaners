package com.av.laundry_management.dto;

import java.math.BigDecimal;

public class OrderItemRequest {

    private Long clothingTypeId;
    private Long serviceId;
    private Integer quantity;
    private BigDecimal unitPrice;

    public Long getClothingTypeId() {
        return clothingTypeId;
    }

    public void setClothingTypeId(Long clothingTypeId) {
        this.clothingTypeId = clothingTypeId;
    }

    public Long getServiceId() {
        return serviceId;
    }

    public void setServiceId(Long serviceId) {
        this.serviceId = serviceId;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public BigDecimal getUnitPrice() {
        return unitPrice;
    }

    public void setUnitPrice(BigDecimal unitPrice) {
        this.unitPrice = unitPrice;
    }
}