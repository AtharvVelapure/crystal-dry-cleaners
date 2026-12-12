package com.av.laundry_management.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.av.laundry_management.entity.ClothingType;

public interface ClothingTypeRepository
        extends JpaRepository<ClothingType, Long> {

    List<ClothingType> findAllByActiveTrue();
}