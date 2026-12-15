package com.mediassist.backend.service;

import com.mediassist.backend.dto.PatientProfileRequest;
import com.mediassist.backend.model.PatientProfile;
import com.mediassist.backend.model.User;
import com.mediassist.backend.repository.PatientProfileRepository;
import com.mediassist.backend.repository.UserRepository;

import org.springframework.stereotype.Service;

@Service
public class PatientProfileService {

    private final PatientProfileRepository patientProfileRepository;
    private final UserRepository userRepository;


    public PatientProfileService(
            PatientProfileRepository patientProfileRepository,
            UserRepository userRepository
    ) {

        this.patientProfileRepository = patientProfileRepository;
        this.userRepository = userRepository;
    }


    // ==========================================
    // CREATE PROFILE
    // ==========================================

    public PatientProfile createProfile(
            String email,
            PatientProfileRequest request
    ) {

        User user = getUser(email);


        if (patientProfileRepository.existsByUser(user)) {

            throw new RuntimeException(
                    "Patient profile already exists"
            );
        }


        PatientProfile profile = new PatientProfile();

        profile.setUser(user);

        updateProfileData(profile, request);


        return patientProfileRepository.save(profile);
    }


    // ==========================================
    // GET PROFILE
    // ==========================================

    public PatientProfile getProfile(String email) {

        User user = getUser(email);


        return patientProfileRepository
                .findByUser(user)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Patient profile not found"
                        )
                );
    }


    // ==========================================
    // UPDATE PROFILE
    // ==========================================

    public PatientProfile updateProfile(
            String email,
            PatientProfileRequest request
    ) {

        PatientProfile profile = getProfile(email);

        updateProfileData(profile, request);


        return patientProfileRepository.save(profile);
    }


    // ==========================================
    // DELETE PROFILE
    // ==========================================

    public void deleteProfile(String email) {

        PatientProfile profile = getProfile(email);

        patientProfileRepository.delete(profile);
    }


    // ==========================================
    // UPDATE PROFILE DATA
    // ==========================================

    private void updateProfileData(
            PatientProfile profile,
            PatientProfileRequest request
    ) {

        profile.setFullName(request.getFullName());

        profile.setDateOfBirth(request.getDateOfBirth());

        profile.setGender(request.getGender());

        profile.setHeight(request.getHeight());

        profile.setWeight(request.getWeight());

        profile.setBloodGroup(request.getBloodGroup());

        profile.setPhone(request.getPhone());

        profile.setAddress(request.getAddress());

        profile.setEmergencyContact(
                request.getEmergencyContact()
        );
    }


    // ==========================================
    // GET USER BY EMAIL
    // ==========================================

    private User getUser(String email) {

        return userRepository
                .findByEmail(email)
                .orElseThrow(
                        () -> new RuntimeException(
                                "User not found"
                        )
                );
    }
}