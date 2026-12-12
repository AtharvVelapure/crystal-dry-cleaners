package com.av.laundry_management.Service;

import java.util.List;

import com.av.laundry_management.repository.ServiceRepository;

@org.springframework.stereotype.Service
public class LaundryService {

    private final ServiceRepository serviceRepository;

    public LaundryService(ServiceRepository serviceRepository) {
        this.serviceRepository = serviceRepository;
    }

    public List<com.av.laundry_management.entity.Service> getAllServices() {
        return serviceRepository.findAllByActiveTrue();
    }
}