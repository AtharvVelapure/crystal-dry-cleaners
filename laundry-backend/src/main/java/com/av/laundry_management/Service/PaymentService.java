package com.av.laundry_management.Service;

import java.math.BigDecimal;

import org.springframework.transaction.annotation.Transactional;

import com.av.laundry_management.dto.PaymentRequest;
import com.av.laundry_management.dto.PaymentResponse;
import com.av.laundry_management.entity.Order;
import com.av.laundry_management.entity.OrderStatus;
import com.av.laundry_management.entity.Payment;
import com.av.laundry_management.entity.User;
import com.av.laundry_management.entity.UserRole;
import com.av.laundry_management.repository.OrderRepository;
import com.av.laundry_management.repository.PaymentRepository;
import com.av.laundry_management.repository.UserRepository;

@org.springframework.stereotype.Service
public class PaymentService {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;

    public PaymentService(
            UserRepository userRepository,
            OrderRepository orderRepository,
            PaymentRepository paymentRepository) {

        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.paymentRepository = paymentRepository;
    }

    @Transactional
    public PaymentResponse createPayment(
            Long orderId,
            PaymentRequest request,
            String username) {

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() != UserRole.SHOP || user.getShop() == null) {
            throw new RuntimeException("Only shop users can record payments");
        }

        if (request == null || request.getPaymentMethod() == null) {
            throw new RuntimeException("Payment method is required");
        }

        Order order = orderRepository.findByIdAndShop(orderId, user.getShop())
                .orElseThrow(() -> new RuntimeException("Order not found in your shop"));

        if (order.getOrderStatus() != OrderStatus.DELIVERED) {
            throw new RuntimeException("Payment can only be recorded for delivered orders");
        }

        if (paymentRepository.existsByOrderId(orderId)) {
            throw new RuntimeException("Payment already recorded for this order");
        }

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setAmount(order.getTotalAmount());
        payment.setPaymentMethod(request.getPaymentMethod());

        Payment savedPayment = paymentRepository.save(payment);

        PaymentResponse response = new PaymentResponse();
        response.setId(savedPayment.getId());
        response.setOrderId(order.getId());
        response.setAmount(savedPayment.getAmount());
        response.setPaymentMethod(savedPayment.getPaymentMethod());
        response.setPaymentDate(savedPayment.getPaymentDate());

        return response;
    }
}