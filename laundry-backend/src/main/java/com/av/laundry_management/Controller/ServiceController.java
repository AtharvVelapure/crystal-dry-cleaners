package com.av.laundry_management.Controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.av.laundry_management.Service.LaundryService;

@RestController
@RequestMapping("/api/services")
public class ServiceController {

    private final LaundryService laundryService;

    public ServiceController(LaundryService laundryService) {
        this.laundryService = laundryService;
    }

    @GetMapping
    public ResponseEntity<List<com.av.laundry_management.entity.Service>> getAllServices() {
        return ResponseEntity.ok(laundryService.getAllServices());
    }
}