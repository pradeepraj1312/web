package com.mediassist.backend.model;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    @Column(nullable = false)
    private String fullName;


    @Column(nullable = false, unique = true)
    private String email;

    @JsonIgnore
    @Column(nullable = false)
    private String password;


    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;


    @Column(nullable = false)
    private Boolean enabled = true;


    // ===============================
    // CONSTRUCTORS
    // ===============================

    public User() {
    }


    public User(
            String fullName,
            String email,
            String password,
            Role role
    ) {

        this.fullName = fullName;

        this.email = email;

        this.password = password;

        this.role = role;

        this.enabled = true;
    }


    // ===============================
    // GETTERS
    // ===============================

    public Long getId() {
        return id;
    }


    public String getFullName() {
        return fullName;
    }


    public String getEmail() {
        return email;
    }


    public String getPassword() {
        return password;
    }


    public Role getRole() {
        return role;
    }


    public Boolean getEnabled() {
        return enabled;
    }


    // ===============================
    // SETTERS
    // ===============================

    public void setId(Long id) {
        this.id = id;
    }


    public void setFullName(String fullName) {
        this.fullName = fullName;
    }


    public void setEmail(String email) {
        this.email = email;
    }


    public void setPassword(String password) {
        this.password = password;
    }


    public void setRole(Role role) {
        this.role = role;
    }


    public void setEnabled(Boolean enabled) {
        this.enabled = enabled;
    }
}