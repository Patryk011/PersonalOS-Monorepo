ALTER TABLE user_settings ADD COLUMN day_start_time VARCHAR(5) NOT NULL DEFAULT '07:00';
ALTER TABLE user_settings ADD COLUMN day_end_time VARCHAR(5) NOT NULL DEFAULT '22:30';
ALTER TABLE user_settings ADD COLUMN notify_focus_session_ends BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE user_settings ADD COLUMN notify_break_ends BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE user_settings ADD COLUMN notify_meditation_time BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE user_settings ADD COLUMN notify_payment_due BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE user_settings ADD COLUMN notify_weekly_review_ready BOOLEAN NOT NULL DEFAULT FALSE;
