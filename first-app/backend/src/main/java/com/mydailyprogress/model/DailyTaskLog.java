package com.mydailyprogress.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * Tracks completion status and reminder notification state for a single task on a specific day
 * belonging to a specific user.
 */
@Entity
@Table(
    name = "daily_task_logs",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_user_task_date", columnNames = {"user_id", "task_id", "log_date"})
    }
)
public class DailyTaskLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id")
    private Task task;

    @Column(name = "task_title_snapshot", nullable = false, length = 120)
    private String taskTitleSnapshot;

    @Column(name = "task_category_snapshot", nullable = false, length = 60)
    private String taskCategorySnapshot;

    @Column(name = "reminder_time_snapshot")
    private LocalTime reminderTimeSnapshot;

    @Column(name = "log_date", nullable = false)
    private LocalDate logDate;

    @Column(nullable = false)
    private boolean completed = false;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Column(name = "reminder_sent_at")
    private LocalDateTime reminderSentAt;

    @Column(name = "reminder_dismissed", nullable = false)
    private boolean reminderDismissed = false;

    @Column(name = "snoozed_until")
    private LocalDateTime snoozedUntil;

    public DailyTaskLog() {
    }

    public DailyTaskLog(User user, Task task, LocalDate logDate) {
        this.user = user;
        this.task = task;
        this.taskTitleSnapshot = task.getTitle();
        this.taskCategorySnapshot = task.getCategory();
        this.reminderTimeSnapshot = task.getReminderTime();
        this.logDate = logDate;
        this.completed = false;
        this.reminderDismissed = false;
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

    public Task getTask() {
        return task;
    }

    public void setTask(Task task) {
        this.task = task;
    }

    public String getTaskTitleSnapshot() {
        return taskTitleSnapshot;
    }

    public void setTaskTitleSnapshot(String taskTitleSnapshot) {
        this.taskTitleSnapshot = taskTitleSnapshot;
    }

    public String getTaskCategorySnapshot() {
        return taskCategorySnapshot;
    }

    public void setTaskCategorySnapshot(String taskCategorySnapshot) {
        this.taskCategorySnapshot = taskCategorySnapshot;
    }

    public LocalTime getReminderTimeSnapshot() {
        return reminderTimeSnapshot;
    }

    public void setReminderTimeSnapshot(LocalTime reminderTimeSnapshot) {
        this.reminderTimeSnapshot = reminderTimeSnapshot;
    }

    public LocalDate getLogDate() {
        return logDate;
    }

    public void setLogDate(LocalDate logDate) {
        this.logDate = logDate;
    }

    public boolean isCompleted() {
        return completed;
    }

    public void setCompleted(boolean completed) {
        this.completed = completed;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }

    public LocalDateTime getReminderSentAt() {
        return reminderSentAt;
    }

    public void setReminderSentAt(LocalDateTime reminderSentAt) {
        this.reminderSentAt = reminderSentAt;
    }

    public boolean isReminderDismissed() {
        return reminderDismissed;
    }

    public void setReminderDismissed(boolean reminderDismissed) {
        this.reminderDismissed = reminderDismissed;
    }

    public LocalDateTime getSnoozedUntil() {
        return snoozedUntil;
    }

    public void setSnoozedUntil(LocalDateTime snoozedUntil) {
        this.snoozedUntil = snoozedUntil;
    }
}
