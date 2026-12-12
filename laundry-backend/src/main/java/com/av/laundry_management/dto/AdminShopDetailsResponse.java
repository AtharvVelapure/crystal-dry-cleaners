package com.av.laundry_management.dto;

public class AdminShopDetailsResponse {

    private AdminShopResponse shop;
    private AdminShopOverviewResponse overview;

    public AdminShopDetailsResponse() {
    }

    public AdminShopResponse getShop() {
        return shop;
    }

    public void setShop(AdminShopResponse shop) {
        this.shop = shop;
    }

    public AdminShopOverviewResponse getOverview() {
        return overview;
    }

    public void setOverview(AdminShopOverviewResponse overview) {
        this.overview = overview;
    }
}
