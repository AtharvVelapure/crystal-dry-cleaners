package com.av.laundry_management.dto;

import java.util.List;

public class AdminDashboardResponse {

    private DashboardSummaryResponse summary;
    private List<ShopRevenueResponse> shopRevenue;
    private List<PaymentMethodRevenueResponse> paymentMethodRevenue;

    public DashboardSummaryResponse getSummary() {
        return summary;
    }

    public void setSummary(DashboardSummaryResponse summary) {
        this.summary = summary;
    }

    public List<ShopRevenueResponse> getShopRevenue() {
        return shopRevenue;
    }

    public void setShopRevenue(List<ShopRevenueResponse> shopRevenue) {
        this.shopRevenue = shopRevenue;
    }

    public List<PaymentMethodRevenueResponse> getPaymentMethodRevenue() {
        return paymentMethodRevenue;
    }

    public void setPaymentMethodRevenue(
            List<PaymentMethodRevenueResponse> paymentMethodRevenue) {
        this.paymentMethodRevenue = paymentMethodRevenue;
    }
}