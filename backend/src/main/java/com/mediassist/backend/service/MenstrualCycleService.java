package com.mediassist.backend.service;

import com.mediassist.backend.dto.MenstrualCycleRequest;
import com.mediassist.backend.model.MenstrualCycle;
import com.mediassist.backend.model.User;
import com.mediassist.backend.repository.MenstrualCycleRepository;
import com.mediassist.backend.repository.UserRepository;

import org.springframework.stereotype.Service;

@Service
public class MenstrualCycleService {

    private final MenstrualCycleRepository
            menstrualCycleRepository;

    private final UserRepository userRepository;


    public MenstrualCycleService(
            MenstrualCycleRepository menstrualCycleRepository,
            UserRepository userRepository
    ) {

        this.menstrualCycleRepository =
                menstrualCycleRepository;

        this.userRepository =
                userRepository;
    }


    // ==========================================
    // CREATE MENSTRUAL CYCLE
    // ==========================================

    public MenstrualCycle createCycle(
            String email,
            MenstrualCycleRequest request
    ) {

        User user = getUser(email);


        if (menstrualCycleRepository.existsByUser(user)) {

            throw new RuntimeException(
                    "Menstrual cycle information already exists"
            );
        }


        validateRequest(request);


        MenstrualCycle cycle =
                new MenstrualCycle();

        cycle.setUser(user);

        cycle.setLastPeriodStartDate(
                request.getLastPeriodStartDate()
        );

        cycle.setCycleLength(
                request.getCycleLength()
        );

        cycle.setPeriodDuration(
                request.getPeriodDuration()
        );


        return menstrualCycleRepository.save(cycle);
    }


    // ==========================================
    // GET MENSTRUAL CYCLE
    // ==========================================

    public MenstrualCycle getCycle(
            String email
    ) {

        User user = getUser(email);


        return menstrualCycleRepository
                .findByUser(user)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Menstrual cycle information not found"
                        )
                );
    }


    // ==========================================
    // UPDATE MENSTRUAL CYCLE
    // ==========================================

    public MenstrualCycle updateCycle(
            String email,
            MenstrualCycleRequest request
    ) {

        validateRequest(request);


        MenstrualCycle cycle =
                getCycle(email);


        cycle.setLastPeriodStartDate(
                request.getLastPeriodStartDate()
        );

        cycle.setCycleLength(
                request.getCycleLength()
        );

        cycle.setPeriodDuration(
                request.getPeriodDuration()
        );


        return menstrualCycleRepository.save(cycle);
    }


    // ==========================================
    // DELETE MENSTRUAL CYCLE
    // ==========================================

    public void deleteCycle(
            String email
    ) {

        MenstrualCycle cycle =
                getCycle(email);


        menstrualCycleRepository.delete(cycle);
    }


    // ==========================================
    // VALIDATION
    // ==========================================

    private void validateRequest(
            MenstrualCycleRequest request
    ) {

        if (request.getLastPeriodStartDate() == null) {

            throw new RuntimeException(
                    "Last period start date is required"
            );
        }


        if (request.getCycleLength() == null ||
                request.getCycleLength() < 21 ||
                request.getCycleLength() > 45) {

            throw new RuntimeException(
                    "Cycle length should be between 21 and 45 days"
            );
        }


        if (request.getPeriodDuration() == null ||
                request.getPeriodDuration() < 1 ||
                request.getPeriodDuration() > 10) {

            throw new RuntimeException(
                    "Period duration should be between 1 and 10 days"
            );
        }
    }


    // ==========================================
    // GET USER BY EMAIL
    // ==========================================

    private User getUser(
            String email
    ) {

        return userRepository
                .findByEmail(email)
                .orElseThrow(
                        () -> new RuntimeException(
                                "User not found"
                        )
                );
    }
}