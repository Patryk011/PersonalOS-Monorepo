export const readNumber = (value: string) => {
  const text = value.trim().replace(',', '.')
  return /^\d+(?:\.\d{1,2})?$/.test(text) ? Number(text) : Number.NaN
}
