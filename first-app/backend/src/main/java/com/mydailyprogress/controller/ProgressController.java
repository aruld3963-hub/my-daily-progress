package com.mydailyprogress.controller;

import com.mydailyprogress.dto.DailyHistoryResponse;
import com.mydailyprogress.dto.DayDetailResponse;
import com.mydailyprogress.dto.ProgressSummaryResponse;
import com.mydailyprogress.service.ProgressService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    private final ProgressService progressService;

    public ProgressController(ProgressService progressService) {
        this.progressService = progressService;
    }

    @GetMapping("/today")
    public ProgressSummaryResponse getTodayProgress() {
        return progressService.getTodayProgress();
    }

    @GetMapping("/history")
    public DailyHistoryResponse getMonthlyHistory(
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month) {
        if (month != null && (month < 1 || month > 12)) {
            throw new IllegalArgumentException("Month must be between 1 and 12.");
        }
        return progressService.getMonthlyHistory(year, month);
    }

    @GetMapping("/date/{date}")
    public DayDetailResponse getDayDetail(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return progressService.getDayDetail(date);
    }
}
