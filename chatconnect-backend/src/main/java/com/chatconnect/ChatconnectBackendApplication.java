package com.chatconnect;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication(scanBasePackages = "com.chatconnect")
public class ChatconnectBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(ChatconnectBackendApplication.class, args);
    }
}