export const formatDayRange = (from: Date, to: Date, month: 'long' | 'short') => {
  const [firstMonth, lastMonth] = [from, to].map((day) => day.toLocaleDateString('en-GB', { month }))
  const start = firstMonth === lastMonth ? from.getDate() : `${from.getDate()} ${firstMonth}`
  return `${start}–${to.getDate()} ${lastMonth}`
}
