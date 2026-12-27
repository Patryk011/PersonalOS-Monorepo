package com.personalos.fitness.repository;

import com.personalos.fitness.model.WorkoutSetEntity;
import com.personalos.fitness.model.WorkoutStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface WorkoutSetRepository extends JpaRepository<WorkoutSetEntity, UUID> {

    boolean existsByWorkoutIdAndClientId(UUID workoutId, UUID clientId);

    @Query("""
            SELECT s FROM WorkoutSetEntity s
            JOIN s.workout w
            WHERE w.userId = :userId
              AND w.status = :status
              AND s.completed = true
              AND (
                    (:exerciseId IS NOT NULL AND s.exerciseId = :exerciseId)
                    OR LOWER(s.exerciseName) = LOWER(:exerciseName)
                  )
            ORDER BY w.workoutDate DESC, w.startedAt DESC, s.setNumber ASC
            """)
    List<WorkoutSetEntity> findRecentCompletedSetsForExercise(
            @Param("userId") UUID userId,
            @Param("status") WorkoutStatus status,
            @Param("exerciseId") UUID exerciseId,
            @Param("exerciseName") String exerciseName
    );
}
