package com.mydailyprogress.dto;

import java.time.LocalDateTime;
import java.time.LocalTime;

public class DueReminderResponse {

    private Long taskId;
    private String title;
    private String description;
    private String category;
    private LocalTime reminderTime;
    private long minutesOverdue;
    private boolean alreadyNotified;
    private LocalDateTime reminderSentAt;
    private LocalDateTime snoozedUntil;

    public Long getTaskId() {
        return taskId;
    }

    public void setTaskId(Long taskId) {
        this.taskId = taskId;
    }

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

    public long getMinutesOverdue() {
        return minutesOverdue;
    }

    public void setMinutesOverdue(long minutesOverdue) {
        this.minutesOverdue = minutesOverdue;
    }

    public boolean isAlreadyNotified() {
        return alreadyNotified;
    }

    public void setAlreadyNotified(boolean alreadyNotified) {
        this.alreadyNotified = alreadyNotified;
    }

    public LocalDateTime getReminderSentAt() {
        return reminderSentAt;
    }

    public void setReminderSentAt(LocalDateTime reminderSentAt) {
        this.reminderSentAt = reminderSentAt;
    }

    public LocalDateTime getSnoozedUntil() {
        return snoozedUntil;
    }

    public void setSnoozedUntil(LocalDateTime snoozedUntil) {
        this.snoozedUntil = snoozedUntil;
    }
}
