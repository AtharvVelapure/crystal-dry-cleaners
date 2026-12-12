package com.av.laundry_management.dto;

import java.math.BigDecimal;

public class DashboardSummaryResponse {

    private BigDecimal totalRevenue;
    private Long totalOrders;
    private Long paidOrders;
    private Long unpaidOrders;

    private BigDecimal customerRevenue;
    private BigDecimal vendorRevenue;

    private BigDecimal cashRevenue;
    private BigDecimal upiRevenue;
    private BigDecimal cardRevenue;

    // Getters and Setters

    public BigDecimal getTotalRevenue() {
        return totalRevenue;
    }

    public void setTotalRevenue(BigDecimal totalRevenue) {
        this.totalRevenue = totalRevenue;
    }

    public Long getTotalOrders() {
        return totalOrders;
    }

    public void setTotalOrders(Long totalOrders) {
        this.totalOrders = totalOrders;
    }

    public Long getPaidOrders() {
        return paidOrders;
    }

    public void setPaidOrders(Long paidOrders) {
        this.paidOrders = paidOrders;
    }

    public Long getUnpaidOrders() {
        return unpaidOrders;
    }

    public void setUnpaidOrders(Long unpaidOrders) {
        this.unpaidOrders = unpaidOrders;
    }

    public BigDecimal getCustomerRevenue() {
        return customerRevenue;
    }

    public void setCustomerRevenue(BigDecimal customerRevenue) {
        this.customerRevenue = customerRevenue;
    }

    public BigDecimal getVendorRevenue() {
        return vendorRevenue;
    }

    public void setVendorRevenue(BigDecimal vendorRevenue) {
        this.vendorRevenue = vendorRevenue;
    }

    public BigDecimal getCashRevenue() {
        return cashRevenue;
    }

    public void setCashRevenue(BigDecimal cashRevenue) {
        this.cashRevenue = cashRevenue;
    }

    public BigDecimal getUpiRevenue() {
        return upiRevenue;
    }

    public void setUpiRevenue(BigDecimal upiRevenue) {
        this.upiRevenue = upiRevenue;
    }

    public BigDecimal getCardRevenue() {
        return cardRevenue;
    }

    public void setCardRevenue(BigDecimal cardRevenue) {
        this.cardRevenue = cardRevenue;
    }
}