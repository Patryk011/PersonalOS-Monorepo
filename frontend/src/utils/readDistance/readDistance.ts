export const readDistance = (value: string) => {
  const kilometers = /^(\d+(?:[.,]\d+)?)\s*(?:km)?$/i.exec(value.trim())?.[1]
  return kilometers ? Math.round(Number(kilometers.replace(',', '.')) * 1000) : Number.NaN
}
