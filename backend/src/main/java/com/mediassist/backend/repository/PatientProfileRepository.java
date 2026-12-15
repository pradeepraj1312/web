package com.mediassist.backend.repository;

import com.mediassist.backend.model.PatientProfile;
import com.mediassist.backend.model.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PatientProfileRepository
        extends JpaRepository<PatientProfile, Long> {

    Optional<PatientProfile> findByUser(User user);

    boolean existsByUser(User user);
}