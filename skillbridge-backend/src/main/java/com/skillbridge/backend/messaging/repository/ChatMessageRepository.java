package com.skillbridge.backend.messaging.repository;

import com.skillbridge.backend.messaging.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, String> {
    List<ChatMessage> findByThreadIdOrderBySentAtAsc(String threadId);
}
