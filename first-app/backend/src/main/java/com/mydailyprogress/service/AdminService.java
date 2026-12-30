package com.mydailyprogress.service;

import com.mydailyprogress.dto.AdminOverviewResponse;
import com.mydailyprogress.dto.AdminUserDetailResponse;
import com.mydailyprogress.dto.AdminUserSummaryDto;
import com.mydailyprogress.dto.DailyHistoryResponse;
import com.mydailyprogress.dto.DayDetailResponse;
import com.mydailyprogress.exception.ResourceNotFoundException;
import com.mydailyprogress.model.DailyProgressHistory;
import com.mydailyprogress.model.DailyTaskLog;
import com.mydailyprogress.model.User;
import com.mydailyprogress.repository.DailyProgressHistoryRepository;
import com.mydailyprogress.repository.DailyTaskLogRepository;
import com.mydailyprogress.repository.NotificationSettingsRepository;
import com.mydailyprogress.repository.TaskRepository;
import com.mydailyprogress.repository.UserRepository;
import com.mydailyprogress.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final TaskRepository taskRepository;
    private final DailyTaskLogRepository dailyTaskLogRepository;
    private final DailyProgressHistoryRepository historyRepository;
    private final NotificationSettingsRepository settingsRepository;
    private final CurrentUserService currentUserService;

    public AdminService(UserRepository userRepository,
                        TaskRepository taskRepository,
                        DailyTaskLogRepository dailyTaskLogRepository,
                        DailyProgressHistoryRepository historyRepository,
                        NotificationSettingsRepository settingsRepository,
                        CurrentUserService currentUserService) {
        this.userRepository = userRepository;
        this.taskRepository = taskRepository;
        this.dailyTaskLogRepository = dailyTaskLogRepository;
        this.historyRepository = historyRepository;
        this.settingsRepository = settingsRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public AdminOverviewResponse getOverview() {
        List<User> allUsers = userRepository.findAll();
        LocalDate today = LocalDate.now();

        long activeToday = 0;
        long completedAllToday = 0;
        long disabledUsers = 0;
        long totalTasksAcrossUsers = 0;
        int sumPercentage = 0;
        int usersWithTasksToday = 0;

        for (User user : allUsers) {
            if (!user.isEnabled()) {
                disabledUsers++;
            }
            long userTaskCount = taskRepository.countByUserIdAndActiveTrue(user.getId());
            totalTasksAcrossUsers += userTaskCount;

            Optional<DailyProgressHistory> todayHistory =
                    historyRepository.findByUserIdAndProgressDate(user.getId(), today);
            if (todayHistory.isPresent()) {
                DailyProgressHistory h = todayHistory.get();
                if (h.getCompletedTasks() > 0) {
                    activeToday++;
                }
                if (h.getTotalTasks() > 0) {
                    sumPercentage += h.getCompletionPercentage();
                    usersWithTasksToday++;
                    if (h.getCompletionPercentage() == 100) {
                        completedAllToday++;
                    }
                }
            } else if (userTaskCount > 0) {
                usersWithTasksToday++;
            }
        }

        AdminOverviewResponse response = new AdminOverviewResponse();
        response.setTotalUsers(allUsers.size());
        response.setActiveUsersToday(activeToday);
        response.setUsersCompletedAllToday(completedAllToday);
        response.setAverageCompletionToday(
                usersWithTasksToday == 0 ? 0 : Math.round((float) sumPercentage / usersWithTasksToday)
        );
        response.setDisabledUsers(disabledUsers);
        response.setTotalTasksAcrossUsers(totalTasksAcrossUsers);
        return response;
    }

    @Transactional(readOnly = true)
    public List<AdminUserSummaryDto> getAllUsers(String search) {
        List<User> users = userRepository.findAll();
        String query = search != null ? search.trim().toLowerCase() : "";
        LocalDate today = LocalDate.now();

        List<AdminUserSummaryDto> result = new ArrayList<>();
        for (User user : users) {
            if (!query.isEmpty()) {
                boolean matchesName = user.getUsername().toLowerCase().contains(query);
                boolean matchesEmail = user.getEmail().toLowerCase().contains(query);
                if (!matchesName && !matchesEmail) {
                    continue;
                }
            }
            result.add(buildUserSummary(user, today));
        }

        result.sort(Comparator.comparing(AdminUserSummaryDto::getCreatedAt,
                Comparator.nullsLast(Comparator.reverseOrder())));
        return result;
    }

    @Transactional(readOnly = true)
    public AdminUserDetailResponse getUserDetail(Long userId, LocalDate requestedDate) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        LocalDate today = LocalDate.now();
        LocalDate date = requestedDate != null ? requestedDate : today;

        List<DailyTaskLog> logs = dailyTaskLogRepository.findByUserIdAndLogDateOrderByIdAsc(userId, date);
        int total = logs.size();
        int completed = 0;
        List<DayDetailResponse.TaskLogItem> taskItems = new ArrayList<>();

        for (DailyTaskLog log : logs) {
            if (log.isCompleted()) {
                completed++;
            }
            DayDetailResponse.TaskLogItem item = new DayDetailResponse.TaskLogItem();
            item.setLogId(log.getId());
            item.setTaskId(log.getTask() != null ? log.getTask().getId() : null);
            item.setTitle(log.getTaskTitleSnapshot());
            item.setCategory(log.getTaskCategorySnapshot());
            item.setReminderTime(log.getReminderTimeSnapshot());
            item.setCompleted(log.isCompleted());
            item.setCompletedAt(log.getCompletedAt());
            taskItems.add(item);
        }

        int pending = Math.max(0, total - completed);
        int percentage = total == 0 ? 0 : (int) Math.round((completed * 100.0) / total);

        List<DailyProgressHistory> historyEntities = historyRepository.findByUserIdOrderByProgressDateDesc(userId);
        List<DailyHistoryResponse.DaySummaryItem> recentHistory = new ArrayList<>();
        int limit = Math.min(14, historyEntities.size());
        for (int i = limit - 1; i >= 0; i--) {
            DailyProgressHistory h = historyEntities.get(i);
            recentHistory.add(new DailyHistoryResponse.DaySummaryItem(
                    h.getProgressDate(),
                    h.getTotalTasks(),
                    h.getCompletedTasks(),
                    h.getPendingTasks(),
                    h.getCompletionPercentage()
            ));
        }

        AdminUserDetailResponse response = new AdminUserDetailResponse();
        response.setUser(buildUserSummary(user, today));
        response.setSelectedDate(date);
        response.setTotalTasksOnDate(total);
        response.setCompletedTasksOnDate(completed);
        response.setPendingTasksOnDate(pending);
        response.setCompletionPercentageOnDate(percentage);
        response.setTasks(taskItems);
        response.setRecentHistory(recentHistory);
        return response;
    }

    @Transactional
    public AdminUserSummaryDto updateUserStatus(Long userId, boolean enabled) {
        Long currentAdminId = currentUserService.getCurrentUserId();
        if (userId.equals(currentAdminId) && !enabled) {
            throw new IllegalArgumentException("You cannot disable your own admin account.");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        user.setEnabled(enabled);
        User saved = userRepository.save(user);
        return buildUserSummary(saved, LocalDate.now());
    }

    @Transactional
    public void deleteUser(Long userId) {
        Long currentAdminId = currentUserService.getCurrentUserId();
        if (userId.equals(currentAdminId)) {
            throw new IllegalArgumentException("You cannot delete your own admin account.");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        dailyTaskLogRepository.deleteByUserId(userId);
        historyRepository.deleteByUserId(userId);
        taskRepository.deleteByUserId(userId);
        settingsRepository.deleteByUserId(userId);
        userRepository.delete(user);
    }

    private AdminUserSummaryDto buildUserSummary(User user, LocalDate today) {
        AdminUserSummaryDto dto = new AdminUserSummaryDto();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole().name());
        dto.setEnabled(user.isEnabled());
        dto.setCreatedAt(user.getCreatedAt());

        List<DailyProgressHistory> allHistory = historyRepository.findByUserIdOrderByProgressDateDesc(user.getId());
        Optional<DailyProgressHistory> todayHistory = allHistory.stream()
                .filter(h -> h.getProgressDate().equals(today))
                .findFirst();

        if (todayHistory.isPresent()) {
            DailyProgressHistory h = todayHistory.get();
            dto.setTotalTasksToday(h.getTotalTasks());
            dto.setCompletedTasksToday(h.getCompletedTasks());
            dto.setPendingTasksToday(h.getPendingTasks());
            dto.setCompletionPercentageToday(h.getCompletionPercentage());
        } else {
            int taskCount = (int) taskRepository.countByUserIdAndActiveTrue(user.getId());
            dto.setTotalTasksToday(taskCount);
            dto.setCompletedTasksToday(0);
            dto.setPendingTasksToday(taskCount);
            dto.setCompletionPercentageToday(0);
        }

        // Last active date (most recent day with >= 1 completed task)
        for (DailyProgressHistory h : allHistory) {
            if (h.getCompletedTasks() > 0) {
                dto.setLastActiveDate(h.getProgressDate());
                break;
            }
        }

        // Current streak of 100% completion days
        Set<LocalDate> perfectDates = new HashSet<>();
        for (DailyProgressHistory h : allHistory) {
            if (h.getTotalTasks() > 0 && h.getCompletionPercentage() == 100) {
                perfectDates.add(h.getProgressDate());
            }
        }
        int streak = 0;
        LocalDate cursor = perfectDates.contains(today) ? today : today.minusDays(1);
        while (perfectDates.contains(cursor)) {
            streak++;
            cursor = cursor.minusDays(1);
        }
        dto.setCurrentStreak(streak);

        return dto;
    }
}
