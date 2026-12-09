package com.skillbridge.backend.institute.repository;

import com.skillbridge.backend.institute.entity.Institution;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface InstitutionRepository extends JpaRepository<Institution, String> {
    Optional<Institution> findByUserId(String userId);
    Optional<Institution> findByNameIgnoreCase(String name);

    @Query("SELECT i FROM Institution i JOIN FETCH i.user WHERE LOWER(i.user.email) = LOWER(:email)")
    Optional<Institution> findByUserEmailIgnoreCase(@Param("email") String email);

    @Query("SELECT i FROM Institution i JOIN FETCH i.user")
    List<Institution> findAllWithUser();
}
