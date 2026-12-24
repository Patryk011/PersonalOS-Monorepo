const weekFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

export const toWeekTitle = (from: Date, to: Date) => weekFormat.formatRange(from, to)
