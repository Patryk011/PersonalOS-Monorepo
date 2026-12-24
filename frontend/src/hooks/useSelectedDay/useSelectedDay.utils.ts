export const parseDay = (value: null | string) => {
  const day = new Date(`${value}T00:00`)
  return value && !Number.isNaN(day.getTime()) ? day : null
}
