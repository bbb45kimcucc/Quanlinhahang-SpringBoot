package com.example.demonhahang.Repository;

import com.example.demonhahang.Entity.WorkShift;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional; // Quan trọng: Phải dùng java.util

@Repository
public interface WorkShiftRepository extends JpaRepository<WorkShift, Long> {
    Optional<WorkShift> findByUserIdAndStatus(Long userId, String status);
}