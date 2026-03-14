package com.example.demonhahang.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import com.example.demonhahang.Entity.Order;
import com.example.demonhahang.Entity.RestaurantTable;
import com.example.demonhahang.Repository.TableRepository;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class TableService {

    @Autowired
    private TableRepository tableRepository;
    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    public List<RestaurantTable> findAll() {
        return tableRepository.findAll();
    }

    public RestaurantTable selectTable(Long tableId) {

        RestaurantTable table = tableRepository.findById(tableId)
                .orElseThrow(() -> new RuntimeException("Table not found"));

        if (!"EMPTY".equals(table.getStatus())) {
            throw new RuntimeException("Table is not available");
        }

        table.setStatus("SELECTING");
        return tableRepository.save(table);
    }

// Thêm hàm này vào TableService.java
    public RestaurantTable resetTable(Long id, Double amount) {
        RestaurantTable table = tableRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bàn với ID: " + id));

        // 1. Chuyển trạng thái về TRỐNG
        table.setStatus("AVAILABLE");

        // 2. Lưu lại số tiền đơn cuối (nếu má có trường lastOrderTotal trong Entity RestaurantTable)
        if (amount != null) {
            table.setLastOrderTotal(amount);
        }

        RestaurantTable savedTable = tableRepository.save(table);
        return savedTable;
    }

    public void attachOrder(RestaurantTable table, Order order) {
        table.setCurrentOrder(order);
        table.setStatus("OCCUPIED");
        tableRepository.save(table);
    }

    public void releaseTable(Long tableId) {

        RestaurantTable table = tableRepository.findById(tableId)
                .orElseThrow(() -> new RuntimeException("Table not found"));

        table.setCurrentOrder(null);
        table.setStatus("EMPTY");

        tableRepository.save(table);
    }
// Trong TableService.java

    public RestaurantTable markAsReserved(Long id) {
        RestaurantTable table = tableRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bàn"));

        // Kiểm tra nếu bàn đang trống (Dùng "AVAILABLE" hoặc "EMPTY" tùy theo DB của bạn)
        if ("AVAILABLE".equals(table.getStatus()) || "EMPTY".equals(table.getStatus())) {
            table.setStatus("RESERVED"); // Chuyển sang trạng thái chờ (Màu vàng)
            RestaurantTable savedTable = tableRepository.save(table);

            Map<String, Object> message = new HashMap<>();
            message.put("type", "TABLE_UPDATE");
            message.put("payload", savedTable);

            // Gửi tín hiệu đến giao diện nhân viên
            messagingTemplate.convertAndSend("/topic/tables", message);

            return savedTable;
        }

        // CẦN DÒNG NÀY ĐỂ HẾT LỖI GẠCH ĐỎ:
        return table;
    }

    public Optional<RestaurantTable> findById(Long id) {
        return tableRepository.findById(id);
    }

    public Optional<RestaurantTable> updateTableInfo(Long id, RestaurantTable updatedTable) {

        return tableRepository.findById(id).map(table -> {
            table.setName(updatedTable.getName());
            table.setCapacity(updatedTable.getCapacity());
            table.setStatus(updatedTable.getStatus());
            return tableRepository.save(table);
        });
    }

    public boolean deleteTable(Long id) {
        if (tableRepository.existsById(id)) {
            tableRepository.deleteById(id);
            return true;
        }
        return false;
    }

    public void updateTableStatus(Long tableId, String newStatus) {
        // Tìm bàn, nếu không thấy thì trả về null
        RestaurantTable table = tableRepository.findById(tableId).orElse(null);

        if (table != null) {
            // Cập nhật trạng thái mới
            table.setStatus(newStatus);
            // Lưu xuống Database
            tableRepository.save(table);
        }
    }
}
