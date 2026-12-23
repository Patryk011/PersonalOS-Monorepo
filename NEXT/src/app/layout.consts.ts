import type { Metadata } from 'next'

export const appName = 'Personal OS'

export const rootMetadata: Metadata = {
  description: 'Plan your day and track deep work, meditation, training and money in one place.',
  robots: { follow: false, index: false },
  title: { default: appName, template: `%s | ${appName}` },
}

export const dashboardMetadata: Metadata = { title: 'Dashboard' }

export const notFoundMetadata: Metadata = { title: 'Not found' }

export const registerMetadata: Metadata = { title: 'Create an account' }

export const resetPasswordMetadata: Metadata = { title: 'Reset password' }

export const signInMetadata: Metadata = { title: 'Sign in' }
