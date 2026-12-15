package com.mediassist.backend.repository;

import com.mediassist.backend.model.MenstrualCycle;
import com.mediassist.backend.model.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MenstrualCycleRepository
        extends JpaRepository<MenstrualCycle, Long> {

    Optional<MenstrualCycle> findByUser(User user);

    boolean existsByUser(User user);
}