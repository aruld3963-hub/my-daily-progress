package com.mydailyprogress.controller;

import com.mydailyprogress.dto.DueReminderResponse;
import com.mydailyprogress.dto.TaskResponse;
import com.mydailyprogress.service.ReminderService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reminders")
public class ReminderController {

    private final ReminderService reminderService;

    public ReminderController(ReminderService reminderService) {
        this.reminderService = reminderService;
    }

    @GetMapping("/due")
    public List<DueReminderResponse> getDueReminders() {
        return reminderService.getDueReminders();
    }

    @GetMapping("/pending")
    public List<TaskResponse> getPendingTasks() {
        return reminderService.getPendingTasks();
    }

    @PostMapping("/{taskId}/mark-notified")
    public ResponseEntity<Map<String, String>> markAsNotified(@PathVariable Long taskId) {
        reminderService.markAsNotified(taskId);
        return ResponseEntity.ok(Map.of("message", "Reminder marked as notified."));
    }

    @PostMapping("/{taskId}/snooze")
    public ResponseEntity<Map<String, Object>> snoozeReminder(
            @PathVariable Long taskId,
            @RequestBody(required = false) Map<String, Integer> body) {
        Integer minutes = body != null ? body.get("minutes") : null;
        LocalDateTime snoozedUntil = reminderService.snoozeReminder(taskId, minutes);
        return ResponseEntity.ok(Map.of(
                "message", "Reminder snoozed.",
                "snoozedUntil", snoozedUntil
        ));
    }

    @PostMapping("/{taskId}/dismiss")
    public ResponseEntity<Map<String, String>> dismissReminder(@PathVariable Long taskId) {
        reminderService.dismissReminder(taskId);
        return ResponseEntity.ok(Map.of("message", "Reminder dismissed for today."));
    }
}
