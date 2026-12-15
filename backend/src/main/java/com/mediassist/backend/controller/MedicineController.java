package com.mediassist.backend.controller;

import com.mediassist.backend.dto.MedicineResponse;
import com.mediassist.backend.model.Medicine;
import com.mediassist.backend.service.MedicineService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medicines")
public class MedicineController {

    private final MedicineService medicineService;

    public MedicineController(
            MedicineService medicineService
    ) {
        this.medicineService = medicineService;
    }

    @PostMapping
    public ResponseEntity<?> addMedicine(
            @RequestBody Medicine medicine
    ) {

        try {

            Medicine savedMedicine =
                    medicineService.addMedicine(medicine);

            MedicineResponse response =
                    new MedicineResponse(savedMedicine);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(response);

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }

    @GetMapping("/search")
    public ResponseEntity<?> searchMedicine(
            @RequestParam String name
    ) {

        try {

            Medicine medicine =
                    medicineService.getMedicineByName(name);

            MedicineResponse response =
                    new MedicineResponse(medicine);

            return ResponseEntity.ok(response);

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(exception.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<List<MedicineResponse>>
            getAllMedicines() {

        List<MedicineResponse> response =
                medicineService
                        .getAllMedicines()
                        .stream()
                        .map(MedicineResponse::new)
                        .toList();

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getMedicineById(
            @PathVariable Long id
    ) {

        try {

            Medicine medicine =
                    medicineService.getMedicineById(id);

            MedicineResponse response =
                    new MedicineResponse(medicine);

            return ResponseEntity.ok(response);

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(exception.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateMedicine(
            @PathVariable Long id,
            @RequestBody Medicine medicine
    ) {

        try {

            Medicine updatedMedicine =
                    medicineService.updateMedicine(
                            id,
                            medicine
                    );

            MedicineResponse response =
                    new MedicineResponse(updatedMedicine);

            return ResponseEntity.ok(response);

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .badRequest()
                    .body(exception.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteMedicine(
            @PathVariable Long id
    ) {

        try {

            medicineService.deleteMedicine(id);

            return ResponseEntity.ok(
                    "Medicine deleted successfully"
            );

        } catch (RuntimeException exception) {

            return ResponseEntity
                    .status(HttpStatus.NOT_FOUND)
                    .body(exception.getMessage());
        }
    }
}