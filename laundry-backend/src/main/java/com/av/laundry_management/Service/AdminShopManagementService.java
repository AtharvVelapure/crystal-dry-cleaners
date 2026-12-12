package com.av.laundry_management.Service;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.av.laundry_management.dto.AdminShopCreateRequest;
import com.av.laundry_management.dto.AdminShopCreateResponse;
import com.av.laundry_management.dto.AdminShopResponse;
import com.av.laundry_management.dto.ShopAccountResponse;

import com.av.laundry_management.entity.Shop;
import com.av.laundry_management.entity.User;
import com.av.laundry_management.entity.UserRole;

import com.av.laundry_management.repository.ShopRepository;
import com.av.laundry_management.repository.UserRepository;

@Service
public class AdminShopManagementService {

    private final ShopRepository shopRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminShopManagementService(
            ShopRepository shopRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.shopRepository = shopRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public AdminShopCreateResponse createShopWithAccount(
            AdminShopCreateRequest request) {

        // 1. Validate shop details

        if (request.shopName() == null
                || request.shopName().isBlank()
                || request.shopName().trim().length() > 100) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Shop name is required and must not exceed 100 characters");
        }

        if (request.address() == null
                || request.address().isBlank()
                || request.address().trim().length() > 255) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Valid shop address is required");
        }

        if (request.phoneNumber() == null
                || !request.phoneNumber().trim()
                        .matches("\\+?[0-9]{10,14}")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Enter a valid shop phone number");
        }

        // 2. Validate account details

        if (request.username() == null
                || request.username().trim().length() < 3
                || request.username().trim().length() > 100) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Username must contain between 3 and 100 characters");
        }

        if (request.mobileNumber() == null
                || !request.mobileNumber().trim()
                        .matches("\\+?[0-9]{10,14}")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Enter a valid account mobile number");
        }

        if (request.password() == null
                || request.password().length() < 8
                || request.password().length() > 72) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Password must contain between 8 and 72 characters");
        }

        String shopName = request.shopName().trim();
        String address = request.address().trim();
        String phoneNumber = request.phoneNumber().trim();

        String username = request.username().trim();
        String mobileNumber = request.mobileNumber().trim();

        String email = request.email() == null
                || request.email().isBlank()
                ? null
                : request.email().trim().toLowerCase();

        if (email != null && !email.matches(
                "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Enter a valid email address");
        }

        // 3. Check duplicate account information

        if (userRepository.existsByUsername(username)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Username already exists");
        }

        if (userRepository.existsByMobileNumber(mobileNumber)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Account mobile number already exists");
        }

        if (email != null && userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already exists");
        }

        // 4. Create and save shop

        Shop shop = new Shop();

        shop.setShopName(shopName);
        shop.setAddress(address);
        shop.setPhoneNumber(phoneNumber);
        shop.setActive(true);

        // Database automatically generates the shop ID
        Shop savedShop = shopRepository.save(shop);

        // 5. Create shop login account

        User user = new User();

        user.setUsername(username);
        user.setMobileNumber(mobileNumber);
        user.setEmail(email);

        // Store encrypted password, never plain text
        user.setPassword(passwordEncoder.encode(request.password()));

        user.setRole(UserRole.SHOP);
        user.setShop(savedShop);
        user.setActive(true);

        User savedUser = userRepository.save(user);

        // 6. Prepare shop response

        AdminShopResponse shopResponse = new AdminShopResponse();

        shopResponse.setId(savedShop.getId());
        shopResponse.setShopName(savedShop.getShopName());
        shopResponse.setAddress(savedShop.getAddress());
        shopResponse.setPhoneNumber(savedShop.getPhoneNumber());
        shopResponse.setActive(savedShop.isActive());

        // 7. Prepare account response

        ShopAccountResponse accountResponse =
                new ShopAccountResponse(
                        savedUser.getId(),
                        savedUser.getUsername(),
                        savedUser.getMobileNumber(),
                        savedUser.getEmail(),
                        savedUser.getRole().name(),
                        savedShop.getId(),
                        savedShop.getShopName(),
                        savedUser.isActive(),
                        savedUser.getCreatedAt()
                );

        return new AdminShopCreateResponse(
                shopResponse,
                accountResponse
        );
    }
}

