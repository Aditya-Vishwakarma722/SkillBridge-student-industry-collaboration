package com.skillbridge.backend.student.repository;

import com.skillbridge.backend.student.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, String> {
    Optional<Student> findByUserId(String userId);

    @Query("SELECT s FROM Student s JOIN FETCH s.user WHERE s.id = :id")
    Optional<Student> findByIdWithUser(@Param("id") String id);

    @Query("SELECT s FROM Student s JOIN FETCH s.user WHERE LOWER(s.collegeName) = LOWER(:collegeName)")
    List<Student> findByCollegeNameIgnoreCaseWithUser(@Param("collegeName") String collegeName);

    @Query("SELECT s FROM Student s JOIN FETCH s.user WHERE s.institutionId = :institutionId OR LOWER(s.collegeName) = LOWER(:collegeName)")
    List<Student> findCohortWithUser(@Param("institutionId") String institutionId, @Param("collegeName") String collegeName);
}
