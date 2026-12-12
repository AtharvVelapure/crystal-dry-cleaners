package com.av.laundry_management.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.av.laundry_management.entity.PasswordResetOtp;
import com.av.laundry_management.entity.User;

public interface PasswordResetOtpRepository
        extends JpaRepository<PasswordResetOtp, Long> {

    Optional<PasswordResetOtp> findTopByUserOrderByCreatedAtDesc(User user);

    void deleteAllByUser(User user);
}
