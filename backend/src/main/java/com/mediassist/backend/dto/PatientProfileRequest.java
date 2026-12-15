package com.mediassist.backend.dto;

import java.time.LocalDate;

public class PatientProfileRequest {

    private String fullName;

    private LocalDate dateOfBirth;

    private String gender;

    private Double height;

    private Double weight;

    private String bloodGroup;

    private String phone;

    private String address;

    private String emergencyContact;


    public PatientProfileRequest() {
    }


    public String getFullName() {
        return fullName;
    }


    public void setFullName(String fullName) {
        this.fullName = fullName;
    }


    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }


    public void setDateOfBirth(LocalDate dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }


    public String getGender() {
        return gender;
    }


    public void setGender(String gender) {
        this.gender = gender;
    }


    public Double getHeight() {
        return height;
    }


    public void setHeight(Double height) {
        this.height = height;
    }


    public Double getWeight() {
        return weight;
    }


    public void setWeight(Double weight) {
        this.weight = weight;
    }


    public String getBloodGroup() {
        return bloodGroup;
    }


    public void setBloodGroup(String bloodGroup) {
        this.bloodGroup = bloodGroup;
    }


    public String getPhone() {
        return phone;
    }


    public void setPhone(String phone) {
        this.phone = phone;
    }


    public String getAddress() {
        return address;
    }


    public void setAddress(String address) {
        this.address = address;
    }


    public String getEmergencyContact() {
        return emergencyContact;
    }


    public void setEmergencyContact(String emergencyContact) {
        this.emergencyContact = emergencyContact;
    }
}