export const passwordMinLength = 10

export const validatorText = {
  emailInvalid: 'Enter a full email address, like alex@example.com',
  passwordTooShort: (missing: number) => `Add ${missing} more ${missing === 1 ? 'character' : 'characters'}`,
}
