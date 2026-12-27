const durationPattern = /^(?:(\d+)\s*h)?\s*(?:(\d+)\s*m(?:in)?)?\s*(?:(\d+)\s*s)?$/i

export const readDuration = (value: string) => {
  const text = value.trim()
  if (/^\d+$/.test(text)) {
    return Number(text) * 60
  }
  const match = durationPattern.exec(text)
  if (!match) {
    return Number.NaN
  }
  const [hours = 0, minutes = 0, seconds = 0] = match.slice(1).map((part) => Number(part ?? 0))
  return hours * 3600 + minutes * 60 + seconds
}
