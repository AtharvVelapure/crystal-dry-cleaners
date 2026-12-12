package com.av.laundry_management.Controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.av.laundry_management.Service.PasswordResetService;

@RestController
@RequestMapping("/api/auth")
public class PasswordResetController {

    private final PasswordResetService passwordResetService;

    public PasswordResetController(
            PasswordResetService passwordResetService) {
        this.passwordResetService = passwordResetService;
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(
            @RequestBody Map<String, String> request) {

        String email = request.get("email");

        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Email is required"));
        }

        passwordResetService.sendResetOtp(email.trim());

        return ResponseEntity.ok(
                Map.of("message",
                "If this email is registered, an OTP will be sent."));
    }

    @PostMapping("/verify-reset-otp")
    public ResponseEntity<?> verifyOtp(
            @RequestBody Map<String, String> request) {

        String email = request.get("email");
        String otp = request.get("otp");

        if (email == null || email.isBlank()
                || otp == null || otp.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                    "Email and OTP are required"));
        }

        boolean verified =
                passwordResetService.verifyOtp(email.trim(), otp.trim());

        if (!verified) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                    "Invalid or expired OTP"));
        }

        return ResponseEntity.ok(
                Map.of("message", "OTP verified successfully"));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(
            @RequestBody Map<String, String> request) {

        String email = request.get("email");
        String otp = request.get("otp");
        String newPassword = request.get("newPassword");

        if (email == null || email.isBlank()
                || otp == null || otp.isBlank()
                || newPassword == null || newPassword.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                    "Email, OTP and new password are required"));
        }

        if (newPassword.length() < 8) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                    "Password must contain at least 8 characters"));
        }

        boolean reset = passwordResetService.resetPassword(
                email.trim(), otp.trim(), newPassword);

        if (!reset) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message",
                    "Invalid or expired OTP"));
        }

        return ResponseEntity.ok(
                Map.of("message",
                "Password reset successfully"));
    }
}
