package com.av.laundry_management.Controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.av.laundry_management.Service.AuthService;
import com.av.laundry_management.Service.AuthService.LoginResponse;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @RequestBody LoginRequest request) {

        LoginResponse response = authService.login(
                request.username(),
                request.password()
        );

        return ResponseEntity.ok(response);
    }

    public record LoginRequest(
            String username,
            String password
    ) {}
}