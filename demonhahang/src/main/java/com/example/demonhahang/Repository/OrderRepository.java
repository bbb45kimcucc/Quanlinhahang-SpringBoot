package com.example.demonhahang.Repository;

import com.example.demonhahang.Entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    
    @Query("SELECT COUNT(o), SUM(o.totalAmount) FROM Order o " +
           "WHERE o.user.id = :userId AND o.checkInTime >= :startTime AND o.status = 'PAID'")
    Object[] getShiftStats(@Param("userId") Long userId, @Param("startTime") LocalDateTime startTime);

    Optional<Order> findFirstByTable_IdAndStatus(Long tableId, String status);

    List<Order> findAllByOrderByIdDesc();
}