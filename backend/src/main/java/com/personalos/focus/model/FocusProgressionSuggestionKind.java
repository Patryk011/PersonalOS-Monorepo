package com.personalos.focus.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "FocusProgressionSuggestionKind", description = "Type of focus target progression suggestion.", enumAsRef = true)
public enum FocusProgressionSuggestionKind {
    INCREASE,
    DECREASE,
    START
}
