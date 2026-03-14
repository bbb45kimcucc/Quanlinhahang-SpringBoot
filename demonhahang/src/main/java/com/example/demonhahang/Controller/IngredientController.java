package com.example.demonhahang.Controller;

import com.example.demonhahang.Entity.Ingredient;
import com.example.demonhahang.Entity.ProductIngredient;
import com.example.demonhahang.Repository.IngredientRepository;
import com.example.demonhahang.Repository.ProductIngredientRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.transaction.Transactional;

import java.util.List;

@RestController
@RequestMapping("/api/ingredients")
@CrossOrigin("*")
public class IngredientController {

    @Autowired
    private IngredientRepository ingredientRepository;

    @Autowired
    private ProductIngredientRepository productIngredientRepository;

    @GetMapping
    public List<Ingredient> getAll() {
        return ingredientRepository.findAll();
    }

    @PostMapping("/import")
    public Ingredient importIngredient(@RequestBody Ingredient ingredient) {
        return ingredientRepository.save(ingredient);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteIngredient(@PathVariable Long id) {
        try {
            // Kiểm tra xem ID có tồn tại không trước khi xóa
            if (ingredientRepository.existsById(id)) {
                ingredientRepository.deleteById(id);
                return ResponseEntity.ok("Xóa thành công!");
            } else {
                return ResponseEntity.status(404).body("Không tìm thấy nguyên liệu để xóa");
            }
        } catch (Exception e) {
            // Trả về lỗi nếu nguyên liệu này đang bị ràng buộc bởi bảng khác (ví dụ: công thức món ăn)
            return ResponseEntity.status(500).body("Lỗi hệ thống khi xóa!");
        }
    }

    @PostMapping("/deduct-stock")
    @Transactional
    public ResponseEntity<?> deductStock(@RequestBody List<OrderItemRequest> items) {
        try {
            for (OrderItemRequest item : items) {
                List<ProductIngredient> recipe = productIngredientRepository.findByProductId(item.getProductId());

                if (recipe.isEmpty()) {
                    // Thay vì continue, hãy báo lỗi để biết món nào thiếu định mức
                    return ResponseEntity.status(400).body("Món ăn (ID: " + item.getProductId() + ") chưa được thiết lập định mức kho!");
                }

                for (ProductIngredient pi : recipe) {
                    Ingredient ing = pi.getIngredient();
                    double totalNeeded = pi.getQuantityRequired() * item.getQuantity();
                    double currentStock = ing.getStockQuantity();

                    if (currentStock >= totalNeeded) {
                        ing.setStockQuantity(currentStock - totalNeeded);
                        ingredientRepository.save(ing);
                    } else {
                        // Trả về lỗi 400 và tên nguyên liệu bị thiếu
                        return ResponseEntity.status(400).body("Không đủ " + ing.getName() + " trong kho! (Cần " + totalNeeded + ", còn " + currentStock + ")");
                    }
                }
            }
            return ResponseEntity.ok("Xác nhận đơn và trừ kho thành công!");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Lỗi hệ thống: " + e.getMessage());
        }
    }

    public static class OrderItemRequest {

        private Long productId;
        private double quantity;

        public Long getProductId() {
            return productId;
        }

        public void setProductId(Long productId) {
            this.productId = productId;
        }

        public double getQuantity() {
            return quantity;
        }

        public void setQuantity(double quantity) {
            this.quantity = quantity;
        }
    }
}
