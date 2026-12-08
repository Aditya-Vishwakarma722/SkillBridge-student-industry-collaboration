package com.skillbridge.backend.messaging.controller;

import com.skillbridge.backend.common.model.ApiResponse;
import com.skillbridge.backend.messaging.dto.request.SendMessageRequest;
import com.skillbridge.backend.messaging.dto.response.MessageThreadResponse;
import com.skillbridge.backend.messaging.service.MessagingService;
import com.skillbridge.backend.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/messages")
public class MessagingController {

    private final MessagingService messagingService;

    public MessagingController(MessagingService messagingService) {
        this.messagingService = messagingService;
    }

    @GetMapping("/threads")
    @PreAuthorize("hasAnyRole('COMPANY', 'STUDENT')")
    public ResponseEntity<ApiResponse<List<MessageThreadResponse>>> listThreads(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(messagingService.listThreads(principal)));
    }

    @PostMapping("/send")
    @PreAuthorize("hasAnyRole('COMPANY', 'STUDENT')")
    public ResponseEntity<ApiResponse<MessageThreadResponse>> sendMessage(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SendMessageRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Message sent",
                messagingService.sendMessage(principal, request)));
    }
}
