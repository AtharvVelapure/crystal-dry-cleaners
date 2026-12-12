package com.av.laundry_management.dto;

import com.av.laundry_management.entity.PaymentMethod;

public class PaymentRequest {

    private PaymentMethod paymentMethod;

    public PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(PaymentMethod paymentMethod) {
        this.paymentMethod = paymentMethod;
    }
}