
package com.av.laundry_management.repository;

import java.util.List;
import java.util.Optional;
import java.time.LocalDateTime;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.av.laundry_management.entity.Order;
import com.av.laundry_management.entity.Shop;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findAllByShop(Shop shop);

    Optional<Order> findByIdAndShop(Long id, Shop shop);

    boolean existsByOrderNumber(String orderNumber);

    // Total Orders
    @Query("""
        SELECT COUNT(o)
        FROM Order o
        WHERE (:startDate IS NULL OR o.orderDate >= :startDate)
        AND (:endDate IS NULL OR o.orderDate <= :endDate)
    """)
    Long countOrdersBetween(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );

    // Paid Orders
    @Query("""
        SELECT COUNT(o)
        FROM Order o
        WHERE (:startDate IS NULL OR o.orderDate >= :startDate)
        AND (:endDate IS NULL OR o.orderDate <= :endDate)
        AND EXISTS (
            SELECT p.id FROM Payment p
            WHERE p.order = o
        )
    """)
    Long countPaidOrdersBetween(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );

    // Unpaid Orders
    @Query("""
        SELECT COUNT(o)
        FROM Order o
        WHERE (:startDate IS NULL OR o.orderDate >= :startDate)
        AND (:endDate IS NULL OR o.orderDate <= :endDate)
        AND NOT EXISTS (
            SELECT p.id FROM Payment p
            WHERE p.order = o
        )
    """)
    Long countUnpaidOrdersBetween(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );

    // Shop Total Orders
    @Query("""
        SELECT COUNT(o)
        FROM Order o
        WHERE o.shop.id = :shopId
        AND (:startDate IS NULL OR o.orderDate >= :startDate)
        AND (:endDate IS NULL OR o.orderDate <= :endDate)
    """)
    Long countOrdersByShop(
            @Param("shopId") Long shopId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );

    // Shop Paid Orders
    @Query("""
        SELECT COUNT(o)
        FROM Order o
        WHERE o.shop.id = :shopId
        AND (:startDate IS NULL OR o.orderDate >= :startDate)
        AND (:endDate IS NULL OR o.orderDate <= :endDate)
        AND EXISTS (
            SELECT p.id FROM Payment p
            WHERE p.order = o
        )
    """)
    Long countPaidOrdersByShop(
            @Param("shopId") Long shopId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );

    // Shop Unpaid Orders
    @Query("""
        SELECT COUNT(o)
        FROM Order o
        WHERE o.shop.id = :shopId
        AND (:startDate IS NULL OR o.orderDate >= :startDate)
        AND (:endDate IS NULL OR o.orderDate <= :endDate)
        AND NOT EXISTS (
            SELECT p.id FROM Payment p
            WHERE p.order = o
        )
    """)
    Long countUnpaidOrdersByShop(
            @Param("shopId") Long shopId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );
}
