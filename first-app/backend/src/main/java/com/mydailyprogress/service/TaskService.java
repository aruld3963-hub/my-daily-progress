package com.mydailyprogress.service;

import com.mydailyprogress.dto.TaskRequest;
import com.mydailyprogress.dto.TaskResponse;
import com.mydailyprogress.exception.ResourceNotFoundException;
import com.mydailyprogress.model.DailyProgressHistory;
import com.mydailyprogress.model.DailyTaskLog;
import com.mydailyprogress.model.Task;
import com.mydailyprogress.model.User;
import com.mydailyprogress.repository.DailyProgressHistoryRepository;
import com.mydailyprogress.repository.DailyTaskLogRepository;
import com.mydailyprogress.repository.TaskRepository;
import com.mydailyprogress.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final DailyTaskLogRepository dailyTaskLogRepository;
    private final DailyProgressHistoryRepository dailyProgressHistoryRepository;
    private final CurrentUserService currentUserService;

    public TaskService(TaskRepository taskRepository,
                       DailyTaskLogRepository dailyTaskLogRepository,
                       DailyProgressHistoryRepository dailyProgressHistoryRepository,
                       CurrentUserService currentUserService) {
        this.taskRepository = taskRepository;
        this.dailyTaskLogRepository = dailyTaskLogRepository;
        this.dailyProgressHistoryRepository = dailyProgressHistoryRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public List<DailyTaskLog> ensureDailyLogsForDate(LocalDate date) {
        return ensureDailyLogsForUser(currentUserService.getCurrentUser(), date);
    }

    /**
     * Ensures every active task belonging to the given user has a daily_task_logs entry for the date.
     */
    @Transactional
    public List<DailyTaskLog> ensureDailyLogsForUser(User user, LocalDate date) {
        Long userId = user.getId();
        List<Task> activeTasks = taskRepository.findByUserIdAndActiveTrueOrderBySortOrderAscIdAsc(userId);
        List<DailyTaskLog> existingLogs = dailyTaskLogRepository.findByUserIdAndLogDateOrderByIdAsc(userId, date);
        Map<Long, DailyTaskLog> logByTaskId = new HashMap<>();

        for (DailyTaskLog log : existingLogs) {
            if (log.getTask() != null) {
                logByTaskId.put(log.getTask().getId(), log);
            }
        }

        boolean changed = false;
        for (Task task : activeTasks) {
            if (!logByTaskId.containsKey(task.getId())) {
                DailyTaskLog newLog = new DailyTaskLog(user, task, date);
                DailyTaskLog saved = dailyTaskLogRepository.save(newLog);
                logByTaskId.put(task.getId(), saved);
                changed = true;
            }
        }

        List<DailyTaskLog> orderedLogs = new ArrayList<>();
        for (Task task : activeTasks) {
            DailyTaskLog log = logByTaskId.get(task.getId());
            if (log != null) {
                orderedLogs.add(log);
            }
        }

        if (changed || (!activeTasks.isEmpty()
                && dailyProgressHistoryRepository.findByUserIdAndProgressDate(userId, date).isEmpty())) {
            recalculateProgressSnapshot(user, date, orderedLogs);
        }

        return orderedLogs;
    }

    @Transactional
    public List<TaskResponse> getTasksForDate(LocalDate requestedDate) {
        User user = currentUserService.getCurrentUser();
        LocalDate date = requestedDate != null ? requestedDate : LocalDate.now();
        LocalDate today = LocalDate.now();

        if (date.isBefore(today)) {
            List<DailyTaskLog> historicalLogs =
                    dailyTaskLogRepository.findByUserIdAndLogDateOrderByIdAsc(user.getId(), date);
            List<TaskResponse> responses = new ArrayList<>();
            for (DailyTaskLog log : historicalLogs) {
                responses.add(mapHistoricalLogToResponse(log));
            }
            return responses;
        }

        List<DailyTaskLog> logs = ensureDailyLogsForUser(user, date);
        LocalTime nowTime = LocalTime.now();
        List<TaskResponse> responses = new ArrayList<>();
        for (DailyTaskLog log : logs) {
            responses.add(mapToTaskResponse(log.getTask(), log, date.equals(today), nowTime));
        }
        return responses;
    }

    @Transactional
    public TaskResponse getTaskById(Long id, LocalDate requestedDate) {
        User user = currentUserService.getCurrentUser();
        LocalDate date = requestedDate != null ? requestedDate : LocalDate.now();
        Task task = taskRepository.findByIdAndUserIdAndActiveTrue(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        ensureDailyLogsForUser(user, date);
        DailyTaskLog log = dailyTaskLogRepository.findByUserIdAndTaskIdAndLogDate(user.getId(), id, date)
                .orElseGet(() -> dailyTaskLogRepository.save(new DailyTaskLog(user, task, date)));

        return mapToTaskResponse(task, log, date.equals(LocalDate.now()), LocalTime.now());
    }

    @Transactional
    public TaskResponse createTask(TaskRequest request) {
        User user = currentUserService.getCurrentUser();
        int nextOrder = taskRepository.findMaxSortOrderByUserId(user.getId()) + 1;
        Task task = new Task(
                user,
                request.getTitle().trim(),
                request.getDescription() != null ? request.getDescription().trim() : null,
                request.getCategory().trim(),
                request.getReminderTime(),
                request.isReminderEnabled() && request.getReminderTime() != null,
                nextOrder
        );
        Task saved = taskRepository.save(task);

        LocalDate today = LocalDate.now();
        DailyTaskLog todayLog = dailyTaskLogRepository.save(new DailyTaskLog(user, saved, today));
        recalculateProgressSnapshotForActiveTasks(user, today);

        return mapToTaskResponse(saved, todayLog, true, LocalTime.now());
    }

    @Transactional
    public TaskResponse updateTask(Long id, TaskRequest request) {
        User user = currentUserService.getCurrentUser();
        Task task = taskRepository.findByIdAndUserIdAndActiveTrue(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        LocalTime oldReminderTime = task.getReminderTime();
        boolean oldReminderEnabled = task.isReminderEnabled();

        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        task.setCategory(request.getCategory().trim());
        task.setReminderTime(request.getReminderTime());
        task.setReminderEnabled(request.isReminderEnabled() && request.getReminderTime() != null);

        Task updated = taskRepository.save(task);

        LocalDate today = LocalDate.now();
        DailyTaskLog todayLog = dailyTaskLogRepository.findByUserIdAndTaskIdAndLogDate(user.getId(), id, today)
                .orElseGet(() -> new DailyTaskLog(user, updated, today));

        todayLog.setTaskTitleSnapshot(updated.getTitle());
        todayLog.setTaskCategorySnapshot(updated.getCategory());
        todayLog.setReminderTimeSnapshot(updated.getReminderTime());

        boolean reminderTimeChanged = !Objects.equals(oldReminderTime, updated.getReminderTime());
        boolean reminderReEnabled = !oldReminderEnabled && updated.isReminderEnabled();
        if (reminderTimeChanged || reminderReEnabled) {
            todayLog.setReminderSentAt(null);
            todayLog.setReminderDismissed(false);
            todayLog.setSnoozedUntil(null);
        }

        DailyTaskLog savedLog = dailyTaskLogRepository.save(todayLog);
        recalculateProgressSnapshotForActiveTasks(user, today);

        return mapToTaskResponse(updated, savedLog, true, LocalTime.now());
    }

    @Transactional
    public void deleteTask(Long id) {
        User user = currentUserService.getCurrentUser();
        Task task = taskRepository.findByIdAndUserIdAndActiveTrue(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        task.setActive(false);
        taskRepository.save(task);

        LocalDate today = LocalDate.now();
        dailyTaskLogRepository.deleteByUserIdAndTaskIdAndLogDate(user.getId(), id, today);
        recalculateProgressSnapshotForActiveTasks(user, today);
    }

    @Transactional
    public TaskResponse updateTaskCompletion(Long id, Boolean explicitCompleted, LocalDate requestedDate) {
        User user = currentUserService.getCurrentUser();
        LocalDate date = requestedDate != null ? requestedDate : LocalDate.now();
        Task task = taskRepository.findByIdAndUserIdAndActiveTrue(id, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));

        ensureDailyLogsForUser(user, date);
        DailyTaskLog log = dailyTaskLogRepository.findByUserIdAndTaskIdAndLogDate(user.getId(), id, date)
                .orElseGet(() -> new DailyTaskLog(user, task, date));

        boolean newStatus = explicitCompleted != null ? explicitCompleted : !log.isCompleted();
        log.setCompleted(newStatus);
        log.setCompletedAt(newStatus ? LocalDateTime.now() : null);

        if (newStatus) {
            log.setSnoozedUntil(null);
        }

        DailyTaskLog savedLog = dailyTaskLogRepository.save(log);
        recalculateProgressSnapshotForActiveTasks(user, date);

        return mapToTaskResponse(task, savedLog, date.equals(LocalDate.now()), LocalTime.now());
    }

    @Transactional
    public DailyProgressHistory recalculateProgressSnapshotForActiveTasks(User user, LocalDate date) {
        List<Task> activeTasks = taskRepository.findByUserIdAndActiveTrueOrderBySortOrderAscIdAsc(user.getId());
        Set<Long> activeIds = new HashSet<>();
        for (Task task : activeTasks) {
            activeIds.add(task.getId());
        }

        List<DailyTaskLog> allDateLogs =
                dailyTaskLogRepository.findByUserIdAndLogDateOrderByIdAsc(user.getId(), date);
        List<DailyTaskLog> activeLogs = new ArrayList<>();
        for (DailyTaskLog log : allDateLogs) {
            if (log.getTask() != null && activeIds.contains(log.getTask().getId())) {
                activeLogs.add(log);
            }
        }

        return recalculateProgressSnapshot(user, date, activeLogs);
    }

    @Transactional
    public DailyProgressHistory recalculateProgressSnapshot(User user, LocalDate date, List<DailyTaskLog> logs) {
        int total = logs.size();
        int completed = 0;
        for (DailyTaskLog log : logs) {
            if (log.isCompleted()) {
                completed++;
            }
        }
        int pending = Math.max(0, total - completed);
        int percentage = total == 0 ? 0 : (int) Math.round((completed * 100.0) / total);

        Optional<DailyProgressHistory> existingOpt =
                dailyProgressHistoryRepository.findByUserIdAndProgressDate(user.getId(), date);
        DailyProgressHistory history = existingOpt.orElseGet(DailyProgressHistory::new);
        history.setUser(user);
        history.setProgressDate(date);
        history.setTotalTasks(total);
        history.setCompletedTasks(completed);
        history.setPendingTasks(pending);
        history.setCompletionPercentage(percentage);
        return dailyProgressHistoryRepository.save(history);
    }

    public TaskResponse mapToTaskResponse(Task task, DailyTaskLog log, boolean isToday, LocalTime nowTime) {
        TaskResponse dto = new TaskResponse();
        dto.setId(task.getId());
        dto.setTitle(task.getTitle());
        dto.setDescription(task.getDescription());
        dto.setCategory(task.getCategory());
        dto.setReminderTime(task.getReminderTime());
        dto.setReminderEnabled(task.isReminderEnabled());
        dto.setSortOrder(task.getSortOrder());
        dto.setDate(log.getLogDate());
        dto.setCompleted(log.isCompleted());
        dto.setCompletedAt(log.getCompletedAt());
        dto.setReminderDismissed(log.isReminderDismissed());
        dto.setReminderSentAt(log.getReminderSentAt());
        dto.setSnoozedUntil(log.getSnoozedUntil());

        boolean overdue = isToday
                && !log.isCompleted()
                && task.isReminderEnabled()
                && task.getReminderTime() != null
                && !nowTime.isBefore(task.getReminderTime());
        dto.setOverdue(overdue);
        return dto;
    }

    private TaskResponse mapHistoricalLogToResponse(DailyTaskLog log) {
        TaskResponse dto = new TaskResponse();
        dto.setId(log.getTask() != null ? log.getTask().getId() : null);
        dto.setTitle(log.getTaskTitleSnapshot());
        dto.setCategory(log.getTaskCategorySnapshot());
        dto.setReminderTime(log.getReminderTimeSnapshot());
        dto.setReminderEnabled(log.getReminderTimeSnapshot() != null);
        dto.setDate(log.getLogDate());
        dto.setCompleted(log.isCompleted());
        dto.setCompletedAt(log.getCompletedAt());
        dto.setOverdue(false);
        return dto;
    }
}
