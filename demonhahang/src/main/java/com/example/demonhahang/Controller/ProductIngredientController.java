package com.example.demonhahang.Controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demonhahang.Entity.ProductIngredient;
import com.example.demonhahang.Repository.IngredientRepository;
import com.example.demonhahang.Repository.ProductIngredientRepository;
import com.example.demonhahang.Repository.ProductRepository;

@RestController
@RequestMapping("/api/product-ingredients")
@CrossOrigin("*")
public class ProductIngredientController {

    @Autowired
    private ProductIngredientRepository productIngredientRepository;

    @Autowired
    private ProductRepository productRepository; // Bạn cần có Repository này

    @Autowired
    private IngredientRepository ingredientRepository;

    // Lấy tất cả định mức đã lưu
    @GetMapping
    public List<ProductIngredient> getAll() {
        return productIngredientRepository.findAll();
    }

    // Lưu định mức mới
    @PostMapping
    public ResponseEntity<?> save(@RequestBody ProductIngredient pi) {
        try {
            // Kiểm tra xem ID có tồn tại trong DB không để tránh lỗi .get() bị null
            if (!productRepository.existsById(pi.getProduct().getId())) {
                return ResponseEntity.badRequest().body("Lỗi: Món ăn không tồn tại!");
            }
            if (!ingredientRepository.existsById(pi.getIngredient().getId())) {
                return ResponseEntity.badRequest().body("Lỗi: Nguyên liệu không tồn tại!");
            }

            // Điền đầy đủ thông tin object từ DB vào pi (vì pi hiện tại chỉ có ID)
            pi.setProduct(productRepository.findById(pi.getProduct().getId()).get());
            pi.setIngredient(ingredientRepository.findById(pi.getIngredient().getId()).get());

            productIngredientRepository.save(pi);
            return ResponseEntity.ok("Đã thêm định mức thành công!");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi hệ thống: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        productIngredientRepository.deleteById(id);
    }
}
