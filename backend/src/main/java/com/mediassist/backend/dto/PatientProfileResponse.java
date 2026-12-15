package com.mediassist.backend.dto;

import com.mediassist.backend.model.PatientProfile;

import java.time.LocalDate;

public class PatientProfileResponse {

    private Long id;

    private String fullName;

    private LocalDate dateOfBirth;

    private String gender;

    private Double height;

    private Double weight;

    private Double bmi;

    private String bmiCategory;

    private String bloodGroup;

    private String phone;

    private String address;

    private String emergencyContact;


    public PatientProfileResponse(PatientProfile profile) {

        this.id = profile.getId();

        this.fullName = profile.getFullName();

        this.dateOfBirth = profile.getDateOfBirth();

        this.gender = profile.getGender();

        this.height = profile.getHeight();

        this.weight = profile.getWeight();

        this.bloodGroup = profile.getBloodGroup();

        this.phone = profile.getPhone();

        this.address = profile.getAddress();

        this.emergencyContact =
                profile.getEmergencyContact();


        calculateBMI();
    }


    private void calculateBMI() {

        if (
            height == null ||
            weight == null ||
            height <= 0 ||
            weight <= 0
        ) {

            return;
        }


        double heightInMeters =
                height / 100.0;


        this.bmi =
                weight /
                (heightInMeters * heightInMeters);


        if (bmi < 18.5) {

            bmiCategory = "Underweight";

        } else if (bmi < 25) {

            bmiCategory = "Normal weight";

        } else if (bmi < 30) {

            bmiCategory = "Overweight";

        } else {

            bmiCategory = "Obesity";
        }
    }


    public Long getId() {
        return id;
    }


    public String getFullName() {
        return fullName;
    }


    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }


    public String getGender() {
        return gender;
    }


    public Double getHeight() {
        return height;
    }


    public Double getWeight() {
        return weight;
    }


    public Double getBmi() {
        return bmi;
    }


    public String getBmiCategory() {
        return bmiCategory;
    }


    public String getBloodGroup() {
        return bloodGroup;
    }


    public String getPhone() {
        return phone;
    }


    public String getAddress() {
        return address;
    }


    public String getEmergencyContact() {
        return emergencyContact;
    }
}