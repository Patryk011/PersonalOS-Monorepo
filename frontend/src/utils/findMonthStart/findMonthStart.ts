export const findMonthStart = (day: Date, monthsAway = 0) => new Date(day.getFullYear(), day.getMonth() + monthsAway, 1)
