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
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demonhahang.Entity.Product;
import com.example.demonhahang.Service.ProductService;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*")
public class ProductController {

    @Autowired
    private ProductService productService;

    // Lấy danh sách món ăn
    @GetMapping
    public List<Product> getAllProducts() {
        return productService.getAllProducts();
    }

    // Thêm món ăn mới
    @PostMapping
    public Product createProduct(@RequestBody Product product) {
        return productService.saveProduct(product);
    }

    // Cập nhật món ăn
    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id, @RequestBody Product productDetails) {
        Product product = productService.getProductById(id);
        if (product == null) {
            return ResponseEntity.notFound().build();
        }

        product.setName(productDetails.getName());
        product.setPrice(productDetails.getPrice());
        product.setImage(productDetails.getImage());
        product.setAvailable(productDetails.getAvailable());
        product.setCategory(productDetails.getCategory());

        if (productDetails.getDiscountPrice() != null && productDetails.getDiscountPrice() > 0) {
            product.setDiscountPrice(productDetails.getDiscountPrice());
        } else {
            product.setDiscountPrice(null);
        }

        Product updatedProduct = productService.saveProduct(product);
        return ResponseEntity.ok(updatedProduct);
    }

    // Xóa món ăn
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/popular") // <--- Xử lý GET /api/products/popular
    public ResponseEntity<?> getPopularProducts() {
        // Dữ liệu giả để kiểm tra kết nối thành công
        return ResponseEntity.ok(List.of(
                Map.of("name", "Cà phê", "count", 150),
                Map.of("name", "Trà sữa", "count", 120)
        ));
    }
}
