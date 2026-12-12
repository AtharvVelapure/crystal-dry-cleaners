
package com.av.laundry_management.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.av.laundry_management.dto.AdminDashboardResponse;
import com.av.laundry_management.dto.DashboardSummaryResponse;
import com.av.laundry_management.dto.ShopRevenueResponse;
import com.av.laundry_management.dto.PaymentMethodRevenueResponse;

import com.av.laundry_management.entity.PaymentMethod;
import com.av.laundry_management.entity.Shop;

import com.av.laundry_management.repository.OrderRepository;
import com.av.laundry_management.repository.PaymentRepository;
import com.av.laundry_management.repository.ShopRepository;

@Service
public class AdminDashboardService {

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final ShopRepository shopRepository;

    public AdminDashboardService(
            OrderRepository orderRepository,
            PaymentRepository paymentRepository,
            ShopRepository shopRepository) {

        this.orderRepository = orderRepository;
        this.paymentRepository = paymentRepository;
        this.shopRepository = shopRepository;
    }

    public AdminDashboardResponse getDashboard(
            LocalDate startDate,
            LocalDate endDate,
            PaymentMethod paymentMethod) {

        // 1. Validate date range

        if ((startDate == null && endDate != null) ||
            (startDate != null && endDate == null)) {

            throw new IllegalArgumentException(
                    "Please provide both start date and end date");
        }

        if (startDate != null && endDate.isBefore(startDate)) {
            throw new IllegalArgumentException("Invalid date range");
        }

        // 2. Convert dates into LocalDateTime
        // Null dates mean All-Time data.

        LocalDateTime start = (startDate != null)
                ? startDate.atStartOfDay()
                : null;

        LocalDateTime end = (endDate != null)
                ? endDate.atTime(LocalTime.MAX)
                : null;

        AdminDashboardResponse response =
                new AdminDashboardResponse();

        // 3. Summary

        DashboardSummaryResponse summary =
                new DashboardSummaryResponse();

        summary.setTotalRevenue(
                paymentRepository.getTotalRevenue(
                        start, end, paymentMethod));

        summary.setTotalOrders(
                orderRepository.countOrdersBetween(
                        start, end));

        summary.setPaidOrders(
                orderRepository.countPaidOrdersBetween(
                        start, end));

        summary.setUnpaidOrders(
                orderRepository.countUnpaidOrdersBetween(
                        start, end));

        summary.setCustomerRevenue(
                paymentRepository.getCustomerRevenue(
                        start, end, paymentMethod));

        summary.setVendorRevenue(
                paymentRepository.getVendorRevenue(
                        start, end, paymentMethod));

        summary.setCashRevenue(
                paymentRepository.getTotalRevenue(
                        start, end, PaymentMethod.CASH));

        summary.setUpiRevenue(
                paymentRepository.getTotalRevenue(
                        start, end, PaymentMethod.UPI));

        summary.setCardRevenue(
                paymentRepository.getTotalRevenue(
                        start, end, PaymentMethod.CARD));

        response.setSummary(summary);

        // 4. Shop-wise revenue

        List<Object[]> revenueRows =
                paymentRepository.getShopWiseRevenue(
                        start, end, paymentMethod);

        Map<Long, BigDecimal> revenueMap =
                new HashMap<>();

        for (Object[] row : revenueRows) {
            revenueMap.put(
                    (Long) row[0],
                    (BigDecimal) row[2]
            );
        }

        List<ShopRevenueResponse> shopRevenueList =
                new ArrayList<>();

        List<Shop> shops = shopRepository.findAll();

        for (Shop shop : shops) {

            Long shopId = shop.getId();

            ShopRevenueResponse shopResponse =
                    new ShopRevenueResponse();

            shopResponse.setShopId(shopId);
            shopResponse.setShopName(shop.getShopName());

            shopResponse.setTotalRevenue(
                    revenueMap.getOrDefault(
                            shopId, BigDecimal.ZERO));

            shopResponse.setTotalOrders(
                    orderRepository.countOrdersByShop(
                            shopId, start, end));

            shopResponse.setPaidOrders(
                    orderRepository.countPaidOrdersByShop(
                            shopId, start, end));

            shopResponse.setUnpaidOrders(
                    orderRepository.countUnpaidOrdersByShop(
                            shopId, start, end));

            shopRevenueList.add(shopResponse);
        }

        response.setShopRevenue(shopRevenueList);

        // 5. Payment-method-wise revenue

        List<Object[]> paymentRows =
                paymentRepository.getPaymentMethodRevenue(
                        start, end);

        List<PaymentMethodRevenueResponse> paymentMethodList =
                new ArrayList<>();

        for (Object[] row : paymentRows) {

            PaymentMethod method =
                    (PaymentMethod) row[0];

            if (paymentMethod != null &&
                    method != paymentMethod) {
                continue;
            }

            PaymentMethodRevenueResponse paymentResponse =
                    new PaymentMethodRevenueResponse();

            paymentResponse.setPaymentMethod(method);

            paymentResponse.setTotalRevenue(
                    (BigDecimal) row[1]);

            paymentResponse.setTotalTransactions(
                    (Long) row[2]);

            paymentMethodList.add(paymentResponse);
        }

        response.setPaymentMethodRevenue(paymentMethodList);

        return response;
    }
}
