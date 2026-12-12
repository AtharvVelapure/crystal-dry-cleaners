package com.av.laundry_management.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.av.laundry_management.entity.Service;

public interface ServiceRepository extends JpaRepository<Service, Long> {

    List<Service> findAllByActiveTrue();
}