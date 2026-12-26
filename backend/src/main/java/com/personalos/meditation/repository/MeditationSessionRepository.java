package com.personalos.meditation.repository;

import com.personalos.meditation.model.MeditationSessionEntity;
import com.personalos.meditation.model.MeditationSessionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MeditationSessionRepository extends JpaRepository<MeditationSessionEntity, UUID> {

    Optional<MeditationSessionEntity> findByIdAndUserId(UUID id, UUID userId);

    Optional<MeditationSessionEntity> findByActiveUserId(UUID activeUserId);

    Optional<MeditationSessionEntity> findByUserIdAndClientId(UUID userId, UUID clientId);

    List<MeditationSessionEntity> findByUserIdAndSessionDateBetweenOrderByStartedAtDesc(
            UUID userId,
            LocalDate from,
            LocalDate to
    );

    List<MeditationSessionEntity> findByUserIdOrderByStartedAtDesc(UUID userId);

    List<MeditationSessionEntity> findByUserIdAndPlanItemId(UUID userId, UUID planItemId);

    long countByUserIdAndStatus(UUID userId, MeditationSessionStatus status);

    @Query("SELECT COALESCE(SUM(m.actualSeconds), 0) FROM MeditationSessionEntity m WHERE m.userId = :userId AND m.status = :status")
    long sumActualSecondsByUserIdAndStatus(@Param("userId") UUID userId, @Param("status") MeditationSessionStatus status);
}
