CREATE TABLE tasks (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    title VARCHAR(200) NOT NULL,
    notes TEXT,
    estimated_seconds INTEGER,
    status VARCHAR(16) NOT NULL DEFAULT 'OPEN',
    priority_date DATE,
    priority_rank SMALLINT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_tasks_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_tasks_priority_rank CHECK (priority_rank IS NULL OR (priority_rank >= 1 AND priority_rank <= 3))
);

CREATE INDEX idx_tasks_user_status ON tasks (user_id, status);
CREATE INDEX idx_tasks_user_priority_date ON tasks (user_id, priority_date, priority_rank);

CREATE TABLE plan_items (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    task_id UUID,
    title VARCHAR(200) NOT NULL,
    type VARCHAR(16) NOT NULL,
    plan_date DATE NOT NULL,
    start_time VARCHAR(5) NOT NULL,
    duration_seconds INTEGER NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'PLANNED',
    actual_seconds INTEGER,
    detail VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_plan_items_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_plan_items_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL,
    CONSTRAINT chk_plan_items_duration CHECK (duration_seconds >= 300 AND duration_seconds <= 86400)
);

CREATE INDEX idx_plan_items_user_date_start ON plan_items (user_id, plan_date, start_time);
CREATE INDEX idx_plan_items_task_id ON plan_items (task_id);
