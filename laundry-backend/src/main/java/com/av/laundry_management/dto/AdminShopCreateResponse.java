package com.av.laundry_management.dto;

public record AdminShopCreateResponse(
        AdminShopResponse shop,
        ShopAccountResponse account
) {
}