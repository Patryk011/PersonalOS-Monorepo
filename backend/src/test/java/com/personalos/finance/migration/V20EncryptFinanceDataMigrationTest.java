package com.personalos.finance.migration;

import com.personalos.PersonalOsApplication;
import com.personalos.common.encryption.FinanceDataEncryptor;
import com.personalos.finance.dto.FinanceMonthlySummaryResponse;
import com.personalos.finance.service.FinanceService;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

import javax.sql.DataSource;
import java.sql.Date;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DisplayName("Flyway V20 finance data encryption migration")
class V20EncryptFinanceDataMigrationTest {

    private static final String TEST_KEY = "cGVyc29uYWwtb3MtZGV2LWVuY3J5cHRpb24ta2V5LTA=";

    @Test
    @DisplayName("Should encrypt existing V19 plaintext rows across all 8 finance tables, pass Hibernate ddl-auto=validate, and decrypt via JPA")
    void shouldMigrateExistingV19DataToEncryptedColumns() {
        String pgUrl = System.getProperty("test.pg.url");
        String dbUrl = pgUrl != null && !pgUrl.isBlank()
                ? pgUrl
                : "jdbc:h2:mem:v20_mig_" + UUID.randomUUID()
                        + ";MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DEFAULT_NULL_ORDERING=HIGH;DB_CLOSE_DELAY=-1";
        String dbUser = System.getProperty("test.pg.user", "sa");
        String dbPassword = System.getProperty("test.pg.password", "");
        String driverClass = pgUrl != null && !pgUrl.isBlank()
                ? "org.postgresql.Driver"
                : "org.h2.Driver";

        DataSource dataSource = new DriverManagerDataSource(dbUrl, dbUser, dbPassword);
        FinanceDataEncryptor encryptor = FinanceDataEncryptor.fromBase64Key(TEST_KEY);

        // Step 1: Migrate up to V19 (plaintext schema)
        Flyway.configure()
                .dataSource(dataSource)
                .locations("classpath:db/migration")
                .target("19")
                .load()
                .migrate();

        JdbcTemplate jdbc = new JdbcTemplate(dataSource);
        Timestamp now = Timestamp.from(Instant.parse("2027-01-10T10:00:00Z"));
        UUID userA = UUID.randomUUID();
        UUID userB = UUID.randomUUID();
        UUID catA = UUID.randomUUID();
        UUID catB = UUID.randomUUID();
        UUID budgetId = UUID.randomUUID();
        UUID incomeWithNoteId = UUID.randomUUID();
        UUID incomeNullNoteId = UUID.randomUUID();
        UUID recurringId = UUID.randomUUID();
        UUID txWithNoteId = UUID.randomUUID();
        UUID txNullNoteId = UUID.randomUUID();
        UUID plannedId = UUID.randomUUID();
        UUID goalId = UUID.randomUUID();
        UUID contribWithNoteId = UUID.randomUUID();
        UUID contribNullNoteId = UUID.randomUUID();

        // Seed two users, their settings, and plaintext data across all 8 finance tables
        jdbc.update(
                "INSERT INTO users (id, name, email, password_hash, onboarding_completed, created_at, updated_at) "
                        + "VALUES (?, 'Alice', 'alice@example.com', 'hash', true, ?, ?)",
                userA, now, now
        );
        jdbc.update(
                "INSERT INTO users (id, name, email, password_hash, onboarding_completed, created_at, updated_at) "
                        + "VALUES (?, 'Bob', 'bob@example.com', 'hash', true, ?, ?)",
                userB, now, now
        );
        jdbc.update("INSERT INTO user_settings (user_id, updated_at) VALUES (?, ?)", userA, now);

        jdbc.update("INSERT INTO finance_categories (id, user_id, name, created_at) VALUES (?, ?, 'Food', ?)",
                catA, userA, now);
        jdbc.update("INSERT INTO finance_categories (id, user_id, name, created_at) VALUES (?, ?, 'Food', ?)",
                catB, userB, now);

        jdbc.update("INSERT INTO finance_budgets (id, user_id, category_id, effective_from_month, limit_minor, currency, created_at, updated_at) "
                        + "VALUES (?, ?, ?, '2027-01', 120000, 'PLN', ?, ?)",
                budgetId, userA, catA, now, now);

        jdbc.update("INSERT INTO income_sources (id, user_id, name, expected_amount_minor, currency, day_of_month, active, note, created_at, updated_at) "
                        + "VALUES (?, ?, 'MainSalary', 850000, 'PLN', 10, true, 'Bonus included', ?, ?)",
                incomeWithNoteId, userA, now, now);
        jdbc.update("INSERT INTO income_sources (id, user_id, name, expected_amount_minor, currency, day_of_month, active, note, created_at, updated_at) "
                        + "VALUES (?, ?, 'SideGig', 150000, 'PLN', 20, true, NULL, ?, ?)",
                incomeNullNoteId, userA, now, now);

        jdbc.update("INSERT INTO recurring_expenses (id, user_id, name, category_id, expected_amount_minor, currency, day_of_month, active, created_at, updated_at) "
                        + "VALUES (?, ?, 'ApartmentRent', ?, 320000, 'PLN', 5, true, ?, ?)",
                recurringId, userA, catA, now, now);

        jdbc.update("INSERT INTO finance_transactions (id, user_id, type, title, category_id, amount_minor, currency, transaction_date, recurring, note, created_at, updated_at, version) "
                        + "VALUES (?, ?, 'EXPENSE', 'Supermarket', ?, 24590, 'PLN', ?, false, 'Weekly shop', ?, ?, 0)",
                txWithNoteId, userA, catA, Date.valueOf(LocalDate.of(2027, 1, 10)), now, now);
        jdbc.update("INSERT INTO finance_transactions (id, user_id, type, title, category_id, amount_minor, currency, transaction_date, recurring, note, created_at, updated_at, version) "
                        + "VALUES (?, ?, 'INCOME', 'Refund', NULL, 5000, 'PLN', ?, false, NULL, ?, ?, 0)",
                txNullNoteId, userA, Date.valueOf(LocalDate.of(2027, 1, 11)), now, now);

        jdbc.update("INSERT INTO planned_payments (id, user_id, source_type, source_id, year_month, title, category_id, planned_amount_minor, currency, due_date, status, created_at, updated_at, version) "
                        + "VALUES (?, ?, 'EXPENSE', ?, '2027-01', 'ApartmentRent', ?, 320000, 'PLN', ?, 'PLANNED', ?, ?, 0)",
                plannedId, userA, recurringId, catA, Date.valueOf(LocalDate.of(2027, 1, 5)), now, now);

        jdbc.update("INSERT INTO savings_goals (id, user_id, name, target_amount_minor, monthly_plan_minor, currency, target_date, created_at, updated_at, version) "
                        + "VALUES (?, ?, 'HouseDeposit', 10000000, 300000, 'PLN', ?, ?, ?, 0)",
                goalId, userA, Date.valueOf(LocalDate.of(2029, 12, 31)), now, now);

        jdbc.update("INSERT INTO savings_contributions (id, user_id, goal_id, amount_minor, currency, contribution_date, confirmed, note, created_at) "
                        + "VALUES (?, ?, ?, 300000, 'PLN', ?, true, 'January deposit', ?)",
                contribWithNoteId, userA, goalId, Date.valueOf(LocalDate.of(2027, 1, 12)), now);
        jdbc.update("INSERT INTO savings_contributions (id, user_id, goal_id, amount_minor, currency, contribution_date, confirmed, note, created_at) "
                        + "VALUES (?, ?, ?, 100000, 'PLN', ?, false, NULL, ?)",
                contribNullNoteId, userA, goalId, Date.valueOf(LocalDate.of(2027, 1, 13)), now);

        // Step 2: Boot Spring Boot against the V19 database -> runs Spring bean V20 migration + Hibernate ddl-auto=validate
        try (ConfigurableApplicationContext ctx = new SpringApplicationBuilder(PersonalOsApplication.class)
                .run(
                        "--server.port=0",
                        "--app.encryption.key=" + TEST_KEY,
                        "--app.notifications.scheduler-enabled=false",
                        "--spring.datasource.url=" + dbUrl,
                        "--spring.datasource.driver-class-name=" + driverClass,
                        "--spring.datasource.username=" + dbUser,
                        "--spring.datasource.password=" + dbPassword
                )) {

            // Step 3: Verify raw SQL columns are encrypted and decrypt back to exact originals
            Map<String, Object> rawCatA = jdbc.queryForMap("SELECT name, name_key FROM finance_categories WHERE id = ?", catA);
            Map<String, Object> rawCatB = jdbc.queryForMap("SELECT name, name_key FROM finance_categories WHERE id = ?", catB);
            assertThat(rawCatA.get("name").toString()).startsWith("v1:").doesNotContain("Food");
            assertThat(encryptor.decryptString(rawCatA.get("name").toString())).isEqualTo("Food");
            assertThat(rawCatA.get("name_key").toString()).isEqualTo(encryptor.computeCategoryNameKey(userA, "Food"));
            assertThat(rawCatB.get("name_key").toString())
                    .isEqualTo(encryptor.computeCategoryNameKey(userB, "Food"))
                    .isNotEqualTo(rawCatA.get("name_key").toString());

            // Unique constraint on (user_id, name_key) is enforced by DB
            assertThatThrownBy(() -> jdbc.update(
                    "INSERT INTO finance_categories (id, user_id, name, name_key, created_at) VALUES (?, ?, ?, ?, ?)",
                    UUID.randomUUID(), userA, encryptor.encryptString("food"), rawCatA.get("name_key"), now
            )).isInstanceOf(Exception.class);

            String rawBudget = jdbc.queryForObject("SELECT limit_minor FROM finance_budgets WHERE id = ?", String.class, budgetId);
            assertThat(rawBudget).startsWith("v1:").hasSize(51);
            assertThat(encryptor.decryptLong(rawBudget)).isEqualTo(120000L);

            Map<String, Object> rawInc1 = jdbc.queryForMap(
                    "SELECT name, expected_amount_minor, note FROM income_sources WHERE id = ?", incomeWithNoteId);
            assertThat(encryptor.decryptString(rawInc1.get("name").toString())).isEqualTo("MainSalary");
            assertThat(encryptor.decryptLong(rawInc1.get("expected_amount_minor").toString())).isEqualTo(850000L);
            assertThat(encryptor.decryptString(rawInc1.get("note").toString())).isEqualTo("Bonus included");

            Map<String, Object> rawInc2 = jdbc.queryForMap(
                    "SELECT name, expected_amount_minor, note FROM income_sources WHERE id = ?", incomeNullNoteId);
            assertThat(encryptor.decryptString(rawInc2.get("name").toString())).isEqualTo("SideGig");
            assertThat(encryptor.decryptLong(rawInc2.get("expected_amount_minor").toString())).isEqualTo(150000L);
            assertThat(rawInc2.get("note")).isNull();

            Map<String, Object> rawRec = jdbc.queryForMap(
                    "SELECT name, expected_amount_minor FROM recurring_expenses WHERE id = ?", recurringId);
            assertThat(encryptor.decryptString(rawRec.get("name").toString())).isEqualTo("ApartmentRent");
            assertThat(encryptor.decryptLong(rawRec.get("expected_amount_minor").toString())).isEqualTo(320000L);

            Map<String, Object> rawTx1 = jdbc.queryForMap(
                    "SELECT title, amount_minor, note FROM finance_transactions WHERE id = ?", txWithNoteId);
            assertThat(encryptor.decryptString(rawTx1.get("title").toString())).isEqualTo("Supermarket");
            assertThat(encryptor.decryptLong(rawTx1.get("amount_minor").toString())).isEqualTo(24590L);
            assertThat(encryptor.decryptString(rawTx1.get("note").toString())).isEqualTo("Weekly shop");

            Map<String, Object> rawTx2 = jdbc.queryForMap(
                    "SELECT title, amount_minor, note FROM finance_transactions WHERE id = ?", txNullNoteId);
            assertThat(encryptor.decryptString(rawTx2.get("title").toString())).isEqualTo("Refund");
            assertThat(encryptor.decryptLong(rawTx2.get("amount_minor").toString())).isEqualTo(5000L);
            assertThat(rawTx2.get("note")).isNull();

            Map<String, Object> rawPlanned = jdbc.queryForMap(
                    "SELECT title, planned_amount_minor FROM planned_payments WHERE id = ?", plannedId);
            assertThat(encryptor.decryptString(rawPlanned.get("title").toString())).isEqualTo("ApartmentRent");
            assertThat(encryptor.decryptLong(rawPlanned.get("planned_amount_minor").toString())).isEqualTo(320000L);

            Map<String, Object> rawGoal = jdbc.queryForMap(
                    "SELECT name, target_amount_minor, monthly_plan_minor FROM savings_goals WHERE id = ?", goalId);
            assertThat(encryptor.decryptString(rawGoal.get("name").toString())).isEqualTo("HouseDeposit");
            assertThat(encryptor.decryptLong(rawGoal.get("target_amount_minor").toString())).isEqualTo(10000000L);
            assertThat(encryptor.decryptLong(rawGoal.get("monthly_plan_minor").toString())).isEqualTo(300000L);

            Map<String, Object> rawContrib1 = jdbc.queryForMap(
                    "SELECT amount_minor, note FROM savings_contributions WHERE id = ?", contribWithNoteId);
            assertThat(encryptor.decryptLong(rawContrib1.get("amount_minor").toString())).isEqualTo(300000L);
            assertThat(encryptor.decryptString(rawContrib1.get("note").toString())).isEqualTo("January deposit");

            Map<String, Object> rawContrib2 = jdbc.queryForMap(
                    "SELECT amount_minor, note FROM savings_contributions WHERE id = ?", contribNullNoteId);
            assertThat(encryptor.decryptLong(rawContrib2.get("amount_minor").toString())).isEqualTo(100000L);
            assertThat(rawContrib2.get("note")).isNull();

            // Step 4: Verify JPA AttributeConverters & FinanceService read all migrated rows cleanly
            FinanceService financeService = ctx.getBean(FinanceService.class);
            FinanceMonthlySummaryResponse summary = financeService.getMonthlySummary(
                    userA, YearMonth.of(2027, 1), LocalDate.of(2027, 1, 15));
            assertThat(summary.confirmedExpenses().amountMinor()).isEqualTo(24590L);
            assertThat(summary.confirmedIncome().amountMinor()).isEqualTo(5000L);
            assertThat(summary.confirmedSavings().amountMinor()).isEqualTo(300000L);
            assertThat(summary.categories()).hasSize(1);
            assertThat(summary.categories().getFirst().categoryName()).isEqualTo("Food");
            assertThat(summary.categories().getFirst().limit().amountMinor()).isEqualTo(120000L);
            assertThat(summary.savingsGoals()).hasSize(1);
            assertThat(summary.savingsGoals().getFirst().name()).isEqualTo("HouseDeposit");
            assertThat(summary.savingsGoals().getFirst().savedAmount().amountMinor()).isEqualTo(300000L);
            assertThat(financeService.listIncomeSources(userA))
                    .extracting("name")
                    .containsExactly("MainSalary", "SideGig");
            assertThat(financeService.listRecurringExpenses(userA))
                    .extracting("name")
                    .containsExactly("ApartmentRent");
        }
    }
}
