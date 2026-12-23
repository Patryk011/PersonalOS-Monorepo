import type { Metadata } from 'next'

export const rootMetadata: Metadata = {
  description: 'Plan your day and track deep work, meditation, training and money in one place.',
  robots: { follow: false, index: false },
  title: { default: 'Personal OS', template: '%s | Personal OS' },
}
