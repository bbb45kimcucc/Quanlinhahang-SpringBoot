package com.example.demonhahang.Controller;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.CrossOrigin;

@Controller
@CrossOrigin
public class WebSocketController {

    @MessageMapping("/socket-control") 
    
    // 2. Phát lại tin nhắn ra kênh "/topic/client-listener" cho Client nghe
    @SendTo("/topic/client-listener")
    public String handleControl(@Payload String message) {
        // IN RA CONSOLE JAVA ĐỂ BẠN BIẾT LÀ SERVER ĐÃ NHẬN ĐƯỢC
        System.out.println("🔥🔥🔥 SERVER ĐÃ NHẬN TIN & CHUYỂN TIẾP: " + message);
        return message; 
    }
}