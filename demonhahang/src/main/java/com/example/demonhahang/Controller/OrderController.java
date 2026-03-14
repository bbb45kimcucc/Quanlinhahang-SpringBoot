package com.example.demonhahang.Controller;

import com.example.demonhahang.Entity.Order;
import com.example.demonhahang.Service.OrderService;
import com.example.demonhahang.Service.TableService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @Autowired
    private TableService tableService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    // 1️⃣ MỞ BÀN
    @PostMapping("/open/{tableId}")
    public ResponseEntity<?> openTable(@PathVariable Long tableId) {
        try {
            Order newOrder = orderService.openTable(tableId);
            Map<String, Object> response = Map.of(
                    "type", "SERVER_OPEN_TABLE",
                    "tableId", tableId,
                    "orderId", newOrder.getId(),
                    "tableName", newOrder.getTableName(),
                    "status", "OCCUPIED"
            );
            messagingTemplate.convertAndSend("/topic/table-updates", response);
            return ResponseEntity.ok(newOrder);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 2️⃣ XÁC NHẬN GỌI MÓN
    @PostMapping("/{tableId}/confirm-order")
    public ResponseEntity<?> confirmOrder(@PathVariable Long tableId, @RequestBody List<Map<String, Object>> items) {
        try {
            Order updatedOrder = orderService.addItemsToOrder(tableId, items);
            tableService.updateTableStatus(tableId, "OCCUPIED");
            messagingTemplate.convertAndSend("/topic/table-updates", Map.of(
                    "type", "ORDER_ACCEPTED",
                    "tableId", tableId
            ));
            return ResponseEntity.ok(updatedOrder);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Lỗi hệ thống: " + e.getMessage());
        }
    }

    @PostMapping("/{orderId}/confirm-cash-payment")
    public ResponseEntity<?> confirmCashPayment(@PathVariable Long orderId, @RequestBody Map<String, Object> payload) {
        try {
            // 1. Bốc dữ liệu từ cái "túi" payload mà React gửi lên
            String method = payload.getOrDefault("method", "CASH").toString();

            Long staffId = null;
            if (payload.get("staffId") != null) {
                staffId = Long.parseLong(payload.get("staffId").toString());
            }

            String staffName = payload.getOrDefault("staffName", "Nhân viên").toString();

            Order completedOrder = orderService.checkout(orderId, method, staffId, staffName);

            messagingTemplate.convertAndSend("/topic/order-updates", completedOrder);

            return ResponseEntity.ok(completedOrder);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Lỗi: " + e.getMessage());
        }
    }

    @GetMapping("/history")
    public ResponseEntity<?> getOrderHistory() {
        try {
            List<Order> orders = orderService.findAll();
            List<Map<String, Object>> result = orders.stream().map(order -> {
                Map<String, Object> map = new HashMap<>();
                map.put("id", order.getId());

                // ĐỔI TÊN KEY Ở ĐÂY ĐỂ KHỚP VỚI ADMIN:
                map.put("tableNumber", order.getTableName() != null ? order.getTableName() : "Mang về");
                map.put("orderDate", order.getCheckInTime());

                map.put("totalAmount", order.getTotalAmount() != null ? order.getTotalAmount() : 0);
                map.put("status", order.getStatus());
                map.put("paymentStatus", "PAID".equals(order.getStatus()) ? "HOÀN THÀNH" : "CHỜ");
                map.put("checkOutTime", order.getCheckOutTime());
                map.put("paymentMethod", order.getPaymentMethod());
                map.put("staffId", order.getStaffId());
                map.put("staffName", order.getStaffName() != null ? order.getStaffName() : "Hệ thống");

                // Giữ nguyên phần details...
                List<Map<String, Object>> details = order.getOrderDetails().stream().map(d -> {
                    Map<String, Object> dm = new HashMap<>();
                    dm.put("productName", d.getProductName());
                    dm.put("quantity", d.getQuantity());
                    dm.put("price", d.getPrice());
                    return dm;
                }).collect(Collectors.toList());
                map.put("items", details);

                return map;
            }).collect(Collectors.toList());

            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi lấy lịch sử: " + e.getMessage());
        }
    }

    // 5️⃣ THỐNG KÊ (Stats)
    @GetMapping("/stats/today")
    public ResponseEntity<?> getTodayStats() {
        try {
            List<Order> allOrders = orderService.findAll();
            double todayRevenue = allOrders.stream()
                    // Sử dụng equalsIgnoreCase hoặc kiểm tra kỹ chuỗi String
                    .filter(o -> "PAID".equalsIgnoreCase(o.getStatus()))
                    .mapToDouble(o -> o.getTotalAmount() != null ? o.getTotalAmount() : 0.0)
                    .sum();

            // Thống kê bàn đang ngồi (Lọc theo OCCUPIED vì mình đã sửa ở bước 1)
            long servingCustomers = allOrders.stream()
                    .filter(o -> "OCCUPIED".equalsIgnoreCase(o.getStatus()))
                    .count();

            Map<String, Object> stats = new HashMap<>();
            stats.put("todayRevenue", todayRevenue);
            stats.put("totalOrders", (long) allOrders.size());
            stats.put("servingCustomers", servingCustomers);

            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi stats: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteOrder(@PathVariable Long id) {
        try {
            orderService.deleteById(id);
            return ResponseEntity.ok("Xóa đơn hàng thành công");
        } catch (Exception e) {
            return ResponseEntity.status(404).body("Không tìm thấy đơn hàng");
        }
    }

    @GetMapping("/current/{tableId}")
    public ResponseEntity<?> getCurrentOrder(@PathVariable Long tableId) {
        Order order = orderService.getCurrentOrderByTable(tableId);
        if (order == null) {
            return ResponseEntity.noContent().build();
        }

        List<Map<String, Object>> itemsFormatted = order.getOrderDetails().stream().map(detail -> {
            Map<String, Object> item = new HashMap<>();
            item.put("productName", detail.getProductName());
            item.put("quantity", detail.getQuantity());
            item.put("price", detail.getPrice());
            return item;
        }).collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("orderId", order.getId());
        response.put("items", itemsFormatted);
        response.put("total", order.getTotalAmount());
        return ResponseEntity.ok(response);
    }

    @MessageMapping("/sync-cart")
    public void handleSyncCart(@Payload Map<String, Object> payload) {
        messagingTemplate.convertAndSend("/topic/table-updates", payload);
        if (payload.get("tableId") != null) {
            messagingTemplate.convertAndSend("/topic/table/" + payload.get("tableId"), payload);
        }
    }

    @GetMapping
    public ResponseEntity<?> getAllOrdersForAdmin() {
        return getOrderHistory();
    }
}
