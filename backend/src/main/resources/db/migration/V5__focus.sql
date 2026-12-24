CREATE TABLE focus_sessions (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    active_user_id UUID,
    client_id UUID,
    task_id UUID,
    plan_item_id UUID,
    kind VARCHAR(16) NOT NULL,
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
    CONSTRAINT fk_focus_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_focus_sessions_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL,
    CONSTRAINT fk_focus_sessions_plan_item FOREIGN KEY (plan_item_id) REFERENCES plan_items(id) ON DELETE SET NULL,
    CONSTRAINT uq_focus_sessions_active_user UNIQUE (active_user_id),
    CONSTRAINT uq_focus_sessions_user_client UNIQUE (user_id, client_id),
    CONSTRAINT chk_focus_sessions_planned CHECK (planned_seconds >= 60 AND planned_seconds <= 28800),
    CONSTRAINT chk_focus_sessions_actual CHECK (actual_seconds >= 0 AND actual_seconds <= 86400),
    CONSTRAINT chk_focus_sessions_paused CHECK (paused_seconds >= 0)
);

CREATE INDEX idx_focus_sessions_user_date ON focus_sessions (user_id, session_date, started_at);

CREATE TABLE focus_targets (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    effective_from DATE NOT NULL,
    monday_seconds INTEGER NOT NULL DEFAULT 0,
    tuesday_seconds INTEGER NOT NULL DEFAULT 0,
    wednesday_seconds INTEGER NOT NULL DEFAULT 0,
    thursday_seconds INTEGER NOT NULL DEFAULT 0,
    friday_seconds INTEGER NOT NULL DEFAULT 0,
    saturday_seconds INTEGER NOT NULL DEFAULT 0,
    sunday_seconds INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_focus_targets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_focus_targets_user_effective UNIQUE (user_id, effective_from),
    CONSTRAINT chk_focus_targets_bounds CHECK (
        monday_seconds BETWEEN 0 AND 57600
        AND tuesday_seconds BETWEEN 0 AND 57600
        AND wednesday_seconds BETWEEN 0 AND 57600
        AND thursday_seconds BETWEEN 0 AND 57600
        AND friday_seconds BETWEEN 0 AND 57600
        AND saturday_seconds BETWEEN 0 AND 57600
        AND sunday_seconds BETWEEN 0 AND 57600
    )
);

CREATE INDEX idx_focus_targets_user_effective ON focus_targets (user_id, effective_from);
