package com.av.laundry_management.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.av.laundry_management.dto.AdminDashboardResponse;
import com.av.laundry_management.dto.DashboardSummaryResponse;
import com.av.laundry_management.dto.PaymentMethodRevenueResponse;
import com.av.laundry_management.entity.PaymentMethod;
import com.av.laundry_management.entity.User;
import com.av.laundry_management.entity.UserRole;
import com.av.laundry_management.repository.OrderRepository;
import com.av.laundry_management.repository.PaymentRepository;
import com.av.laundry_management.repository.UserRepository;

@Service
public class ShopRevenueService {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;

    public ShopRevenueService(
            UserRepository userRepository,
            OrderRepository orderRepository,
            PaymentRepository paymentRepository) {
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.paymentRepository = paymentRepository;
    }

    public AdminDashboardResponse getShopRevenue(
            String username,
            LocalDate startDate,
            LocalDate endDate) {

        if (startDate == null || endDate == null || endDate.isBefore(startDate)) {
            throw new IllegalArgumentException("Invalid date range");
        }

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() != UserRole.SHOP || user.getShop() == null) {
            throw new RuntimeException("Shop access required");
        }

        Long shopId = user.getShop().getId();

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        AdminDashboardResponse response = new AdminDashboardResponse();

        DashboardSummaryResponse summary = new DashboardSummaryResponse();

        summary.setTotalRevenue(
                paymentRepository.getShopTotalRevenue(
                        shopId, start, end, null));

        summary.setTotalOrders(
                orderRepository.countOrdersByShop(shopId, start, end));

        summary.setPaidOrders(
                orderRepository.countPaidOrdersByShop(shopId, start, end));

        summary.setUnpaidOrders(
                orderRepository.countUnpaidOrdersByShop(shopId, start, end));

        summary.setCustomerRevenue(
                paymentRepository.getShopCustomerRevenue(shopId, start, end));

        summary.setVendorRevenue(
                paymentRepository.getShopVendorRevenue(shopId, start, end));

        summary.setCashRevenue(
                paymentRepository.getShopTotalRevenue(
                        shopId, start, end, PaymentMethod.CASH));

        summary.setUpiRevenue(
                paymentRepository.getShopTotalRevenue(
                        shopId, start, end, PaymentMethod.UPI));

        summary.setCardRevenue(
                paymentRepository.getShopTotalRevenue(
                        shopId, start, end, PaymentMethod.CARD));

        response.setSummary(summary);

        List<Object[]> rows =
                paymentRepository.getShopPaymentMethodRevenue(
                        shopId, start, end);

        List<PaymentMethodRevenueResponse> methodRevenue =
                new ArrayList<>();

        for (Object[] row : rows) {
            PaymentMethodRevenueResponse item =
                    new PaymentMethodRevenueResponse();

            item.setPaymentMethod((PaymentMethod) row[0]);
            item.setTotalRevenue((BigDecimal) row[1]);
            item.setTotalTransactions(((Number) row[2]).longValue());

            methodRevenue.add(item);
        }

        response.setPaymentMethodRevenue(methodRevenue);

        return response;
    }
}
