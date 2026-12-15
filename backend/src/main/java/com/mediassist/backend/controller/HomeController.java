package com.mediassist.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HomeController {

    @GetMapping("/")
    public String home() {

        return "Welcome to MediAssist AI";
    }

    @GetMapping("/api/health")
    public String health() {

        return "MediAssist AI Backend is running successfully";
    }
}