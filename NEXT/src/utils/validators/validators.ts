const passwordMinLength = 10

export const validateEmail = (email: string) =>
  /^\S+@\S+\.\S+$/.test(email) ? undefined : 'Enter a full email address, like alex@example.com'

export const validateNewPassword = (password: string) => {
  const missing = passwordMinLength - password.length
  return missing > 0 ? `Add ${missing} more ${missing === 1 ? 'character' : 'characters'}` : undefined
}
