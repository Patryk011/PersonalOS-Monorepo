ALTER TABLE meditation_sessions
    ADD COLUMN plan_item_id UUID;

ALTER TABLE meditation_sessions
    ADD CONSTRAINT fk_meditation_sessions_plan_item
        FOREIGN KEY (plan_item_id) REFERENCES plan_items(id) ON DELETE SET NULL;

CREATE INDEX idx_meditation_sessions_plan_item ON meditation_sessions (user_id, plan_item_id);

ALTER TABLE workouts
    ADD COLUMN plan_item_id UUID;

ALTER TABLE workouts
    ADD CONSTRAINT fk_workouts_plan_item
        FOREIGN KEY (plan_item_id) REFERENCES plan_items(id) ON DELETE SET NULL;

CREATE INDEX idx_workouts_plan_item ON workouts (user_id, plan_item_id);
