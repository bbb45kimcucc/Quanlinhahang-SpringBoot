package com.example.demonhahang.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demonhahang.Entity.Category;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
}