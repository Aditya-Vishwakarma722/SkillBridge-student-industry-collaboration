package com.skillbridge.backend.student.dto.response;

public record TrainingModuleResponse(
        String id,
        String topic,
        String note,
        String assignedDate,
        String status
) {
}
