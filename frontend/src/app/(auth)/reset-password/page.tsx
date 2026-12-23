import { Suspense } from 'react'

import { ResetPasswordView } from '@views/ResetPasswordView/ResetPasswordView'

import { resetPasswordMetadata } from '../../layout.consts'

export const metadata = resetPasswordMetadata

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordView />
    </Suspense>
  )
}
