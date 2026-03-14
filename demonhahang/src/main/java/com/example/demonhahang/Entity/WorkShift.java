package com.example.demonhahang.Entity;

import java.time.LocalDateTime;
import jakarta.persistence.*;

@Entity
@Table(name = "work_shifts")
public class WorkShift {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    private LocalDateTime startTime;
    private LocalDateTime endTime;
    
    private Integer totalOrders = 0;   // Mặc định là 0 đơn
    private Double totalRevenue = 0.0; // Doanh thu hệ thống ghi nhận trong ca
    private Double salaryEarned = 0.0; // Lương tính theo giờ làm
    
    private String status; // "ACTIVE" hoặc "COMPLETED"

    private Double startingCash;  // Tiền đầu ca (tiền lẻ nhân viên nhận lúc mở két)
    private Double closingCash;   // Tiền mặt thực tế nhân viên đếm được lúc kết ca

    // --- GETTERS & SETTERS ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public LocalDateTime getStartTime() { return startTime; }
    public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }

    public LocalDateTime getEndTime() { return endTime; }
    public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }

    public Integer getTotalOrders() { return totalOrders; }
    public void setTotalOrders(Integer totalOrders) { this.totalOrders = totalOrders; }

    public Double getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(Double totalRevenue) { this.totalRevenue = totalRevenue; }

    public Double getSalaryEarned() { return salaryEarned; }
    public void setSalaryEarned(Double salaryEarned) { this.salaryEarned = salaryEarned; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Double getStartingCash() { return startingCash; }
    public void setStartingCash(Double startingCash) { this.startingCash = startingCash; }

    public Double getClosingCash() { return closingCash; }
    public void setClosingCash(Double closingCash) { this.closingCash = closingCash; }
}