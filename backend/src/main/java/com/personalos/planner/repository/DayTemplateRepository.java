package com.personalos.planner.repository;

import com.personalos.planner.model.DayTemplateEntity;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DayTemplateRepository extends JpaRepository<DayTemplateEntity, UUID> {

    @EntityGraph(attributePaths = "items")
    List<DayTemplateEntity> findWithItemsByUserIdOrderByDefaultTemplateDescNameAsc(UUID userId);

    @EntityGraph(attributePaths = "items")
    Optional<DayTemplateEntity> findWithItemsByIdAndUserId(UUID id, UUID userId);

    @Modifying(flushAutomatically = true)
    @Query("UPDATE DayTemplateEntity t SET t.defaultTemplate = false WHERE t.userId = :userId AND t.defaultTemplate = true")
    int clearDefaultForUser(@Param("userId") UUID userId);
}
