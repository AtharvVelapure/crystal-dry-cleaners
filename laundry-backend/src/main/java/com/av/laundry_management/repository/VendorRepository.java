package com.av.laundry_management.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.av.laundry_management.entity.Vendor;
import com.av.laundry_management.entity.Shop;

public interface VendorRepository extends JpaRepository<Vendor, Long> {

    List<Vendor> findAllByShop(Shop shop);

    Optional<Vendor> findByShopAndMobileNumber(Shop shop, String mobileNumber);

    Optional<Vendor> findByIdAndShop(Long id, Shop shop);

    boolean existsByShopAndMobileNumber(Shop shop, String mobileNumber);
}