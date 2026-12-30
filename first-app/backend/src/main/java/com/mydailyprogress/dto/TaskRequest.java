package com.mydailyprogress.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalTime;

public class TaskRequest {

    @NotBlank(message = "Task title is required.")
    @Size(max = 120, message = "Task title must be 120 characters or less.")
    private String title;

    @Size(max = 500, message = "Description must be 500 characters or less.")
    private String description;

    @NotBlank(message = "Category is required.")
    @Size(max = 60, message = "Category must be 60 characters or less.")
    private String category = "General";

    private LocalTime reminderTime;

    private boolean reminderEnabled = true;

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public LocalTime getReminderTime() {
        return reminderTime;
    }

    public void setReminderTime(LocalTime reminderTime) {
        this.reminderTime = reminderTime;
    }

    public boolean isReminderEnabled() {
        return reminderEnabled;
    }

    public void setReminderEnabled(boolean reminderEnabled) {
        this.reminderEnabled = reminderEnabled;
    }
}
