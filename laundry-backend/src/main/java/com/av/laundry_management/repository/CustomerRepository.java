package com.av.laundry_management.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.av.laundry_management.entity.Customer;
import com.av.laundry_management.entity.Shop;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

    List<Customer> findAllByShop(Shop shop);

    Optional<Customer> findByShopAndMobileNumber(
        Shop shop,
        String mobileNumber
    );

    boolean existsByShopAndMobileNumber(
        Shop shop,
        String mobileNumber
    );
    
    Optional<Customer> findByIdAndShop(Long id, Shop shop);
}
