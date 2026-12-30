package com.mydailyprogress.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class AdminUserSummaryDto {

    private Long id;
    private String username;
    private String email;
    private String role;
    private boolean enabled;
    private LocalDateTime createdAt;

    private int totalTasksToday;
    private int completedTasksToday;
    private int pendingTasksToday;
    private int completionPercentageToday;
    private int currentStreak;
    private LocalDate lastActiveDate;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public int getTotalTasksToday() {
        return totalTasksToday;
    }

    public void setTotalTasksToday(int totalTasksToday) {
        this.totalTasksToday = totalTasksToday;
    }

    public int getCompletedTasksToday() {
        return completedTasksToday;
    }

    public void setCompletedTasksToday(int completedTasksToday) {
        this.completedTasksToday = completedTasksToday;
    }

    public int getPendingTasksToday() {
        return pendingTasksToday;
    }

    public void setPendingTasksToday(int pendingTasksToday) {
        this.pendingTasksToday = pendingTasksToday;
    }

    public int getCompletionPercentageToday() {
        return completionPercentageToday;
    }

    public void setCompletionPercentageToday(int completionPercentageToday) {
        this.completionPercentageToday = completionPercentageToday;
    }

    public int getCurrentStreak() {
        return currentStreak;
    }

    public void setCurrentStreak(int currentStreak) {
        this.currentStreak = currentStreak;
    }

    public LocalDate getLastActiveDate() {
        return lastActiveDate;
    }

    public void setLastActiveDate(LocalDate lastActiveDate) {
        this.lastActiveDate = lastActiveDate;
    }
}
