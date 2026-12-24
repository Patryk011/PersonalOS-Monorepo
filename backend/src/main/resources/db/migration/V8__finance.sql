CREATE TABLE finance_categories (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    name VARCHAR(80) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_finance_categories_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_finance_categories_user_name UNIQUE (user_id, name)
);

CREATE INDEX idx_finance_categories_user ON finance_categories (user_id);

CREATE TABLE finance_budgets (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    category_id UUID NOT NULL,
    effective_from_month VARCHAR(7) NOT NULL,
    limit_minor BIGINT NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'PLN',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_finance_budgets_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_finance_budgets_category FOREIGN KEY (category_id) REFERENCES finance_categories(id) ON DELETE CASCADE,
    CONSTRAINT uq_finance_budgets_cat_month UNIQUE (user_id, category_id, effective_from_month),
    CONSTRAINT chk_finance_budgets_limit CHECK (limit_minor >= 0)
);

CREATE INDEX idx_finance_budgets_user_month ON finance_budgets (user_id, effective_from_month);

CREATE TABLE income_sources (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    name VARCHAR(120) NOT NULL,
    expected_amount_minor BIGINT NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'PLN',
    day_of_month SMALLINT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    note VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_income_sources_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_income_sources_amount CHECK (expected_amount_minor > 0),
    CONSTRAINT chk_income_sources_day CHECK (day_of_month BETWEEN 1 AND 31)
);

CREATE INDEX idx_income_sources_user ON income_sources (user_id, active);

CREATE TABLE recurring_expenses (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    name VARCHAR(120) NOT NULL,
    category_id UUID,
    expected_amount_minor BIGINT NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'PLN',
    day_of_month SMALLINT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_recurring_expenses_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_recurring_expenses_category FOREIGN KEY (category_id) REFERENCES finance_categories(id) ON DELETE SET NULL,
    CONSTRAINT chk_recurring_expenses_amount CHECK (expected_amount_minor > 0),
    CONSTRAINT chk_recurring_expenses_day CHECK (day_of_month BETWEEN 1 AND 31)
);

CREATE INDEX idx_recurring_expenses_user ON recurring_expenses (user_id, active);

CREATE TABLE finance_transactions (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    client_id UUID,
    type VARCHAR(16) NOT NULL,
    title VARCHAR(160) NOT NULL,
    category_id UUID,
    amount_minor BIGINT NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'PLN',
    transaction_date DATE NOT NULL,
    recurring BOOLEAN NOT NULL DEFAULT FALSE,
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_finance_tx_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_finance_tx_category FOREIGN KEY (category_id) REFERENCES finance_categories(id) ON DELETE SET NULL,
    CONSTRAINT uq_finance_tx_user_client UNIQUE (user_id, client_id),
    CONSTRAINT chk_finance_tx_amount CHECK (amount_minor > 0)
);

CREATE INDEX idx_finance_tx_user_date ON finance_transactions (user_id, transaction_date, created_at);

CREATE TABLE planned_payments (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    source_type VARCHAR(16) NOT NULL,
    source_id UUID NOT NULL,
    year_month VARCHAR(7) NOT NULL,
    title VARCHAR(160) NOT NULL,
    category_id UUID,
    planned_amount_minor BIGINT NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'PLN',
    due_date DATE NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'PLANNED',
    confirmed_transaction_id UUID,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_planned_payments_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_planned_payments_category FOREIGN KEY (category_id) REFERENCES finance_categories(id) ON DELETE SET NULL,
    CONSTRAINT fk_planned_payments_tx FOREIGN KEY (confirmed_transaction_id) REFERENCES finance_transactions(id) ON DELETE SET NULL,
    CONSTRAINT uq_planned_payments_source_month UNIQUE (user_id, source_type, source_id, year_month),
    CONSTRAINT chk_planned_payments_amount CHECK (planned_amount_minor > 0)
);

CREATE INDEX idx_planned_payments_user_month_due ON planned_payments (user_id, year_month, due_date);

CREATE TABLE savings_goals (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    name VARCHAR(120) NOT NULL,
    target_amount_minor BIGINT NOT NULL,
    monthly_plan_minor BIGINT NOT NULL DEFAULT 0,
    currency VARCHAR(3) NOT NULL DEFAULT 'PLN',
    target_date DATE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_savings_goals_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_savings_goals_target CHECK (target_amount_minor > 0),
    CONSTRAINT chk_savings_goals_monthly CHECK (monthly_plan_minor >= 0)
);

CREATE INDEX idx_savings_goals_user ON savings_goals (user_id);

CREATE TABLE savings_contributions (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL,
    goal_id UUID NOT NULL,
    client_id UUID,
    amount_minor BIGINT NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'PLN',
    contribution_date DATE NOT NULL,
    confirmed BOOLEAN NOT NULL DEFAULT TRUE,
    note VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_savings_contrib_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_savings_contrib_goal FOREIGN KEY (goal_id) REFERENCES savings_goals(id) ON DELETE CASCADE,
    CONSTRAINT uq_savings_contrib_user_client UNIQUE (user_id, client_id),
    CONSTRAINT chk_savings_contrib_amount CHECK (amount_minor > 0)
);

CREATE INDEX idx_savings_contrib_goal_date ON savings_contributions (goal_id, contribution_date);
CREATE INDEX idx_savings_contrib_user_date ON savings_contributions (user_id, contribution_date);
