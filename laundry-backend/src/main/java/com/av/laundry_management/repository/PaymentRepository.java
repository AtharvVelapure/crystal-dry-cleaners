
package com.av.laundry_management.repository;

import java.util.List;
import java.util.Optional;
import java.math.BigDecimal;
import java.time.LocalDateTime;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.av.laundry_management.entity.Payment;
import com.av.laundry_management.entity.PaymentMethod;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByOrderId(Long orderId);

    boolean existsByOrderId(Long orderId);

    // Total Revenue
    @Query("""
        SELECT COALESCE(SUM(p.amount), 0)
        FROM Payment p
        WHERE (:startDate IS NULL OR p.paymentDate >= :startDate)
        AND (:endDate IS NULL OR p.paymentDate <= :endDate)
        AND (:paymentMethod IS NULL OR p.paymentMethod = :paymentMethod)
    """)
    BigDecimal getTotalRevenue(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            @Param("paymentMethod") PaymentMethod paymentMethod
    );

    // Customer Revenue
    @Query("""
        SELECT COALESCE(SUM(p.amount), 0)
        FROM Payment p
        JOIN p.order o
        WHERE o.customer IS NOT NULL
        AND (:startDate IS NULL OR p.paymentDate >= :startDate)
        AND (:endDate IS NULL OR p.paymentDate <= :endDate)
        AND (:paymentMethod IS NULL OR p.paymentMethod = :paymentMethod)
    """)
    BigDecimal getCustomerRevenue(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            @Param("paymentMethod") PaymentMethod paymentMethod
    );

    // Vendor Revenue
    @Query("""
        SELECT COALESCE(SUM(p.amount), 0)
        FROM Payment p
        JOIN p.order o
        WHERE o.vendor IS NOT NULL
        AND (:startDate IS NULL OR p.paymentDate >= :startDate)
        AND (:endDate IS NULL OR p.paymentDate <= :endDate)
        AND (:paymentMethod IS NULL OR p.paymentMethod = :paymentMethod)
    """)
    BigDecimal getVendorRevenue(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            @Param("paymentMethod") PaymentMethod paymentMethod
    );

    // Shop-wise Revenue
    @Query("""
        SELECT o.shop.id, o.shop.shopName, COALESCE(SUM(p.amount), 0)
        FROM Payment p
        JOIN p.order o
        WHERE (:startDate IS NULL OR p.paymentDate >= :startDate)
        AND (:endDate IS NULL OR p.paymentDate <= :endDate)
        AND (:paymentMethod IS NULL OR p.paymentMethod = :paymentMethod)
        GROUP BY o.shop.id, o.shop.shopName
        ORDER BY o.shop.id
    """)
    List<Object[]> getShopWiseRevenue(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            @Param("paymentMethod") PaymentMethod paymentMethod
    );

    // Payment Method-wise Revenue
    @Query("""
        SELECT p.paymentMethod, COALESCE(SUM(p.amount), 0), COUNT(p.id)
        FROM Payment p
        WHERE (:startDate IS NULL OR p.paymentDate >= :startDate)
        AND (:endDate IS NULL OR p.paymentDate <= :endDate)
        GROUP BY p.paymentMethod
    """)
    List<Object[]> getPaymentMethodRevenue(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );

    // Shop Total Revenue
    @Query("""
        SELECT COALESCE(SUM(p.amount), 0)
        FROM Payment p
        JOIN p.order o
        WHERE o.shop.id = :shopId
        AND (:startDate IS NULL OR p.paymentDate >= :startDate)
        AND (:endDate IS NULL OR p.paymentDate <= :endDate)
        AND (:paymentMethod IS NULL OR p.paymentMethod = :paymentMethod)
    """)
    BigDecimal getShopTotalRevenue(
            @Param("shopId") Long shopId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            @Param("paymentMethod") PaymentMethod paymentMethod
    );

    // Shop Payment Method-wise Revenue
    @Query("""
        SELECT p.paymentMethod, COALESCE(SUM(p.amount), 0), COUNT(p.id)
        FROM Payment p
        JOIN p.order o
        WHERE o.shop.id = :shopId
        AND (:startDate IS NULL OR p.paymentDate >= :startDate)
        AND (:endDate IS NULL OR p.paymentDate <= :endDate)
        GROUP BY p.paymentMethod
    """)
    List<Object[]> getShopPaymentMethodRevenue(
            @Param("shopId") Long shopId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );

    // Shop Customer Revenue
    @Query("""
        SELECT COALESCE(SUM(p.amount), 0)
        FROM Payment p
        JOIN p.order o
        WHERE o.shop.id = :shopId
        AND o.customer IS NOT NULL
        AND (:startDate IS NULL OR p.paymentDate >= :startDate)
        AND (:endDate IS NULL OR p.paymentDate <= :endDate)
    """)
    BigDecimal getShopCustomerRevenue(
            @Param("shopId") Long shopId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );

    // Shop Vendor Revenue
    @Query("""
        SELECT COALESCE(SUM(p.amount), 0)
        FROM Payment p
        JOIN p.order o
        WHERE o.shop.id = :shopId
        AND o.vendor IS NOT NULL
        AND (:startDate IS NULL OR p.paymentDate >= :startDate)
        AND (:endDate IS NULL OR p.paymentDate <= :endDate)
    """)
    BigDecimal getShopVendorRevenue(
            @Param("shopId") Long shopId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );
}
