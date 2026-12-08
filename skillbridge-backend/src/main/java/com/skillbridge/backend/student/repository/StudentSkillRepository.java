package com.skillbridge.backend.student.repository;

import com.skillbridge.backend.student.entity.StudentSkill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StudentSkillRepository extends JpaRepository<StudentSkill, String> {
    List<StudentSkill> findByStudentId(String studentId);
    List<StudentSkill> findByStudentIdIn(List<String> studentIds);
    Optional<StudentSkill> findByStudentIdAndSkillNameIgnoreCase(String studentId, String skillName);
}
