CREATE TABLE users (
    id UUID PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uq_users_email UNIQUE (email)
);

CREATE TABLE user_settings (
    user_id UUID PRIMARY KEY,
    timezone VARCHAR(64) NOT NULL DEFAULT 'Europe/Warsaw',
    focus_work_seconds INTEGER NOT NULL DEFAULT 3000,
    focus_break_seconds INTEGER NOT NULL DEFAULT 600,
    meditation_duration_seconds INTEGER NOT NULL DEFAULT 1200,
    week_starts_on VARCHAR(16) NOT NULL DEFAULT 'MONDAY',
    currency VARCHAR(3) NOT NULL DEFAULT 'PLN',
    theme VARCHAR(16) NOT NULL DEFAULT 'SYSTEM',
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_user_settings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE user_enabled_modules (
    user_id UUID NOT NULL,
    module VARCHAR(32) NOT NULL,
    CONSTRAINT pk_user_enabled_modules PRIMARY KEY (user_id, module),
    CONSTRAINT fk_user_enabled_modules_user FOREIGN KEY (user_id) REFERENCES user_settings(user_id) ON DELETE CASCADE
);

CREATE TABLE password_reset_tokens (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    token_hash VARCHAR(64) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    used_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uq_password_reset_token_hash UNIQUE (token_hash),
    CONSTRAINT fk_password_reset_tokens_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_password_reset_tokens_user_id ON password_reset_tokens (user_id);
CREATE INDEX idx_password_reset_tokens_expires_at ON password_reset_tokens (expires_at);
