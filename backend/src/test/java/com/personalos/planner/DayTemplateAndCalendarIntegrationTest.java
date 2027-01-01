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

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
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
@DisplayName("Stage 3 Day templates and calendar API")
class DayTemplateAndCalendarIntegrationTest {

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
    @DisplayName("Should create, switch default, replace, apply (append and replace), and delete day templates")
    void shouldManageAndApplyDayTemplates() throws Exception {
        AuthSession user = registerUser("TemplateUser");

        // Create default workday template with unsorted items
        MvcResult firstCreate = mockMvc.perform(post("/api/v1/day-templates")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Typical workday",
                                  "defaultTemplate": true,
                                  "items": [
                                    {"title": "Deep focus block", "type": "FOCUS", "startTime": "09:00", "durationSeconds": 6600, "detail": "2 sessions"},
                                    {"title": "Morning meditation", "type": "MEDITATION", "startTime": "07:00", "durationSeconds": 1200}
                                  ]
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.defaultTemplate").value(true))
                .andExpect(jsonPath("$.items.length()").value(2))
                .andExpect(jsonPath("$.items[0].startTime").value("07:00"))
                .andExpect(jsonPath("$.items[1].startTime").value("09:00"))
                .andReturn();
        String workdayId = jsonMapper.readTree(firstCreate.getResponse().getContentAsString()).path("id").asString();

        // Create second template as new default -> clears previous default
        MvcResult secondCreate = mockMvc.perform(post("/api/v1/day-templates")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Weekend reset",
                                  "defaultTemplate": true,
                                  "items": [
                                    {"title": "Long run", "type": "WORKOUT", "startTime": "08:30", "durationSeconds": 3600}
                                  ]
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.defaultTemplate").value(true))
                .andReturn();
        String weekendId = jsonMapper.readTree(secondCreate.getResponse().getContentAsString()).path("id").asString();

        // List templates: default ("Weekend reset") appears first
        mockMvc.perform(get("/api/v1/day-templates").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].id").value(weekendId))
                .andExpect(jsonPath("$[0].defaultTemplate").value(true))
                .andExpect(jsonPath("$[1].id").value(workdayId))
                .andExpect(jsonPath("$[1].defaultTemplate").value(false));

        // Replace workday template and make it default again
        mockMvc.perform(put("/api/v1/day-templates/" + workdayId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Focused workday",
                                  "defaultTemplate": true,
                                  "items": [
                                    {"title": "Morning meditation", "type": "MEDITATION", "startTime": "07:00", "durationSeconds": 1200},
                                    {"title": "Deep focus", "type": "FOCUS", "startTime": "09:00", "durationSeconds": 6600},
                                    {"title": "Upper body", "type": "WORKOUT", "startTime": "17:30", "durationSeconds": 3600}
                                  ]
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Focused workday"))
                .andExpect(jsonPath("$.defaultTemplate").value(true))
                .andExpect(jsonPath("$.items.length()").value(3));

        // Apply template to 2027-01-14 (append to empty day)
        mockMvc.perform(post("/api/v1/day-templates/" + workdayId + "/apply")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "2027-01-14", "replaceExisting": false}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.date").value("2027-01-14"))
                .andExpect(jsonPath("$.items.length()").value(3))
                .andExpect(jsonPath("$.items[0].title").value("Morning meditation"))
                .andExpect(jsonPath("$.items[2].title").value("Upper body"));

        // Apply weekend template with replaceExisting=true -> replaces the 3 planned items with 1
        mockMvc.perform(post("/api/v1/day-templates/" + weekendId + "/apply")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "2027-01-14", "replaceExisting": true}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.items[0].title").value("Long run"));

        // Mark existing item DONE and add a RUNNING + SKIPPED item on 2027-01-16
        MvcResult doneItem = mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Already finished", "type": "MEDITATION", "date": "2027-01-16", "startTime": "07:00", "durationSeconds": 1200}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String doneId = jsonMapper.readTree(doneItem.getResponse().getContentAsString()).path("id").asString();
        mockMvc.perform(patch("/api/v1/plan-items/" + doneId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "DONE"}
                                """))
                .andExpect(status().isOk());

        MvcResult runningItem = mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Currently running", "type": "FOCUS", "date": "2027-01-16", "startTime": "09:00", "durationSeconds": 3000}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String runningId = jsonMapper.readTree(runningItem.getResponse().getContentAsString()).path("id").asString();
        mockMvc.perform(patch("/api/v1/plan-items/" + runningId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "RUNNING"}
                                """))
                .andExpect(status().isOk());

        MvcResult skippedItem = mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Skipped block", "type": "TASK", "date": "2027-01-16", "startTime": "11:00", "durationSeconds": 1800}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String skippedId = jsonMapper.readTree(skippedItem.getResponse().getContentAsString()).path("id").asString();
        mockMvc.perform(patch("/api/v1/plan-items/" + skippedId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "SKIPPED"}
                                """))
                .andExpect(status().isOk());

        // Apply weekend template with replaceExisting=true -> removes SKIPPED, keeps DONE and RUNNING, adds "Long run"
        mockMvc.perform(post("/api/v1/day-templates/" + weekendId + "/apply")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "2027-01-16", "replaceExisting": true}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(3))
                .andExpect(jsonPath("$.items[0].title").value("Already finished"))
                .andExpect(jsonPath("$.items[1].title").value("Long run"))
                .andExpect(jsonPath("$.items[2].title").value("Currently running"));

        // Delete weekend template
        mockMvc.perform(delete("/api/v1/day-templates/" + weekendId)
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/day-templates").cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    @DisplayName("Should return calendar range grouped by day, support type filter, and validate range bounds")
    void shouldReturnCalendarRangeAndValidateBounds() throws Exception {
        AuthSession user = registerUser("CalendarUser");

        // Add blocks on two different days
        mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Focus 1", "type": "FOCUS", "date": "2027-01-11", "startTime": "09:00", "durationSeconds": 3000}
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Workout", "type": "WORKOUT", "date": "2027-01-13", "startTime": "17:30", "durationSeconds": 3600}
                                """))
                .andExpect(status().isCreated());

        // Week view 2027-01-11..2027-01-17 (7 days)
        mockMvc.perform(get("/api/v1/calendar")
                        .param("from", "2027-01-11")
                        .param("to", "2027-01-17")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.days.length()").value(7))
                .andExpect(jsonPath("$.days[0].date").value("2027-01-11"))
                .andExpect(jsonPath("$.days[0].items.length()").value(1))
                .andExpect(jsonPath("$.days[1].items").isEmpty())
                .andExpect(jsonPath("$.days[2].items[0].type").value("WORKOUT"));

        // Filtered by type=WORKOUT only
        mockMvc.perform(get("/api/v1/calendar")
                        .param("from", "2027-01-11")
                        .param("to", "2027-01-17")
                        .param("types", "WORKOUT")
                        .cookie(user.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.days[0].items").isEmpty())
                .andExpect(jsonPath("$.days[2].items.length()").value(1));

        // Invalid range: to < from -> 400
        mockMvc.perform(get("/api/v1/calendar")
                        .param("from", "2027-01-17")
                        .param("to", "2027-01-11")
                        .cookie(user.session()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_DATE_RANGE"));

        // Range > 62 days -> 400
        mockMvc.perform(get("/api/v1/calendar")
                        .param("from", "2027-01-01")
                        .param("to", "2027-04-01")
                        .cookie(user.session()))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("DATE_RANGE_TOO_LARGE"));
    }

    @Test
    @DisplayName("Should isolate day templates and calendar data between accounts")
    void shouldIsolateTemplatesAndCalendarBetweenUsers() throws Exception {
        AuthSession alice = registerUser("AliceTpl");
        AuthSession bob = registerUser("BobTpl");

        MvcResult created = mockMvc.perform(post("/api/v1/day-templates")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Alice routine",
                                  "defaultTemplate": true,
                                  "items": [
                                    {"title": "Private meditation", "type": "MEDITATION", "startTime": "07:00", "durationSeconds": 1200}
                                  ]
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String aliceTemplateId = jsonMapper.readTree(created.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(post("/api/v1/day-templates/" + aliceTemplateId + "/apply")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "2027-01-15", "replaceExisting": false}
                                """))
                .andExpect(status().isOk());

        // Bob cannot replace, apply, or delete Alice's template (404)
        mockMvc.perform(put("/api/v1/day-templates/" + aliceTemplateId)
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Hijack", "defaultTemplate": false, "items": []}
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("DAY_TEMPLATE_NOT_FOUND"));

        mockMvc.perform(post("/api/v1/day-templates/" + aliceTemplateId + "/apply")
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "2027-01-15", "replaceExisting": false}
                                """))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/v1/day-templates/" + aliceTemplateId)
                        .cookie(bob.session(), bob.xsrf())
                        .header("X-XSRF-TOKEN", bob.xsrf().getValue()))
                .andExpect(status().isNotFound());

        // Bob's calendar on 2027-01-15 has zero items
        mockMvc.perform(get("/api/v1/calendar")
                        .param("from", "2027-01-15")
                        .param("to", "2027-01-15")
                        .cookie(bob.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.days[0].items").isEmpty())
                .andExpect(jsonPath("$.days[0].payments").isEmpty());
    }

    @Test
    @DisplayName("Should include planned finance payments across multi-month ranges, keep skipped, ignore types filter, and respect enabledModules")
    void shouldIncludeFinancePaymentsInCalendar() throws Exception {
        AuthSession alice = registerUser("AliceCalPay");
        AuthSession bob = registerUser("BobCalPay");

        // Dates are relative to today: planned payments are only materialized from the source's creation date,
        // so the whole range sits in the coming months. The bill on day 28 fits every month without clamping.
        YearMonth firstMonth = YearMonth.now(ZoneId.of("Europe/Warsaw")).plusMonths(1);
        YearMonth secondMonth = firstMonth.plusMonths(1);
        YearMonth thirdMonth = firstMonth.plusMonths(2);
        LocalDate from = firstMonth.atDay(26);
        LocalDate to = thirdMonth.atDay(1);
        LocalDate firstBill = firstMonth.atDay(28);
        LocalDate firstSalary = secondMonth.atDay(1);
        LocalDate secondBill = secondMonth.atDay(28);
        LocalDate secondSalary = thirdMonth.atDay(1);
        int rangeDays = dayIndex(from, to) + 1;

        // Recurring bill on day 28 (first and second month) and recurring income on day 1 (second and third month)
        mockMvc.perform(post("/api/v1/finance/recurring-expenses")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Internet", "expectedAmountMinor": 9900, "dayOfMonth": 28}
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/finance/income-sources")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name": "Salary", "expectedAmountMinor": 900000, "dayOfMonth": 1}
                                """))
                .andExpect(status().isCreated());

        // Range spanning 3 months: day 26 of the first month .. day 1 of the third month
        MvcResult firstCal = mockMvc.perform(get("/api/v1/calendar")
                        .param("from", from.toString())
                        .param("to", to.toString())
                        .param("types", "FOCUS")
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.days.length()").value(rangeDays))
                .andExpect(jsonPath("$.days[2].date").value(firstBill.toString()))
                .andExpect(jsonPath("$.days[2].payments.length()").value(1))
                .andExpect(jsonPath("$.days[2].payments[0].title").value("Internet"))
                .andExpect(jsonPath("$.days[2].payments[0].status").value("PLANNED"))
                .andExpect(jsonPath("$.days[%d].date", dayIndex(from, firstSalary)).value(firstSalary.toString()))
                .andExpect(jsonPath("$.days[%d].payments.length()", dayIndex(from, firstSalary)).value(1))
                .andExpect(jsonPath("$.days[%d].payments[0].title", dayIndex(from, firstSalary)).value("Salary"))
                .andExpect(jsonPath("$.days[%d].date", dayIndex(from, secondBill)).value(secondBill.toString()))
                .andExpect(jsonPath("$.days[%d].payments[0].title", dayIndex(from, secondBill)).value("Internet"))
                .andExpect(jsonPath("$.days[%d].date", dayIndex(from, secondSalary)).value(secondSalary.toString()))
                .andExpect(jsonPath("$.days[%d].payments[0].title", dayIndex(from, secondSalary)).value("Salary"))
                .andReturn();

        String firstBillId = jsonMapper.readTree(firstCal.getResponse().getContentAsString())
                .path("days").get(2).path("payments").get(0).path("id").asString();

        // Skip the first bill -> calendar still returns it with status SKIPPED
        mockMvc.perform(post("/api/v1/finance/planned-payments/" + firstBillId + "/skip")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue()))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/calendar")
                        .param("from", firstBill.toString())
                        .param("to", firstBill.toString())
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.days[0].payments.length()").value(1))
                .andExpect(jsonPath("$.days[0].payments[0].status").value("SKIPPED"));

        // Bob sees zero payments on that day (cross-user isolation)
        mockMvc.perform(get("/api/v1/calendar")
                        .param("from", firstBill.toString())
                        .param("to", firstBill.toString())
                        .cookie(bob.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.days[0].payments").isEmpty());

        // Disable FINANCE module for Alice -> calendar returns empty payments array
        mockMvc.perform(patch("/api/v1/me/settings")
                        .cookie(alice.session(), alice.xsrf())
                        .header("X-XSRF-TOKEN", alice.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"enabledModules": ["FOCUS", "MEDITATION", "FITNESS"]}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/calendar")
                        .param("from", firstBill.toString())
                        .param("to", firstBill.toString())
                        .cookie(alice.session()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.days[0].payments").isArray())
                .andExpect(jsonPath("$.days[0].payments").isEmpty());
    }

    @Test
    @DisplayName("Should default omitted defaultTemplate and replaceExisting flags to false")
    void shouldDefaultOmittedTemplateBooleansToFalse() throws Exception {
        AuthSession user = registerUser("TplDefaultBools");

        MvcResult created = mockMvc.perform(post("/api/v1/day-templates")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Light day",
                                  "items": [
                                    {"title": "Morning walk", "type": "EVENT", "startTime": "08:00", "durationSeconds": 1800}
                                  ]
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.defaultTemplate").value(false))
                .andReturn();
        String templateId = jsonMapper.readTree(created.getResponse().getContentAsString()).path("id").asString();

        mockMvc.perform(post("/api/v1/plan-items")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title": "Existing block", "type": "TASK", "date": "2027-02-01", "startTime": "10:00", "durationSeconds": 1800}
                                """))
                .andExpect(status().isCreated());

        // Omit replaceExisting -> defaults to false, keeping Existing block alongside template item
        mockMvc.perform(post("/api/v1/day-templates/" + templateId + "/apply")
                        .cookie(user.session(), user.xsrf())
                        .header("X-XSRF-TOKEN", user.xsrf().getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"date": "2027-02-01"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(2));
    }

    private static int dayIndex(LocalDate from, LocalDate date) {
        return (int) ChronoUnit.DAYS.between(from, date);
    }
}
