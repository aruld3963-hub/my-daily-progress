package com.mydailyprogress.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Stores per-user preferences for browser notifications and in-app reminders.
 */
@Entity
@Table(name = "notification_settings")
public class NotificationSettings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "browser_notifications_enabled", nullable = false)
    private boolean browserNotificationsEnabled = true;

    @Column(name = "in_app_reminders_enabled", nullable = false)
    private boolean inAppRemindersEnabled = true;

    @Column(name = "sound_enabled", nullable = false)
    private boolean soundEnabled = true;

    @Column(name = "reminder_check_interval_seconds", nullable = false)
    private int reminderCheckIntervalSeconds = 30;

    @Column(name = "snooze_duration_minutes", nullable = false)
    private int snoozeDurationMinutes = 15;

    @Column(name = "daily_reset_reminder_enabled", nullable = false)
    private boolean dailyResetReminderEnabled = true;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public NotificationSettings() {
    }

    public NotificationSettings(User user) {
        this.user = user;
    }

    @PrePersist
    @PreUpdate
    protected void touch() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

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

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
