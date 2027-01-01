package com.personalos.finance;

import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Stage 7 Finance income, recurring bills, budgets, savings, and balance API")
class FinanceIntegrationTest {

    private static final String SESSION_COOKIE = "PERSONAL_OS_SESSION";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JsonMapper jsonMapper;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private record AuthSession(Cookie session, Cookie xsrf) {}

    private AuthSession registerUser(String name) throws Exception {
        MvcResult csrfResult = mockMvc.perform(get("/api/v1/auth/csrf"))
                .andExpect(status().isNoContent())
                .andReturn();
        Cookie xsrf = csrfResult.getResponse().getCookie("XSRF-TOKEN");
        assertThat(xsrf).isNotNull();

        String email = name.toLowerCase() + "-" + UUID.randomUUID() + "@example.com";
        MvcResult regResult = mockMvc.perform(post("/api/v1/auth/register")
                        .cookie(xsrf)
                        .header("X-XSRF-TOKEN", xsrf.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "%s", "email": "%s", "password": "securePassword123!"}
                                """.formatted(name, email)))
                .andExpect(status().isCreated())
                .andReturn();
        Cookie session = regResult.getResponse().getCookie(SESSION_COOKIE);
        assertThat(session).isNotNull();
        return new AuthSession(session, xsrf);
    }

    @Test
    @DisplayName("Should compute exact monthly balance, savings rate, idempotent transactions, and Dashboard nextPayment")
    void shouldComputeExactMonthlyAccountingAndFeedDashboard() throws Exception {
        AuthSession user = registerUser("FinUser");

        // Use next month so all recurring sources created today materialize every due date in the month
        YearMonth targetMonth = YearMonth.now(ZoneId.of("Europe/Warsaw")).plusMonths(1);
        String month = targetMonth.toString();
        String rentPaidDate = targetMonth.atDay(5).toString();
        String salaryPaidDate = targetMonth.atDay(8).toString();
        String asOfDate = targetMonth.atDay(13).toString();
        String electricityDueDate = targetMonth.atDay(15).toString();

        // Category Groceries with 1200.00 PLN budget
        MvcResult catRes = mockMvc.perform(post("/api/v1/finance/categories")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Groceries", "monthlyLimitMinor": 120000, "effectiveFromMonth": "%s"}
                                """.formatted(month)))
                .andExpect(status().isCreated())
                .andReturn();
        String groceriesId = jsonMapper.readTree(catRes.getResponse().getContentAsString()).path("id").asString();

        // Income sources: Salary 8500.00 (day 10), Freelance 1200.00 (day 22)
        mockMvc.perform(post("/api/v1/finance/income-sources")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Salary", "expectedAmountMinor": 850000, "dayOfMonth": 10}
                                """))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/v1/finance/income-sources")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Freelance", "expectedAmountMinor": 120000, "dayOfMonth": 22}
                                """))
                .andExpect(status().isCreated());

        // Recurring bills: Rent 2400.00 (day 5), Electricity 210.00 (day 15)
        mockMvc.perform(post("/api/v1/finance/recurring-expenses")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Rent", "expectedAmountMinor": 240000, "dayOfMonth": 5}
                                """))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/v1/finance/recurring-expenses")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Electricity", "expectedAmountMinor": 21000, "dayOfMonth": 15}
                                """))
                .andExpect(status().isCreated());

        // Materialize target month planned payments
        MvcResult paymentsRes = mockMvc.perform(get("/api/v1/finance/planned-payments")
                        .param("month", month)
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(4))
                .andReturn();
        JsonNode payments = jsonMapper.readTree(paymentsRes.getResponse().getContentAsString());

        String salaryPaymentId = null;
        String rentPaymentId = null;
        for (JsonNode p : payments) {
            if ("Salary".equals(p.path("title").asString())) salaryPaymentId = p.path("id").asString();
            if ("Rent".equals(p.path("title").asString())) rentPaymentId = p.path("id").asString();
        }
        assertThat(salaryPaymentId).isNotNull();
        assertThat(rentPaymentId).isNotNull();

        // Confirm Salary (8500.00 on day 8) and Rent (2400.00 on day 5)
        mockMvc.perform(post("/api/v1/finance/planned-payments/" + salaryPaymentId + "/confirm")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualAmountMinor": 850000, "paidDate": "%s"}
                                """.formatted(salaryPaidDate)))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/finance/planned-payments/" + rentPaymentId + "/confirm")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualAmountMinor": 240000, "paidDate": "%s"}
                                """.formatted(rentPaidDate)))
                .andExpect(status().isOk());

        // Quick expense: Bakery & fruit 38.40 PLN with clientId (submit twice -> only one recorded!)
        UUID txClientId = UUID.randomUUID();
        String txBody = """
                {
                  "clientId": "%s",
                  "type": "EXPENSE",
                  "title": "Bakery and fruit",
                  "categoryId": "%s",
                  "amountMinor": 3840,
                  "date": "%s"
                }
                """.formatted(txClientId, groceriesId, asOfDate);
        MvcResult firstTx = mockMvc.perform(post("/api/v1/finance/transactions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(txBody))
                .andExpect(status().isCreated())
                .andReturn();
        String txId = jsonMapper.readTree(firstTx.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(post("/api/v1/finance/transactions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(txBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(txId));

        // Savings goal + 1000.00 confirmed + 500.00 planned (unconfirmed)
        MvcResult goalRes = mockMvc.perform(post("/api/v1/finance/savings-goals")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Emergency fund", "targetAmountMinor": 2000000, "monthlyPlanMinor": 100000}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String goalId = jsonMapper.readTree(goalRes.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(post("/api/v1/finance/savings-goals/" + goalId + "/contributions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"clientId": "%s", "amountMinor": 100000, "date": "%s", "confirmed": true}
                                """.formatted(UUID.randomUUID(), salaryPaidDate)))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/finance/savings-goals/" + goalId + "/contributions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"clientId": "%s", "amountMinor": 50000, "date": "%s", "confirmed": false}
                                """.formatted(UUID.randomUUID(), electricityDueDate)))
                .andExpect(status().isCreated());

        // Verify exact monthly accounting:
        // confirmedIncome = 850000, confirmedExpenses = 243840, confirmedSavings = 100000
        // balance = 850000 - 243840 - 100000 = 506160
        // savingsRatePercent = 100000 / 850000 * 100 = 11.8
        mockMvc.perform(get("/api/v1/finance/summary")
                        .param("month", month)
                        .param("asOfDate", asOfDate)
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.confirmedIncome.amountMinor").value(850000))
                .andExpect(jsonPath("$.plannedIncome.amountMinor").value(970000))
                .andExpect(jsonPath("$.confirmedExpenses.amountMinor").value(243840))
                .andExpect(jsonPath("$.awaitingRecurringExpenses.amountMinor").value(21000))
                .andExpect(jsonPath("$.confirmedSavings.amountMinor").value(100000))
                .andExpect(jsonPath("$.balance.amountMinor").value(506160))
                .andExpect(jsonPath("$.savingsRatePercent").value(11.8));

        // Dashboard shows Electricity (day 15, daysUntilDue = 2) as nextPayment
        mockMvc.perform(get("/api/v1/dashboard")
                        .param("date", asOfDate)
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nextPayment.title").value("Electricity"))
                .andExpect(jsonPath("$.nextPayment.amount.amountMinor").value(21000))
                .andExpect(jsonPath("$.nextPayment.dueDate").value(electricityDueDate))
                .andExpect(jsonPath("$.nextPayment.daysUntilDue").value(2));
    }

    @Test
    @DisplayName("Should clamp day-31 recurring bills in February, preserve historical budgets, and isolate users")
    void shouldClampDay31PreserveBudgetHistoryAndIsolateUsers() throws Exception {
        AuthSession alice = registerUser("AliceFin");
        AuthSession bob = registerUser("BobFin");

        LocalDate today = LocalDate.now(ZoneId.of("Europe/Warsaw"));
        int febYear = today.getMonthValue() >= 2 ? today.getYear() + 1 : today.getYear();
        YearMonth jan = YearMonth.of(febYear, 1);
        YearMonth feb = YearMonth.of(febYear, 2);
        YearMonth mar = YearMonth.of(febYear, 3);

        // Recurring bill on day 31 -> upcoming February must clamp to its last day (28 or 29)
        mockMvc.perform(post("/api/v1/finance/recurring-expenses")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Month-end lease", "expectedAmountMinor": 50000, "dayOfMonth": 31}
                                """))
                .andExpect(status().isCreated());

        MvcResult febPayments = mockMvc.perform(get("/api/v1/finance/planned-payments")
                        .param("month", feb.toString())
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].dueDate").value(feb.atEndOfMonth().toString()))
                .andReturn();
        String febPaymentId = jsonMapper.readTree(febPayments.getResponse().getContentAsString()).get(0).path("id").asString();

        // Skip February payment; March stays PLANNED on day 31
        mockMvc.perform(post("/api/v1/finance/planned-payments/" + febPaymentId + "/skip")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SKIPPED"));

        mockMvc.perform(get("/api/v1/finance/planned-payments")
                        .param("month", mar.toString())
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].dueDate").value(mar.atDay(31).toString()))
                .andExpect(jsonPath("$[0].status").value("PLANNED"));

        // Effective-dated budgets: 400.00 in Jan, raised to 600.00 in Feb -> Jan still sees 400.00
        MvcResult catRes = mockMvc.perform(post("/api/v1/finance/categories")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Shopping", "monthlyLimitMinor": 40000, "effectiveFromMonth": "%s"}
                                """.formatted(jan)))
                .andExpect(status().isCreated())
                .andReturn();
        String catId = jsonMapper.readTree(catRes.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(put("/api/v1/finance/budgets")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"categoryId": "%s", "limitMinor": 60000, "effectiveFromMonth": "%s"}
                                """.formatted(catId, feb)))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/finance/summary")
                        .param("month", jan.toString())
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.categories[0].limit.amountMinor").value(40000));

        mockMvc.perform(get("/api/v1/finance/summary")
                        .param("month", feb.toString())
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.categories[0].limit.amountMinor").value(60000));

        // Bob cannot confirm or skip Alice's planned payment or delete Alice's category
        mockMvc.perform(post("/api/v1/finance/planned-payments/" + febPaymentId + "/confirm")
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("PLANNED_PAYMENT_NOT_FOUND"));

        mockMvc.perform(delete("/api/v1/finance/categories/" + catId)
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue()))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Should edit recurring expenses, income sources, savings goals, and categories while preserving confirmed and past planned payments")
    void shouldEditFinanceResourcesAndPropagateToCurrentAndFuturePlannedPayments() throws Exception {
        AuthSession alice = registerUser("AliceFinEdit");
        AuthSession bob = registerUser("BobFinEdit");

        YearMonth currentMonth = YearMonth.now(ZoneId.of("Europe/Warsaw"));
        YearMonth pastMonth = currentMonth.minusMonths(1);
        YearMonth nextMonth = currentMonth.plusMonths(1);

        // Categories: create two, rename one, reject duplicate
        MvcResult cat1Res = mockMvc.perform(post("/api/v1/finance/categories")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Utilities"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String cat1Id = jsonMapper.readTree(cat1Res.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(post("/api/v1/finance/categories")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Transport"}
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(patch("/api/v1/finance/categories/" + cat1Id)
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Home Utilities"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Home Utilities"));

        mockMvc.perform(patch("/api/v1/finance/categories/" + cat1Id)
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "transport"}
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CATEGORY_ALREADY_EXISTS"));

        // Recurring expense: materialize past, current (confirm it), and next month (keep PLANNED)
        MvcResult expRes = mockMvc.perform(post("/api/v1/finance/recurring-expenses")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Rent", "categoryId": "%s", "expectedAmountMinor": 240000, "dayOfMonth": 5}
                                """.formatted(cat1Id)))
                .andExpect(status().isCreated())
                .andReturn();
        String expId = jsonMapper.readTree(expRes.getResponse().getContentAsString()).path("id").asString();
        Instant pastCreatedAt = pastMonth.atDay(1).atStartOfDay(ZoneId.of("Europe/Warsaw")).toInstant();
        jdbcTemplate.update(
                "UPDATE recurring_expenses SET created_at = ? WHERE id = ?",
                Timestamp.from(pastCreatedAt),
                UUID.fromString(expId)
        );

        mockMvc.perform(get("/api/v1/finance/planned-payments").param("month", pastMonth.toString()).cookie(alice.session()))
                .andExpect(status().isOk());
        MvcResult curPayRes = mockMvc.perform(get("/api/v1/finance/planned-payments").param("month", currentMonth.toString()).cookie(alice.session()))
                .andExpect(status().isOk())
                .andReturn();
        String curExpPayId = jsonMapper.readTree(curPayRes.getResponse().getContentAsString()).get(0).path("id").asString();
        mockMvc.perform(post("/api/v1/finance/planned-payments/" + curExpPayId + "/confirm")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/finance/planned-payments").param("month", nextMonth.toString()).cookie(alice.session()))
                .andExpect(status().isOk());

        // PATCH recurring expense: raise amount to 260000, rename to "Apartment Rent", move day to 31
        mockMvc.perform(patch("/api/v1/finance/recurring-expenses/" + expId)
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Apartment Rent", "expectedAmountMinor": 260000, "dayOfMonth": 31}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Apartment Rent"))
                .andExpect(jsonPath("$.expectedAmount.amountMinor").value(260000))
                .andExpect(jsonPath("$.dayOfMonth").value(31));

        // Past month PLANNED stays 240000
        mockMvc.perform(get("/api/v1/finance/planned-payments").param("month", pastMonth.toString()).cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Rent"))
                .andExpect(jsonPath("$[0].plannedAmount.amountMinor").value(240000));

        // Current month CONFIRMED stays 240000
        mockMvc.perform(get("/api/v1/finance/planned-payments").param("month", currentMonth.toString()).cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].status").value("CONFIRMED"))
                .andExpect(jsonPath("$[0].title").value("Rent"))
                .andExpect(jsonPath("$[0].plannedAmount.amountMinor").value(240000));

        // Next month PLANNED updated to 260000, "Apartment Rent", clamped day
        String expectedNextDue = nextMonth.atDay(Math.min(31, nextMonth.lengthOfMonth())).toString();
        mockMvc.perform(get("/api/v1/finance/planned-payments").param("month", nextMonth.toString()).cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].status").value("PLANNED"))
                .andExpect(jsonPath("$[0].title").value("Apartment Rent"))
                .andExpect(jsonPath("$[0].plannedAmount.amountMinor").value(260000))
                .andExpect(jsonPath("$[0].dueDate").value(expectedNextDue));

        // Income source: create, materialize next month, PATCH and verify propagation
        MvcResult incRes = mockMvc.perform(post("/api/v1/finance/income-sources")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Salary", "expectedAmountMinor": 800000, "dayOfMonth": 10}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String incId = jsonMapper.readTree(incRes.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(get("/api/v1/finance/planned-payments").param("month", nextMonth.toString()).cookie(alice.session()))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/v1/finance/income-sources/" + incId)
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Main Salary", "expectedAmountMinor": 920000, "dayOfMonth": 12, "note": "Raise"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Main Salary"))
                .andExpect(jsonPath("$.expectedAmount.amountMinor").value(920000))
                .andExpect(jsonPath("$.note").value("Raise"));

        mockMvc.perform(get("/api/v1/finance/planned-payments").param("month", nextMonth.toString()).cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.sourceType=='INCOME')].title").value(org.hamcrest.Matchers.contains("Main Salary")))
                .andExpect(jsonPath("$[?(@.sourceType=='INCOME')].plannedAmount.amountMinor").value(org.hamcrest.Matchers.contains(920000)));

        // Savings goal: create, PATCH fields, then clearTargetDate
        MvcResult goalRes = mockMvc.perform(post("/api/v1/finance/savings-goals")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Trip", "targetAmountMinor": 500000, "monthlyPlanMinor": 50000, "targetDate": "2027-08-01"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String goalId = jsonMapper.readTree(goalRes.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(patch("/api/v1/finance/savings-goals/" + goalId)
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Japan Trip", "targetAmountMinor": 800000, "monthlyPlanMinor": 100000, "clearTargetDate": true}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Japan Trip"))
                .andExpect(jsonPath("$.targetAmount.amountMinor").value(800000))
                .andExpect(jsonPath("$.monthlyPlan.amountMinor").value(100000))
                .andExpect(jsonPath("$.targetDate").doesNotExist());

        // Cross-user 404 isolation for all 4 PATCH endpoints
        mockMvc.perform(patch("/api/v1/finance/categories/" + cat1Id)
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Stolen"}
                                """))
                .andExpect(status().isNotFound());
        mockMvc.perform(patch("/api/v1/finance/recurring-expenses/" + expId)
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"expectedAmountMinor": 100}
                                """))
                .andExpect(status().isNotFound());
        mockMvc.perform(patch("/api/v1/finance/income-sources/" + incId)
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"expectedAmountMinor": 100}
                                """))
                .andExpect(status().isNotFound());
        mockMvc.perform(patch("/api/v1/finance/savings-goals/" + goalId)
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Stolen"}
                                """))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Should revert planned payment to PLANNED on transaction delete and remove future PLANNED payments on source delete/deactivate")
    void shouldCleanupPlannedPaymentsOnTransactionDeleteAndSourceDeactivateOrDelete() throws Exception {
        AuthSession user = registerUser("FinCleanup");
        YearMonth currentMonth = YearMonth.now(ZoneId.of("Europe/Warsaw"));
        YearMonth pastMonth = currentMonth.minusMonths(1);
        YearMonth nextMonth = currentMonth.plusMonths(1);

        // 1. Create recurring expense "Electricity" (21000) and income "Side gig" (120000)
        MvcResult elecRes = mockMvc.perform(post("/api/v1/finance/recurring-expenses")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Electricity", "expectedAmountMinor": 21000, "dayOfMonth": 15}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String elecId = jsonMapper.readTree(elecRes.getResponse().getContentAsString()).path("id").asString();

        MvcResult gymRes = mockMvc.perform(post("/api/v1/finance/recurring-expenses")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Gym", "expectedAmountMinor": 15000, "dayOfMonth": 20}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String gymId = jsonMapper.readTree(gymRes.getResponse().getContentAsString()).path("id").asString();

        MvcResult incRes = mockMvc.perform(post("/api/v1/finance/income-sources")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Side gig", "expectedAmountMinor": 120000, "dayOfMonth": 22}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String incId = jsonMapper.readTree(incRes.getResponse().getContentAsString()).path("id").asString();
        Instant pastCreatedAt = pastMonth.atDay(1).atStartOfDay(ZoneId.of("Europe/Warsaw")).toInstant();
        jdbcTemplate.update(
                "UPDATE recurring_expenses SET created_at = ? WHERE id IN (?, ?)",
                Timestamp.from(pastCreatedAt),
                UUID.fromString(elecId),
                UUID.fromString(gymId)
        );
        jdbcTemplate.update(
                "UPDATE income_sources SET created_at = ? WHERE id = ?",
                Timestamp.from(pastCreatedAt),
                UUID.fromString(incId)
        );

        // Materialize past, current, and next month
        mockMvc.perform(get("/api/v1/finance/planned-payments").param("month", pastMonth.toString()).cookie(user.session()))
                .andExpect(status().isOk());
        MvcResult curListRes = mockMvc.perform(get("/api/v1/finance/planned-payments").param("month", currentMonth.toString()).cookie(user.session()))
                .andExpect(status().isOk())
                .andReturn();
        mockMvc.perform(get("/api/v1/finance/planned-payments").param("month", nextMonth.toString()).cookie(user.session()))
                .andExpect(status().isOk());

        JsonNode curList = jsonMapper.readTree(curListRes.getResponse().getContentAsString());
        String curElecPayId = null;
        String curGymPayId = null;
        for (JsonNode item : curList) {
            if ("Electricity".equals(item.path("title").asString())) curElecPayId = item.path("id").asString();
            if ("Gym".equals(item.path("title").asString())) curGymPayId = item.path("id").asString();
        }
        assertThat(curElecPayId).isNotNull();
        assertThat(curGymPayId).isNotNull();

        // Confirm Electricity in current month
        MvcResult confirmRes = mockMvc.perform(post("/api/v1/finance/planned-payments/" + curElecPayId + "/confirm")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isOk())
                .andReturn();
        String elecTxId = jsonMapper.readTree(confirmRes.getResponse().getContentAsString()).path("id").asString();

        // Deleting the confirmed transaction must revert Electricity back to PLANNED with awaitingRecurringExpenses restored
        mockMvc.perform(delete("/api/v1/finance/transactions/" + elecTxId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/finance/summary").param("month", currentMonth.toString()).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.awaitingRecurringExpenses.amountMinor").value(36000))
                .andExpect(jsonPath("$.recurringBills[?(@.title=='Electricity')].status").value(org.hamcrest.Matchers.contains("PLANNED")))
                .andExpect(jsonPath("$.recurringBills[?(@.title=='Electricity')].confirmedTransactionId").value(org.hamcrest.Matchers.contains(org.hamcrest.Matchers.nullValue())));

        // Re-confirm Electricity, skip Gym in current month, then deactivate Electricity and delete Gym & Side gig
        mockMvc.perform(post("/api/v1/finance/planned-payments/" + curElecPayId + "/confirm")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/finance/planned-payments/" + curGymPayId + "/skip")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isOk());

        // Deactivate Electricity (active=false) -> current CONFIRMED stays, next month PLANNED removed, past PLANNED stays
        mockMvc.perform(patch("/api/v1/finance/recurring-expenses/" + elecId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"active": false}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));

        // Delete Gym -> current SKIPPED stays, next month PLANNED removed
        mockMvc.perform(delete("/api/v1/finance/recurring-expenses/" + gymId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isNoContent());

        // Delete Side gig -> current and next month PLANNED removed
        mockMvc.perform(delete("/api/v1/finance/income-sources/" + incId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isNoContent());

        // Current month: Electricity CONFIRMED & Gym SKIPPED remain; Side gig PLANNED is gone; awaitingRecurringExpenses=0
        mockMvc.perform(get("/api/v1/finance/summary").param("month", currentMonth.toString()).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.awaitingRecurringExpenses.amountMinor").value(0))
                .andExpect(jsonPath("$.recurringBills.length()").value(2))
                .andExpect(jsonPath("$.plannedIncomeItems.length()").value(0));

        // Next month: ALL three PLANNED payments are gone
        mockMvc.perform(get("/api/v1/finance/planned-payments").param("month", nextMonth.toString()).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        // Past month: untouched (3 historical PLANNED records stay)
        mockMvc.perform(get("/api/v1/finance/planned-payments").param("month", pastMonth.toString()).cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3));
    }

    @Test
    @DisplayName("Should never materialize planned payments before source creation date (prior months or earlier days in creation month)")
    void shouldNotMaterializePlannedPaymentsBeforeSourceCreationDate() throws Exception {
        AuthSession user = registerUser("FinNoPastMat");
        ZoneId warsaw = ZoneId.of("Europe/Warsaw");
        Instant createdDec27 = LocalDate.of(2026, 12, 27).atTime(12, 0).atZone(warsaw).toInstant();

        // Expense with dayOfMonth = 1 created on Dec 27 -> first payment must be Jan 1, NOT overdue Dec 1
        MvcResult rentRes = mockMvc.perform(post("/api/v1/finance/recurring-expenses")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Rent", "expectedAmountMinor": 240000, "dayOfMonth": 1}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String rentId = jsonMapper.readTree(rentRes.getResponse().getContentAsString()).path("id").asString();

        MvcResult salaryRes = mockMvc.perform(post("/api/v1/finance/income-sources")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Salary", "expectedAmountMinor": 850000, "dayOfMonth": 1}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String salaryId = jsonMapper.readTree(salaryRes.getResponse().getContentAsString()).path("id").asString();

        jdbcTemplate.update(
                "UPDATE recurring_expenses SET created_at = ? WHERE id = ?",
                Timestamp.from(createdDec27),
                UUID.fromString(rentId)
        );
        jdbcTemplate.update(
                "UPDATE income_sources SET created_at = ? WHERE id = ?",
                Timestamp.from(createdDec27),
                UUID.fromString(salaryId)
        );

        // Prior month (2026-11) and creation month (2026-12) must NOT materialize day-1 payments
        mockMvc.perform(get("/api/v1/finance/summary").param("month", "2026-11").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recurringBills").isEmpty())
                .andExpect(jsonPath("$.plannedIncomeItems").isEmpty())
                .andExpect(jsonPath("$.awaitingRecurringExpenses.amountMinor").value(0));

        mockMvc.perform(get("/api/v1/finance/planned-payments").param("month", "2026-12").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        // Dashboard on 2026-12-27 must show Rent due 2027-01-01 (daysUntilDue = 5), never overdue Dec 1
        mockMvc.perform(get("/api/v1/dashboard").param("date", "2026-12-27").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nextPayment.title").value("Rent"))
                .andExpect(jsonPath("$.nextPayment.dueDate").value("2027-01-01"))
                .andExpect(jsonPath("$.nextPayment.daysUntilDue").value(5));

        // Next month (2027-01) materializes both Rent and Salary on 2027-01-01
        mockMvc.perform(get("/api/v1/finance/planned-payments").param("month", "2027-01").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].dueDate").value("2027-01-01"))
                .andExpect(jsonPath("$[1].dueDate").value("2027-01-01"));

        // Expense with dayOfMonth = 28 created on Dec 27 -> first payment IS 2026-12-28 (daysUntilDue = 1)
        MvcResult internetRes = mockMvc.perform(post("/api/v1/finance/recurring-expenses")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Internet", "expectedAmountMinor": 9900, "dayOfMonth": 28}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String internetId = jsonMapper.readTree(internetRes.getResponse().getContentAsString()).path("id").asString();
        jdbcTemplate.update(
                "UPDATE recurring_expenses SET created_at = ? WHERE id = ?",
                Timestamp.from(createdDec27),
                UUID.fromString(internetId)
        );

        mockMvc.perform(get("/api/v1/finance/planned-payments").param("month", "2026-12").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].title").value("Internet"))
                .andExpect(jsonPath("$[0].dueDate").value("2026-12-28"));

        mockMvc.perform(get("/api/v1/dashboard").param("date", "2026-12-27").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nextPayment.title").value("Internet"))
                .andExpect(jsonPath("$.nextPayment.dueDate").value("2026-12-28"))
                .andExpect(jsonPath("$.nextPayment.daysUntilDue").value(1));
    }

    @Test
    @DisplayName("Should reopen skipped payments, expose confirmedAmount/confirmedDate, and patch savings contributions")
    void shouldReopenSkippedPaymentExposeConfirmedDetailsAndUpdateSavingsContribution() throws Exception {
        AuthSession alice = registerUser("FinContribReopen");
        AuthSession bob = registerUser("FinContribBob");
        YearMonth currentMonth = YearMonth.now(ZoneId.of("Europe/Warsaw")).plusMonths(1);
        String paidDate = currentMonth.atDay(13).toString();

        // Create recurring bill Electricity (21000)
        mockMvc.perform(post("/api/v1/finance/recurring-expenses")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Electricity", "expectedAmountMinor": 21000, "dayOfMonth": 15}
                                """))
                .andExpect(status().isCreated());

        MvcResult listRes = mockMvc.perform(get("/api/v1/finance/planned-payments")
                        .param("month", currentMonth.toString())
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].confirmedAmount").value(org.hamcrest.Matchers.nullValue()))
                .andExpect(jsonPath("$[0].confirmedDate").value(org.hamcrest.Matchers.nullValue()))
                .andReturn();
        String paymentId = jsonMapper.readTree(listRes.getResponse().getContentAsString()).get(0).path("id").asString();

        // Reopen when PLANNED -> 409 PAYMENT_NOT_SKIPPED
        mockMvc.perform(post("/api/v1/finance/planned-payments/" + paymentId + "/reopen")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue()))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("PAYMENT_NOT_SKIPPED"));

        // Skip -> Reopen -> returns to PLANNED
        mockMvc.perform(post("/api/v1/finance/planned-payments/" + paymentId + "/skip")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SKIPPED"));

        mockMvc.perform(post("/api/v1/finance/planned-payments/" + paymentId + "/reopen")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PLANNED"));

        // Confirm with actual amount 19640 on paidDate -> planned-payments & summary expose confirmedAmount & confirmedDate
        mockMvc.perform(post("/api/v1/finance/planned-payments/" + paymentId + "/confirm")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualAmountMinor": 19640, "paidDate": "%s"}
                                """.formatted(paidDate)))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/finance/planned-payments")
                        .param("month", currentMonth.toString())
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].status").value("CONFIRMED"))
                .andExpect(jsonPath("$[0].confirmedAmount.amountMinor").value(19640))
                .andExpect(jsonPath("$[0].confirmedDate").value(paidDate));

        // Savings goal with planned (unconfirmed) contribution -> PATCH to confirm & adjust amount/date
        MvcResult goalRes = mockMvc.perform(post("/api/v1/finance/savings-goals")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Trip to Japan", "targetAmountMinor": 900000, "monthlyPlanMinor": 50000}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String goalId = jsonMapper.readTree(goalRes.getResponse().getContentAsString()).path("id").asString();

        MvcResult contribRes = mockMvc.perform(post("/api/v1/finance/savings-goals/" + goalId + "/contributions")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"amountMinor": 50000, "date": "%s", "confirmed": false}
                                """.formatted(currentMonth.atDay(15))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.confirmed").value(false))
                .andReturn();
        String contribId = jsonMapper.readTree(contribRes.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(patch("/api/v1/finance/savings-goals/" + goalId + "/contributions/" + contribId)
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"amountMinor": 65000, "date": "%s", "confirmed": true}
                                """.formatted(paidDate)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.amount.amountMinor").value(65000))
                .andExpect(jsonPath("$.date").value(paidDate))
                .andExpect(jsonPath("$.confirmed").value(true));

        // Goal savedAmount now includes the 65000 confirmed contribution
        mockMvc.perform(get("/api/v1/finance/savings-goals").cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].savedAmount.amountMinor").value(65000));

        // Bob cannot patch Alice's contribution or reopen Alice's payment (404)
        mockMvc.perform(patch("/api/v1/finance/savings-goals/" + goalId + "/contributions/" + contribId)
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"confirmed": false}
                                """))
                .andExpect(status().isNotFound());
        mockMvc.perform(post("/api/v1/finance/planned-payments/" + paymentId + "/reopen")
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue()))
                .andExpect(status().isNotFound());
    }
}
