package com.chatconnect.controller;

import com.chatconnect.entity.Message;
import com.chatconnect.repository.MessageRepository;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/messages")
@CrossOrigin(origins = "*")
public class MessageController {

    private final MessageRepository messageRepository;

    public MessageController(MessageRepository messageRepository) {
        this.messageRepository = messageRepository;
    }

    // Send message
    @PostMapping("/send")
    public Message sendMessage(@RequestBody Message message) {
        message.setSentAt(LocalDateTime.now());
        return messageRepository.save(message);
    }

    // Get chat between two users
    @GetMapping("/chat")
    public List<Message> getChat(
            @RequestParam String senderEmail,
            @RequestParam String receiverEmail) {

        return messageRepository
                .findBySenderEmailAndReceiverEmailOrReceiverEmailAndSenderEmail(
                        senderEmail, receiverEmail, senderEmail, receiverEmail);
    }
}
