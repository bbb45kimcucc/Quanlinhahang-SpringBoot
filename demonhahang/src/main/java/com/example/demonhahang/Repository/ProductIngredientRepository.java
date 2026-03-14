package com.example.demonhahang.Repository;

import com.example.demonhahang.Entity.ProductIngredient;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductIngredientRepository extends JpaRepository<ProductIngredient, Long> {
    List<ProductIngredient> findByProductId(Long productId);
}