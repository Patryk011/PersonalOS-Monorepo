CREATE TABLE exercises (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    name VARCHAR(120) NOT NULL,
    bodyweight BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_exercises_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_exercises_user_name UNIQUE (user_id, name)
);

CREATE INDEX idx_exercises_user_id ON exercises (user_id);

CREATE TABLE workouts (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    client_id UUID,
    title VARCHAR(160) NOT NULL,
    kind VARCHAR(16) NOT NULL,
    status VARCHAR(16) NOT NULL,
    workout_date DATE NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE NOT NULL,
    ended_at TIMESTAMP WITH TIME ZONE,
    duration_seconds INTEGER NOT NULL DEFAULT 0,
    distance_meters INTEGER,
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_workouts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_workouts_user_client UNIQUE (user_id, client_id),
    CONSTRAINT chk_workouts_duration CHECK (duration_seconds >= 0 AND duration_seconds <= 86400),
    CONSTRAINT chk_workouts_distance CHECK (distance_meters IS NULL OR distance_meters >= 0)
);

CREATE INDEX idx_workouts_user_date ON workouts (user_id, workout_date, started_at);

CREATE TABLE workout_sets (
    id UUID PRIMARY KEY,
    workout_id UUID NOT NULL,
    exercise_id UUID,
    exercise_name VARCHAR(120) NOT NULL,
    set_number INTEGER NOT NULL,
    reps INTEGER NOT NULL,
    weight_kg NUMERIC(7, 2),
    bodyweight BOOLEAN NOT NULL DEFAULT FALSE,
    completed BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT fk_workout_sets_workout FOREIGN KEY (workout_id) REFERENCES workouts(id) ON DELETE CASCADE,
    CONSTRAINT fk_workout_sets_exercise FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE SET NULL,
    CONSTRAINT chk_workout_sets_set_number CHECK (set_number >= 1),
    CONSTRAINT chk_workout_sets_reps CHECK (reps >= 0 AND reps <= 1000),
    CONSTRAINT chk_workout_sets_weight CHECK (weight_kg IS NULL OR weight_kg >= 0)
);

CREATE INDEX idx_workout_sets_workout ON workout_sets (workout_id, sort_order);
CREATE INDEX idx_workout_sets_exercise ON workout_sets (exercise_id);

CREATE TABLE fitness_weekly_plans (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    day_of_week SMALLINT NOT NULL,
    workout_title VARCHAR(160),
    kind VARCHAR(16) NOT NULL DEFAULT 'STRENGTH',
    planned_time VARCHAR(5),
    recovery_day BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_fitness_weekly_plans_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_fitness_weekly_plans_user_dow UNIQUE (user_id, day_of_week),
    CONSTRAINT chk_fitness_weekly_plans_dow CHECK (day_of_week BETWEEN 1 AND 7)
);

CREATE TABLE fitness_deload_weeks (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    week_start_date DATE NOT NULL,
    load_percent INTEGER NOT NULL DEFAULT 60,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_fitness_deload_weeks_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_fitness_deload_weeks_user_week UNIQUE (user_id, week_start_date),
    CONSTRAINT chk_fitness_deload_load CHECK (load_percent BETWEEN 10 AND 100)
);
