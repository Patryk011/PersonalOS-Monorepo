CREATE TABLE fitness_weekly_plan_exercises (
    id UUID PRIMARY KEY,
    weekly_plan_id UUID NOT NULL,
    exercise_id UUID,
    exercise_name VARCHAR(120) NOT NULL,
    sets_count INTEGER NOT NULL,
    reps INTEGER NOT NULL,
    weight_kg NUMERIC(7, 2),
    bodyweight BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT fk_weekly_plan_exercises_plan FOREIGN KEY (weekly_plan_id) REFERENCES fitness_weekly_plans(id) ON DELETE CASCADE,
    CONSTRAINT fk_weekly_plan_exercises_ex FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE SET NULL,
    CONSTRAINT chk_weekly_plan_exercises_sets CHECK (sets_count BETWEEN 1 AND 50),
    CONSTRAINT chk_weekly_plan_exercises_reps CHECK (reps BETWEEN 1 AND 1000),
    CONSTRAINT chk_weekly_plan_exercises_weight CHECK (weight_kg IS NULL OR weight_kg >= 0)
);

CREATE INDEX idx_weekly_plan_exercises_plan ON fitness_weekly_plan_exercises (weekly_plan_id, sort_order);
