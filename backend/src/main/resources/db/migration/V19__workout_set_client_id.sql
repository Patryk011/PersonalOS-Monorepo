ALTER TABLE workout_sets
    ADD COLUMN client_id UUID;

ALTER TABLE workout_sets
    ADD CONSTRAINT uq_workout_sets_workout_client UNIQUE (workout_id, client_id);
