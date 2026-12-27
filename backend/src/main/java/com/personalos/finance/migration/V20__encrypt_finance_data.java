package com.personalos.finance.migration;

import com.personalos.common.encryption.FinanceDataEncryptor;
import lombok.RequiredArgsConstructor;
import org.flywaydb.core.api.migration.BaseJavaMigration;
import org.flywaydb.core.api.migration.Context;
import org.springframework.stereotype.Component;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Types;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class V20__encrypt_finance_data extends BaseJavaMigration {

    private final FinanceDataEncryptor encryptor;

    @Override
    public void migrate(Context context) throws Exception {
        Connection connection = context.getConnection();
        migrateCategories(connection);
        migrateBudgets(connection);
        migrateIncomeSources(connection);
        migrateRecurringExpenses(connection);
        migrateTransactions(connection);
        migratePlannedPayments(connection);
        migrateSavingsGoals(connection);
        migrateSavingsContributions(connection);
    }

    private void migrateCategories(Connection conn) throws SQLException {
        execute(conn, "ALTER TABLE finance_categories ADD COLUMN name_enc TEXT");
        execute(conn, "ALTER TABLE finance_categories ADD COLUMN name_key VARCHAR(64)");

        record Row(UUID id, UUID userId, String name) {}
        List<Row> rows = new ArrayList<>();
        try (Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery("SELECT id, user_id, name FROM finance_categories")) {
            while (rs.next()) {
                rows.add(new Row(readUuid(rs, "id"), readUuid(rs, "user_id"), rs.getString("name")));
            }
        }

        try (PreparedStatement ps = conn.prepareStatement(
                "UPDATE finance_categories SET name_enc = ?, name_key = ? WHERE id = ?")) {
            for (Row row : rows) {
                ps.setString(1, encryptor.encryptString(row.name()));
                ps.setString(2, encryptor.computeCategoryNameKey(row.userId(), row.name()));
                ps.setObject(3, row.id());
                ps.addBatch();
            }
            if (!rows.isEmpty()) {
                ps.executeBatch();
            }
        }

        execute(conn, "ALTER TABLE finance_categories ALTER COLUMN name_enc SET NOT NULL");
        execute(conn, "ALTER TABLE finance_categories ALTER COLUMN name_key SET NOT NULL");
        execute(conn, "ALTER TABLE finance_categories DROP CONSTRAINT uq_finance_categories_user_name");
        execute(conn, "ALTER TABLE finance_categories DROP COLUMN name");
        execute(conn, "ALTER TABLE finance_categories RENAME COLUMN name_enc TO name");
        execute(conn, "ALTER TABLE finance_categories ADD CONSTRAINT uq_finance_categories_user_name_key UNIQUE (user_id, name_key)");
    }

    private void migrateBudgets(Connection conn) throws SQLException {
        execute(conn, "ALTER TABLE finance_budgets ADD COLUMN limit_minor_enc TEXT");

        record Row(UUID id, long limitMinor) {}
        List<Row> rows = new ArrayList<>();
        try (Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery("SELECT id, limit_minor FROM finance_budgets")) {
            while (rs.next()) {
                rows.add(new Row(readUuid(rs, "id"), rs.getLong("limit_minor")));
            }
        }

        try (PreparedStatement ps = conn.prepareStatement(
                "UPDATE finance_budgets SET limit_minor_enc = ? WHERE id = ?")) {
            for (Row row : rows) {
                ps.setString(1, encryptor.encryptLong(row.limitMinor()));
                ps.setObject(2, row.id());
                ps.addBatch();
            }
            if (!rows.isEmpty()) {
                ps.executeBatch();
            }
        }

        execute(conn, "ALTER TABLE finance_budgets ALTER COLUMN limit_minor_enc SET NOT NULL");
        execute(conn, "ALTER TABLE finance_budgets DROP CONSTRAINT chk_finance_budgets_limit");
        execute(conn, "ALTER TABLE finance_budgets DROP COLUMN limit_minor");
        execute(conn, "ALTER TABLE finance_budgets RENAME COLUMN limit_minor_enc TO limit_minor");
    }

    private void migrateIncomeSources(Connection conn) throws SQLException {
        execute(conn, "ALTER TABLE income_sources ADD COLUMN name_enc TEXT");
        execute(conn, "ALTER TABLE income_sources ADD COLUMN expected_amount_minor_enc TEXT");
        execute(conn, "ALTER TABLE income_sources ADD COLUMN note_enc TEXT");

        record Row(UUID id, String name, long expectedAmountMinor, String note) {}
        List<Row> rows = new ArrayList<>();
        try (Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery("SELECT id, name, expected_amount_minor, note FROM income_sources")) {
            while (rs.next()) {
                rows.add(new Row(
                        readUuid(rs, "id"),
                        rs.getString("name"),
                        rs.getLong("expected_amount_minor"),
                        rs.getString("note")
                ));
            }
        }

        try (PreparedStatement ps = conn.prepareStatement(
                "UPDATE income_sources SET name_enc = ?, expected_amount_minor_enc = ?, note_enc = ? WHERE id = ?")) {
            for (Row row : rows) {
                ps.setString(1, encryptor.encryptString(row.name()));
                ps.setString(2, encryptor.encryptLong(row.expectedAmountMinor()));
                setNullableString(ps, 3, encryptor.encryptString(row.note()));
                ps.setObject(4, row.id());
                ps.addBatch();
            }
            if (!rows.isEmpty()) {
                ps.executeBatch();
            }
        }

        execute(conn, "ALTER TABLE income_sources ALTER COLUMN name_enc SET NOT NULL");
        execute(conn, "ALTER TABLE income_sources ALTER COLUMN expected_amount_minor_enc SET NOT NULL");
        execute(conn, "ALTER TABLE income_sources DROP CONSTRAINT chk_income_sources_amount");
        execute(conn, "ALTER TABLE income_sources DROP COLUMN name");
        execute(conn, "ALTER TABLE income_sources DROP COLUMN expected_amount_minor");
        execute(conn, "ALTER TABLE income_sources DROP COLUMN note");
        execute(conn, "ALTER TABLE income_sources RENAME COLUMN name_enc TO name");
        execute(conn, "ALTER TABLE income_sources RENAME COLUMN expected_amount_minor_enc TO expected_amount_minor");
        execute(conn, "ALTER TABLE income_sources RENAME COLUMN note_enc TO note");
    }

    private void migrateRecurringExpenses(Connection conn) throws SQLException {
        execute(conn, "ALTER TABLE recurring_expenses ADD COLUMN name_enc TEXT");
        execute(conn, "ALTER TABLE recurring_expenses ADD COLUMN expected_amount_minor_enc TEXT");

        record Row(UUID id, String name, long expectedAmountMinor) {}
        List<Row> rows = new ArrayList<>();
        try (Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery("SELECT id, name, expected_amount_minor FROM recurring_expenses")) {
            while (rs.next()) {
                rows.add(new Row(readUuid(rs, "id"), rs.getString("name"), rs.getLong("expected_amount_minor")));
            }
        }

        try (PreparedStatement ps = conn.prepareStatement(
                "UPDATE recurring_expenses SET name_enc = ?, expected_amount_minor_enc = ? WHERE id = ?")) {
            for (Row row : rows) {
                ps.setString(1, encryptor.encryptString(row.name()));
                ps.setString(2, encryptor.encryptLong(row.expectedAmountMinor()));
                ps.setObject(3, row.id());
                ps.addBatch();
            }
            if (!rows.isEmpty()) {
                ps.executeBatch();
            }
        }

        execute(conn, "ALTER TABLE recurring_expenses ALTER COLUMN name_enc SET NOT NULL");
        execute(conn, "ALTER TABLE recurring_expenses ALTER COLUMN expected_amount_minor_enc SET NOT NULL");
        execute(conn, "ALTER TABLE recurring_expenses DROP CONSTRAINT chk_recurring_expenses_amount");
        execute(conn, "ALTER TABLE recurring_expenses DROP COLUMN name");
        execute(conn, "ALTER TABLE recurring_expenses DROP COLUMN expected_amount_minor");
        execute(conn, "ALTER TABLE recurring_expenses RENAME COLUMN name_enc TO name");
        execute(conn, "ALTER TABLE recurring_expenses RENAME COLUMN expected_amount_minor_enc TO expected_amount_minor");
    }

    private void migrateTransactions(Connection conn) throws SQLException {
        execute(conn, "ALTER TABLE finance_transactions ADD COLUMN title_enc TEXT");
        execute(conn, "ALTER TABLE finance_transactions ADD COLUMN amount_minor_enc TEXT");
        execute(conn, "ALTER TABLE finance_transactions ADD COLUMN note_enc TEXT");

        record Row(UUID id, String title, long amountMinor, String note) {}
        List<Row> rows = new ArrayList<>();
        try (Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery("SELECT id, title, amount_minor, note FROM finance_transactions")) {
            while (rs.next()) {
                rows.add(new Row(
                        readUuid(rs, "id"),
                        rs.getString("title"),
                        rs.getLong("amount_minor"),
                        rs.getString("note")
                ));
            }
        }

        try (PreparedStatement ps = conn.prepareStatement(
                "UPDATE finance_transactions SET title_enc = ?, amount_minor_enc = ?, note_enc = ? WHERE id = ?")) {
            for (Row row : rows) {
                ps.setString(1, encryptor.encryptString(row.title()));
                ps.setString(2, encryptor.encryptLong(row.amountMinor()));
                setNullableString(ps, 3, encryptor.encryptString(row.note()));
                ps.setObject(4, row.id());
                ps.addBatch();
            }
            if (!rows.isEmpty()) {
                ps.executeBatch();
            }
        }

        execute(conn, "ALTER TABLE finance_transactions ALTER COLUMN title_enc SET NOT NULL");
        execute(conn, "ALTER TABLE finance_transactions ALTER COLUMN amount_minor_enc SET NOT NULL");
        execute(conn, "ALTER TABLE finance_transactions DROP CONSTRAINT chk_finance_tx_amount");
        execute(conn, "ALTER TABLE finance_transactions DROP COLUMN title");
        execute(conn, "ALTER TABLE finance_transactions DROP COLUMN amount_minor");
        execute(conn, "ALTER TABLE finance_transactions DROP COLUMN note");
        execute(conn, "ALTER TABLE finance_transactions RENAME COLUMN title_enc TO title");
        execute(conn, "ALTER TABLE finance_transactions RENAME COLUMN amount_minor_enc TO amount_minor");
        execute(conn, "ALTER TABLE finance_transactions RENAME COLUMN note_enc TO note");
    }

    private void migratePlannedPayments(Connection conn) throws SQLException {
        execute(conn, "ALTER TABLE planned_payments ADD COLUMN title_enc TEXT");
        execute(conn, "ALTER TABLE planned_payments ADD COLUMN planned_amount_minor_enc TEXT");

        record Row(UUID id, String title, long plannedAmountMinor) {}
        List<Row> rows = new ArrayList<>();
        try (Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery("SELECT id, title, planned_amount_minor FROM planned_payments")) {
            while (rs.next()) {
                rows.add(new Row(readUuid(rs, "id"), rs.getString("title"), rs.getLong("planned_amount_minor")));
            }
        }

        try (PreparedStatement ps = conn.prepareStatement(
                "UPDATE planned_payments SET title_enc = ?, planned_amount_minor_enc = ? WHERE id = ?")) {
            for (Row row : rows) {
                ps.setString(1, encryptor.encryptString(row.title()));
                ps.setString(2, encryptor.encryptLong(row.plannedAmountMinor()));
                ps.setObject(3, row.id());
                ps.addBatch();
            }
            if (!rows.isEmpty()) {
                ps.executeBatch();
            }
        }

        execute(conn, "ALTER TABLE planned_payments ALTER COLUMN title_enc SET NOT NULL");
        execute(conn, "ALTER TABLE planned_payments ALTER COLUMN planned_amount_minor_enc SET NOT NULL");
        execute(conn, "ALTER TABLE planned_payments DROP CONSTRAINT chk_planned_payments_amount");
        execute(conn, "ALTER TABLE planned_payments DROP COLUMN title");
        execute(conn, "ALTER TABLE planned_payments DROP COLUMN planned_amount_minor");
        execute(conn, "ALTER TABLE planned_payments RENAME COLUMN title_enc TO title");
        execute(conn, "ALTER TABLE planned_payments RENAME COLUMN planned_amount_minor_enc TO planned_amount_minor");
    }

    private void migrateSavingsGoals(Connection conn) throws SQLException {
        execute(conn, "ALTER TABLE savings_goals ADD COLUMN name_enc TEXT");
        execute(conn, "ALTER TABLE savings_goals ADD COLUMN target_amount_minor_enc TEXT");
        execute(conn, "ALTER TABLE savings_goals ADD COLUMN monthly_plan_minor_enc TEXT");

        record Row(UUID id, String name, long targetAmountMinor, long monthlyPlanMinor) {}
        List<Row> rows = new ArrayList<>();
        try (Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(
                     "SELECT id, name, target_amount_minor, monthly_plan_minor FROM savings_goals")) {
            while (rs.next()) {
                rows.add(new Row(
                        readUuid(rs, "id"),
                        rs.getString("name"),
                        rs.getLong("target_amount_minor"),
                        rs.getLong("monthly_plan_minor")
                ));
            }
        }

        try (PreparedStatement ps = conn.prepareStatement(
                "UPDATE savings_goals SET name_enc = ?, target_amount_minor_enc = ?, monthly_plan_minor_enc = ? WHERE id = ?")) {
            for (Row row : rows) {
                ps.setString(1, encryptor.encryptString(row.name()));
                ps.setString(2, encryptor.encryptLong(row.targetAmountMinor()));
                ps.setString(3, encryptor.encryptLong(row.monthlyPlanMinor()));
                ps.setObject(4, row.id());
                ps.addBatch();
            }
            if (!rows.isEmpty()) {
                ps.executeBatch();
            }
        }

        execute(conn, "ALTER TABLE savings_goals ALTER COLUMN name_enc SET NOT NULL");
        execute(conn, "ALTER TABLE savings_goals ALTER COLUMN target_amount_minor_enc SET NOT NULL");
        execute(conn, "ALTER TABLE savings_goals ALTER COLUMN monthly_plan_minor_enc SET NOT NULL");
        execute(conn, "ALTER TABLE savings_goals DROP CONSTRAINT chk_savings_goals_target");
        execute(conn, "ALTER TABLE savings_goals DROP CONSTRAINT chk_savings_goals_monthly");
        execute(conn, "ALTER TABLE savings_goals DROP COLUMN name");
        execute(conn, "ALTER TABLE savings_goals DROP COLUMN target_amount_minor");
        execute(conn, "ALTER TABLE savings_goals DROP COLUMN monthly_plan_minor");
        execute(conn, "ALTER TABLE savings_goals RENAME COLUMN name_enc TO name");
        execute(conn, "ALTER TABLE savings_goals RENAME COLUMN target_amount_minor_enc TO target_amount_minor");
        execute(conn, "ALTER TABLE savings_goals RENAME COLUMN monthly_plan_minor_enc TO monthly_plan_minor");
    }

    private void migrateSavingsContributions(Connection conn) throws SQLException {
        execute(conn, "ALTER TABLE savings_contributions ADD COLUMN amount_minor_enc TEXT");
        execute(conn, "ALTER TABLE savings_contributions ADD COLUMN note_enc TEXT");

        record Row(UUID id, long amountMinor, String note) {}
        List<Row> rows = new ArrayList<>();
        try (Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery("SELECT id, amount_minor, note FROM savings_contributions")) {
            while (rs.next()) {
                rows.add(new Row(readUuid(rs, "id"), rs.getLong("amount_minor"), rs.getString("note")));
            }
        }

        try (PreparedStatement ps = conn.prepareStatement(
                "UPDATE savings_contributions SET amount_minor_enc = ?, note_enc = ? WHERE id = ?")) {
            for (Row row : rows) {
                ps.setString(1, encryptor.encryptLong(row.amountMinor()));
                setNullableString(ps, 2, encryptor.encryptString(row.note()));
                ps.setObject(3, row.id());
                ps.addBatch();
            }
            if (!rows.isEmpty()) {
                ps.executeBatch();
            }
        }

        execute(conn, "ALTER TABLE savings_contributions ALTER COLUMN amount_minor_enc SET NOT NULL");
        execute(conn, "ALTER TABLE savings_contributions DROP CONSTRAINT chk_savings_contrib_amount");
        execute(conn, "ALTER TABLE savings_contributions DROP COLUMN amount_minor");
        execute(conn, "ALTER TABLE savings_contributions DROP COLUMN note");
        execute(conn, "ALTER TABLE savings_contributions RENAME COLUMN amount_minor_enc TO amount_minor");
        execute(conn, "ALTER TABLE savings_contributions RENAME COLUMN note_enc TO note");
    }

    private static void execute(Connection conn, String sql) throws SQLException {
        try (Statement st = conn.createStatement()) {
            st.execute(sql);
        }
    }

    private static UUID readUuid(ResultSet rs, String column) throws SQLException {
        Object raw = rs.getObject(column);
        if (raw instanceof UUID uuid) {
            return uuid;
        }
        return UUID.fromString(raw.toString());
    }

    private static void setNullableString(PreparedStatement ps, int index, String value) throws SQLException {
        if (value == null) {
            ps.setNull(index, Types.VARCHAR);
        } else {
            ps.setString(index, value);
        }
    }
}
