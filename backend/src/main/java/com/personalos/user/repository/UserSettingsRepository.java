package com.personalos.user.repository;

import com.personalos.user.model.UserSettings;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface UserSettingsRepository extends JpaRepository<UserSettings, UUID> {

    @EntityGraph(attributePaths = "enabledModules")
    Optional<UserSettings> findWithModulesByUserId(UUID userId);
}
