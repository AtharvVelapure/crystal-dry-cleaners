package com.av.laundry_management.Controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.security.core.Authentication;

import com.av.laundry_management.dto.VendorRequest;
import com.av.laundry_management.entity.Vendor;
import com.av.laundry_management.Service.VendorService;

@RestController
@RequestMapping("/api/vendors")
public class VendorController {

    private final VendorService vendorService;

    public VendorController(VendorService vendorService) {
        this.vendorService = vendorService;
    }

    @PostMapping
    public ResponseEntity<Vendor> createVendor(
            @RequestBody VendorRequest request,
            Authentication authentication) {

        Vendor vendor = vendorService.createVendor(
                request, authentication.getName());

        return ResponseEntity.ok(vendor);
    }

    @GetMapping
    public ResponseEntity<List<Vendor>> getAllVendors(
            Authentication authentication) {

        return ResponseEntity.ok(
                vendorService.getAllVendors(authentication.getName()));
    }

    @GetMapping("/search")
    public ResponseEntity<Vendor> searchVendorByMobile(
            @RequestParam String mobileNumber,
            Authentication authentication) {

        return ResponseEntity.ok(
                vendorService.searchVendorByMobile(
                        mobileNumber, authentication.getName()));
    }

    @PutMapping("/{vendorId}")
    public ResponseEntity<Vendor> updateVendor(
            @PathVariable Long vendorId,
            @RequestBody VendorRequest request,
            Authentication authentication) {

        Vendor vendor = vendorService.updateVendor(
                vendorId, request, authentication.getName());

        return ResponseEntity.ok(vendor);
    }
}