package com.example.demonhahang.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.example.demonhahang.Entity.Ingredient;
import org.springframework.stereotype.Repository;

@Repository
public interface IngredientRepository extends JpaRepository<Ingredient, Long> {
}