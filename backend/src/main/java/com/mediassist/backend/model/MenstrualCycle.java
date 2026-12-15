package com.mediassist.backend.model;

import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(name = "menstrual_cycles")
public class MenstrualCycle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(
            name = "user_id",
            nullable = false,
            unique = true
    )
    private User user;

    @Column(nullable = false)
    private LocalDate lastPeriodStartDate;

    @Column(nullable = false)
    private Integer cycleLength;

    @Column(nullable = false)
    private Integer periodDuration;


    public MenstrualCycle() {
    }


    public Long getId() {
        return id;
    }


    public User getUser() {
        return user;
    }


    public void setUser(User user) {
        this.user = user;
    }


    public LocalDate getLastPeriodStartDate() {
        return lastPeriodStartDate;
    }


    public void setLastPeriodStartDate(
            LocalDate lastPeriodStartDate
    ) {
        this.lastPeriodStartDate =
                lastPeriodStartDate;
    }


    public Integer getCycleLength() {
        return cycleLength;
    }


    public void setCycleLength(Integer cycleLength) {
        this.cycleLength = cycleLength;
    }


    public Integer getPeriodDuration() {
        return periodDuration;
    }


    public void setPeriodDuration(Integer periodDuration) {
        this.periodDuration = periodDuration;
    }
}