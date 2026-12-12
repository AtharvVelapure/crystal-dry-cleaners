package com.av.laundry_management.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.av.laundry_management.dto.AdminCustomerResponse;
import com.av.laundry_management.dto.AdminShopDetailsResponse;
import com.av.laundry_management.dto.AdminShopOverviewResponse;
import com.av.laundry_management.dto.AdminShopResponse;
import com.av.laundry_management.dto.AdminShopRevenueResponse;
import com.av.laundry_management.dto.AdminVendorResponse;
import com.av.laundry_management.dto.DashboardSummaryResponse;
import com.av.laundry_management.dto.OrderItemResponse;
import com.av.laundry_management.dto.OrderResponse;
import com.av.laundry_management.dto.PaymentMethodRevenueResponse;

import com.av.laundry_management.entity.Customer;
import com.av.laundry_management.entity.Order;
import com.av.laundry_management.entity.OrderItem;
import com.av.laundry_management.entity.OrderStatus;
import com.av.laundry_management.entity.PaymentMethod;
import com.av.laundry_management.entity.Shop;
import com.av.laundry_management.entity.Vendor;

import com.av.laundry_management.repository.CustomerRepository;
import com.av.laundry_management.repository.OrderItemRepository;
import com.av.laundry_management.repository.OrderRepository;
import com.av.laundry_management.repository.PaymentRepository;
import com.av.laundry_management.repository.ShopRepository;
import com.av.laundry_management.repository.VendorRepository;

@Service
@Transactional(readOnly = true)
public class AdminShopService {

    private final ShopRepository shopRepository;
    private final CustomerRepository customerRepository;
    private final VendorRepository vendorRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PaymentRepository paymentRepository;

    public AdminShopService(
            ShopRepository shopRepository,
            CustomerRepository customerRepository,
            VendorRepository vendorRepository,
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            PaymentRepository paymentRepository) {
        this.shopRepository = shopRepository;
        this.customerRepository = customerRepository;
        this.vendorRepository = vendorRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.paymentRepository = paymentRepository;
    }

    public List<AdminShopResponse> getAllShops() {
        List<AdminShopResponse> response = new ArrayList<>();
        for (Shop shop : shopRepository.findAll()) {
            response.add(mapShopResponse(shop));
        }
        return response;
    }

    public AdminShopDetailsResponse getShopDetails(Long shopId) {
        Shop shop = getShop(shopId);
        AdminShopDetailsResponse response = new AdminShopDetailsResponse();
        response.setShop(mapShopResponse(shop));
        response.setOverview(getShopOverview(shop));
        return response;
    }

    public AdminShopOverviewResponse getShopOverview(Long shopId) {
        return getShopOverview(getShop(shopId));
    }

    private AdminShopOverviewResponse getShopOverview(Shop shop) {
        List<Order> orders = orderRepository.findAllByShop(shop);
        long total = orders.size();
        long completed = 0;
        long pending = 0;
        long cancelled = 0;
        long paid = 0;

        for (Order order : orders) {
            OrderStatus status = order.getOrderStatus();

            if (status == OrderStatus.DELIVERED) {
                completed++;
            } else if (status == OrderStatus.CANCELLED) {
                cancelled++;
            } else if (status == OrderStatus.RECEIVED
                    || status == OrderStatus.PROCESSING
                    || status == OrderStatus.READY) {
                pending++;
            }

            if (paymentRepository.existsByOrderId(order.getId())) {
                paid++;
            }
        }

        AdminShopOverviewResponse response = new AdminShopOverviewResponse();
        response.setTotalOrders(total);
        response.setCompletedOrders(completed);
        response.setPendingOrders(pending);
        response.setCancelledOrders(cancelled);
        response.setPaidOrders(paid);
        response.setUnpaidOrders(total - paid);
        return response;
    }

    public List<AdminCustomerResponse> getCustomers(Long shopId) {
        Shop shop = getShop(shopId);
        List<AdminCustomerResponse> response = new ArrayList<>();

        for (Customer customer : customerRepository.findAllByShop(shop)) {
            AdminCustomerResponse dto = new AdminCustomerResponse();
            dto.setId(customer.getId());
            dto.setCustomerName(customer.getCustomerName());
            dto.setMobileNumber(customer.getMobileNumber());
            dto.setAddress(customer.getAddress());
            dto.setCreatedAt(customer.getCreatedAt());
            response.add(dto);
        }
        return response;
    }

    public List<AdminVendorResponse> getVendors(Long shopId) {
        Shop shop = getShop(shopId);
        List<AdminVendorResponse> response = new ArrayList<>();

        for (Vendor vendor : vendorRepository.findAllByShop(shop)) {
            AdminVendorResponse dto = new AdminVendorResponse();
            dto.setId(vendor.getId());
            dto.setBusinessName(vendor.getBusinessName());
            dto.setContactPerson(vendor.getContactPerson());
            dto.setMobileNumber(vendor.getMobileNumber());
            dto.setAddress(vendor.getAddress());
            dto.setCreatedAt(vendor.getCreatedAt());
            response.add(dto);
        }
        return response;
    }

    public List<OrderResponse> getOrders(Long shopId) {
        Shop shop = getShop(shopId);
        List<OrderResponse> response = new ArrayList<>();

        for (Order order : orderRepository.findAllByShop(shop)) {
            response.add(mapOrderResponse(order));
        }
        return response;
    }

    /**
     * If both dates are null, repository queries return all-time revenue.
     * If both dates are present, the selected dates are treated inclusively.
     */
    public AdminShopRevenueResponse getRevenue(
            Long shopId,
            LocalDate startDate,
            LocalDate endDate) {

        Shop shop = getShop(shopId);

        if ((startDate == null) != (endDate == null)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please provide both startDate and endDate, or neither for all-time revenue");
        }

        if (startDate != null && endDate.isBefore(startDate)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "End date cannot be before start date");
        }

        LocalDateTime start = startDate == null
                ? null : startDate.atStartOfDay();

        // Exclusive upper bound avoids precision problems and includes the
        // complete To Date, regardless of database timestamp precision.
        LocalDateTime endExclusive = endDate == null
                ? null : endDate.plusDays(1).atStartOfDay();

        BigDecimal totalRevenue = zeroIfNull(
                paymentRepository.getShopTotalRevenue(
                        shop.getId(), start, endExclusive, null));

        BigDecimal customerRevenue = zeroIfNull(
                paymentRepository.getShopCustomerRevenue(
                        shop.getId(), start, endExclusive));

        BigDecimal vendorRevenue = zeroIfNull(
                paymentRepository.getShopVendorRevenue(
                        shop.getId(), start, endExclusive));

        DashboardSummaryResponse summary = new DashboardSummaryResponse();
        summary.setTotalRevenue(totalRevenue);
        summary.setCustomerRevenue(customerRevenue);
        summary.setVendorRevenue(vendorRevenue);

        List<Order> orders = orderRepository.findAllByShop(shop);
        long totalOrders = 0;
        long paidOrders = 0;
        long unpaidOrders = 0;

        for (Order order : orders) {
            LocalDateTime orderDate = order.getOrderDate();

            boolean inRange = orderDate != null
                    && (start == null || !orderDate.isBefore(start))
                    && (endExclusive == null || orderDate.isBefore(endExclusive));

            if (inRange) {
                totalOrders++;
                if (paymentRepository.existsByOrderId(order.getId())) {
                    paidOrders++;
                } else {
                    unpaidOrders++;
                }
            }
        }

        summary.setTotalOrders(totalOrders);
        summary.setPaidOrders(paidOrders);
        summary.setUnpaidOrders(unpaidOrders);

        List<PaymentMethodRevenueResponse> methodResponses = new ArrayList<>();
        BigDecimal cashRevenue = BigDecimal.ZERO;
        BigDecimal upiRevenue = BigDecimal.ZERO;
        BigDecimal cardRevenue = BigDecimal.ZERO;

        List<Object[]> methodData =
                paymentRepository.getShopPaymentMethodRevenue(
                        shop.getId(), start, endExclusive);

        for (Object[] row : methodData) {
            PaymentMethod method = (PaymentMethod) row[0];
            BigDecimal amount = zeroIfNull((BigDecimal) row[1]);
            Long transactions = ((Number) row[2]).longValue();

            PaymentMethodRevenueResponse methodResponse =
                    new PaymentMethodRevenueResponse();
            methodResponse.setPaymentMethod(method);
            methodResponse.setTotalRevenue(amount);
            methodResponse.setTotalTransactions(transactions);
            methodResponses.add(methodResponse);

            if (method == PaymentMethod.CASH) {
                cashRevenue = amount;
            } else if (method == PaymentMethod.UPI) {
                upiRevenue = amount;
            } else if (method == PaymentMethod.CARD) {
                cardRevenue = amount;
            }
        }

        summary.setCashRevenue(cashRevenue);
        summary.setUpiRevenue(upiRevenue);
        summary.setCardRevenue(cardRevenue);

        AdminShopRevenueResponse response = new AdminShopRevenueResponse();
        response.setSummary(summary);
        response.setPaymentMethodRevenue(methodResponses);
        return response;
    }

    private AdminShopResponse mapShopResponse(Shop shop) {
        AdminShopResponse response = new AdminShopResponse();
        response.setId(shop.getId());
        response.setShopName(shop.getShopName());
        response.setAddress(shop.getAddress());
        response.setPhoneNumber(shop.getPhoneNumber());
        response.setActive(shop.isActive());
        return response;
    }

    private OrderResponse mapOrderResponse(Order order) {
        OrderResponse response = new OrderResponse();
        response.setId(order.getId());
        response.setShopId(order.getShop().getId());
        response.setOrderNumber(order.getOrderNumber());

        if (order.getCustomer() != null) {
            response.setCustomerId(order.getCustomer().getId());
            response.setCustomerName(order.getCustomer().getCustomerName());
        }

        if (order.getVendor() != null) {
            response.setVendorId(order.getVendor().getId());
            response.setVendorName(order.getVendor().getBusinessName());
        }

        response.setOrderDate(order.getOrderDate());
        response.setExpectedDelivery(order.getExpectedDelivery());
        response.setActualDelivery(order.getActualDelivery());
        response.setTotalAmount(order.getTotalAmount());
        response.setOrderStatus(order.getOrderStatus());
        response.setPaid(paymentRepository.existsByOrderId(order.getId()));

        List<OrderItemResponse> itemResponses = new ArrayList<>();
        for (OrderItem item : orderItemRepository.findAllByOrder(order)) {
            OrderItemResponse itemResponse = new OrderItemResponse();
            itemResponse.setId(item.getId());
            itemResponse.setClothingTypeId(item.getClothingType().getId());
            itemResponse.setClothingTypeName(item.getClothingType().getName());
            itemResponse.setServiceId(item.getService().getId());
            itemResponse.setServiceName(item.getService().getName());
            itemResponse.setQuantity(item.getQuantity());
            itemResponse.setUnitPrice(item.getUnitPrice());
            itemResponse.setLineTotal(item.getLineTotal());
            itemResponses.add(itemResponse);
        }

        response.setItems(itemResponses);
        return response;
    }

    private Shop getShop(Long shopId) {
        return shopRepository.findById(shopId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Shop not found with ID: " + shopId));
    }

    private BigDecimal zeroIfNull(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }
}
