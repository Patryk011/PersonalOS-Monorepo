CREATE TABLE habits (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    name VARCHAR(120) NOT NULL,
    source VARCHAR(16) NOT NULL CHECK (source IN ('MANUAL', 'FOCUS', 'MEDITATION', 'WORKOUT')),
    start_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX idx_habits_user_created ON habits (user_id, created_at ASC, id ASC);

CREATE TABLE habit_schedules (
    id UUID PRIMARY KEY,
    habit_id UUID NOT NULL REFERENCES habits (id) ON DELETE CASCADE,
    effective_from DATE NOT NULL,
    scheduled_days_mask SMALLINT NOT NULL CHECK (scheduled_days_mask > 0 AND scheduled_days_mask <= 127),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uq_habit_schedules_habit_eff UNIQUE (habit_id, effective_from)
);

CREATE INDEX idx_habit_schedules_habit_eff ON habit_schedules (habit_id, effective_from ASC);

CREATE TABLE habit_day_entries (
    id UUID PRIMARY KEY,
    habit_id UUID NOT NULL REFERENCES habits (id) ON DELETE CASCADE,
    entry_date DATE NOT NULL,
    status VARCHAR(16) NOT NULL CHECK (status IN ('DONE', 'SKIPPED')),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uq_habit_day_entries_habit_date UNIQUE (habit_id, entry_date)
);

CREATE INDEX idx_habit_day_entries_habit_date ON habit_day_entries (habit_id, entry_date ASC);
