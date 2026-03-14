package com.example.demonhahang.Entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
// ... các import khác giữ nguyên

@Entity
@Table(name = "tables")
public class RestaurantTable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(nullable = false)
    private String status;

    private Integer capacity;
@Column(name = "last_order_total")
private Double lastOrderTotal = 0.0;    // ✅ CHỈ GIỮ CÁI NÀY
    @OneToOne
    @JoinColumn(name = "current_order_id")
    private Order currentOrder;

    // ====== GETTER / SETTER ======
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public Double getLastOrderTotal() {
        return lastOrderTotal;
    }

    public void setLastOrderTotal(Double lastOrderTotal) {
        this.lastOrderTotal = lastOrderTotal;
    }

    // 🔥 CÁI BẠN ĐANG THIẾU
    public Order getCurrentOrder() {
        return currentOrder;
    }

    public void setCurrentOrder(Order currentOrder) {
        this.currentOrder = currentOrder;
    }
}
