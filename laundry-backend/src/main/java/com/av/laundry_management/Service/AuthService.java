package com.av.laundry_management.Service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.av.laundry_management.entity.User;
import com.av.laundry_management.repository.UserRepository;
import com.av.laundry_management.Secutiry.JwtService;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public LoginResponse login(String username, String password) {

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Invalid username or password"));

        if (!user.isActive()) {
            throw new RuntimeException("Your account is inactive");
        }

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid username or password");
        }

        String token = jwtService.generateToken(user.getUsername());

        Long shopId = null;

        if (user.getShop() != null) {
            shopId = user.getShop().getId();
        }

        return new LoginResponse(
                token,
                user.getUsername(),
                user.getRole().name(),
                shopId
        );
    }

    public record LoginResponse(
            String token,
            String username,
            String role,
            Long shopId
    ) {}
}