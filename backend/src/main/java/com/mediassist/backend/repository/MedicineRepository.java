package com.mediassist.backend.repository;

import com.mediassist.backend.model.Medicine;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MedicineRepository
        extends JpaRepository<Medicine, Long> {

    Optional<Medicine> findByMedicineNameIgnoreCase(
            String medicineName
    );
}