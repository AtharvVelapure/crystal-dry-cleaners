
package com.av.laundry_management.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.av.laundry_management.entity.PasswordResetOtp;
import com.av.laundry_management.entity.User;
import com.av.laundry_management.repository.PasswordResetOtpRepository;
import com.av.laundry_management.repository.UserRepository;

@Service
public class PasswordResetService {

    private final UserRepository userRepository;
    private final PasswordResetOtpRepository otpRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    private final SecureRandom secureRandom = new SecureRandom();

    public PasswordResetService(
            UserRepository userRepository,
            PasswordResetOtpRepository otpRepository,
            PasswordEncoder passwordEncoder,
            EmailService emailService) {

        this.userRepository = userRepository;
        this.otpRepository = otpRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    @Transactional
    public void sendResetOtp(String email) {

        Optional<User> optionalUser = userRepository.findByEmail(email);

        if (optionalUser.isEmpty()) {
            return;
        }

        User user = optionalUser.get();

        otpRepository.deleteAllByUser(user);

        int otpNumber = 100000 + secureRandom.nextInt(900000);
        String otp = String.valueOf(otpNumber);

        PasswordResetOtp resetOtp = new PasswordResetOtp();
        resetOtp.setUser(user);
        resetOtp.setOtpHash(passwordEncoder.encode(otp));
        resetOtp.setExpiresAt(LocalDateTime.now().plusMinutes(5));
        resetOtp.setAttempts(0);
        resetOtp.setVerified(false);

        otpRepository.save(resetOtp);

        emailService.sendEmail(
                email,
                "Crystal Dry Cleaners - Password Reset OTP",
                "Your password reset OTP is: " + otp
                + "\n\nThis OTP is valid for 5 minutes."
                + "\nDo not share this OTP with anyone."
        );
    }

    @Transactional
    public boolean verifyOtp(String email, String enteredOtp) {

        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            return false;
        }

        PasswordResetOtp resetOtp =
                otpRepository.findTopByUserOrderByCreatedAtDesc(user)
                        .orElse(null);

        if (resetOtp == null || resetOtp.isVerified()) {
            return false;
        }

        if (resetOtp.getExpiresAt().isBefore(LocalDateTime.now())) {
            return false;
        }

        if (resetOtp.getAttempts() >= 5) {
            return false;
        }

        if (!passwordEncoder.matches(enteredOtp, resetOtp.getOtpHash())) {
            resetOtp.setAttempts(resetOtp.getAttempts() + 1);
            return false;
        }

        resetOtp.setVerified(true);
        return true;
    }


@Transactional
public boolean resetPassword(
        String email,
        String enteredOtp,
        String newPassword) {

    User user = userRepository.findByEmail(email).orElse(null);

    if (user == null) {
        return false;
    }

    PasswordResetOtp resetOtp =
            otpRepository.findTopByUserOrderByCreatedAtDesc(user)
                    .orElse(null);

    if (resetOtp == null) {
        return false;
    }

    // OTP must already be verified
    if (!resetOtp.isVerified()) {
        return false;
    }

    // Check OTP expiration
    if (resetOtp.getExpiresAt().isBefore(LocalDateTime.now())) {
        return false;
    }

    // Check maximum attempts
    if (resetOtp.getAttempts() >= 5) {
        return false;
    }

    // Verify the OTP again
    if (!passwordEncoder.matches(enteredOtp, resetOtp.getOtpHash())) {
        return false;
    }

    // Update password
    user.setPassword(passwordEncoder.encode(newPassword));

    userRepository.save(user);

    // Delete used OTP
    otpRepository.delete(resetOtp);

    return true;
}

}
