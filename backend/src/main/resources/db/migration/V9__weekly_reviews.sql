CREATE TABLE weekly_reviews (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    week_start_date DATE NOT NULL,
    wins TEXT,
    difficulties TEXT,
    lessons TEXT,
    priority_1 VARCHAR(200),
    priority_2 VARCHAR(200),
    priority_3 VARCHAR(200),
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_weekly_reviews_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_weekly_reviews_user_week UNIQUE (user_id, week_start_date)
);

CREATE INDEX idx_weekly_reviews_user_week ON weekly_reviews (user_id, week_start_date DESC);
