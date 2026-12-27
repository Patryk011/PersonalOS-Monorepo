package com.personalos.focus.repository;

import com.personalos.focus.model.FocusTargetEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FocusTargetRepository extends JpaRepository<FocusTargetEntity, UUID> {

    Optional<FocusTargetEntity> findByUserIdAndEffectiveFrom(UUID userId, LocalDate effectiveFrom);

    Optional<FocusTargetEntity> findFirstByUserIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDesc(
            UUID userId,
            LocalDate date
    );

    List<FocusTargetEntity> findByUserIdAndEffectiveFromLessThanEqualOrderByEffectiveFromDesc(
            UUID userId,
            LocalDate date
    );

    List<FocusTargetEntity> findByUserIdOrderByEffectiveFromAsc(UUID userId);

    void deleteByUserIdAndEffectiveFromAfter(UUID userId, LocalDate effectiveFrom);
}
