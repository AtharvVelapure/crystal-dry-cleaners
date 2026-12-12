package com.av.laundry_management.Service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.av.laundry_management.dto.ShopAccountCreateRequest;
import com.av.laundry_management.dto.ShopAccountResponse;
import com.av.laundry_management.entity.Shop;
import com.av.laundry_management.entity.User;
import com.av.laundry_management.entity.UserRole;
import com.av.laundry_management.repository.ShopRepository;
import com.av.laundry_management.repository.UserRepository;

@Service
public class AdminUserService {

    private final UserRepository userRepository;
    private final ShopRepository shopRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminUserService(
            UserRepository userRepository,
            ShopRepository shopRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.shopRepository = shopRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public ShopAccountResponse createShopAccount(
            ShopAccountCreateRequest request) {

        if (request.shopId() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Please select a shop");
        }

        if (request.username() == null
                || request.username().trim().length() < 3
                || request.username().trim().length() > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Username must contain between 3 and 100 characters");
        }

        if (request.mobileNumber() == null
                || !request.mobileNumber().trim().matches("\\+?[0-9]{10,15}")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Enter a valid mobile number");
        }

        if (request.password() == null || request.password().length() < 8) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Password must contain at least 8 characters");
        }

        String username = request.username().trim();
        String mobileNumber = request.mobileNumber().trim();

        String email = request.email() == null
                || request.email().isBlank()
                ? null
                : request.email().trim().toLowerCase();

        if (email != null && !email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Enter a valid email address");
        }

        if (userRepository.existsByUsername(username)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Username already exists");
        }

        if (userRepository.existsByMobileNumber(mobileNumber)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Mobile number already exists");
        }

        if (email != null && userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Email already exists");
        }

        Shop shop = shopRepository.findById(request.shopId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Shop not found"));

        if (!shop.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot create an account for an inactive shop");
        }

        if (userRepository.existsByShop_IdAndRole(
                shop.getId(), UserRole.SHOP)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This shop already has a login account");
        }

        User user = new User();

        user.setUsername(username);
        user.setMobileNumber(mobileNumber);
        user.setEmail(email);

        // Never save a plain-text password
        user.setPassword(passwordEncoder.encode(request.password()));

        // Shop accounts always receive the SHOP role
        user.setRole(UserRole.SHOP);
        user.setShop(shop);
        user.setActive(true);

        User savedUser = userRepository.save(user);

        return toResponse(savedUser);
    }

    @Transactional(readOnly = true)
    public List<ShopAccountResponse> getAllShopAccounts() {

        return userRepository
                .findAllByRoleOrderByCreatedAtDesc(UserRole.SHOP)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private ShopAccountResponse toResponse(User user) {

        Shop shop = user.getShop();

        return new ShopAccountResponse(
                user.getId(),
                user.getUsername(),
                user.getMobileNumber(),
                user.getEmail(),
                user.getRole().name(),
                shop != null ? shop.getId() : null,
                shop != null ? shop.getShopName() : null,
                user.isActive(),
                user.getCreatedAt()
        );
    }
}
