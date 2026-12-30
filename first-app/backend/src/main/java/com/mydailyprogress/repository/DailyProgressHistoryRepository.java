package com.mydailyprogress.repository;

import com.mydailyprogress.model.DailyProgressHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyProgressHistoryRepository extends JpaRepository<DailyProgressHistory, Long> {

    Optional<DailyProgressHistory> findByUserIdAndProgressDate(Long userId, LocalDate progressDate);

    List<DailyProgressHistory> findByUserIdAndProgressDateBetweenOrderByProgressDateAsc(
            Long userId, LocalDate startDate, LocalDate endDate);

    List<DailyProgressHistory> findByUserIdOrderByProgressDateDesc(Long userId);

    void deleteByUserId(Long userId);
}
