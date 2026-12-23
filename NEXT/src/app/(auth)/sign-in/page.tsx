import type { Metadata } from 'next'

import { SignInView } from '@views/SignInView/SignInView'

export const metadata: Metadata = { title: 'Sign in' }

export default function SignInPage() {
  return <SignInView />
}
