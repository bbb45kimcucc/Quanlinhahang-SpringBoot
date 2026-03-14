package com.example.demonhahang.Controller;

import java.util.HashMap;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.ResponseEntity;

import java.util.Map;

@RestController
@RequestMapping("/api/statistics") // <--- Đảm bảo đúng base path
public class StatisticsController {

    @GetMapping("/products/popular") // <-- Đây là /api/statistics/products/popular
    public ResponseEntity<?> getPopularProducts() {
        return ResponseEntity.ok(List.of(
                Map.of("name", "Cà phê", "sales", 100),
                Map.of("name", "Trà đào", "sales", 80)
        ));
    }

    @GetMapping("/statistics/daily")
    public ResponseEntity<?> getDailyStats() {
        try {
            Map<String, Object> stats = new HashMap<>();
            // Đây là ví dụ, bạn nên gọi từ Service để tính toán thật
            stats.put("totalRevenue", 500000);
            stats.put("totalOrders", 10);
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
