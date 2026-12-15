package com.mediassist.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class BackendApplication {

    public static void main(String[] args) {

        SpringApplication.run(BackendApplication.class, args);

        System.out.println();
        System.out.println("==============================================");
        System.out.println("          MEDIASSIST AI");
        System.out.println("==============================================");
        System.out.println("Backend : http://localhost:8080");
        System.out.println("Status  : RUNNING");
        System.out.println("==============================================");
        System.out.println();
    }
}