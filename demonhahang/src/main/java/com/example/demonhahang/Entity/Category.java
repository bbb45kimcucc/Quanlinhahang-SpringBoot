package com.example.demonhahang.Entity;

import java.util.List; // <--- Nhớ import cái này

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Data
@Table(name = "categories")
public class Category {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String description;

    // SỬA Ở ĐÂY: Thêm @JsonIgnore để chặn vòng lặp
    @OneToMany(mappedBy = "category", cascade = CascadeType.ALL)
    @JsonIgnore 
    @JsonIgnoreProperties("category")
    private List<Product> products;
}