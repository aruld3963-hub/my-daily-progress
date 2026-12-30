package com.mydailyprogress.service;

import com.mydailyprogress.dto.DueReminderResponse;
import com.mydailyprogress.dto.TaskResponse;
import com.mydailyprogress.exception.ResourceNotFoundException;
import com.mydailyprogress.model.DailyTaskLog;
import com.mydailyprogress.model.NotificationSettings;
import com.mydailyprogress.model.Task;
import com.mydailyprogress.model.User;
import com.mydailyprogress.repository.DailyTaskLogRepository;
import com.mydailyprogress.repository.TaskRepository;
import com.mydailyprogress.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class ReminderService {

    private final TaskService taskService;
    private final TaskRepository taskRepository;
    private final DailyTaskLogRepository dailyTaskLogRepository;
    private final NotificationSettingsService notificationSettingsService;
    private final CurrentUserService currentUserService;

    public ReminderService(TaskService taskService,
                           TaskRepository taskRepository,
                           DailyTaskLogRepository dailyTaskLogRepository,
                           NotificationSettingsService notificationSettingsService,
                           CurrentUserService currentUserService) {
        this.taskService = taskService;
        this.taskRepository = taskRepository;
        this.dailyTaskLogRepository = dailyTaskLogRepository;
        this.notificationSettingsService = notificationSettingsService;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public List<DueReminderResponse> getDueReminders() {
        User user = currentUserService.getCurrentUser();
        LocalDate today = LocalDate.now();
        LocalTime nowTime = LocalTime.now();
        LocalDateTime nowDateTime = LocalDateTime.now();

        List<DailyTaskLog> todayLogs = taskService.ensureDailyLogsForUser(user, today);
        List<DueReminderResponse> dueList = new ArrayList<>();

        for (DailyTaskLog log : todayLogs) {
            Task task = log.getTask();
            if (task == null || !task.isActive() || log.isCompleted()) {
                continue;
            }
            if (!task.isReminderEnabled() || task.getReminderTime() == null) {
                continue;
            }
            if (log.isReminderDismissed()) {
                continue;
            }
            if (nowTime.isBefore(task.getReminderTime())) {
                continue;
            }
            if (log.getSnoozedUntil() != null && nowDateTime.isBefore(log.getSnoozedUntil())) {
                continue;
            }

            if (log.getSnoozedUntil() != null && !nowDateTime.isBefore(log.getSnoozedUntil())) {
                log.setSnoozedUntil(null);
                log.setReminderSentAt(null);
                dailyTaskLogRepository.save(log);
            }

            DueReminderResponse dto = new DueReminderResponse();
            dto.setTaskId(task.getId());
            dto.setTitle(task.getTitle());
            dto.setDescription(task.getDescription());
            dto.setCategory(task.getCategory());
            dto.setReminderTime(task.getReminderTime());
            long minutesOverdue = Math.max(0, Duration.between(task.getReminderTime(), nowTime).toMinutes());
            dto.setMinutesOverdue(minutesOverdue);
            dto.setAlreadyNotified(log.getReminderSentAt() != null);
            dto.setReminderSentAt(log.getReminderSentAt());
            dto.setSnoozedUntil(log.getSnoozedUntil());
            dueList.add(dto);
        }

        dueList.sort(Comparator.comparing(DueReminderResponse::getReminderTime));
        return dueList;
    }

    @Transactional
    public List<TaskResponse> getPendingTasks() {
        List<TaskResponse> allTasks = taskService.getTasksForDate(LocalDate.now());
        List<TaskResponse> pending = new ArrayList<>();
        for (TaskResponse task : allTasks) {
            if (!task.isCompleted()) {
                pending.add(task);
            }
        }

        pending.sort((a, b) -> {
            if (a.isOverdue() != b.isOverdue()) {
                return a.isOverdue() ? -1 : 1;
            }
            if (a.getReminderTime() != null && b.getReminderTime() != null) {
                return a.getReminderTime().compareTo(b.getReminderTime());
            }
            if (a.getReminderTime() != null) {
                return -1;
            }
            if (b.getReminderTime() != null) {
                return 1;
            }
            return Integer.compare(a.getSortOrder(), b.getSortOrder());
        });

        return pending;
    }

    @Transactional
    public void markAsNotified(Long taskId) {
        DailyTaskLog log = getTodayLogOrThrow(taskId);
        if (log.getReminderSentAt() == null) {
            log.setReminderSentAt(LocalDateTime.now());
            dailyTaskLogRepository.save(log);
        }
    }

    @Transactional
    public LocalDateTime snoozeReminder(Long taskId, Integer requestedMinutes) {
        DailyTaskLog log = getTodayLogOrThrow(taskId);
        NotificationSettings settings = notificationSettingsService.getOrCreateEntity();
        int minutes = (requestedMinutes != null && requestedMinutes >= 1 && requestedMinutes <= 180)
                ? requestedMinutes
                : settings.getSnoozeDurationMinutes();

        LocalDateTime snoozedUntil = LocalDateTime.now().plusMinutes(minutes);
        log.setSnoozedUntil(snoozedUntil);
        log.setReminderDismissed(false);
        log.setReminderSentAt(null);
        dailyTaskLogRepository.save(log);
        return snoozedUntil;
    }

    @Transactional
    public void dismissReminder(Long taskId) {
        DailyTaskLog log = getTodayLogOrThrow(taskId);
        log.setReminderDismissed(true);
        dailyTaskLogRepository.save(log);
    }

    private DailyTaskLog getTodayLogOrThrow(Long taskId) {
        User user = currentUserService.getCurrentUser();
        Task task = taskRepository.findByIdAndUserIdAndActiveTrue(taskId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + taskId));
        LocalDate today = LocalDate.now();
        return dailyTaskLogRepository.findByUserIdAndTaskIdAndLogDate(user.getId(), taskId, today)
                .orElseGet(() -> dailyTaskLogRepository.save(new DailyTaskLog(user, task, today)));
    }
}
