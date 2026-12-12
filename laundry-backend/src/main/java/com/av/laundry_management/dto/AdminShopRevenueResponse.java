package com.av.laundry_management.dto;

import java.util.List;

public class AdminShopRevenueResponse {

    private DashboardSummaryResponse summary;

    private List<PaymentMethodRevenueResponse> paymentMethodRevenue;

    public AdminShopRevenueResponse() {
    }

    public DashboardSummaryResponse getSummary() {
        return summary;
    }

    public void setSummary(DashboardSummaryResponse summary) {
        this.summary = summary;
    }

    public List<PaymentMethodRevenueResponse> getPaymentMethodRevenue() {
        return paymentMethodRevenue;
    }

    public void setPaymentMethodRevenue(
            List<PaymentMethodRevenueResponse> paymentMethodRevenue) {
        this.paymentMethodRevenue = paymentMethodRevenue;
    }
}
