package com.mydailyprogress.controller;

import com.mydailyprogress.dto.AuthLoginRequest;
import com.mydailyprogress.dto.AuthRegisterRequest;
import com.mydailyprogress.dto.AuthResponse;
import com.mydailyprogress.dto.UserResponse;
import com.mydailyprogress.security.CurrentUserService;
import com.mydailyprogress.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final CurrentUserService currentUserService;

    public AuthController(AuthService authService, CurrentUserService currentUserService) {
        this.authService = authService;
        this.currentUserService = currentUserService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody AuthRegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody AuthLoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public UserResponse me() {
        return authService.toUserResponse(currentUserService.getCurrentUser());
    }
}
