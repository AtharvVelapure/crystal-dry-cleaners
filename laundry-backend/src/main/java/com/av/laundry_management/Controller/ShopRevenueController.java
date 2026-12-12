package com.av.laundry_management.Controller;

import java.time.LocalDate;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.security.core.Authentication;

import com.av.laundry_management.Service.ShopRevenueService;
import com.av.laundry_management.dto.AdminDashboardResponse;

@RestController
@RequestMapping("/api/shop/revenue")
public class ShopRevenueController {

    private final ShopRevenueService shopRevenueService;

    public ShopRevenueController(ShopRevenueService shopRevenueService) {
        this.shopRevenueService = shopRevenueService;
    }

    @GetMapping
    public ResponseEntity<AdminDashboardResponse> getShopRevenue(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate,

            Authentication authentication) {

        AdminDashboardResponse response =
                shopRevenueService.getShopRevenue(
                        authentication.getName(),
                        startDate,
                        endDate
                );

        return ResponseEntity.ok(response);
    }
}
