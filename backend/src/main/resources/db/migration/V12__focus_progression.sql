ALTER TABLE focus_targets
    ADD COLUMN peak_day_seconds INTEGER;

ALTER TABLE focus_targets
    ADD CONSTRAINT chk_focus_targets_peak_day CHECK (
        peak_day_seconds IS NULL OR (peak_day_seconds BETWEEN 0 AND 57600)
    );

CREATE TABLE focus_deload_weeks (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    week_start_date DATE NOT NULL,
    load_percent INTEGER NOT NULL DEFAULT 60,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_focus_deload_weeks_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_focus_deload_weeks_user_week UNIQUE (user_id, week_start_date),
    CONSTRAINT chk_focus_deload_weeks_load CHECK (load_percent BETWEEN 30 AND 90)
);

CREATE INDEX idx_focus_deload_weeks_user_week ON focus_deload_weeks (user_id, week_start_date);

CREATE TABLE focus_progression_decisions (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    week_start_date DATE NOT NULL,
    suggestion_id UUID NOT NULL,
    kind VARCHAR(16) NOT NULL,
    decision VARCHAR(16) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_focus_prog_decisions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_focus_prog_decisions_user_week UNIQUE (user_id, week_start_date)
);

CREATE INDEX idx_focus_prog_decisions_user_week ON focus_progression_decisions (user_id, week_start_date);
