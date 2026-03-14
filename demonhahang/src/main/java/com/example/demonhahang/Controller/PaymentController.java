package com.example.demonhahang.Controller;

import com.example.demonhahang.Service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = "*")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    // API Frontend gọi để lấy link thanh toán
    @PostMapping("/create_payment_url")
    public ResponseEntity<?> createPaymentUrl(@RequestBody Map<String, Object> payload) {
        long amount = Long.parseLong(payload.get("amount").toString());
        String tableName = payload.get("tableName").toString();
        
        // Tạo nội dung thanh toán không dấu (để tránh lỗi font bên VNPAY)
        String orderInfo = "Thanh toan " + tableName.replaceAll("\\s+", "_");

        // URL trả về khi thanh toán xong (Frontend tự xử lý trang này)
        String returnUrl = "http://localhost:5173/payment-success";

        String paymentUrl = paymentService.createVnPayPayment(amount, orderInfo, returnUrl);

        return ResponseEntity.ok(Map.of("url", paymentUrl));
    }
}