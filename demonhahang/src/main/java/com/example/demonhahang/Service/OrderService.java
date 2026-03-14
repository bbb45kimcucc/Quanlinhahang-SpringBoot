package com.example.demonhahang.Service;

import com.example.demonhahang.Entity.*;
import com.example.demonhahang.Repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private OrderDetailRepository orderDetailRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private TableRepository tableRepository;

    @Autowired
    private ProductIngredientRepository recipeRepo;

    @Autowired
    private IngredientRepository ingredientRepo;

    // 1️⃣ MỞ BÀN
    @Transactional
    public Order openTable(Long tableId) {
        RestaurantTable table = tableRepository.findById(tableId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bàn ID: " + tableId));

        if ("OCCUPIED".equals(table.getStatus())) {
            Optional<Order> existingOrder = orderRepository.findFirstByTable_IdAndStatus(tableId, "OCCUPIED");
            if (existingOrder.isPresent()) {
                return existingOrder.get();
            }
        }

        table.setStatus("OCCUPIED");
        tableRepository.save(table);

        Order newOrder = new Order();
        newOrder.setTable(table);
        newOrder.setTableName(table.getName());
        newOrder.setCheckInTime(LocalDateTime.now());
        newOrder.setStatus("OCCUPIED");
        newOrder.setTotalAmount(0.0);
        return orderRepository.save(newOrder);
    }

    // 2️⃣ GỌI MÓN (Cập nhật kho và chi tiết đơn)
    @Transactional
    public Order addItemsToOrder(Long tableId, List<Map<String, Object>> items) {
        Order order = getCurrentOrderByTable(tableId);
        if (order == null) {
            order = openTable(tableId);
        }

        double additionalAmount = 0;

        for (Map<String, Object> itemPayload : items) {
            Long productId = Long.valueOf(itemPayload.get("product") != null
                    ? ((Map) itemPayload.get("product")).get("id").toString()
                    : itemPayload.get("productId").toString());
            int quantity = Integer.parseInt(itemPayload.get("quantity").toString());

            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy món ID: " + productId));

// Trong hàm addItemsToOrder
            double finalPrice = (product.getDiscountPrice() != null && product.getDiscountPrice() > 0)
                    ? product.getDiscountPrice()
                    : (product.getPrice() != null ? product.getPrice() : 0.0);
            OrderDetail detail = new OrderDetail();
            detail.setOrder(order);
            detail.setProductId(product.getId());
            detail.setProductName(product.getName());
            detail.setPrice(finalPrice); // Lưu giá đã qua xử lý giảm giá vào hóa đơn
            detail.setQuantity(quantity);
            orderDetailRepository.save(detail);

            if (order.getOrderDetails() == null) {
                order.setOrderDetails(new ArrayList<>());
            }
            order.getOrderDetails().add(detail);

            // Cập nhật kho (giữ nguyên logic cũ của bạn)
            List<ProductIngredient> recipes = recipeRepo.findByProductId(product.getId());
            for (ProductIngredient recipe : recipes) {
                Ingredient ing = recipe.getIngredient();
                double gap = quantity * recipe.getQuantityRequired();
                if (ing.getStockQuantity() < gap) {
                    throw new RuntimeException("Kho hết " + ing.getName() + " rồi!");
                }
                ing.setStockQuantity(ing.getStockQuantity() - gap);
                ingredientRepo.save(ing);
            }

            // Tính tiền dựa trên finalPrice (giá đã giảm)
            additionalAmount += (finalPrice * quantity);
        }

        order.setTotalAmount((order.getTotalAmount() != null ? order.getTotalAmount() : 0) + additionalAmount);
        return orderRepository.save(order);
    }

    // 3️⃣ THANH TOÁN (Đã sửa để tránh ghi đè số 0)
    @Transactional
    public Order checkout(Long orderId, String method, Long staffId, String staffName) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng ID: " + orderId));

        // Tính lại tổng tiền dựa trên OrderDetails thực tế trong DB
        // Điều này đảm bảo tiền luôn khớp với danh sách món ăn
        double totalCalculated = 0;

        // Cách tính an toàn: Lấy trực tiếp từ Repository thay vì dùng order.getOrderDetails()
        List<OrderDetail> details = orderDetailRepository.findByOrder(order);

        if (details != null && !details.isEmpty()) {
            totalCalculated = details.stream()
                    .mapToDouble(d -> d.getPrice() * d.getQuantity())
                    .sum();
        }

        if (totalCalculated > 0) {
            order.setTotalAmount(totalCalculated);
        } else if (order.getTotalAmount() == null) {
            order.setTotalAmount(0.0);
        }

        order.setStatus("PAID");
        order.setPaymentMethod(method);
        order.setCheckOutTime(LocalDateTime.now());

        order.setStaffId(staffId);
        order.setStaffName(staffName);

        RestaurantTable table = order.getTable();
        if (table != null) {
            table.setStatus("AVAILABLE");
            tableRepository.save(table);
        }

        return orderRepository.save(order);
    }

    @Transactional
    public Order checkout(Long orderId, String method) {
        return checkout(orderId, method, null, "Admin");
    }

    // 4️⃣ HELPER FUNCTIONS
    public Order findById(Long id) {
        return orderRepository.findById(id).orElse(null);
    }

    public Order getCurrentOrderByTable(Long tableId) {
        return orderRepository.findFirstByTable_IdAndStatus(tableId, "OCCUPIED").orElse(null);
    }

    public List<Order> findAll() {
        // Sắp xếp ID mới nhất lên đầu để lịch sử hiển thị đúng
        return orderRepository.findAll();
    }

    public void deleteById(Long id) {
        orderRepository.deleteById(id);
    }
}
