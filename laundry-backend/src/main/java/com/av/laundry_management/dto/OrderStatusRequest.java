package com.av.laundry_management.dto;

import com.av.laundry_management.entity.OrderStatus;

public class OrderStatusRequest {

    private OrderStatus orderStatus;

    public OrderStatus getOrderStatus() {
        return orderStatus;
    }

    public void setOrderStatus(OrderStatus orderStatus) {
        this.orderStatus = orderStatus;
    }
}