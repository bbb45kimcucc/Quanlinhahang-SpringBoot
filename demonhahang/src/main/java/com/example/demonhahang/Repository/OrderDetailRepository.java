package com.example.demonhahang.Repository;

import com.example.demonhahang.Entity.OrderDetail;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

import com.example.demonhahang.Entity.Order;

@Repository
public interface OrderDetailRepository extends JpaRepository<OrderDetail, Long> {
    
List<OrderDetail> findByOrder(Order order);    
List<OrderDetail> findByOrderId(Long orderId);
}