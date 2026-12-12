package com.av.laundry_management.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.av.laundry_management.entity.Order;
import com.av.laundry_management.entity.OrderItem;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    List<OrderItem> findAllByOrder(Order order);
}