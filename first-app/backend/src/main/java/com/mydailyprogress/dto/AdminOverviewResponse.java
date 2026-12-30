package com.mydailyprogress.dto;

public class AdminOverviewResponse {

    private long totalUsers;
    private long activeUsersToday;
    private long usersCompletedAllToday;
    private int averageCompletionToday;
    private long disabledUsers;
    private long totalTasksAcrossUsers;

    public long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public long getActiveUsersToday() {
        return activeUsersToday;
    }

    public void setActiveUsersToday(long activeUsersToday) {
        this.activeUsersToday = activeUsersToday;
    }

    public long getUsersCompletedAllToday() {
        return usersCompletedAllToday;
    }

    public void setUsersCompletedAllToday(long usersCompletedAllToday) {
        this.usersCompletedAllToday = usersCompletedAllToday;
    }

    public int getAverageCompletionToday() {
        return averageCompletionToday;
    }

    public void setAverageCompletionToday(int averageCompletionToday) {
        this.averageCompletionToday = averageCompletionToday;
    }

    public long getDisabledUsers() {
        return disabledUsers;
    }

    public void setDisabledUsers(long disabledUsers) {
        this.disabledUsers = disabledUsers;
    }

    public long getTotalTasksAcrossUsers() {
        return totalTasksAcrossUsers;
    }

    public void setTotalTasksAcrossUsers(long totalTasksAcrossUsers) {
        this.totalTasksAcrossUsers = totalTasksAcrossUsers;
    }
}
