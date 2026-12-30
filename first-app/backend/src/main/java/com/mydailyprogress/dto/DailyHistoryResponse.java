package com.mydailyprogress.dto;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class DailyHistoryResponse {

    private int year;
    private int month;
    private int recordedDays;
    private int perfectDays;
    private int averageCompletionPercentage;
    private int currentStreak;
    private int bestStreak;
    private List<DaySummaryItem> days = new ArrayList<>();

    public static class DaySummaryItem {
        private LocalDate date;
        private int totalTasks;
        private int completedTasks;
        private int pendingTasks;
        private int completionPercentage;

        public DaySummaryItem() {
        }

        public DaySummaryItem(LocalDate date, int totalTasks, int completedTasks,
                              int pendingTasks, int completionPercentage) {
            this.date = date;
            this.totalTasks = totalTasks;
            this.completedTasks = completedTasks;
            this.pendingTasks = pendingTasks;
            this.completionPercentage = completionPercentage;
        }

        public LocalDate getDate() {
            return date;
        }

        public void setDate(LocalDate date) {
            this.date = date;
        }

        public int getTotalTasks() {
            return totalTasks;
        }

        public void setTotalTasks(int totalTasks) {
            this.totalTasks = totalTasks;
        }

        public int getCompletedTasks() {
            return completedTasks;
        }

        public void setCompletedTasks(int completedTasks) {
            this.completedTasks = completedTasks;
        }

        public int getPendingTasks() {
            return pendingTasks;
        }

        public void setPendingTasks(int pendingTasks) {
            this.pendingTasks = pendingTasks;
        }

        public int getCompletionPercentage() {
            return completionPercentage;
        }

        public void setCompletionPercentage(int completionPercentage) {
            this.completionPercentage = completionPercentage;
        }
    }

    public int getYear() {
        return year;
    }

    public void setYear(int year) {
        this.year = year;
    }

    public int getMonth() {
        return month;
    }

    public void setMonth(int month) {
        this.month = month;
    }

    public int getRecordedDays() {
        return recordedDays;
    }

    public void setRecordedDays(int recordedDays) {
        this.recordedDays = recordedDays;
    }

    public int getPerfectDays() {
        return perfectDays;
    }

    public void setPerfectDays(int perfectDays) {
        this.perfectDays = perfectDays;
    }

    public int getAverageCompletionPercentage() {
        return averageCompletionPercentage;
    }

    public void setAverageCompletionPercentage(int averageCompletionPercentage) {
        this.averageCompletionPercentage = averageCompletionPercentage;
    }

    public int getCurrentStreak() {
        return currentStreak;
    }

    public void setCurrentStreak(int currentStreak) {
        this.currentStreak = currentStreak;
    }

    public int getBestStreak() {
        return bestStreak;
    }

    public void setBestStreak(int bestStreak) {
        this.bestStreak = bestStreak;
    }

    public List<DaySummaryItem> getDays() {
        return days;
    }

    public void setDays(List<DaySummaryItem> days) {
        this.days = days;
    }
}
