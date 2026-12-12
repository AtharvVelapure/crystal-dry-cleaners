package com.av.laundry_management.Controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.av.laundry_management.Service.AdminShopService;
import com.av.laundry_management.Service.AdminShopManagementService;
import com.av.laundry_management.dto.AdminCustomerResponse;
import com.av.laundry_management.dto.AdminShopCreateRequest;
import com.av.laundry_management.dto.AdminShopCreateResponse;
import com.av.laundry_management.dto.AdminShopDetailsResponse;
import com.av.laundry_management.dto.AdminShopOverviewResponse;
import com.av.laundry_management.dto.AdminShopResponse;
import com.av.laundry_management.dto.AdminShopRevenueResponse;
import com.av.laundry_management.dto.AdminVendorResponse;
import com.av.laundry_management.dto.OrderResponse;

@RestController
@RequestMapping("/api/admin/shops")
public class AdminShopController {

    private final AdminShopService adminShopService;
    private final AdminShopManagementService adminShopManagementService;

    public AdminShopController(
            AdminShopService adminShopService,
            AdminShopManagementService adminShopManagementService) {
        this.adminShopService = adminShopService;
        this.adminShopManagementService = adminShopManagementService;
    }

    @PostMapping
    public ResponseEntity<AdminShopCreateResponse> createShop(
            @RequestBody AdminShopCreateRequest request) {
        AdminShopCreateResponse response =
                adminShopManagementService.createShopWithAccount(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public List<AdminShopResponse> getAllShops() {
        return adminShopService.getAllShops();
    }

    @GetMapping("/{shopId}")
    public AdminShopDetailsResponse getShopDetails(@PathVariable Long shopId) {
        return adminShopService.getShopDetails(shopId);
    }

    @GetMapping("/{shopId}/overview")
    public AdminShopOverviewResponse getShopOverview(@PathVariable Long shopId) {
        return adminShopService.getShopOverview(shopId);
    }

    @GetMapping("/{shopId}/customers")
    public List<AdminCustomerResponse> getCustomers(@PathVariable Long shopId) {
        return adminShopService.getCustomers(shopId);
    }

    @GetMapping("/{shopId}/vendors")
    public List<AdminVendorResponse> getVendors(@PathVariable Long shopId) {
        return adminShopService.getVendors(shopId);
    }

    @GetMapping("/{shopId}/orders")
    public List<OrderResponse> getOrders(@PathVariable Long shopId) {
        return adminShopService.getOrders(shopId);
    }

    // No dates supplied = all-time revenue.
    // Both dates supplied = revenue for the selected inclusive date range.
    @GetMapping("/{shopId}/revenue")
    public AdminShopRevenueResponse getRevenue(
            @PathVariable Long shopId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        return adminShopService.getRevenue(shopId, startDate, endDate);
    }
}
