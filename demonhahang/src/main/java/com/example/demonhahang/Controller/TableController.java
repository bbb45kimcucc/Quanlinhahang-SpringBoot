package com.example.demonhahang.Controller;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demonhahang.Entity.RestaurantTable;
import com.example.demonhahang.Service.TableService; // Import Service

@RestController
@RequestMapping("/api/tables")
@CrossOrigin(origins = "*")
public class TableController {

    @Autowired
    private TableService tableService;

    @GetMapping
    public List<RestaurantTable> getAllTables() {
        return tableService.findAll();
    }

    // ===============================
    // KHÁCH CHỌN BÀN
    // ===============================
    @PostMapping("/{id}/select")
    public ResponseEntity<?> selectTable(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(tableService.selectTable(id));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/{id}/access")
    public ResponseEntity<?> accessTable(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(tableService.markAsReserved(id));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // ===============================
    // SỬA THÔNG TIN BÀN (ADMIN)
    // ===============================
    @PutMapping("/{id}")
    public ResponseEntity<RestaurantTable> updateTable(
            @PathVariable Long id,
            @RequestBody RestaurantTable updatedTable) {

        return tableService.updateTableInfo(id, updatedTable)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

// Sửa lại đoạn này trong TableController.java của má nhé
    @PostMapping("/{id}/reset")
    public ResponseEntity<?> resetTable(
            @PathVariable Long id,
            @RequestParam(required = false) Double amount) { // Thêm @RequestParam để không bị lỗi 400
        try {
            // Gọi Service thực hiện đổi trạng thái bàn và lưu doanh thu cuối
            RestaurantTable table = tableService.resetTable(id, amount);
            return ResponseEntity.ok(table); // Trả về object bàn đã update để Frontend cập nhật UI
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTable(@PathVariable Long id) {
        return tableService.deleteTable(id)
                ? ResponseEntity.noContent().build()
                : ResponseEntity.notFound().build();
    }

    // ===============================
    // LẤY CHI TIẾT BÀN
    // ===============================
    @GetMapping("/{id}")
    public ResponseEntity<RestaurantTable> getTableById(@PathVariable Long id) {
        return tableService.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
