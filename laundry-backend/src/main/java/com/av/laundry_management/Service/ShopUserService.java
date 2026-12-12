package com.av.laundry_management.Service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.av.laundry_management.dto.ShopUserRequest;
import com.av.laundry_management.entity.Shop;
import com.av.laundry_management.entity.User;
import com.av.laundry_management.entity.UserRole;
import com.av.laundry_management.repository.ShopRepository;
import com.av.laundry_management.repository.UserRepository;

@Service
public class ShopUserService {

    private final UserRepository userRepository;
    private final ShopRepository shopRepository;
    private final PasswordEncoder passwordEncoder;

    public ShopUserService(
            UserRepository userRepository,
            ShopRepository shopRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.shopRepository = shopRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public String createShopUser(ShopUserRequest request) {

        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already exists");
        }

        if (userRepository.existsByMobileNumber(request.getMobileNumber())) {
            throw new RuntimeException("Mobile number already exists");
        }

        Shop shop = shopRepository.findById(request.getShopId())
                .orElseThrow(() -> new RuntimeException("Shop not found"));

        if (!shop.isActive()) {
            throw new RuntimeException("Shop is inactive");
        }

        User user = new User();

        user.setUsername(request.getUsername());
        user.setMobileNumber(request.getMobileNumber());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(UserRole.SHOP);
        user.setShop(shop);
        user.setActive(true);

        userRepository.save(user);

        return "Shop account created successfully";
    }
}