package com.personalos.user.repository;

import com.personalos.user.model.UserSettings;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserSettingsRepository extends JpaRepository<UserSettings, UUID> {

    @EntityGraph(attributePaths = "enabledModules")
    Optional<UserSettings> findWithModulesByUserId(UUID userId);

    @EntityGraph(attributePaths = "enabledModules")
    @Query("""
            SELECT s FROM UserSettings s
            WHERE s.notifyMeditationTime = true
               OR s.notifyPaymentDue = true
               OR s.notifyWeeklyReviewReady = true
            """)
    List<UserSettings> findAllWithEmailNotificationsEnabled();
}
