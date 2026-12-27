package com.personalos.focus.repository;

import com.personalos.focus.model.FocusSessionEntity;
import com.personalos.focus.model.FocusSessionKind;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FocusSessionRepository extends JpaRepository<FocusSessionEntity, UUID> {

    Optional<FocusSessionEntity> findByIdAndUserId(UUID id, UUID userId);

    Optional<FocusSessionEntity> findByActiveUserId(UUID activeUserId);

    Optional<FocusSessionEntity> findByUserIdAndClientId(UUID userId, UUID clientId);

    List<FocusSessionEntity> findByUserIdAndSessionDateOrderByStartedAtDesc(UUID userId, LocalDate sessionDate);

    List<FocusSessionEntity> findByUserIdOrderByStartedAtDesc(UUID userId);

    List<FocusSessionEntity> findByUserIdAndKindAndSessionDateBetweenOrderByStartedAtDesc(
            UUID userId,
            FocusSessionKind kind,
            LocalDate from,
            LocalDate to
    );

    List<FocusSessionEntity> findByUserIdAndSessionDateBetweenOrderByStartedAtDesc(
            UUID userId,
            LocalDate from,
            LocalDate to
    );

    List<FocusSessionEntity> findByUserIdAndPlanItemIdAndKind(
            UUID userId,
            UUID planItemId,
            FocusSessionKind kind
    );

    List<FocusSessionEntity> findByUserIdAndKindOrderBySessionDateAscStartedAtAsc(
            UUID userId,
            FocusSessionKind kind
    );
}
