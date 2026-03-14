package com.example.demonhahang.Repository;

import com.example.demonhahang.Entity.RestaurantTable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import jakarta.persistence.LockModeType;
import jakarta.transaction.Transactional;
import java.util.Optional;

@Repository
public interface TableRepository extends JpaRepository<RestaurantTable, Long> {

    // 1. Hàm tìm để khóa bàn (Tránh nhiều người đặt cùng lúc)
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT t FROM RestaurantTable t WHERE t.id = :id")
    Optional<RestaurantTable> findByIdForUpdate(@Param("id") Long id);

    // 2. Hàm cập nhật trạng thái (Dòng này đã ĐỦ VÀ ĐÚNG)
    @Modifying
    @Transactional
    @Query("UPDATE RestaurantTable t SET t.status = :status WHERE t.id = :id")
    void updateTableStatus(@Param("id") Long id, @Param("status") String status);

}