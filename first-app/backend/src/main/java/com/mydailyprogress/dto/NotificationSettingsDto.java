package com.mydailyprogress.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

public class NotificationSettingsDto {

    private boolean browserNotificationsEnabled = true;
    private boolean inAppRemindersEnabled = true;
    private boolean soundEnabled = true;

    @Min(value = 10, message = "Check interval must be at least 10 seconds.")
    @Max(value = 300, message = "Check interval must be at most 300 seconds.")
    private int reminderCheckIntervalSeconds = 30;

    @Min(value = 5, message = "Snooze duration must be at least 5 minutes.")
    @Max(value = 120, message = "Snooze duration must be at most 120 minutes.")
    private int snoozeDurationMinutes = 15;

    private boolean dailyResetReminderEnabled = true;

    public boolean isBrowserNotificationsEnabled() {
        return browserNotificationsEnabled;
    }

    public void setBrowserNotificationsEnabled(boolean browserNotificationsEnabled) {
        this.browserNotificationsEnabled = browserNotificationsEnabled;
    }

    public boolean isInAppRemindersEnabled() {
        return inAppRemindersEnabled;
    }

    public void setInAppRemindersEnabled(boolean inAppRemindersEnabled) {
        this.inAppRemindersEnabled = inAppRemindersEnabled;
    }

    public boolean isSoundEnabled() {
        return soundEnabled;
    }

    public void setSoundEnabled(boolean soundEnabled) {
        this.soundEnabled = soundEnabled;
    }

    public int getReminderCheckIntervalSeconds() {
        return reminderCheckIntervalSeconds;
    }

    public void setReminderCheckIntervalSeconds(int reminderCheckIntervalSeconds) {
        this.reminderCheckIntervalSeconds = reminderCheckIntervalSeconds;
    }

    public int getSnoozeDurationMinutes() {
        return snoozeDurationMinutes;
    }

    public void setSnoozeDurationMinutes(int snoozeDurationMinutes) {
        this.snoozeDurationMinutes = snoozeDurationMinutes;
    }

    public boolean isDailyResetReminderEnabled() {
        return dailyResetReminderEnabled;
    }

    public void setDailyResetReminderEnabled(boolean dailyResetReminderEnabled) {
        this.dailyResetReminderEnabled = dailyResetReminderEnabled;
    }
}
