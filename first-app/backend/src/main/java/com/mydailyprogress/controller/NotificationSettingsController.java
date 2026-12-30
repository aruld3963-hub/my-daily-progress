package com.mydailyprogress.controller;

import com.mydailyprogress.dto.NotificationSettingsDto;
import com.mydailyprogress.service.NotificationSettingsService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings/notifications")
public class NotificationSettingsController {

    private final NotificationSettingsService service;

    public NotificationSettingsController(NotificationSettingsService service) {
        this.service = service;
    }

    @GetMapping
    public NotificationSettingsDto getSettings() {
        return service.getSettings();
    }

    @PutMapping
    public NotificationSettingsDto updateSettings(@Valid @RequestBody NotificationSettingsDto dto) {
        return service.updateSettings(dto);
    }
}
