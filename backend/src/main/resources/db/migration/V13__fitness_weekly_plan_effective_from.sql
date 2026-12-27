ALTER TABLE fitness_weekly_plans ADD COLUMN effective_from DATE;
UPDATE fitness_weekly_plans SET effective_from = CAST(updated_at AS DATE) WHERE effective_from IS NULL;
ALTER TABLE fitness_weekly_plans ALTER COLUMN effective_from SET NOT NULL;
ALTER TABLE fitness_weekly_plans DROP CONSTRAINT uq_fitness_weekly_plans_user_dow;
ALTER TABLE fitness_weekly_plans ADD CONSTRAINT uq_fitness_weekly_plans_user_effective_dow UNIQUE (user_id, effective_from, day_of_week);
CREATE INDEX idx_fitness_weekly_plans_user_effective ON fitness_weekly_plans (user_id, effective_from);
