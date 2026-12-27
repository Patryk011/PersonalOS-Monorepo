/** Off while the deployed API has no mail server: password resets and reminders are emails. */
export const hasEmail = process.env.NEXT_PUBLIC_HAS_EMAIL !== 'false'
