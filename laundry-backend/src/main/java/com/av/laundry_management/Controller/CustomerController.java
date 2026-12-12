package com.av.laundry_management.Controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.av.laundry_management.Service.CustomerService;
import com.av.laundry_management.dto.CustomerRequest;
import com.av.laundry_management.entity.Customer;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    @PostMapping
    public ResponseEntity<Customer> createCustomer(
            @RequestBody CustomerRequest request,
            Authentication authentication) {

        Customer customer = customerService.createCustomer(
                request,
                authentication.getName()
        );

        return ResponseEntity.ok(customer);
    }
    
    @GetMapping
    public ResponseEntity<List<Customer>> getAllCustomers(
            Authentication authentication) {

        List<Customer> customers = customerService.getAllCustomers(
                authentication.getName()
        );

        return ResponseEntity.ok(customers);
    }
    
    @GetMapping("/search")
    public ResponseEntity<Customer> searchCustomerByMobile(
            @RequestParam String mobileNumber,
            Authentication authentication) {

        Customer customer = customerService.searchCustomerByMobile(
                mobileNumber,
                authentication.getName()
        );

        return ResponseEntity.ok(customer);
    }
    
    @PutMapping("/{customerId}")
    public ResponseEntity<Customer> updateCustomer(
            @PathVariable Long customerId,
            @RequestBody CustomerRequest request,
            Authentication authentication) {

        Customer customer = customerService.updateCustomer(
                customerId,
                request,
                authentication.getName()
        );

        return ResponseEntity.ok(customer);
    }
}
