CREATE TABLE meditation_sessions (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    active_user_id UUID,
    client_id UUID,
    time_of_day VARCHAR(16) NOT NULL,
    status VARCHAR(16) NOT NULL,
    session_date DATE NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE NOT NULL,
    paused_at TIMESTAMP WITH TIME ZONE,
    ended_at TIMESTAMP WITH TIME ZONE,
    paused_seconds INTEGER NOT NULL DEFAULT 0,
    planned_seconds INTEGER NOT NULL,
    actual_seconds INTEGER NOT NULL DEFAULT 0,
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_meditation_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_meditation_sessions_active_user UNIQUE (active_user_id),
    CONSTRAINT uq_meditation_sessions_user_client UNIQUE (user_id, client_id),
    CONSTRAINT chk_meditation_planned CHECK (planned_seconds >= 60 AND planned_seconds <= 14400),
    CONSTRAINT chk_meditation_actual CHECK (actual_seconds >= 0 AND actual_seconds <= 14400),
    CONSTRAINT chk_meditation_paused CHECK (paused_seconds >= 0)
);

CREATE INDEX idx_meditation_sessions_user_date ON meditation_sessions (user_id, session_date, started_at);
