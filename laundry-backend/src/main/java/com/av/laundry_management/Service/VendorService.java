package com.av.laundry_management.Service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.av.laundry_management.dto.VendorRequest;
import com.av.laundry_management.entity.User;
import com.av.laundry_management.entity.Vendor;
import com.av.laundry_management.repository.UserRepository;
import com.av.laundry_management.repository.VendorRepository;

@Service
public class VendorService {

    private final VendorRepository vendorRepository;
    private final UserRepository userRepository;

    public VendorService(VendorRepository vendorRepository,
                         UserRepository userRepository) {
        this.vendorRepository = vendorRepository;
        this.userRepository = userRepository;
    }

    private User getShopUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() != com.av.laundry_management.entity.UserRole.SHOP
                || user.getShop() == null) {
            throw new RuntimeException("Only shop users can manage vendors");
        }

        return user;
    }

    public Vendor createVendor(VendorRequest request, String username) {

        User user = getShopUser(username);

        return vendorRepository
                .findByShopAndMobileNumber(user.getShop(), request.getMobileNumber())
                .orElseGet(() -> {
                    Vendor vendor = new Vendor();
                    vendor.setShop(user.getShop());
                    vendor.setBusinessName(request.getBusinessName());
                    vendor.setContactPerson(request.getContactPerson());
                    vendor.setMobileNumber(request.getMobileNumber());
                    vendor.setAddress(request.getAddress());

                    return vendorRepository.save(vendor);
                });
    }

    public List<Vendor> getAllVendors(String username) {
        User user = getShopUser(username);
        return vendorRepository.findAllByShop(user.getShop());
    }

    public Vendor searchVendorByMobile(String mobileNumber, String username) {
        User user = getShopUser(username);

        return vendorRepository
                .findByShopAndMobileNumber(user.getShop(), mobileNumber)
                .orElseThrow(() -> new RuntimeException("Vendor not found"));
    }

    public Vendor updateVendor(Long vendorId, VendorRequest request, String username) {
        User user = getShopUser(username);

        Vendor vendor = vendorRepository
                .findByIdAndShop(vendorId, user.getShop())
                .orElseThrow(() -> new RuntimeException("Vendor not found"));

        vendor.setBusinessName(request.getBusinessName());
        vendor.setContactPerson(request.getContactPerson());
        vendor.setMobileNumber(request.getMobileNumber());
        vendor.setAddress(request.getAddress());

        return vendorRepository.save(vendor);
    }
}