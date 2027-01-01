package com.personalos.export;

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
import tools.jackson.databind.json.JsonMapper;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Account data CSV ZIP export API")
class DataExportIntegrationTest {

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

    private Map<String, String> unzip(byte[] zipBytes) throws Exception {
        Map<String, String> entries = new HashMap<>();
        try (ZipInputStream zis = new ZipInputStream(new ByteArrayInputStream(zipBytes), StandardCharsets.UTF_8)) {
            ZipEntry entry;
            while ((entry = zis.getNextEntry()) != null) {
                entries.put(entry.getName(), new String(zis.readAllBytes(), StandardCharsets.UTF_8));
                zis.closeEntry();
            }
        }
        return entries;
    }

    @Test
    @DisplayName("Should export all user CSV files in a ZIP archive, neutralize CSV formulas, and isolate accounts")
    void shouldExportUserCsvZipAndIsolateAccounts() throws Exception {
        // Unauthenticated -> 401
        mockMvc.perform(get("/api/v1/me/export"))
                .andExpect(status().isUnauthorized());

        AuthSession alice = registerUser("AliceExport");
        AuthSession bob = registerUser("BobExport");

        // Seed Alice data including a formula-prefixed task title
        mockMvc.perform(post("/api/v1/tasks")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "=SUM(A1:A5) private Alice task"}
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/finance/transactions")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"type": "EXPENSE", "title": "Bakery, fresh", "amountMinor": 3840, "date": "2027-01-13"}
                                """))
                .andExpect(status().isCreated());

        // Export Alice
        MvcResult aliceRes = mockMvc.perform(get("/api/v1/me/export").cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", "application/zip"))
                .andExpect(header().string("Content-Disposition", org.hamcrest.Matchers.containsString("personal-os-export-")))
                .andReturn();

        Map<String, String> aliceFiles = unzip(aliceRes.getResponse().getContentAsByteArray());
        assertThat(aliceFiles.keySet()).containsExactlyInAnyOrder(
                "tasks.csv",
                "plan_items.csv",
                "focus_sessions.csv",
                "meditation_sessions.csv",
                "workouts.csv",
                "workout_sets.csv",
                "finance_transactions.csv",
                "savings_goals.csv",
                "savings_contributions.csv",
                "weekly_reviews.csv",
                "habits.csv",
                "habit_days.csv"
        );
        assertThat(aliceFiles.get("tasks.csv")).contains("'=SUM(A1:A5) private Alice task");
        assertThat(aliceFiles.get("finance_transactions.csv")).contains("\"Bakery, fresh\",,3840,PLN");

        // Export Bob -> contains headers only, none of Alice's data
        MvcResult bobRes = mockMvc.perform(get("/api/v1/me/export").cookie(bob.session()))
                .andExpect(status().isOk())
                .andReturn();
        Map<String, String> bobFiles = unzip(bobRes.getResponse().getContentAsByteArray());
        assertThat(bobFiles.get("tasks.csv")).doesNotContain("Alice");
        assertThat(bobFiles.get("finance_transactions.csv")).doesNotContain("Bakery");
    }

    @Test
    @DisplayName("Should leave cancelled focus sessions out of focus_sessions.csv")
    void shouldSkipCancelledFocusSessionsInExport() throws Exception {
        AuthSession user = registerUser("CarolExport");

        String cancelledId = startFocusSession(user);
        mockMvc.perform(post("/api/v1/focus/sessions/" + cancelledId + "/cancel")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isOk());

        String finishedId = startFocusSession(user);
        mockMvc.perform(post("/api/v1/focus/sessions/" + finishedId + "/finish")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"actualSeconds": 1500}
                                """))
                .andExpect(status().isOk());

        MvcResult res = mockMvc.perform(get("/api/v1/me/export").cookie(user.session()))
                .andExpect(status().isOk())
                .andReturn();
        String focusCsv = unzip(res.getResponse().getContentAsByteArray()).get("focus_sessions.csv");

        assertThat(focusCsv).contains(finishedId);
        assertThat(focusCsv).doesNotContain(cancelledId);
        assertThat(focusCsv).doesNotContain("CANCELLED");
    }

    private String startFocusSession(AuthSession user) throws Exception {
        MvcResult start = mockMvc.perform(post("/api/v1/focus/sessions")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"clientId": "%s", "kind": "WORK", "plannedSeconds": 1500}
                                """.formatted(UUID.randomUUID())))
                .andExpect(status().isCreated())
                .andReturn();
        return jsonMapper.readTree(start.getResponse().getContentAsString()).path("id").asString();
    }
}
