
package com.av.laundry_management.dto;

import java.time.LocalDateTime;

public record ShopAccountResponse(
        Long id,
        String username,
        String mobileNumber,
        String email,
        String role,
        Long shopId,
        String shopName,
        boolean active,
        LocalDateTime createdAt
) {
}
