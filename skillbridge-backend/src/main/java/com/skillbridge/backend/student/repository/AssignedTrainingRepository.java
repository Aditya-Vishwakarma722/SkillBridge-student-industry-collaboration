package com.skillbridge.backend.student.repository;

import com.skillbridge.backend.student.entity.AssignedTraining;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AssignedTrainingRepository extends JpaRepository<AssignedTraining, String> {
    List<AssignedTraining> findByStudentIdOrderByCreatedAtDesc(String studentId);
    Optional<AssignedTraining> findByStudentIdAndTopicIgnoreCase(String studentId, String topic);
}
