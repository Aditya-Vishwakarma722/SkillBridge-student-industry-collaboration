package com.skillbridge.backend.messaging.service;

import com.skillbridge.backend.common.exception.BusinessRuleException;
import com.skillbridge.backend.common.exception.ResourceNotFoundException;
import com.skillbridge.backend.company.entity.Company;
import com.skillbridge.backend.company.repository.CompanyRepository;
import com.skillbridge.backend.messaging.dto.request.SendMessageRequest;
import com.skillbridge.backend.messaging.dto.response.MessageThreadResponse;
import com.skillbridge.backend.messaging.dto.response.MessageThreadResponse.ChatMessageItem;
import com.skillbridge.backend.messaging.entity.ChatMessage;
import com.skillbridge.backend.messaging.entity.MessageThread;
import com.skillbridge.backend.messaging.repository.ChatMessageRepository;
import com.skillbridge.backend.messaging.repository.MessageThreadRepository;
import com.skillbridge.backend.security.UserPrincipal;
import com.skillbridge.backend.security.UserRole;
import com.skillbridge.backend.student.entity.Student;
import com.skillbridge.backend.student.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class MessagingService {

    private final MessageThreadRepository threadRepository;
    private final ChatMessageRepository messageRepository;
    private final CompanyRepository companyRepository;
    private final StudentRepository studentRepository;

    public MessagingService(MessageThreadRepository threadRepository,
                            ChatMessageRepository messageRepository,
                            CompanyRepository companyRepository,
                            StudentRepository studentRepository) {
        this.threadRepository = threadRepository;
        this.messageRepository = messageRepository;
        this.companyRepository = companyRepository;
        this.studentRepository = studentRepository;
    }

    @Transactional(readOnly = true)
    public List<MessageThreadResponse> listThreads(UserPrincipal principal) {
        List<MessageThread> threads = principal.getRole() == UserRole.COMPANY
                ? threadRepository.findByCompanyIdOrderByUpdatedAtDesc(principal.getActorId())
                : threadRepository.findByStudentIdOrderByUpdatedAtDesc(principal.getActorId());
        return threads.stream().map(this::toResponse).toList();
    }

    @Transactional
    public MessageThreadResponse sendMessage(UserPrincipal principal, SendMessageRequest req) {
        String companyId;
        String studentId;
        String senderRole;

        if (principal.getRole() == UserRole.COMPANY) {
            if (req.candidateId() == null || req.candidateId().isBlank()) {
                throw new BusinessRuleException("candidateId is required when sending as a company.");
            }
            companyId = principal.getActorId();
            studentId = req.candidateId().trim();
            senderRole = "COMPANY";
        } else {
            if (req.companyId() == null || req.companyId().isBlank()) {
                throw new BusinessRuleException("companyId is required when sending as a student.");
            }
            companyId = req.companyId().trim();
            studentId = principal.getActorId();
            senderRole = "CANDIDATE";
        }

        companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found: " + companyId));
        studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + studentId));

        MessageThread thread = threadRepository.findByCompanyIdAndStudentId(companyId, studentId)
                .orElseGet(() -> {
                    MessageThread t = new MessageThread();
                    t.setId("msg_" + UUID.randomUUID().toString().substring(0, 8));
                    t.setCompanyId(companyId);
                    t.setStudentId(studentId);
                    t.setOpportunityTitle(req.opportunityTitle() != null && !req.opportunityTitle().isBlank()
                            ? req.opportunityTitle().trim()
                            : "Engineering Applicant");
                    t.setStatus("Active");
                    t.setUpdatedAt(Instant.now());
                    return t;
                });
        thread.setUpdatedAt(Instant.now());
        if (req.opportunityTitle() != null && !req.opportunityTitle().isBlank()) {
            thread.setOpportunityTitle(req.opportunityTitle().trim());
        }
        threadRepository.save(thread);

        ChatMessage msg = new ChatMessage();
        msg.setId("cm_" + UUID.randomUUID().toString().substring(0, 8));
        msg.setThreadId(thread.getId());
        msg.setSenderRole(senderRole);
        msg.setBody(req.text().trim());
        msg.setSentAt(Instant.now());
        messageRepository.save(msg);

        return toResponse(thread);
    }

    private MessageThreadResponse toResponse(MessageThread t) {
        Company company = companyRepository.findById(t.getCompanyId()).orElse(null);
        Student student = studentRepository.findByIdWithUser(t.getStudentId()).orElse(null);
        List<ChatMessageItem> msgs = messageRepository.findByThreadIdOrderBySentAtAsc(t.getId()).stream()
                .map(m -> new ChatMessageItem(m.getId(), m.getSenderRole(), m.getBody(), m.getSentAt()))
                .toList();

        return new MessageThreadResponse(
                t.getId(),
                t.getCompanyId(),
                company != null ? company.getName() : "",
                t.getStudentId(),
                student != null ? student.getUser().getFullName() : "",
                student != null ? student.getCollegeName() : "",
                t.getOpportunityTitle(),
                t.getStatus(),
                t.getUpdatedAt(),
                msgs
        );
    }
}
