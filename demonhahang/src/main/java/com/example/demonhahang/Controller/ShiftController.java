package com.example.demonhahang.Controller;

import com.example.demonhahang.Entity.User;
import com.example.demonhahang.Entity.WorkShift;
import com.example.demonhahang.Repository.OrderRepository;
import com.example.demonhahang.Repository.WorkShiftRepository;
import com.example.demonhahang.Repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/shifts")
@CrossOrigin("*")
public class ShiftController {

    @Autowired
    private WorkShiftRepository shiftRepo;

    @Autowired
    private OrderRepository orderRepo;

    @Autowired
    private UserRepository userRepo;

    @GetMapping("/current")
    public ResponseEntity<?> getCurrentShift() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepo.findByUsername(email).orElseThrow();

        Optional<WorkShift> activeShift = shiftRepo.findByUserIdAndStatus(user.getId(), "ACTIVE");
        return activeShift.map(ResponseEntity::ok).orElse(ResponseEntity.noContent().build());
    }

    // Mở ca làm việc (Nhập tiền đầu ca)
    @PostMapping("/open")
    public ResponseEntity<?> openShift(@RequestBody Map<String, Object> request) {
        // Lấy username từ Token
        String username = SecurityContextHolder.getContext().getAuthentication().getName();

        // Dùng findByUsername để tìm User
        User user = userRepo.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy nhân viên!"));

        // Kiểm tra ca
        if (shiftRepo.findByUserIdAndStatus(user.getId(), "ACTIVE").isPresent()) {
            return ResponseEntity.badRequest().body("Bạn đã có một ca làm việc đang mở!");
        }

        Double startingCash = Double.valueOf(request.get("startingCash").toString());
        WorkShift shift = new WorkShift();
        shift.setUser(user);
        shift.setStartTime(LocalDateTime.now());
        shift.setStartingCash(startingCash);
        shift.setStatus("ACTIVE");

        return ResponseEntity.ok(shiftRepo.save(shift));
    }

    // Kết thúc ca (Nhập tiền thực tế và tính toán doanh thu)
    @PostMapping("/close/{shiftId}")
    public ResponseEntity<?> closeShift(@PathVariable Long shiftId, @RequestBody Map<String, Object> request) {
        WorkShift shift = shiftRepo.findById(shiftId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy ca làm việc!"));

        Double closingCash = Double.parseDouble(request.get("closingCash").toString());
        Double totalRevenue = Double.parseDouble(request.get("totalRevenue").toString());

        // 1. Cập nhật doanh thu và tiền thực tế
        shift.setClosingCash(closingCash);
        shift.setTotalRevenue(totalRevenue);
        shift.setEndTime(LocalDateTime.now());

        // 2. Tính số đơn hàng (giả sử bạn có query này trong orderRepo)
        // shift.setTotalOrders(orderRepo.countByShiftId(shiftId));
        // 3. Tính lương theo giờ
        long minutes = Duration.between(shift.getStartTime(), shift.getEndTime()).toMinutes();
        double hours = minutes / 60.0;
        double userRate = (shift.getUser().getHourlyRate() != null) ? shift.getUser().getHourlyRate() : 20000.0;
        shift.setSalaryEarned(hours * userRate);

        shift.setStatus("COMPLETED");

        return ResponseEntity.ok(shiftRepo.save(shift));
    }
}
