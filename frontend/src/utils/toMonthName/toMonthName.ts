export const toMonthName = (month: string, today: Date) => {
  const start = new Date(`${month}-01T00:00`)
  return start.toLocaleDateString('en-GB', {
    month: 'long',
    year: start.getFullYear() === today.getFullYear() ? undefined : 'numeric',
  })
}
