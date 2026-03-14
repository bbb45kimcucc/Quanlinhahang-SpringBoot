package com.example.demonhahang.Config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        // Topic (Đăng ký nhận): /topic/table-updates
        config.enableSimpleBroker("/topic");
        
        // Endpoint (Gửi lên): /app/select-table, /app/socket-control
        config.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                // SỬA DÒNG NÀY: Cho phép tất cả các nguồn kết nối
                .setAllowedOriginPatterns("*") 
                .withSockJS();
    }
}