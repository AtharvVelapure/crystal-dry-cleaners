package com.av.laundry_management.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.av.laundry_management.entity.Shop;

public interface ShopRepository extends JpaRepository<Shop, Long> {
	
	

}