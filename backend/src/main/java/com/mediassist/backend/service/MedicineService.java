package com.mediassist.backend.service;

import com.mediassist.backend.model.Medicine;
import com.mediassist.backend.repository.MedicineRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MedicineService {

    private final MedicineRepository medicineRepository;

    public MedicineService(
            MedicineRepository medicineRepository
    ) {
        this.medicineRepository = medicineRepository;
    }

    // Add a new medicine
    public Medicine addMedicine(
            Medicine medicine
    ) {

        if (medicine.getMedicineName() == null ||
                medicine.getMedicineName()
                        .trim()
                        .isEmpty()) {

            throw new RuntimeException(
                    "Medicine name is required"
            );
        }

        if (medicineRepository
                .findByMedicineNameIgnoreCase(
                        medicine.getMedicineName()
                )
                .isPresent()) {

            throw new RuntimeException(
                    "Medicine already exists"
            );
        }

        return medicineRepository.save(medicine);
    }

    // Find medicine by name
    public Medicine getMedicineByName(
            String medicineName
    ) {

        if (medicineName == null ||
                medicineName.trim().isEmpty()) {

            throw new RuntimeException(
                    "Medicine name is required"
            );
        }

        return medicineRepository
                .findByMedicineNameIgnoreCase(
                        medicineName.trim()
                )
                .orElseThrow(() ->
                        new RuntimeException(
                                "Medicine not found"
                        )
                );
    }

    // Get all medicines
    public List<Medicine> getAllMedicines() {

        return medicineRepository.findAll();
    }

    // Get medicine by ID
    public Medicine getMedicineById(
            Long id
    ) {

        return medicineRepository
                .findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Medicine not found"
                        )
                );
    }

    // Update medicine
    public Medicine updateMedicine(
            Long id,
            Medicine updatedMedicine
    ) {

        Medicine existingMedicine =
                getMedicineById(id);

        if (updatedMedicine.getMedicineName() != null &&
                !updatedMedicine.getMedicineName()
                        .trim()
                        .isEmpty()) {

            existingMedicine.setMedicineName(
                    updatedMedicine.getMedicineName()
                            .trim()
            );
        }

        existingMedicine.setComposition(
                updatedMedicine.getComposition()
        );

        existingMedicine.setUses(
                updatedMedicine.getUses()
        );

        existingMedicine.setSideEffects(
                updatedMedicine.getSideEffects()
        );

        existingMedicine.setSafetyInformation(
                updatedMedicine.getSafetyInformation()
        );

        return medicineRepository.save(
                existingMedicine
        );
    }

    // Delete medicine
    public void deleteMedicine(
            Long id
    ) {

        Medicine medicine =
                getMedicineById(id);

        medicineRepository.delete(medicine);
    }
}