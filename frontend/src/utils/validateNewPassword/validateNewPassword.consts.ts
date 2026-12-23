export const passwordMinLength = 10

export const passwordTooShortText = (missing: number) =>
  `Add ${missing} more ${missing === 1 ? 'character' : 'characters'}`
