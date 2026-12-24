package com.personalos.finance;

import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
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

        // Category Groceries with 1200.00 PLN budget in 2027-01
        MvcResult catRes = mockMvc.perform(post("/api/v1/finance/categories")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Groceries", "monthlyLimitMinor": 120000, "effectiveFromMonth": "2027-01"}
                                """))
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

        // Materialize 2027-01 planned payments
        MvcResult paymentsRes = mockMvc.perform(get("/api/v1/finance/planned-payments")
                        .param("month", "2027-01")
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

        // Confirm Salary (8500.00 on Jan 8) and Rent (2400.00 on Jan 5)
        mockMvc.perform(post("/api/v1/finance/planned-payments/" + salaryPaymentId + "/confirm")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualAmountMinor": 850000, "paidDate": "2027-01-08"}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/finance/planned-payments/" + rentPaymentId + "/confirm")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualAmountMinor": 240000, "paidDate": "2027-01-05"}
                                """))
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
                  "date": "2027-01-13"
                }
                """.formatted(txClientId, groceriesId);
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
                                {"clientId": "%s", "amountMinor": 100000, "date": "2027-01-08", "confirmed": true}
                                """.formatted(UUID.randomUUID())))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/finance/savings-goals/" + goalId + "/contributions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"clientId": "%s", "amountMinor": 50000, "date": "2027-01-15", "confirmed": false}
                                """.formatted(UUID.randomUUID())))
                .andExpect(status().isCreated());

        // Verify exact monthly accounting:
        // confirmedIncome = 850000, confirmedExpenses = 243840, confirmedSavings = 100000
        // balance = 850000 - 243840 - 100000 = 506160
        // savingsRatePercent = 100000 / 850000 * 100 = 11.8
        mockMvc.perform(get("/api/v1/finance/summary")
                        .param("month", "2027-01")
                        .param("asOfDate", "2027-01-13")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.confirmedIncome.amountMinor").value(850000))
                .andExpect(jsonPath("$.plannedIncome.amountMinor").value(970000))
                .andExpect(jsonPath("$.confirmedExpenses.amountMinor").value(243840))
                .andExpect(jsonPath("$.awaitingRecurringExpenses.amountMinor").value(21000))
                .andExpect(jsonPath("$.confirmedSavings.amountMinor").value(100000))
                .andExpect(jsonPath("$.balance.amountMinor").value(506160))
                .andExpect(jsonPath("$.savingsRatePercent").value(11.8));

        // Dashboard shows Electricity (2027-01-15, daysUntilDue = 2) as nextPayment
        mockMvc.perform(get("/api/v1/dashboard")
                        .param("date", "2027-01-13")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nextPayment.title").value("Electricity"))
                .andExpect(jsonPath("$.nextPayment.amount.amountMinor").value(21000))
                .andExpect(jsonPath("$.nextPayment.dueDate").value("2027-01-15"))
                .andExpect(jsonPath("$.nextPayment.daysUntilDue").value(2));
    }

    @Test
    @DisplayName("Should clamp day-31 recurring bills in February, preserve historical budgets, and isolate users")
    void shouldClampDay31PreserveBudgetHistoryAndIsolateUsers() throws Exception {
        AuthSession alice = registerUser("AliceFin");
        AuthSession bob = registerUser("BobFin");

        // Recurring bill on day 31 -> February 2027 must clamp to 2027-02-28
        mockMvc.perform(post("/api/v1/finance/recurring-expenses")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Month-end lease", "expectedAmountMinor": 50000, "dayOfMonth": 31}
                                """))
                .andExpect(status().isCreated());

        MvcResult febPayments = mockMvc.perform(get("/api/v1/finance/planned-payments")
                        .param("month", "2027-02")
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].dueDate").value("2027-02-28"))
                .andReturn();
        String febPaymentId = jsonMapper.readTree(febPayments.getResponse().getContentAsString()).get(0).path("id").asString();

        // Skip February payment; March stays PLANNED on 2027-03-31
        mockMvc.perform(post("/api/v1/finance/planned-payments/" + febPaymentId + "/skip")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SKIPPED"));

        mockMvc.perform(get("/api/v1/finance/planned-payments")
                        .param("month", "2027-03")
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].dueDate").value("2027-03-31"))
                .andExpect(jsonPath("$[0].status").value("PLANNED"));

        // Effective-dated budgets: 400.00 in Jan, raised to 600.00 in Feb -> Jan still sees 400.00
        MvcResult catRes = mockMvc.perform(post("/api/v1/finance/categories")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Shopping", "monthlyLimitMinor": 40000, "effectiveFromMonth": "2027-01"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String catId = jsonMapper.readTree(catRes.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(put("/api/v1/finance/budgets")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"categoryId": "%s", "limitMinor": 60000, "effectiveFromMonth": "2027-02"}
                                """.formatted(catId)))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/finance/summary")
                        .param("month", "2027-01")
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.categories[0].limit.amountMinor").value(40000));

        mockMvc.perform(get("/api/v1/finance/summary")
                        .param("month", "2027-02")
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
}
