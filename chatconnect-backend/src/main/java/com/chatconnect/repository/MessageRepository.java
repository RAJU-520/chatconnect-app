package com.chatconnect.repository;

import com.chatconnect.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {

    List<Message> findBySenderEmailAndReceiverEmailOrReceiverEmailAndSenderEmail(
            String senderEmail,
            String receiverEmail,
            String receiverEmail2,
            String senderEmail2
    );
}
