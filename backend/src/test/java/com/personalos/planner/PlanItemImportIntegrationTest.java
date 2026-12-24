package com.personalos.planner;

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

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Bulk plan items import API")
class PlanItemImportIntegrationTest {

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

    private String createPlanItem(AuthSession user, String title, String date, String startTime) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "%s",
                                  "type": "FOCUS",
                                  "date": "%s",
                                  "startTime": "%s",
                                  "durationSeconds": 3000
                                }
                                """.formatted(title, date, startTime)))
                .andExpect(status().isCreated())
                .andReturn();
        return jsonMapper.readTree(res.getResponse().getContentAsString()).path("id").asString();
    }

    private void setPlanItemStatus(AuthSession user, String id, String statusValue) throws Exception {
        mockMvc.perform(patch("/api/v1/plan-items/" + id)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "%s"}
                                """.formatted(statusValue)))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Should bulk import items, allow overlaps, and when replaceExisting=true replace only PLANNED and SKIPPED inside [from, to]")
    void shouldImportAndSelectivelyReplaceOnlyPlannedAndSkippedInRange() throws Exception {
        AuthSession user = registerUser("ImportUser");

        // Seed range 2027-02-01..2027-02-07:
        // - DONE item (must be kept)
        // - RUNNING item (must be kept)
        // - PLANNED item (must be replaced)
        // - SKIPPED item (must be replaced)
        // - Out-of-range PLANNED item on 2027-02-10 (must be kept)
        String doneId = createPlanItem(user, "Completed block", "2027-02-01", "07:00");
        setPlanItemStatus(user, doneId, "DONE");

        String runningId = createPlanItem(user, "Running block", "2027-02-02", "09:00");
        setPlanItemStatus(user, runningId, "RUNNING");

        createPlanItem(user, "Old planned block", "2027-02-03", "10:00");

        String skippedId = createPlanItem(user, "Old skipped block", "2027-02-04", "11:00");
        setPlanItemStatus(user, skippedId, "SKIPPED");

        createPlanItem(user, "Outside range block", "2027-02-10", "12:00");

        // Import 3 items (2 overlapping on 2027-02-03) with replaceExisting=true
        mockMvc.perform(post("/api/v1/plan-items/import")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "from": "2027-02-01",
                                  "to": "2027-02-07",
                                  "replaceExisting": true,
                                  "items": [
                                    {"date": "2027-02-03", "startTime": "09:00", "durationSeconds": 3600, "title": "Deep work A", "type": "FOCUS", "detail": "Imported"},
                                    {"date": "2027-02-03", "startTime": "09:30", "durationSeconds": 1800, "title": "Overlapping call", "type": "EVENT"},
                                    {"date": "2027-02-05", "startTime": "17:30", "durationSeconds": 3600, "title": "Upper body", "type": "WORKOUT"}
                                  ]
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.createdCount").value(3))
                .andExpect(jsonPath("$.replacedCount").value(2));

        // Verify DONE & RUNNING kept, old PLANNED & SKIPPED removed, new items created
        mockMvc.perform(get("/api/v1/plan-items").param("date", "2027-02-01").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.items[0].title").value("Completed block"));

        mockMvc.perform(get("/api/v1/plan-items").param("date", "2027-02-02").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.items[0].title").value("Running block"));

        mockMvc.perform(get("/api/v1/plan-items").param("date", "2027-02-03").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(2))
                .andExpect(jsonPath("$.overlaps.length()").value(1));

        mockMvc.perform(get("/api/v1/plan-items").param("date", "2027-02-04").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items").isEmpty());

        mockMvc.perform(get("/api/v1/plan-items").param("date", "2027-02-10").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.items[0].title").value("Outside range block"));
    }

    @Test
    @DisplayName("Should reject out-of-range item dates and invalid ranges atomically without deleting existing data")
    void shouldValidateAtomicallyAndIsolateUsers() throws Exception {
        AuthSession alice = registerUser("AliceImp");
        AuthSession bob = registerUser("BobImp");

        createPlanItem(alice, "Alice existing block", "2027-03-02", "08:00");

        // Item date 2027-03-10 outside [2027-03-01, 2027-03-07] -> 400 and Alice's existing item is NOT deleted
        mockMvc.perform(post("/api/v1/plan-items/import")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "from": "2027-03-01",
                                  "to": "2027-03-07",
                                  "replaceExisting": true,
                                  "items": [
                                    {"date": "2027-03-02", "startTime": "09:00", "durationSeconds": 1800, "title": "Valid", "type": "TASK"},
                                    {"date": "2027-03-10", "startTime": "10:00", "durationSeconds": 1800, "title": "Out of range", "type": "TASK"}
                                  ]
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("ITEM_DATE_OUT_OF_RANGE"))
                .andExpect(jsonPath("$.errors[0].field").value("items[1].date"));

        mockMvc.perform(get("/api/v1/plan-items").param("date", "2027-03-02").cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.items[0].title").value("Alice existing block"));

        // Range > 366 days -> 400
        mockMvc.perform(post("/api/v1/plan-items/import")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "from": "2027-01-01",
                                  "to": "2028-01-03",
                                  "replaceExisting": false,
                                  "items": [
                                    {"date": "2027-01-01", "startTime": "09:00", "durationSeconds": 1800, "title": "Too wide", "type": "TASK"}
                                  ]
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("DATE_RANGE_TOO_LARGE"));

        // Bob importing with replaceExisting=true on same range cannot delete Alice's block
        mockMvc.perform(post("/api/v1/plan-items/import")
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "from": "2027-03-01",
                                  "to": "2027-03-07",
                                  "replaceExisting": true,
                                  "items": [
                                    {"date": "2027-03-02", "startTime": "10:00", "durationSeconds": 1800, "title": "Bob block", "type": "TASK"}
                                  ]
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.createdCount").value(1))
                .andExpect(jsonPath("$.replacedCount").value(0));

        mockMvc.perform(get("/api/v1/plan-items").param("date", "2027-03-02").cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.items[0].title").value("Alice existing block"));
    }
}
