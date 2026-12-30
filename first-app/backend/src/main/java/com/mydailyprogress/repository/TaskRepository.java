package com.mydailyprogress.repository;

import com.mydailyprogress.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByUserIdAndActiveTrueOrderBySortOrderAscIdAsc(Long userId);

    Optional<Task> findByIdAndUserIdAndActiveTrue(Long id, Long userId);

    long countByUserIdAndActiveTrue(Long userId);

    @Query("SELECT COALESCE(MAX(t.sortOrder), 0) FROM Task t WHERE t.user.id = :userId")
    int findMaxSortOrderByUserId(@Param("userId") Long userId);

    void deleteByUserId(Long userId);
}
