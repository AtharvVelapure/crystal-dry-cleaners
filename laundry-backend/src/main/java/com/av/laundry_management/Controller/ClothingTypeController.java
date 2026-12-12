package com.av.laundry_management.Controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.av.laundry_management.Service.ClothingTypeService;
import com.av.laundry_management.entity.ClothingType;

@RestController
@RequestMapping("/api/clothing-types")
public class ClothingTypeController {

    private final ClothingTypeService clothingTypeService;

    public ClothingTypeController(ClothingTypeService clothingTypeService) {
        this.clothingTypeService = clothingTypeService;
    }

    @GetMapping
    public ResponseEntity<List<ClothingType>> getAllClothingTypes() {
        return ResponseEntity.ok(
                clothingTypeService.getAllClothingTypes());
    }
}