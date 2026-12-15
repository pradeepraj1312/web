package com.mediassist.backend.dto;

import com.mediassist.backend.model.MenstrualCycle;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

public class MenstrualCycleResponse {

    private Long id;

    private LocalDate lastPeriodStartDate;

    private Integer cycleLength;

    private Integer periodDuration;

    private LocalDate nextExpectedPeriod;

    private Long daysUntilNextPeriod;

    private String reminderMessage;


    public MenstrualCycleResponse(
            MenstrualCycle cycle
    ) {

        this.id = cycle.getId();

        this.lastPeriodStartDate =
                cycle.getLastPeriodStartDate();

        this.cycleLength =
                cycle.getCycleLength();

        this.periodDuration =
                cycle.getPeriodDuration();


        calculateNextPeriod();
    }


    private void calculateNextPeriod() {

        if (
            lastPeriodStartDate == null ||
            cycleLength == null ||
            cycleLength <= 0
        ) {
            return;
        }


        nextExpectedPeriod =
                lastPeriodStartDate.plusDays(
                        cycleLength
                );


        LocalDate today =
                LocalDate.now();


        daysUntilNextPeriod =
                ChronoUnit.DAYS.between(
                        today,
                        nextExpectedPeriod
                );


        if (daysUntilNextPeriod > 0) {

            reminderMessage =
                    "Your estimated next period is in "
                    + daysUntilNextPeriod
                    + " days.";

        } else if (daysUntilNextPeriod == 0) {

            reminderMessage =
                    "Your estimated next period is today.";

        } else {

            reminderMessage =
                    "Your estimated period date has passed. "
                    + "Please update your latest period date "
                    + "for a new estimate.";
        }
    }


    public Long getId() {
        return id;
    }


    public LocalDate getLastPeriodStartDate() {
        return lastPeriodStartDate;
    }


    public Integer getCycleLength() {
        return cycleLength;
    }


    public Integer getPeriodDuration() {
        return periodDuration;
    }


    public LocalDate getNextExpectedPeriod() {
        return nextExpectedPeriod;
    }


    public Long getDaysUntilNextPeriod() {
        return daysUntilNextPeriod;
    }


    public String getReminderMessage() {
        return reminderMessage;
    }
}