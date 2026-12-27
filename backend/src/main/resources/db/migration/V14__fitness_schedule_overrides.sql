CREATE TABLE fitness_schedule_overrides (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    override_date DATE NOT NULL,
    workout_title VARCHAR(160),
    kind VARCHAR(16) NOT NULL DEFAULT 'STRENGTH',
    planned_time VARCHAR(5),
    recovery_day BOOLEAN NOT NULL DEFAULT FALSE,
    source_day_of_week SMALLINT,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_fitness_schedule_overrides_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_fitness_schedule_overrides_user_date UNIQUE (user_id, override_date),
    CONSTRAINT chk_fitness_schedule_overrides_source_dow CHECK (source_day_of_week IS NULL OR source_day_of_week BETWEEN 1 AND 7)
);

CREATE INDEX idx_fitness_schedule_overrides_user_date ON fitness_schedule_overrides (user_id, override_date);
