package com.mydailyprogress.service;

import com.mydailyprogress.dto.NotificationSettingsDto;
import com.mydailyprogress.model.NotificationSettings;
import com.mydailyprogress.model.User;
import com.mydailyprogress.repository.NotificationSettingsRepository;
import com.mydailyprogress.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationSettingsService {

    private final NotificationSettingsRepository repository;
    private final CurrentUserService currentUserService;

    public NotificationSettingsService(NotificationSettingsRepository repository,
                                       CurrentUserService currentUserService) {
        this.repository = repository;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public NotificationSettings getOrCreateEntity() {
        User user = currentUserService.getCurrentUser();
        return repository.findByUserId(user.getId())
                .orElseGet(() -> repository.save(new NotificationSettings(user)));
    }

    @Transactional
    public NotificationSettingsDto getSettings() {
        return toDto(getOrCreateEntity());
    }

    @Transactional
    public NotificationSettingsDto updateSettings(NotificationSettingsDto dto) {
        NotificationSettings entity = getOrCreateEntity();
        entity.setBrowserNotificationsEnabled(dto.isBrowserNotificationsEnabled());
        entity.setInAppRemindersEnabled(dto.isInAppRemindersEnabled());
        entity.setSoundEnabled(dto.isSoundEnabled());
        entity.setReminderCheckIntervalSeconds(dto.getReminderCheckIntervalSeconds());
        entity.setSnoozeDurationMinutes(dto.getSnoozeDurationMinutes());
        entity.setDailyResetReminderEnabled(dto.isDailyResetReminderEnabled());
        return toDto(repository.save(entity));
    }

    private NotificationSettingsDto toDto(NotificationSettings entity) {
        NotificationSettingsDto dto = new NotificationSettingsDto();
        dto.setBrowserNotificationsEnabled(entity.isBrowserNotificationsEnabled());
        dto.setInAppRemindersEnabled(entity.isInAppRemindersEnabled());
        dto.setSoundEnabled(entity.isSoundEnabled());
        dto.setReminderCheckIntervalSeconds(entity.getReminderCheckIntervalSeconds());
        dto.setSnoozeDurationMinutes(entity.getSnoozeDurationMinutes());
        dto.setDailyResetReminderEnabled(entity.isDailyResetReminderEnabled());
        return dto;
    }
}
