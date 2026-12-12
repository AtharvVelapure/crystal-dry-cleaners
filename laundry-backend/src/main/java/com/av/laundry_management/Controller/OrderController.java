package com.av.laundry_management.Controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.av.laundry_management.Service.OrderService;
import com.av.laundry_management.dto.OrderRequest;
import com.av.laundry_management.dto.OrderResponse;
import com.av.laundry_management.dto.OrderStatusRequest;
import com.av.laundry_management.dto.PaymentRequest;

import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    // Create a new order
    @PostMapping
    public ResponseEntity<OrderResponse> createOrder(
            @RequestBody OrderRequest request,
            Authentication authentication) {

        OrderResponse response = orderService.createOrder(
                request, authentication.getName());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Get all orders for the logged-in shop
    @GetMapping
    public ResponseEntity<List<OrderResponse>> getAllOrders(
            Authentication authentication) {

        List<OrderResponse> orders = orderService.getAllOrders(
                authentication.getName());

        return ResponseEntity.ok(orders);
    }
    
    @PutMapping("/{orderId}/status")
    public ResponseEntity<OrderResponse> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestBody OrderStatusRequest request,
            Authentication authentication) {

        OrderResponse response = orderService.updateOrderStatus(
                orderId,
                request.getOrderStatus(),
                authentication.getName()
        );

        return ResponseEntity.ok(response);
    }
    
    @PutMapping("/{orderId}/deliver")
    public ResponseEntity<OrderResponse> deliverOrder(
            @PathVariable Long orderId,
            @RequestBody PaymentRequest request,
            Authentication authentication) {

        OrderResponse response = orderService.deliverOrderAndRecordPayment(
                orderId,
                request.getPaymentMethod(),
                authentication.getName()
        );

        return ResponseEntity.ok(response);
    }
}