package com.personalos.user.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "WeekStartDay", description = "First day of the calendar week", enumAsRef = true)
public enum WeekStartDay {
    MONDAY,
    SUNDAY
}
