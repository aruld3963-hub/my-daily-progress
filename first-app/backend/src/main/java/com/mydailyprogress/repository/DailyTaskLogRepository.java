package com.mydailyprogress.repository;

import com.mydailyprogress.model.DailyTaskLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyTaskLogRepository extends JpaRepository<DailyTaskLog, Long> {

    List<DailyTaskLog> findByUserIdAndLogDateOrderByIdAsc(Long userId, LocalDate logDate);

    Optional<DailyTaskLog> findByUserIdAndTaskIdAndLogDate(Long userId, Long taskId, LocalDate logDate);

    void deleteByUserIdAndTaskIdAndLogDate(Long userId, Long taskId, LocalDate logDate);

    void deleteByUserId(Long userId);
}
