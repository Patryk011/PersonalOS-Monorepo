import { Suspense } from 'react'

import type { Metadata } from 'next'

import { ResetPasswordView } from '@views/ResetPasswordView/ResetPasswordView'

export const metadata: Metadata = { title: 'Reset password' }

export default function ResetPasswordPage() {
  return (
    // The static export needs a boundary, because the token is known only in the browser.
    <Suspense>
      <ResetPasswordView />
    </Suspense>
  )
}
