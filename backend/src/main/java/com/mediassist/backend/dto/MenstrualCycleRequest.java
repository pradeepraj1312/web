package com.mediassist.backend.dto;

import java.time.LocalDate;

public class MenstrualCycleRequest {

    private LocalDate lastPeriodStartDate;

    private Integer cycleLength;

    private Integer periodDuration;


    public MenstrualCycleRequest() {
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


    public void setPeriodDuration(
            Integer periodDuration
    ) {
        this.periodDuration = periodDuration;
    }
}