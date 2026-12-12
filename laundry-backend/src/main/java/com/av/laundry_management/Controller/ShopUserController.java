package com.av.laundry_management.Controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.av.laundry_management.Service.ShopUserService;
import com.av.laundry_management.dto.ShopUserRequest;

@RestController
@RequestMapping("/api/users")
public class ShopUserController {

    private final ShopUserService shopUserService;

    public ShopUserController(ShopUserService shopUserService) {
        this.shopUserService = shopUserService;
    }

    @PostMapping("/shop")
    public ResponseEntity<String> createShopUser(
            @RequestBody ShopUserRequest request) {

        String response = shopUserService.createShopUser(request);

        return ResponseEntity.ok(response);
    }
}