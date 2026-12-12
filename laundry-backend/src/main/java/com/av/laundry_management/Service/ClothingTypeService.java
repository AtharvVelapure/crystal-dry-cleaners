package com.av.laundry_management.Service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.av.laundry_management.entity.ClothingType;
import com.av.laundry_management.repository.ClothingTypeRepository;

@Service
public class ClothingTypeService {

    private final ClothingTypeRepository clothingTypeRepository;

    public ClothingTypeService(ClothingTypeRepository clothingTypeRepository) {
        this.clothingTypeRepository = clothingTypeRepository;
    }

    public List<ClothingType> getAllClothingTypes() {
        return clothingTypeRepository.findAllByActiveTrue();
    }
}