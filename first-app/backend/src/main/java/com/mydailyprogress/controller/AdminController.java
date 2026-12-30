package com.mydailyprogress.controller;

import com.mydailyprogress.dto.AdminOverviewResponse;
import com.mydailyprogress.dto.AdminUserDetailResponse;
import com.mydailyprogress.dto.AdminUserSummaryDto;
import com.mydailyprogress.service.AdminService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * Protected admin-only REST APIs. Accessible solely to accounts with ROLE_ADMIN.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/overview")
    public AdminOverviewResponse getOverview() {
        return adminService.getOverview();
    }

    @GetMapping("/users")
    public List<AdminUserSummaryDto> getAllUsers(@RequestParam(required = false) String search) {
        return adminService.getAllUsers(search);
    }

    @GetMapping("/users/{userId}")
    public AdminUserDetailResponse getUserDetail(
            @PathVariable Long userId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return adminService.getUserDetail(userId, date);
    }

    @PatchMapping("/users/{userId}/status")
    public AdminUserSummaryDto updateUserStatus(
            @PathVariable Long userId,
            @RequestBody Map<String, Boolean> body) {
        Boolean enabled = body != null ? body.get("enabled") : null;
        if (enabled == null) {
            throw new IllegalArgumentException("Field 'enabled' (true/false) is required.");
        }
        return adminService.updateUserStatus(userId, enabled);
    }

    @DeleteMapping("/users/{userId}")
    public ResponseEntity<Map<String, String>> deleteUser(@PathVariable Long userId) {
        adminService.deleteUser(userId);
        return ResponseEntity.ok(Map.of("message", "User account deleted successfully."));
    }
}
