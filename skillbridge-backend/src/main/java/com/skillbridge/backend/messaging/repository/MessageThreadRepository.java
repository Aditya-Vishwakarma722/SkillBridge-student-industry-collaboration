package com.skillbridge.backend.messaging.repository;

import com.skillbridge.backend.messaging.entity.MessageThread;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MessageThreadRepository extends JpaRepository<MessageThread, String> {
    List<MessageThread> findByCompanyIdOrderByUpdatedAtDesc(String companyId);
    List<MessageThread> findByStudentIdOrderByUpdatedAtDesc(String studentId);
    Optional<MessageThread> findByCompanyIdAndStudentId(String companyId, String studentId);
}
