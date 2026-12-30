package com.mydailyprogress.service;

import com.mydailyprogress.dto.DailyHistoryResponse;
import com.mydailyprogress.dto.DayDetailResponse;
import com.mydailyprogress.dto.ProgressSummaryResponse;
import com.mydailyprogress.model.DailyProgressHistory;
import com.mydailyprogress.model.DailyTaskLog;
import com.mydailyprogress.model.User;
import com.mydailyprogress.repository.DailyProgressHistoryRepository;
import com.mydailyprogress.repository.DailyTaskLogRepository;
import com.mydailyprogress.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;

@Service
public class ProgressService {

    private final TaskService taskService;
    private final DailyProgressHistoryRepository historyRepository;
    private final DailyTaskLogRepository dailyTaskLogRepository;
    private final CurrentUserService currentUserService;

    public ProgressService(TaskService taskService,
                           DailyProgressHistoryRepository historyRepository,
                           DailyTaskLogRepository dailyTaskLogRepository,
                           CurrentUserService currentUserService) {
        this.taskService = taskService;
        this.historyRepository = historyRepository;
        this.dailyTaskLogRepository = dailyTaskLogRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public ProgressSummaryResponse getTodayProgress() {
        User user = currentUserService.getCurrentUser();
        LocalDate today = LocalDate.now();
        List<DailyTaskLog> todayLogs = taskService.ensureDailyLogsForUser(user, today);
        DailyProgressHistory snapshot = taskService.recalculateProgressSnapshot(user, today, todayLogs);

        int[] streaks = calculateStreaks(user.getId());
        Motivation motivation = buildMotivation(snapshot.getTotalTasks(), snapshot.getCompletedTasks(), snapshot.getCompletionPercentage());

        ProgressSummaryResponse response = new ProgressSummaryResponse();
        response.setDate(today);
        response.setTotalTasks(snapshot.getTotalTasks());
        response.setCompletedTasks(snapshot.getCompletedTasks());
        response.setPendingTasks(snapshot.getPendingTasks());
        response.setCompletionPercentage(snapshot.getCompletionPercentage());
        response.setCurrentStreak(streaks[0]);
        response.setBestStreak(streaks[1]);
        response.setMotivationalMessage(motivation.message);
        response.setMotivationTone(motivation.tone);
        return response;
    }

    @Transactional
    public DailyHistoryResponse getMonthlyHistory(Integer year, Integer month) {
        User user = currentUserService.getCurrentUser();
        LocalDate today = LocalDate.now();
        int targetYear = year != null ? year : today.getYear();
        int targetMonth = month != null ? month : today.getMonthValue();

        if (targetYear == today.getYear() && targetMonth == today.getMonthValue()) {
            List<DailyTaskLog> todayLogs = taskService.ensureDailyLogsForUser(user, today);
            taskService.recalculateProgressSnapshot(user, today, todayLogs);
        }

        YearMonth yearMonth = YearMonth.of(targetYear, targetMonth);
        LocalDate start = yearMonth.atDay(1);
        LocalDate end = yearMonth.atEndOfMonth();

        List<DailyProgressHistory> entries =
                historyRepository.findByUserIdAndProgressDateBetweenOrderByProgressDateAsc(user.getId(), start, end);

        int totalPct = 0;
        int perfectDays = 0;
        List<DailyHistoryResponse.DaySummaryItem> items = new ArrayList<>();

        for (DailyProgressHistory entry : entries) {
            totalPct += entry.getCompletionPercentage();
            if (entry.getTotalTasks() > 0 && entry.getCompletionPercentage() == 100) {
                perfectDays++;
            }
            items.add(new DailyHistoryResponse.DaySummaryItem(
                    entry.getProgressDate(),
                    entry.getTotalTasks(),
                    entry.getCompletedTasks(),
                    entry.getPendingTasks(),
                    entry.getCompletionPercentage()
            ));
        }

        int[] streaks = calculateStreaks(user.getId());

        DailyHistoryResponse response = new DailyHistoryResponse();
        response.setYear(targetYear);
        response.setMonth(targetMonth);
        response.setRecordedDays(entries.size());
        response.setPerfectDays(perfectDays);
        response.setAverageCompletionPercentage(entries.isEmpty() ? 0 : Math.round((float) totalPct / entries.size()));
        response.setCurrentStreak(streaks[0]);
        response.setBestStreak(streaks[1]);
        response.setDays(items);
        return response;
    }

    @Transactional
    public DayDetailResponse getDayDetail(LocalDate date) {
        User user = currentUserService.getCurrentUser();
        LocalDate today = LocalDate.now();
        if (date.equals(today)) {
            taskService.ensureDailyLogsForUser(user, today);
        }

        List<DailyTaskLog> logs =
                dailyTaskLogRepository.findByUserIdAndLogDateOrderByIdAsc(user.getId(), date);
        int total = logs.size();
        int completed = 0;
        List<DayDetailResponse.TaskLogItem> items = new ArrayList<>();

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
            items.add(item);
        }

        int pending = Math.max(0, total - completed);
        int percentage = total == 0 ? 0 : (int) Math.round((completed * 100.0) / total);

        DayDetailResponse response = new DayDetailResponse();
        response.setDate(date);
        response.setTotalTasks(total);
        response.setCompletedTasks(completed);
        response.setPendingTasks(pending);
        response.setCompletionPercentage(percentage);
        response.setMotivationalMessage(buildMotivation(total, completed, percentage).message);
        response.setTasks(items);
        return response;
    }

    private int[] calculateStreaks(Long userId) {
        List<DailyProgressHistory> allHistory = historyRepository.findByUserIdOrderByProgressDateDesc(userId);
        Set<LocalDate> completedDates = new HashSet<>();
        for (DailyProgressHistory h : allHistory) {
            if (h.getTotalTasks() > 0 && h.getCompletionPercentage() == 100) {
                completedDates.add(h.getProgressDate());
            }
        }

        LocalDate today = LocalDate.now();
        int currentStreak = 0;
        LocalDate cursor = completedDates.contains(today) ? today : today.minusDays(1);
        while (completedDates.contains(cursor)) {
            currentStreak++;
            cursor = cursor.minusDays(1);
        }

        List<LocalDate> sortedDates = new ArrayList<>(completedDates);
        Collections.sort(sortedDates);
        int bestStreak = 0;
        int running = 0;
        LocalDate prev = null;
        for (LocalDate d : sortedDates) {
            if (prev != null && d.equals(prev.plusDays(1))) {
                running++;
            } else {
                running = 1;
            }
            if (running > bestStreak) {
                bestStreak = running;
            }
            prev = d;
        }

        return new int[]{currentStreak, bestStreak};
    }

    public Motivation buildMotivation(int total, int completed, int percentage) {
        if (total == 0) {
            return new Motivation(
                    "Add your daily activities to start tracking your progress and building strong habits!",
                    "info"
            );
        }
        if (percentage == 0) {
            return new Motivation(
                    "Every great day starts with one small step. Complete your first activity to build momentum!",
                    "start"
            );
        }
        if (percentage < 40) {
            return new Motivation(
                    "Nice start! You've knocked out " + completed + " of " + total + " tasks. Keep going steady.",
                    "progress"
            );
        }
        if (percentage < 70) {
            return new Motivation(
                    "Great momentum! You're around halfway done — stay focused and keep checking things off.",
                    "good"
            );
        }
        if (percentage < 100) {
            return new Motivation(
                    "Almost there! Just " + (total - completed) + " task" + ((total - completed) == 1 ? "" : "s") + " left to hit 100% today!",
                    "almost"
            );
        }
        return new Motivation(
                "Outstanding! You completed 100% of your daily goals today. Consistency is your superpower!",
                "complete"
        );
    }

    public static class Motivation {
        public final String message;
        public final String tone;

        public Motivation(String message, String tone) {
            this.message = message;
            this.tone = tone;
        }
    }
}
