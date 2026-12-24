package com.personalos.export;

import java.util.List;
import java.util.regex.Pattern;

public final class CsvWriter {

    private static final Pattern SIGNED_NUMBER = Pattern.compile("^-?\\d+(\\.\\d+)?$");

    private CsvWriter() {}

    public static String toCsv(List<String> headers, List<List<String>> rows) {
        StringBuilder sb = new StringBuilder();
        appendRow(sb, headers, false);
        for (List<String> row : rows) {
            appendRow(sb, row, true);
        }
        return sb.toString();
    }

    private static void appendRow(StringBuilder sb, List<String> cells, boolean sanitizeFormulas) {
        for (int i = 0; i < cells.size(); i++) {
            if (i > 0) {
                sb.append(',');
            }
            sb.append(formatCell(cells.get(i), sanitizeFormulas));
        }
        sb.append("\r\n");
    }

    private static String formatCell(String raw, boolean sanitizeFormulas) {
        if (raw == null) {
            return "";
        }
        String value = raw;
        if (sanitizeFormulas && !value.isEmpty() && isFormulaPrefix(value)) {
            value = "'" + value;
        }
        boolean needsQuotes = value.indexOf(',') >= 0
                || value.indexOf('"') >= 0
                || value.indexOf('\n') >= 0
                || value.indexOf('\r') >= 0;
        if (!needsQuotes) {
            return value;
        }
        return '"' + value.replace("\"", "\"\"") + '"';
    }

    private static boolean isFormulaPrefix(String value) {
        char first = value.charAt(0);
        if (first == '-' && SIGNED_NUMBER.matcher(value).matches()) {
            return false;
        }
        return first == '=' || first == '+' || first == '-' || first == '@' || first == '\t' || first == '\r';
    }
}
