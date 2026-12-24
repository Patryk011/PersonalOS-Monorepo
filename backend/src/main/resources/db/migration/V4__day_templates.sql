CREATE TABLE day_templates (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    name VARCHAR(100) NOT NULL,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_day_templates_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_day_templates_user_id ON day_templates (user_id);

CREATE TABLE day_template_items (
    id UUID PRIMARY KEY,
    template_id UUID NOT NULL,
    title VARCHAR(200) NOT NULL,
    type VARCHAR(16) NOT NULL,
    start_time VARCHAR(5) NOT NULL,
    duration_seconds INTEGER NOT NULL,
    detail VARCHAR(255),
    sort_order INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT fk_day_template_items_template FOREIGN KEY (template_id) REFERENCES day_templates(id) ON DELETE CASCADE,
    CONSTRAINT chk_day_template_items_duration CHECK (duration_seconds >= 300 AND duration_seconds <= 86400)
);

CREATE INDEX idx_day_template_items_template_id ON day_template_items (template_id, sort_order);
