package com.av.laundry_management.dto;

import java.math.BigDecimal;
import com.av.laundry_management.entity.PaymentMethod;

public class PaymentMethodRevenueResponse {

    private PaymentMethod paymentMethod;
    private BigDecimal totalRevenue;
    private Long totalTransactions;

    public PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(PaymentMethod paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public BigDecimal getTotalRevenue() {
        return totalRevenue;
    }

    public void setTotalRevenue(BigDecimal totalRevenue) {
        this.totalRevenue = totalRevenue;
    }

    public Long getTotalTransactions() {
        return totalTransactions;
    }

    public void setTotalTransactions(Long totalTransactions) {
        this.totalTransactions = totalTransactions;
    }
}