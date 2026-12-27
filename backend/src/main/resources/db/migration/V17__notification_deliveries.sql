CREATE TABLE notification_deliveries (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    notification_type VARCHAR(32) NOT NULL,
    dedupe_key VARCHAR(120) NOT NULL,
    sent_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_notification_deliveries_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_notification_deliveries_user_type_key UNIQUE (user_id, notification_type, dedupe_key)
);

CREATE INDEX idx_notification_deliveries_user ON notification_deliveries (user_id, sent_at);
