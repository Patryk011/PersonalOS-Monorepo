export const formErrorText = {
  serverFailed: 'Something went wrong on our side. Try again in a moment.',
  unreachable: 'We could not reach the server. Check your connection and try again.',
}

export const fieldByErrorCode: Partial<Record<string, string>> = {
  EMAIL_ALREADY_REGISTERED: 'email',
  INVALID_CREDENTIALS: 'password',
}
