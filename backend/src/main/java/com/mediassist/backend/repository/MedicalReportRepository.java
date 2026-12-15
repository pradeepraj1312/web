package com.mediassist.backend.repository;

import com.mediassist.backend.model.MedicalReport;
import com.mediassist.backend.model.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MedicalReportRepository
        extends JpaRepository<MedicalReport, Long> {

    List<MedicalReport> findByUser(User user);
}