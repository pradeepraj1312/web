package com.mediassist.backend.service;

import com.mediassist.backend.model.User;
import com.mediassist.backend.model.Role;
import com.mediassist.backend.repository.UserRepository;
import com.mediassist.backend.security.JwtService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final JwtService jwtService;


    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {

        this.userRepository = userRepository;

        this.passwordEncoder = passwordEncoder;

        this.jwtService = jwtService;
    }


    // ==========================================
    // REGISTER
    // ==========================================

    public User register(
            String fullName,
            String email,
            String password
    ) {

        if (userRepository.existsByEmail(email)) {

            throw new RuntimeException(
                    "Email already registered"
            );
        }


        User user = new User();

        user.setFullName(fullName);

        user.setEmail(email);

        user.setPassword(
                passwordEncoder.encode(password)
        );

        user.setRole(Role.PATIENT);

        user.setEnabled(true);


        return userRepository.save(user);
    }


    // ==========================================
    // LOGIN
    // ==========================================

    public String login(
            String email,
            String password
    ) {

        User user = userRepository
                .findByEmail(email)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Invalid email or password"
                        )
                );


        if (!user.getEnabled()) {

            throw new RuntimeException(
                    "User account is disabled"
            );
        }


        boolean passwordMatches =
                passwordEncoder.matches(
                        password,
                        user.getPassword()
                );


        if (!passwordMatches) {

            throw new RuntimeException(
                    "Invalid email or password"
            );
        }


        return jwtService.generateToken(
                user.getEmail(),
                user.getRole().name()
        );
    }


    // ==========================================
    // GET USER
    // ==========================================

    public User getUserByEmail(String email) {

        return userRepository
                .findByEmail(email)
                .orElseThrow(
                        () -> new RuntimeException(
                                "User not found"
                        )
                );
    }
}