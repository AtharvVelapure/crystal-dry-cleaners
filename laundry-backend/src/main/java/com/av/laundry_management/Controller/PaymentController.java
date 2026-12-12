package com.av.laundry_management.Controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.av.laundry_management.Service.PaymentService;
import com.av.laundry_management.dto.PaymentRequest;
import com.av.laundry_management.dto.PaymentResponse;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/orders/{orderId}")
    public ResponseEntity<PaymentResponse> createPayment(
            @PathVariable Long orderId,
            @RequestBody PaymentRequest request,
            Authentication authentication) {

        PaymentResponse response = paymentService.createPayment(
                orderId,
                request,
                authentication.getName()
        );

        return ResponseEntity.ok(response);
    }
}