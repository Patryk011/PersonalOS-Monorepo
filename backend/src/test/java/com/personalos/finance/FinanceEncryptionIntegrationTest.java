package com.personalos.finance;

import com.personalos.common.encryption.DataEncryptionException;
import com.personalos.finance.model.FinanceBudgetEntity;
import com.personalos.finance.model.FinanceTransactionEntity;
import com.personalos.finance.model.IncomeSourceEntity;
import com.personalos.finance.model.PlannedPaymentEntity;
import com.personalos.finance.model.RecurringExpenseEntity;
import com.personalos.finance.model.SavingsContributionEntity;
import com.personalos.finance.model.SavingsGoalEntity;
import com.personalos.finance.model.TransactionType;
import com.personalos.finance.repository.FinanceTransactionRepository;
import com.personalos.notification.service.NotificationDispatchService;
import com.personalos.notification.service.NotificationEmailSender;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.clearInvocations;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Finance at-rest encryption integration tests")
class FinanceEncryptionIntegrationTest {

    private static final String SESSION_COOKIE = "PERSONAL_OS_SESSION";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private FinanceTransactionRepository transactionRepository;

    @Autowired
    private NotificationDispatchService notificationDispatchService;

    @MockitoBean
    private NotificationEmailSender notificationEmailSender;

    private record AuthSession(Cookie session, Cookie xsrf, String xsrfToken) {}

    private AuthSession register(String name, String email) throws Exception {
        MvcResult csrfRes = mockMvc.perform(get("/api/v1/auth/csrf"))
                .andExpect(status().isNoContent())
                .andReturn();
        Cookie xsrf = csrfRes.getResponse().getCookie("XSRF-TOKEN");

        MvcResult regRes = mockMvc.perform(post("/api/v1/auth/register")
                        .cookie(xsrf)
                        .header("X-XSRF-TOKEN", xsrf.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "%s", "email": "%s", "password": "securePassword123!"}
                                """.formatted(name, email)))
                .andExpect(status().isCreated())
                .andReturn();

        return new AuthSession(regRes.getResponse().getCookie(SESSION_COOKIE), xsrf, xsrf.getValue());
    }

    @Test
    @DisplayName("Should encrypt all sensitive columns across all 8 finance tables and expose plaintext via API, reports, CSV, and emails")
    void shouldEncryptDatabaseColumnsAndExposePlaintextInApplicationFeatures() throws Exception {
        String email = "fin-enc-" + UUID.randomUUID() + "@example.com";
        AuthSession auth = register("EncUser", email);

        YearMonth nextMonth = YearMonth.now(ZoneId.of("Europe/Warsaw")).plusMonths(1);
        LocalDate txDate = nextMonth.atDay(10);
        LocalDate billDueDate = nextMonth.atDay(15);

        // 1. Category + budget
        MvcResult catRes = mockMvc.perform(post("/api/v1/finance/categories")
                        .cookie(auth.session(), auth.xsrf())
                        .header("X-XSRF-TOKEN", auth.xsrfToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "SecretGroceries",
                                  "monthlyLimitMinor": 125000,
                                  "effectiveFromMonth": "%s"
                                }
                                """.formatted(nextMonth)))
                .andExpect(status().isCreated())
                .andReturn();
        UUID categoryId = UUID.fromString(objectMapper.readTree(catRes.getResponse().getContentAsString()).get("id").asString());

        // 2. Income source with note
        MvcResult incomeRes = mockMvc.perform(post("/api/v1/finance/income-sources")
                        .cookie(auth.session(), auth.xsrf())
                        .header("X-XSRF-TOKEN", auth.xsrfToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "AcmeSalary",
                                  "expectedAmountMinor": 950000,
                                  "dayOfMonth": 10,
                                  "note": "PrivatePayrollNote"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        UUID incomeId = UUID.fromString(objectMapper.readTree(incomeRes.getResponse().getContentAsString()).get("id").asString());

        // 3. Recurring expense (materializes into planned payment on billDueDate)
        MvcResult billRes = mockMvc.perform(post("/api/v1/finance/recurring-expenses")
                        .cookie(auth.session(), auth.xsrf())
                        .header("X-XSRF-TOKEN", auth.xsrfToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "FiberInternetBill",
                                  "categoryId": "%s",
                                  "expectedAmountMinor": 18900,
                                  "dayOfMonth": 15
                                }
                                """.formatted(categoryId)))
                .andExpect(status().isCreated())
                .andReturn();
        UUID recurringId = UUID.fromString(objectMapper.readTree(billRes.getResponse().getContentAsString()).get("id").asString());

        // Trigger materialization for nextMonth
        mockMvc.perform(get("/api/v1/finance/planned-payments")
                        .param("month", nextMonth.toString())
                        .cookie(auth.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.title == 'FiberInternetBill')]").exists());

        // 4. Two transactions with identical amount + one with much larger amount
        MvcResult tx1Res = mockMvc.perform(post("/api/v1/finance/transactions")
                        .cookie(auth.session(), auth.xsrf())
                        .header("X-XSRF-TOKEN", auth.xsrfToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "type": "EXPENSE",
                                  "title": "ArtisanBakery",
                                  "categoryId": "%s",
                                  "amountMinor": 4250,
                                  "date": "%s",
                                  "note": "SourdoughNote"
                                }
                                """.formatted(categoryId, txDate)))
                .andExpect(status().isCreated())
                .andReturn();
        UUID tx1Id = UUID.fromString(objectMapper.readTree(tx1Res.getResponse().getContentAsString()).get("id").asString());

        MvcResult tx2Res = mockMvc.perform(post("/api/v1/finance/transactions")
                        .cookie(auth.session(), auth.xsrf())
                        .header("X-XSRF-TOKEN", auth.xsrfToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "type": "EXPENSE",
                                  "title": "SecondBakery",
                                  "categoryId": "%s",
                                  "amountMinor": 4250,
                                  "date": "%s"
                                }
                                """.formatted(categoryId, txDate)))
                .andExpect(status().isCreated())
                .andReturn();
        UUID tx2Id = UUID.fromString(objectMapper.readTree(tx2Res.getResponse().getContentAsString()).get("id").asString());

        MvcResult tx3Res = mockMvc.perform(post("/api/v1/finance/transactions")
                        .cookie(auth.session(), auth.xsrf())
                        .header("X-XSRF-TOKEN", auth.xsrfToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "type": "INCOME",
                                  "title": "ConsultingBonus",
                                  "amountMinor": 987654321,
                                  "date": "%s"
                                }
                                """.formatted(txDate)))
                .andExpect(status().isCreated())
                .andReturn();
        UUID tx3Id = UUID.fromString(objectMapper.readTree(tx3Res.getResponse().getContentAsString()).get("id").asString());

        // 5. Savings goal + contribution
        MvcResult goalRes = mockMvc.perform(post("/api/v1/finance/savings-goals")
                        .cookie(auth.session(), auth.xsrf())
                        .header("X-XSRF-TOKEN", auth.xsrfToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "EmergencyReserve",
                                  "targetAmountMinor": 5000000,
                                  "monthlyPlanMinor": 250000
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        UUID goalId = UUID.fromString(objectMapper.readTree(goalRes.getResponse().getContentAsString()).get("id").asString());

        MvcResult contribRes = mockMvc.perform(post("/api/v1/finance/savings-goals/{goalId}/contributions", goalId)
                        .cookie(auth.session(), auth.xsrf())
                        .header("X-XSRF-TOKEN", auth.xsrfToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "amountMinor": 150000,
                                  "date": "%s",
                                  "confirmed": true,
                                  "note": "MonthlyTransferNote"
                                }
                                """.formatted(txDate)))
                .andExpect(status().isCreated())
                .andReturn();
        UUID contribId = UUID.fromString(objectMapper.readTree(contribRes.getResponse().getContentAsString()).get("id").asString());

        // Assert raw SQL columns are encrypted and contain no plaintext
        Map<String, Object> rawCat = jdbcTemplate.queryForMap(
                "SELECT name, name_key FROM finance_categories WHERE id = ?", categoryId);
        assertThat(rawCat.get("name").toString()).startsWith("v1:").doesNotContain("SecretGroceries");
        assertThat(rawCat.get("name_key").toString()).hasSize(64).doesNotContain("secret");

        String rawBudgetLimit = jdbcTemplate.queryForObject(
                "SELECT limit_minor FROM finance_budgets WHERE category_id = ?", String.class, categoryId);
        assertThat(rawBudgetLimit).startsWith("v1:").hasSize(51).doesNotContain("125000");

        Map<String, Object> rawIncome = jdbcTemplate.queryForMap(
                "SELECT name, expected_amount_minor, note FROM income_sources WHERE id = ?", incomeId);
        assertThat(rawIncome.get("name").toString()).startsWith("v1:").doesNotContain("AcmeSalary");
        assertThat(rawIncome.get("expected_amount_minor").toString()).startsWith("v1:").hasSize(51).doesNotContain("950000");
        assertThat(rawIncome.get("note").toString()).startsWith("v1:").doesNotContain("PrivatePayrollNote");

        Map<String, Object> rawRecurring = jdbcTemplate.queryForMap(
                "SELECT name, expected_amount_minor FROM recurring_expenses WHERE id = ?", recurringId);
        assertThat(rawRecurring.get("name").toString()).startsWith("v1:").doesNotContain("FiberInternetBill");
        assertThat(rawRecurring.get("expected_amount_minor").toString()).startsWith("v1:").hasSize(51).doesNotContain("18900");

        Map<String, Object> rawPlanned = jdbcTemplate.queryForMap(
                "SELECT title, planned_amount_minor FROM planned_payments WHERE source_id = ? AND year_month = ?",
                recurringId, nextMonth.toString());
        assertThat(rawPlanned.get("title").toString()).startsWith("v1:").doesNotContain("FiberInternetBill");
        assertThat(rawPlanned.get("planned_amount_minor").toString()).startsWith("v1:").hasSize(51).doesNotContain("18900");

        Map<String, Object> rawTx1 = jdbcTemplate.queryForMap(
                "SELECT title, amount_minor, note FROM finance_transactions WHERE id = ?", tx1Id);
        String rawTx2Amount = jdbcTemplate.queryForObject(
                "SELECT amount_minor FROM finance_transactions WHERE id = ?", String.class, tx2Id);
        String rawTx3Amount = jdbcTemplate.queryForObject(
                "SELECT amount_minor FROM finance_transactions WHERE id = ?", String.class, tx3Id);
        assertThat(rawTx1.get("title").toString()).startsWith("v1:").doesNotContain("ArtisanBakery");
        assertThat(rawTx1.get("note").toString()).startsWith("v1:").doesNotContain("SourdoughNote");
        String rawTx1Amount = rawTx1.get("amount_minor").toString();
        assertThat(rawTx1Amount)
                .startsWith("v1:")
                .hasSize(51)
                .doesNotContain("4250")
                .isNotEqualTo(rawTx2Amount);
        assertThat(rawTx2Amount).startsWith("v1:").hasSize(51);
        assertThat(rawTx3Amount).startsWith("v1:").hasSize(51).doesNotContain("987654321");

        Map<String, Object> rawGoal = jdbcTemplate.queryForMap(
                "SELECT name, target_amount_minor, monthly_plan_minor FROM savings_goals WHERE id = ?", goalId);
        assertThat(rawGoal.get("name").toString()).startsWith("v1:").doesNotContain("EmergencyReserve");
        assertThat(rawGoal.get("target_amount_minor").toString()).startsWith("v1:").hasSize(51).doesNotContain("5000000");
        assertThat(rawGoal.get("monthly_plan_minor").toString()).startsWith("v1:").hasSize(51).doesNotContain("250000");

        Map<String, Object> rawContrib = jdbcTemplate.queryForMap(
                "SELECT amount_minor, note FROM savings_contributions WHERE id = ?", contribId);
        assertThat(rawContrib.get("amount_minor").toString()).startsWith("v1:").hasSize(51).doesNotContain("150000");
        assertThat(rawContrib.get("note").toString()).startsWith("v1:").doesNotContain("MonthlyTransferNote");

        // Reports show decrypted values and exact totals
        mockMvc.perform(get("/api/v1/finance/summary")
                        .param("month", nextMonth.toString())
                        .cookie(auth.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.confirmedExpenses.amountMinor").value(8500))
                .andExpect(jsonPath("$.confirmedIncome.amountMinor").value(987654321))
                .andExpect(jsonPath("$.confirmedSavings.amountMinor").value(150000))
                .andExpect(jsonPath("$.categories[0].categoryName").value("SecretGroceries"))
                .andExpect(jsonPath("$.categories[0].limit.amountMinor").value(125000));

        mockMvc.perform(get("/api/v1/finance/reports/yearly")
                        .param("year", String.valueOf(nextMonth.getYear()))
                        .cookie(auth.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalExpenses.amountMinor").value(8500))
                .andExpect(jsonPath("$.totalIncome.amountMinor").value(987654321))
                .andExpect(jsonPath("$.totalSavings.amountMinor").value(150000));

        mockMvc.perform(get("/api/v1/finance/reports/category-trends")
                        .param("month", nextMonth.toString())
                        .param("months", "1")
                        .cookie(auth.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.categories[0].categoryName").value("SecretGroceries"))
                .andExpect(jsonPath("$.categories[0].monthlyTotals[0].amountMinor").value(8500));

        // CSV export contains decrypted plaintext values
        MvcResult exportRes = mockMvc.perform(get("/api/v1/me/export").cookie(auth.session()))
                .andExpect(status().isOk())
                .andReturn();
        Map<String, String> csvFiles = unzip(exportRes.getResponse().getContentAsByteArray());
        assertThat(csvFiles.get("finance_transactions.csv"))
                .contains("ArtisanBakery")
                .contains("SecretGroceries")
                .contains("4250")
                .contains("SourdoughNote")
                .doesNotContain("v1:");
        assertThat(csvFiles.get("savings_goals.csv"))
                .contains("EmergencyReserve")
                .contains("5000000")
                .contains("250000")
                .doesNotContain("v1:");
        assertThat(csvFiles.get("savings_contributions.csv"))
                .contains("EmergencyReserve")
                .contains("150000")
                .contains("MonthlyTransferNote")
                .doesNotContain("v1:");

        // Scheduled payment-due email shows plaintext title
        mockMvc.perform(patch("/api/v1/me/settings")
                        .cookie(auth.session(), auth.xsrf())
                        .header("X-XSRF-TOKEN", auth.xsrfToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"notifications": {"paymentDue": true}}
                                """))
                .andExpect(status().isOk());

        clearInvocations(notificationEmailSender);
        Instant twoDaysBeforeDue = billDueDate.minusDays(2).atTime(10, 0).atZone(ZoneId.of("Europe/Warsaw")).toInstant();
        notificationDispatchService.dispatchDueNotifications(twoDaysBeforeDue);
        verify(notificationEmailSender).sendPaymentDueReminder(
                eq(email),
                eq("EncUser"),
                eq("FiberInternetBill"),
                eq(billDueDate)
        );
    }

    @Test
    @DisplayName("Should enforce case-insensitive category uniqueness per user while allowing identical names across users")
    void shouldEnforceCategoryUniquenessPerUserAndAllowCrossUserDuplicates() throws Exception {
        AuthSession alice = register("Alice", "cat-a-" + UUID.randomUUID() + "@example.com");
        AuthSession bob = register("Bob", "cat-b-" + UUID.randomUUID() + "@example.com");

        MvcResult aliceFoodRes = mockMvc.perform(post("/api/v1/finance/categories")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrfToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Food"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        UUID aliceFoodId = UUID.fromString(objectMapper.readTree(aliceFoodRes.getResponse().getContentAsString()).get("id").asString());

        // Same user cannot create lowercase/trimmed duplicate
        mockMvc.perform(post("/api/v1/finance/categories")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrfToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "  food  "}
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CATEGORY_ALREADY_EXISTS"));

        // Renaming another category to collide case-insensitively also fails
        MvcResult aliceTravelRes = mockMvc.perform(post("/api/v1/finance/categories")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrfToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Travel"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        UUID aliceTravelId = UUID.fromString(objectMapper.readTree(aliceTravelRes.getResponse().getContentAsString()).get("id").asString());

        mockMvc.perform(patch("/api/v1/finance/categories/{id}", aliceTravelId)
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrfToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "FOOD"}
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CATEGORY_ALREADY_EXISTS"));

        // Different user can create "Food" and gets a distinct HMAC name_key
        MvcResult bobFoodRes = mockMvc.perform(post("/api/v1/finance/categories")
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrfToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Food"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        UUID bobFoodId = UUID.fromString(objectMapper.readTree(bobFoodRes.getResponse().getContentAsString()).get("id").asString());

        String aliceKey = jdbcTemplate.queryForObject(
                "SELECT name_key FROM finance_categories WHERE id = ?", String.class, aliceFoodId);
        String bobKey = jdbcTemplate.queryForObject(
                "SELECT name_key FROM finance_categories WHERE id = ?", String.class, bobFoodId);
        assertThat(aliceKey).isNotEqualTo(bobKey);

        // Categories are returned sorted alphabetically in Java
        mockMvc.perform(post("/api/v1/finance/categories")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrfToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Bills"}
                                """))
                .andExpect(status().isCreated());

        MvcResult listRes = mockMvc.perform(get("/api/v1/finance/categories").cookie(alice.session()))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode list = objectMapper.readTree(listRes.getResponse().getContentAsString());
        assertThat(List.of(list.get(0).get("name").asString(), list.get(1).get("name").asString(), list.get(2).get("name").asString()))
                .containsExactly("Bills", "Food", "Travel");
    }

    @Test
    @DisplayName("Should throw exception when reading corrupted ciphertext from database")
    void shouldThrowWhenReadingCorruptedCiphertextFromDatabase() throws Exception {
        AuthSession auth = register("CorruptUser", "corrupt-" + UUID.randomUUID() + "@example.com");

        MvcResult txRes = mockMvc.perform(post("/api/v1/finance/transactions")
                        .cookie(auth.session(), auth.xsrf())
                        .header("X-XSRF-TOKEN", auth.xsrfToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "type": "EXPENSE",
                                  "title": "TamperTarget",
                                  "amountMinor": 1000
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        UUID txId = UUID.fromString(objectMapper.readTree(txRes.getResponse().getContentAsString()).get("id").asString());

        try {
            jdbcTemplate.update(
                    "UPDATE finance_transactions SET amount_minor = ? WHERE id = ?",
                    "v1:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
                    txId
            );

            assertThatThrownBy(() -> transactionRepository.findById(txId))
                    .hasRootCauseInstanceOf(DataEncryptionException.class);
        } finally {
            jdbcTemplate.update("DELETE FROM finance_transactions WHERE id = ?", txId);
        }
    }

    @Test
    @DisplayName("Should enforce amount invariants in entities even when bypassing HTTP controllers")
    void shouldEnforceAmountInvariantsInEntities() {
        UUID id = UUID.randomUUID();
        UUID userId = UUID.randomUUID();
        UUID refId = UUID.randomUUID();
        Instant now = Instant.now();
        LocalDate today = LocalDate.now();

        assertThatThrownBy(() -> new FinanceBudgetEntity(id, userId, refId, "2027-01", -1L, "PLN", now))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageNotContaining("-1");
        assertThatThrownBy(() -> new IncomeSourceEntity(id, userId, "Salary", 0L, "PLN", (short) 10, null, now))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new RecurringExpenseEntity(id, userId, "Rent", null, -50L, "PLN", (short) 1, now))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageNotContaining("-50");
        assertThatThrownBy(() -> new FinanceTransactionEntity(
                id, userId, null, TransactionType.EXPENSE, "Coffee", null, 0L, "PLN", today, false, null, now))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new PlannedPaymentEntity(
                id, userId, TransactionType.EXPENSE, refId, "2027-01", "Bill", null, 0L, "PLN", today, now))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new SavingsGoalEntity(id, userId, "Fund", 0L, 100L, "PLN", null, now))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new SavingsGoalEntity(id, userId, "Fund", 1000L, -10L, "PLN", null, now))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageNotContaining("-10");
        assertThatThrownBy(() -> new SavingsContributionEntity(
                id, userId, refId, null, 0L, "PLN", today, true, null, now))
                .isInstanceOf(IllegalArgumentException.class);
    }

    private Map<String, String> unzip(byte[] zipBytes) throws Exception {
        Map<String, String> files = new LinkedHashMap<>();
        try (ZipInputStream zis = new ZipInputStream(new ByteArrayInputStream(zipBytes))) {
            ZipEntry entry;
            while ((entry = zis.getNextEntry()) != null) {
                files.put(entry.getName(), new String(zis.readAllBytes(), StandardCharsets.UTF_8));
            }
        }
        return files;
    }
}
