export const requestLinkText = {
  backToSignIn: 'Back to sign in',
  email: 'Email',
  intro: 'We will email you a link to set a new one.',
  submit: 'Send reset link',
  title: 'Reset your password',
}

export const linkSentText = {
  intro: (email: string) => `If ${email} has an account, a reset link is on its way. It works for 60 minutes.`,
  submit: 'Send it again',
  title: 'Check your email',
}
