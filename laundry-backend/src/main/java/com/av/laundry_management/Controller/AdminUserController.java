package com.av.laundry_management.Controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.av.laundry_management.Service.AdminUserService;
import com.av.laundry_management.dto.ShopAccountCreateRequest;
import com.av.laundry_management.dto.ShopAccountResponse;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

    private final AdminUserService adminUserService;

    public AdminUserController(AdminUserService adminUserService) {
        this.adminUserService = adminUserService;
    }

    @PostMapping("/shop-accounts")
    public ResponseEntity<ShopAccountResponse> createShopAccount(
            @RequestBody ShopAccountCreateRequest request) {

        ShopAccountResponse response =
                adminUserService.createShopAccount(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/shop-accounts")
    public ResponseEntity<List<ShopAccountResponse>> getAllShopAccounts() {

        return ResponseEntity.ok(
                adminUserService.getAllShopAccounts()
        );
    }
}
