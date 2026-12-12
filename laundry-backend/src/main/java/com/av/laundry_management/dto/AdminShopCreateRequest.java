package com.av.laundry_management.dto;

public record AdminShopCreateRequest(
        String shopName,
        String address,
        String phoneNumber,
        String username,
        String mobileNumber,
        String email,
        String password
) {
}