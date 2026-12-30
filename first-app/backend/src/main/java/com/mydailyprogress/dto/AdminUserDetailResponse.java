package com.mydailyprogress.dto;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class AdminUserDetailResponse {

    private AdminUserSummaryDto user;
    private LocalDate selectedDate;
    private int totalTasksOnDate;
    private int completedTasksOnDate;
    private int pendingTasksOnDate;
    private int completionPercentageOnDate;
    private List<DayDetailResponse.TaskLogItem> tasks = new ArrayList<>();
    private List<DailyHistoryResponse.DaySummaryItem> recentHistory = new ArrayList<>();

    public AdminUserSummaryDto getUser() {
        return user;
    }

    public void setUser(AdminUserSummaryDto user) {
        this.user = user;
    }

    public LocalDate getSelectedDate() {
        return selectedDate;
    }

    public void setSelectedDate(LocalDate selectedDate) {
        this.selectedDate = selectedDate;
    }

    public int getTotalTasksOnDate() {
        return totalTasksOnDate;
    }

    public void setTotalTasksOnDate(int totalTasksOnDate) {
        this.totalTasksOnDate = totalTasksOnDate;
    }

    public int getCompletedTasksOnDate() {
        return completedTasksOnDate;
    }

    public void setCompletedTasksOnDate(int completedTasksOnDate) {
        this.completedTasksOnDate = completedTasksOnDate;
    }

    public int getPendingTasksOnDate() {
        return pendingTasksOnDate;
    }

    public void setPendingTasksOnDate(int pendingTasksOnDate) {
        this.pendingTasksOnDate = pendingTasksOnDate;
    }

    public int getCompletionPercentageOnDate() {
        return completionPercentageOnDate;
    }

    public void setCompletionPercentageOnDate(int completionPercentageOnDate) {
        this.completionPercentageOnDate = completionPercentageOnDate;
    }

    public List<DayDetailResponse.TaskLogItem> getTasks() {
        return tasks;
    }

    public void setTasks(List<DayDetailResponse.TaskLogItem> tasks) {
        this.tasks = tasks;
    }

    public List<DailyHistoryResponse.DaySummaryItem> getRecentHistory() {
        return recentHistory;
    }

    public void setRecentHistory(List<DailyHistoryResponse.DaySummaryItem> recentHistory) {
        this.recentHistory = recentHistory;
    }
}
