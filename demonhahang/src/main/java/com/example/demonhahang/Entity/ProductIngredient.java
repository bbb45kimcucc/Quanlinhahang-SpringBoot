package com.example.demonhahang.Entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
@Entity

public class ProductIngredient {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "product_id")
    private Product product; 

    @ManyToOne
    @JoinColumn(name = "ingredient_id")
    private Ingredient ingredient; 

    private Double quantityRequired;

        public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; } // Hàm này giải quyết lỗi pi.setProduct

    public Ingredient getIngredient() { return ingredient; }
    public void setIngredient(Ingredient ingredient) { this.ingredient = ingredient; } // Hàm này giải quyết lỗi pi.setIngredient

    public Double getQuantityRequired() { return quantityRequired; }
    public void setQuantityRequired(Double quantityRequired) { this.quantityRequired = quantityRequired; } 
}
