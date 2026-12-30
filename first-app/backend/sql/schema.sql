-- My Daily Progress - Multi-User MySQL Database Schema with Admin RBAC
-- Note: Spring Boot JPA (spring.jpa.hibernate.ddl-auto=update) automatically
-- creates and updates these tables on startup. This file is provided as a
-- clear reference and for manual database initialization if desired.

CREATE DATABASE IF NOT EXISTS my_daily_progress
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE my_daily_progress;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(60) NOT NULL UNIQUE,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'USER',
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS tasks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(120) NOT NULL,
    description VARCHAR(500) NULL,
    category VARCHAR(60) NOT NULL DEFAULT 'General',
    reminder_time TIME NULL,
    reminder_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    CONSTRAINT fk_tasks_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS daily_task_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    task_id BIGINT NULL,
    task_title_snapshot VARCHAR(120) NOT NULL,
    task_category_snapshot VARCHAR(60) NOT NULL,
    reminder_time_snapshot TIME NULL,
    log_date DATE NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at DATETIME NULL,
    reminder_sent_at DATETIME NULL,
    reminder_dismissed BOOLEAN NOT NULL DEFAULT FALSE,
    snoozed_until DATETIME NULL,
    CONSTRAINT fk_daily_log_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_daily_log_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL,
    CONSTRAINT uk_user_task_date UNIQUE (user_id, task_id, log_date)
);

CREATE TABLE IF NOT EXISTS daily_progress_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    progress_date DATE NOT NULL,
    total_tasks INT NOT NULL,
    completed_tasks INT NOT NULL,
    pending_tasks INT NOT NULL,
    completion_percentage INT NOT NULL,
    updated_at DATETIME NOT NULL,
    CONSTRAINT fk_history_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uk_user_progress_date UNIQUE (user_id, progress_date)
);

CREATE TABLE IF NOT EXISTS notification_settings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    browser_notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    in_app_reminders_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    sound_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    reminder_check_interval_seconds INT NOT NULL DEFAULT 30,
    snooze_duration_minutes INT NOT NULL DEFAULT 15,
    daily_reset_reminder_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at DATETIME NOT NULL,
    CONSTRAINT fk_settings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
