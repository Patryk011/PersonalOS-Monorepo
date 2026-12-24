export const formatDay = (date: Date) => {
  const weekday = date.toLocaleDateString('en-GB', { weekday: 'long' })
  const dayAndMonth = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })
  return `${weekday}, ${dayAndMonth}`
}
