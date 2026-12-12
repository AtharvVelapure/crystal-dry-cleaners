
package com.av.laundry_management.dto;

public record ShopAccountCreateRequest(
        Long shopId,
        String username,
        String mobileNumber,
        String email,
        String password
) {
}
