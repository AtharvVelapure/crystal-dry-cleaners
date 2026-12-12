package com.av.laundry_management.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.av.laundry_management.dto.OrderRequest;
import com.av.laundry_management.dto.OrderItemRequest;
import com.av.laundry_management.dto.OrderResponse;
import com.av.laundry_management.dto.OrderItemResponse;

import com.av.laundry_management.entity.User;
import com.av.laundry_management.entity.UserRole;
import com.av.laundry_management.entity.Shop;
import com.av.laundry_management.entity.Customer;
import com.av.laundry_management.entity.Vendor;
import com.av.laundry_management.entity.ClothingType;
import com.av.laundry_management.entity.Order;
import com.av.laundry_management.entity.OrderItem;
import com.av.laundry_management.entity.OrderStatus;
import com.av.laundry_management.entity.Payment;
import com.av.laundry_management.entity.PaymentMethod;
import com.av.laundry_management.repository.UserRepository;
import com.av.laundry_management.repository.CustomerRepository;
import com.av.laundry_management.repository.VendorRepository;
import com.av.laundry_management.repository.ClothingTypeRepository;
import com.av.laundry_management.repository.ServiceRepository;
import com.av.laundry_management.repository.OrderRepository;
import com.av.laundry_management.repository.OrderItemRepository;
import com.av.laundry_management.repository.PaymentRepository;

@Service
public class OrderService {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final VendorRepository vendorRepository;
    private final ClothingTypeRepository clothingTypeRepository;
    private final ServiceRepository serviceRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PaymentRepository paymentRepository;

    public OrderService(
            UserRepository userRepository,
            CustomerRepository customerRepository,
            VendorRepository vendorRepository,
            ClothingTypeRepository clothingTypeRepository,
            ServiceRepository serviceRepository,
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            PaymentRepository paymentRepository) {

        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
        this.vendorRepository = vendorRepository;
        this.clothingTypeRepository = clothingTypeRepository;
        this.serviceRepository = serviceRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.paymentRepository = paymentRepository;
    }

    private User getShopUser(String username) {

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() != UserRole.SHOP || user.getShop() == null) {
            throw new RuntimeException("Only shop users can create orders");
        }

        return user;
    }

    @Transactional
    public OrderResponse createOrder(OrderRequest request, String username) {

        User user = getShopUser(username);
        Shop shop = user.getShop();

        // Validate customer or vendor selection

        if ((request.getCustomerId() == null && request.getVendorId() == null)
                || (request.getCustomerId() != null && request.getVendorId() != null)) {

            throw new RuntimeException(
                    "Select either a customer or a vendor");
        }

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new RuntimeException("At least one order item is required");
        }

        // Create order

        Order order = new Order();

        order.setShop(shop);
        order.setOrderNumber("ORD-" + UUID.randomUUID());
        order.setOrderStatus(
                com.av.laundry_management.entity.OrderStatus.RECEIVED);

        order.setTotalAmount(BigDecimal.ZERO);

        if (request.getExpectedDelivery() != null) {
            order.setExpectedDelivery(request.getExpectedDelivery());
        }

        // Validate customer ownership

        if (request.getCustomerId() != null) {

            Customer customer = customerRepository
                    .findByIdAndShop(request.getCustomerId(), shop)
                    .orElseThrow(() -> new RuntimeException(
                            "Customer not found in your shop"));

            order.setCustomer(customer);
        }

        // Validate vendor ownership

        if (request.getVendorId() != null) {

            Vendor vendor = vendorRepository
                    .findByIdAndShop(request.getVendorId(), shop)
                    .orElseThrow(() -> new RuntimeException(
                            "Vendor not found in your shop"));

            order.setVendor(vendor);
        }

        order = orderRepository.save(order);

        // Process order items

        BigDecimal totalAmount = BigDecimal.ZERO;

        for (OrderItemRequest itemRequest : request.getItems()) {

            if (itemRequest.getClothingTypeId() == null
                    || itemRequest.getServiceId() == null
                    || itemRequest.getQuantity() == null
                    || itemRequest.getUnitPrice() == null) {

                throw new RuntimeException("All order item fields are required");
            }

            if (itemRequest.getQuantity() <= 0) {
                throw new RuntimeException("Quantity must be greater than zero");
            }

            if (itemRequest.getUnitPrice().compareTo(BigDecimal.ZERO) < 0) {
                throw new RuntimeException("Unit price cannot be negative");
            }

            ClothingType clothingType = clothingTypeRepository
                    .findById(itemRequest.getClothingTypeId())
                    .orElseThrow(() -> new RuntimeException(
                            "Clothing type not found"));

            if (!clothingType.isActive()) {
                throw new RuntimeException("Clothing type is inactive");
            }

            com.av.laundry_management.entity.Service service =
                    serviceRepository.findById(itemRequest.getServiceId())
                    .orElseThrow(() -> new RuntimeException(
                            "Service not found"));

            if (!service.isActive()) {
                throw new RuntimeException("Service is inactive");
            }

            BigDecimal lineTotal = itemRequest.getUnitPrice()
                    .multiply(BigDecimal.valueOf(itemRequest.getQuantity()));

            OrderItem orderItem = new OrderItem();

            orderItem.setOrder(order);
            orderItem.setClothingType(clothingType);
            orderItem.setService(service);
            orderItem.setQuantity(itemRequest.getQuantity());
            orderItem.setUnitPrice(itemRequest.getUnitPrice());
            orderItem.setLineTotal(lineTotal);

            orderItemRepository.save(orderItem);

            totalAmount = totalAmount.add(lineTotal);
        }

        // Update final order amount

        order.setTotalAmount(totalAmount);

        order = orderRepository.save(order);

        return mapToResponse(order);
    }

    private OrderResponse mapToResponse(Order order) {

        OrderResponse response = new OrderResponse();

        response.setId(order.getId());
        response.setShopId(order.getShop().getId());
        response.setOrderNumber(order.getOrderNumber());

        if (order.getCustomer() != null) {
            response.setCustomerId(order.getCustomer().getId());
            response.setCustomerName(
                    order.getCustomer().getCustomerName());
        }

        if (order.getVendor() != null) {
            response.setVendorId(order.getVendor().getId());
            response.setVendorName(
                    order.getVendor().getBusinessName());
        }

        response.setOrderDate(order.getOrderDate());
        response.setExpectedDelivery(order.getExpectedDelivery());
        response.setActualDelivery(order.getActualDelivery());
        response.setTotalAmount(order.getTotalAmount());
        response.setOrderStatus(order.getOrderStatus());

        response.setPaid(
                paymentRepository.existsByOrderId(order.getId()));

        List<OrderItemResponse> itemResponses = new ArrayList<>();

        for (OrderItem item : orderItemRepository.findAllByOrder(order)) {

            OrderItemResponse itemResponse = new OrderItemResponse();

            itemResponse.setId(item.getId());

            itemResponse.setClothingTypeId(
                    item.getClothingType().getId());

            itemResponse.setClothingTypeName(
                    item.getClothingType().getName());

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
    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders(String username) {

        User user = getShopUser(username);

        List<Order> orders = orderRepository.findAllByShop(user.getShop());

        List<OrderResponse> responses = new ArrayList<>();

        for (Order order : orders) {
            responses.add(mapToResponse(order));
        }

        return responses;
    }
    
    public OrderResponse updateOrderStatus(
            Long orderId,
            OrderStatus newStatus,
            String username) {

        User user = getShopUser(username);

        if (newStatus == null) {
            throw new RuntimeException("Order status is required");
        }

        Order order = orderRepository.findByIdAndShop(orderId, user.getShop())
                .orElseThrow(() -> new RuntimeException(
                        "Order not found in your shop"));

        order.setOrderStatus(newStatus);

        if (newStatus == OrderStatus.DELIVERED) {
            order.setActualDelivery(LocalDateTime.now());
        }

        orderRepository.save(order);

        return mapToResponse(order);
    }
    
    @Transactional
    public OrderResponse deliverOrderAndRecordPayment(
            Long orderId,
            PaymentMethod paymentMethod,
            String username) {

        User user = getShopUser(username);

        if (paymentMethod == null) {
            throw new RuntimeException("Payment method is required");
        }

        Order order = orderRepository.findByIdAndShop(orderId, user.getShop())
                .orElseThrow(() ->
                        new RuntimeException("Order not found in your shop"));

        if (order.getOrderStatus() == OrderStatus.DELIVERED) {
            throw new RuntimeException("Order is already delivered");
        }

        if (order.getOrderStatus() == OrderStatus.CANCELLED) {
            throw new RuntimeException("Cancelled order cannot be delivered");
        }

        if (paymentRepository.existsByOrderId(orderId)) {
            throw new RuntimeException("Payment already recorded for this order");
        }

        // Update order status
        order.setOrderStatus(OrderStatus.DELIVERED);
        order.setActualDelivery(LocalDateTime.now());

        orderRepository.save(order);

        // Create payment record
        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setAmount(order.getTotalAmount());
        payment.setPaymentMethod(paymentMethod);

        paymentRepository.save(payment);

        return mapToResponse(order);
    }
}
