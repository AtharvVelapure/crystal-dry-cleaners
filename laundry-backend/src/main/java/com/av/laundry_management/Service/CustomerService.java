package com.av.laundry_management.Service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.av.laundry_management.dto.CustomerRequest;
import com.av.laundry_management.entity.Customer;
import com.av.laundry_management.entity.User;
import com.av.laundry_management.repository.CustomerRepository;
import com.av.laundry_management.repository.UserRepository;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;

    public CustomerService(
            CustomerRepository customerRepository,
            UserRepository userRepository) {
        this.customerRepository = customerRepository;
        this.userRepository = userRepository;
    }

    public Customer createCustomer(CustomerRequest request, String username) {

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() == null
                || !user.getRole().name().equals("SHOP")
                || user.getShop() == null) {
            throw new RuntimeException("Only shop users can create customers");
        }

        // Check whether this customer already exists in this shop
        return customerRepository.findByShopAndMobileNumber(
                user.getShop(), request.getMobileNumber())
                .orElseGet(() -> {
                    Customer customer = new Customer();
                    customer.setShop(user.getShop());
                    customer.setCustomerName(request.getCustomerName());
                    customer.setMobileNumber(request.getMobileNumber());
                    customer.setAddress(request.getAddress());

                    return customerRepository.save(customer);
                });
    }
    
    public List<Customer> getAllCustomers(String username) {

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() == null
                || !user.getRole().name().equals("SHOP")
                || user.getShop() == null) {
            throw new RuntimeException("Only shop users can view customers");
        }

        return customerRepository.findAllByShop(user.getShop());
    }
    
    public Customer searchCustomerByMobile(
            String mobileNumber, String username) {

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() == null
                || !user.getRole().name().equals("SHOP")
                || user.getShop() == null) {
            throw new RuntimeException("Only shop users can search customers");
        }

        return customerRepository.findByShopAndMobileNumber(
                user.getShop(), mobileNumber
        ).orElseThrow(() -> new RuntimeException("Customer not found"));
    }
    
    public Customer updateCustomer(
            Long customerId,
            CustomerRequest request,
            String username) {

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() == null
                || !user.getRole().name().equals("SHOP")
                || user.getShop() == null) {
            throw new RuntimeException("Only shop users can update customers");
        }

        Customer customer = customerRepository.findByIdAndShop(
                customerId, user.getShop()
        ).orElseThrow(() -> new RuntimeException("Customer not found"));

        customer.setCustomerName(request.getCustomerName());
        customer.setMobileNumber(request.getMobileNumber());
        customer.setAddress(request.getAddress());

        return customerRepository.save(customer);
    }
}
