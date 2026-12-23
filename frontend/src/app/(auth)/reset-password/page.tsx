import { Suspense } from 'react'

import { ResetPasswordView } from '@views/ResetPasswordView/ResetPasswordView'

import { resetPasswordMetadata } from '../../layout.consts'

export const metadata = resetPasswordMetadata

export default function ResetPasswordPage() {
  return (
    // The static export needs a boundary, because the token is known only in the browser.
    <Suspense>
      <ResetPasswordView />
    </Suspense>
  )
}
